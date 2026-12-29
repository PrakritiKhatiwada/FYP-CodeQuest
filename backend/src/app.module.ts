import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonsModule } from './lessons/lessons.module';
import { ProgressModule } from './progress/progress.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { ProfileModule } from './profile/profile.module';
import { QuestsModule } from './quests/quests.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { UserProgressEntity } from './progress/entities/user-progress.entity';
import { UserEntity } from './auth/entities/user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_NAME', 'codequest'),
        entities: [UserProgressEntity, UserEntity],
        // Fine for a demo app: auto-creates/updates tables from entities.
        // Swap for real migrations before running this in production.
        synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
        ssl: config.get<string>('DB_SSL') === 'true',
      }),
    }),
    AuthModule,
    ProgressModule,
    LessonsModule,
    LeaderboardModule,
    ProfileModule,
    QuestsModule,
    AdminModule,
  ],
})
export class AppModule {}
