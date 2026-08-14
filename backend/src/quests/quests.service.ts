import { Injectable } from '@nestjs/common';
import { ProgressService } from '../progress/progress.service';

@Injectable()
export class QuestsService {
  constructor(private readonly progressService: ProgressService) {}

  async getDailyQuests(userId: string) {
    const state = await this.progressService.getProgress(userId);
    const completedToday = state.lastActiveDate === new Date().toISOString().slice(0, 10);
    const lessonsCompleted = await this.progressService.lessonsCompletedCount(userId);
    const totalLessons = await this.progressService.totalLessonsCount();

    return [
      {
        id: 'earn-20-xp',
        title: 'Earn 20 XP',
        icon: '⚡',
        target: 20,
        progress: Math.min(20, state.xp % 20 === 0 && state.xp > 0 ? 20 : state.xp % 20),
        reward: 5,
        completed: completedToday,
      },
      {
        id: 'complete-lesson',
        title: 'Complete 1 lesson',
        icon: '📘',
        target: 1,
        progress: completedToday ? 1 : 0,
        reward: 10,
        completed: completedToday,
      },
      {
        id: 'no-mistakes',
        title: 'Finish a lesson with full hearts',
        icon: '💯',
        target: 1,
        progress: state.hearts === 5 && completedToday ? 1 : 0,
        reward: 15,
        completed: state.hearts === 5 && completedToday,
      },
      {
        id: 'earn-50-xp',
        title: 'Earn 50 XP',
        icon: '⭐',
        target: 50,
        progress: Math.min(50, state.xp % 50 === 0 && state.xp > 0 ? 50 : state.xp % 50),
        reward: 20,
        completed: completedToday && state.xp % 50 === 0 && state.xp > 0,
      },
      {
        id: 'reach-3-day-streak',
        title: 'Reach a 3-day streak',
        icon: '🔥',
        target: 3,
        progress: Math.min(3, state.streak),
        reward: 12,
        completed: state.streak >= 3,
      },
      {
        id: 'reach-7-day-streak',
        title: 'Reach a 7-day streak',
        icon: '🏅',
        target: 7,
        progress: Math.min(7, state.streak),
        reward: 25,
        completed: state.streak >= 7,
      },
      {
        id: 'complete-5-lessons-total',
        title: 'Complete 5 lessons overall',
        icon: '📚',
        target: 5,
        progress: Math.min(5, lessonsCompleted),
        reward: 15,
        completed: lessonsCompleted >= 5,
      },
      {
        id: 'finish-all-lessons',
        title: 'Finish every lesson in the course',
        icon: '🎓',
        target: totalLessons,
        progress: Math.min(totalLessons, lessonsCompleted),
        reward: 50,
        completed: lessonsCompleted >= totalLessons,
      },
    ];
  }
}