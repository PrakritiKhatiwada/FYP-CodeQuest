import { ArrayNotEmpty, ArrayUnique, IsArray, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class ReorderQuestionsDto {
  @IsString()
  @IsNotEmpty()
  lessonId!: string;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  orderedIds!: number[];
}