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

  private async findOrCreate(userId: string): Promise<UserProgressEntity> {
    let entity = await this.repo.findOne({ where: { userId } });
    if (entity) return entity;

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
      return entity;
    } catch (err: any) {
      // Another concurrent request already created the row for this user —
      // just re-fetch it instead of crashing.
      if (err?.code === '23505') {
        const existing = await this.repo.findOne({ where: { userId } });
        if (existing) return existing;
      }
      throw err;
    }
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

    const today = todayKey();
    if (entity.lastActiveDate !== today) {
      entity.streak += 1;
      entity.lastActiveDate = today;
    }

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