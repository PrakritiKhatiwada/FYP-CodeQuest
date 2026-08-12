import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HEARTS_MAX } from '../data/lessons.data';
import { LessonStatus } from '../common/types';
import { UserProgressEntity } from './entities/user-progress.entity';
import { PrismaService } from '../prisma/prisma.service';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/** Yesterday's date key, relative to `todayKey()`. */
function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

@Injectable()
export class ProgressService {
  constructor(
    @InjectRepository(UserProgressEntity)
    private readonly repo: Repository<UserProgressEntity>,
    private readonly prisma: PrismaService,
  ) {}

  /** All lesson ids in curriculum order (by module unit, then lesson order). */
  private async flatLessonIds(): Promise<string[]> {
    const lessons = await this.prisma.lesson.findMany({
      orderBy: [{ module: { unit: 'asc' } }, { order: 'asc' }, { id: 'asc' }],
      select: { id: true },
    });
    return lessons.map((l) => l.id);
  }

  private async initialLessonStatus(): Promise<Record<string, LessonStatus>> {
    const status: Record<string, LessonStatus> = {};
    const ids = await this.flatLessonIds();
    ids.forEach((id, i) => {
      status[id] = i === 0 ? 'unlocked' : 'locked';
    });
    return status;
  }

  /**
   * Makes sure `lessonStatus` has an entry for every lesson that currently
   * exists in the DB, in curriculum order. This matters because lessonStatus
   * is normally only seeded once, when the user's progress row is first
   * created — if modules/lessons are added or reordered afterwards (e.g. via
   * the admin panel), those new lesson ids would otherwise be missing from
   * the map entirely and silently render as "locked" forever, even for the
   * very first lesson in the curriculum.
   *
   * Walks the lessons in order and, for any id missing from the map:
   *  - unlocks it if it's the first lesson overall, or if the lesson
   *    immediately before it is already 'done'
   *  - otherwise leaves it 'locked'
   * Existing entries ('unlocked' / 'done') are always preserved as-is.
   */
  private reconcileLessonStatus(
    order: string[],
    current: Record<string, LessonStatus>,
  ): { status: Record<string, LessonStatus>; changed: boolean } {
    const status: Record<string, LessonStatus> = { ...current };
    let changed = false;
    let prevDone = true; // sentinel: "nothing before the first lesson", i.e. first lesson unlocks freely

    for (const id of order) {
      if (status[id] === undefined) {
        status[id] = prevDone ? 'unlocked' : 'locked';
        changed = true;
      }
      prevDone = status[id] === 'done';
    }

    return { status, changed };
  }

  private async findOrCreate(userId: string): Promise<UserProgressEntity> {
    let entity = await this.repo.findOne({ where: { userId } });

    if (!entity) {
      try {
        entity = this.repo.create({
          userId,
          xp: 0,
          streak: 0,
          hearts: HEARTS_MAX,
          lessonStatus: await this.initialLessonStatus(),
          lastActiveDate: null,
        });
        entity = await this.repo.save(entity);
      } catch (err: any) {
        // Another concurrent request already created the row for this user —
        // just re-fetch it instead of crashing.
        if (err?.code === '23505') {
          entity = await this.repo.findOne({ where: { userId } });
        }
        if (!entity) throw err;
      }
    }

    // Reconcile in case lessons were added/reordered after this row existed.
    const order = await this.flatLessonIds();
    const { status, changed } = this.reconcileLessonStatus(order, entity.lessonStatus ?? {});
    if (changed) {
      entity.lessonStatus = status;
      entity = await this.repo.save(entity);
    }

    return entity;
  }

  async getProgress(userId: string): Promise<UserProgressEntity> {
    return this.findOrCreate(userId);
  }

  async resetProgress(userId: string): Promise<UserProgressEntity> {
    await this.repo.delete({ userId });
    return this.findOrCreate(userId);
  }

  async loseHeart(userId: string): Promise<UserProgressEntity> {
    const entity = await this.findOrCreate(userId);
    entity.hearts = Math.max(0, entity.hearts - 1);
    return this.repo.save(entity);
  }

  async refillHearts(userId: string): Promise<UserProgressEntity> {
    const entity = await this.findOrCreate(userId);
    entity.hearts = HEARTS_MAX;
    return this.repo.save(entity);
  }

  /**
   * Updates the streak based on when the user was last active, relative
   * to today:
   *  - already active today            -> unchanged (no double-count)
   *  - last active yesterday           -> streak + 1 (consecutive day)
   *  - last active before that / never -> streak resets to 1 (gap, or first day)
   */
  private applyStreak(entity: UserProgressEntity): void {
    const today = todayKey();
    if (entity.lastActiveDate === today) {
      return;
    }

    if (entity.lastActiveDate === yesterdayKey()) {
      entity.streak += 1;
    } else {
      entity.streak = 1;
    }
    entity.lastActiveDate = today;
  }

  async completeLesson(userId: string, lessonId: string, earnedXp: number): Promise<UserProgressEntity> {
    const entity = await this.findOrCreate(userId);
    const order = await this.flatLessonIds();
    if (!order.includes(lessonId)) return entity;

    entity.lessonStatus = { ...entity.lessonStatus, [lessonId]: 'done' };
    const idx = order.indexOf(lessonId);
    const nextId = order[idx + 1];
    if (nextId && entity.lessonStatus[nextId] === 'locked') {
      entity.lessonStatus = { ...entity.lessonStatus, [nextId]: 'unlocked' };
    }

    entity.xp += Math.max(0, earnedXp);
    entity.hearts = HEARTS_MAX;

    this.applyStreak(entity);

    return this.repo.save(entity);
  }

  async lessonsCompletedCount(userId: string): Promise<number> {
    const entity = await this.findOrCreate(userId);
    return Object.values(entity.lessonStatus).filter((s) => s === 'done').length;
  }

  /** NOTE: now async since lesson count comes from the database. Callers must `await` this. */
  async totalLessonsCount(): Promise<number> {
    return (await this.flatLessonIds()).length;
  }
}