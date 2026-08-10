import { Injectable } from '@nestjs/common';
import { ProgressService } from '../progress/progress.service';

interface MockPlayer {
  name: string;
  avatar: string;
  xp: number;
}

const MOCK_PLAYERS: MockPlayer[] = [
  { name: 'Ashish', avatar: '🦊', xp: 410 },
  { name: 'Prisha', avatar: '🐼', xp: 365 },
  { name: 'Rohan', avatar: '🐸', xp: 340 },
  { name: 'Mina', avatar: '🐨', xp: 298 },
  { name: 'Kabir', avatar: '🦁', xp: 255 },
  { name: 'Nisha', avatar: '🐯', xp: 210 },
  { name: 'Sujal', avatar: '🐵', xp: 180 },
  { name: 'Alina', avatar: '🐰', xp: 140 },
  { name: 'Bibek', avatar: '🐶', xp: 95 },
  { name: 'Sita', avatar: '🐱', xp: 60 },
];

@Injectable()
export class LeaderboardService {
  constructor(private readonly progressService: ProgressService) {}

  async getLeaderboard(userId: string, myName: string) {
    const me = await this.progressService.getProgress(userId);
    const players = [
      ...MOCK_PLAYERS.map((p) => ({ ...p, isYou: false })),
      { name: myName, avatar: '🧑\u200d💻', xp: me.xp, isYou: true },
    ].sort((a, b) => b.xp - a.xp);

    return players.map((p, i) => ({ rank: i + 1, ...p }));
  }
}
