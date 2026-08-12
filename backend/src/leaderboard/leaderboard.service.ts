import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { UserProgressEntity } from '../progress/entities/user-progress.entity';
import { PrismaService } from '../prisma/prisma.service';

const AVATARS = ['🦊', '🐼', '🐸', '🐨', '🦁', '🐯', '🐵', '🐰', '🐶', '🐱', '🐹', '🦉', '🐢', '🦄', '🐧'];

/** Deterministic avatar per user so the same person always gets the same emoji. */
function avatarFor(userId: string): string {
  const n = parseInt(userId, 10);
  return AVATARS[Number.isNaN(n) ? 0 : n % AVATARS.length];
}

/** Every 100 XP = 1 level, starting at level 1. Tweak the divisor to change the curve. */
function levelFor(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatar: string;
  xp: number;
  level: number;
  isYou: boolean;
}

@Injectable()
export class LeaderboardService {
  constructor(
    @InjectRepository(UserProgressEntity)
    private readonly progressRepo: Repository<UserProgressEntity>,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Real leaderboard built from actual registered users and their tracked
   * XP (user_progress.xp — currently an all-time total, not weekly).
   * Every user who has ever loaded their progress (i.e. has a user_progress
   * row) is eligible; brand-new users with 0 XP will simply rank last.
   */
  async getLeaderboard(userId: string, myName: string, limit = 10): Promise<LeaderboardEntry[]> {
    // Top N by XP.
    const top = await this.progressRepo.find({
      order: { xp: 'DESC' },
      take: limit,
    });

    const topIds = top.map((p) => parseInt(p.userId, 10)).filter((n) => !Number.isNaN(n));
    const users = topIds.length
      ? await this.prisma.user.findMany({
          where: { id: { in: topIds } },
          select: { id: true, name: true },
        })
      : [];
    const nameById = new Map(users.map((u) => [u.id, u.name]));

    let entries: LeaderboardEntry[] = top.map((p, i) => ({
      rank: i + 1,
      userId: p.userId,
      name: nameById.get(parseInt(p.userId, 10)) ?? 'Unknown',
      avatar: avatarFor(p.userId),
      xp: p.xp,
      level: levelFor(p.xp),
      isYou: p.userId === userId,
    }));

    // If the current user didn't make the top N, append them at the end
    // with their real rank (position among ALL tracked users), same as
    // the screenshot showed "you" at #11 below a top-10 cutoff.
    const alreadyIncluded = entries.some((e) => e.isYou);
    if (!alreadyIncluded) {
      const meEntity = await this.progressRepo.findOne({ where: { userId } });
      const myXp = meEntity?.xp ?? 0;
      const higherCount = await this.progressRepo.count({ where: { xp: MoreThan(myXp) } });

      entries = [
        ...entries,
        {
          rank: higherCount + 1,
          userId,
          name: myName,
          avatar: '🧑\u200d💻',
          xp: myXp,
          level: levelFor(myXp),
          isYou: true,
        },
      ];
    }

    return entries;
  }
}