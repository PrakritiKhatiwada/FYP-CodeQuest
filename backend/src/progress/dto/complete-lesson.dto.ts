import { IsInt, IsString, Min } from 'class-validator';

export class CompleteLessonDto {
  @IsString()
  lessonId: string;

  @IsInt()
  @Min(0)
  earnedXp: number;
}
