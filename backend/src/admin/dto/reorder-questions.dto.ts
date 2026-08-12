import { ArrayNotEmpty, ArrayUnique, IsArray, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class ReorderQuestionsDto {
  @IsString()
  @IsNotEmpty()
  lessonId: string;

  // Full, exact set of question ids for this lesson, in the new order.
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  orderedIds: number[];
}