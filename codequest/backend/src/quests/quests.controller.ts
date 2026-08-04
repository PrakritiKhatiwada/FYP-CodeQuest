import { Controller, Get, UseGuards } from '@nestjs/common';
import { QuestsService } from './quests.service';
import { UserId } from '../common/user-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('quests')
@UseGuards(JwtAuthGuard)
export class QuestsController {
  constructor(private readonly questsService: QuestsService) {}

  @Get()
  get(@UserId() userId: string) {
    return this.questsService.getDailyQuests(userId);
  }
}
