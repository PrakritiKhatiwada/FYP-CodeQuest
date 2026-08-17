import { Column, Entity, PrimaryColumn } from 'typeorm';
import { LessonStatus } from '../../common/types';

@Entity({ name: 'user_progress' })
export class UserProgressEntity {
  @PrimaryColumn({ type: 'varchar', length: 128 })
  userId!: string;

  @Column({ type: 'int', default: 0 })
  xp!: number;

  @Column({ type: 'int', default: 0 })
  streak!: number;

  @Column({ type: 'int', default: 5 })
  hearts!: number;

  @Column({ type: 'jsonb', default: {} })
  lessonStatus!: Record<string, LessonStatus>;

  @Column({ type: 'varchar', length: 10, nullable: true })
  lastActiveDate!: string | null;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  joinedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastHeartLostAt!: Date | null;
}