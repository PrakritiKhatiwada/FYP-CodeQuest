import { Injectable } from '@nestjs/common';
import { ProgressService } from '../progress/progress.service';

@Injectable()
export class QuestsService {
  constructor(private readonly progressService: ProgressService) {}

  async getDailyQuests(userId: string) {
    const state = await this.progressService.getProgress(userId);
    const completedToday = state.lastActiveDate === new Date().toISOString().slice(0, 10);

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
    ];
  }
}
