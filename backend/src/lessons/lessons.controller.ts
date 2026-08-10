import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { CheckAnswerDto } from './dto/check-answer.dto';
import { UserId } from '../common/user-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get('modules')
  async getModules(@UserId() userId: string) {
    return this.lessonsService.getPublicModules(userId);
  }

  @Get('meta')
  getMeta() {
    return this.lessonsService.getMeta();
  }

  @Get('lessons/:lessonId')
  async getLesson(@Param('lessonId') lessonId: string) {
    return this.lessonsService.getLessonForPlay(lessonId);
  }

  @Post('lessons/:lessonId/check/:questionIndex')
  async checkAnswer(
    @Param('lessonId') lessonId: string,
    @Param('questionIndex', ParseIntPipe) questionIndex: number,
    @Body() dto: CheckAnswerDto,
  ) {
    return this.lessonsService.checkAnswer(lessonId, questionIndex, dto.selected, dto.textAnswer);
  }
}
