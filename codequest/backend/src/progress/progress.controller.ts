import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { UserId } from '../common/user-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get()
  get(@UserId() userId: string) {
    return this.progressService.getProgress(userId);
  }

  @Post('complete-lesson')
  completeLesson(@UserId() userId: string, @Body() dto: CompleteLessonDto) {
    return this.progressService.completeLesson(userId, dto.lessonId, dto.earnedXp);
  }

  @Post('lose-heart')
  loseHeart(@UserId() userId: string) {
    return this.progressService.loseHeart(userId);
  }

  @Post('refill-hearts')
  refillHearts(@UserId() userId: string) {
    return this.progressService.refillHearts(userId);
  }

  @Post('reset')
  reset(@UserId() userId: string) {
    return this.progressService.resetProgress(userId);
  }
}
