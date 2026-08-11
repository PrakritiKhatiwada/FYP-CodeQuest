import { Injectable } from '@nestjs/common';
import { ProgressService } from '../progress/progress.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProfileService {
  constructor(
    private readonly progressService: ProgressService,
    private readonly prisma: PrismaService,
  ) {}

  async getProfile(userId: string, name: string, email: string) {
    const state = await this.progressService.getProgress(userId);
    const completed = await this.progressService.lessonsCompletedCount(userId);
    const total = await this.progressService.totalLessonsCount();

    const modules = await this.prisma.module.findMany({
      include: { lessons: { select: { id: true } } },
      orderBy: { unit: 'asc' },
    });

    const moduleProgress = modules.map((mod) => {
      const done = mod.lessons.filter((l) => state.lessonStatus[l.id] === 'done').length;
      return { id: mod.id, name: mod.name, unit: mod.unit, done, total: mod.lessons.length };
    });

    const achievements = [
      { id: 'first-lesson', title: 'First Steps', description: 'Complete your first lesson', unlocked: completed >= 1, icon: '🌱' },
      { id: 'five-lessons', title: 'On a Roll', description: 'Complete 5 lessons', unlocked: completed >= 5, icon: '🔥' },
      { id: 'ten-lessons', title: 'Halfway Hero', description: 'Complete 10 lessons', unlocked: completed >= 10, icon: '⭐' },
      { id: 'all-lessons', title: 'CodeQuest Master', description: 'Complete every lesson', unlocked: completed >= total, icon: '🏆' },
      { id: 'streak-3', title: 'Consistent', description: 'Reach a 3-day streak', unlocked: state.streak >= 3, icon: '🔥' },
      { id: 'xp-100', title: 'Century Club', description: 'Earn 100 XP', unlocked: state.xp >= 100, icon: '💎' },
    ];

    return {
      userId,
      name,
      email,
      xp: state.xp,
      streak: state.streak,
      hearts: state.hearts,
      joinedAt: state.joinedAt,
      lessonsCompleted: completed,
      totalLessons: total,
      moduleProgress,
      achievements,
    };
  }
}