import { IsIn, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateQuestionDto {
  @IsString()
  @MinLength(1)
  lessonId: string;

  @IsIn(['mcq', 'fill', 'code'])
  type: 'mcq' | 'fill' | 'code';

  @IsString()
  @MinLength(1)
  prompt: string;

  @IsOptional()
  @IsString()
  code?: string;

  // mcq: string[] of options
  @IsOptional()
  options?: string[];

  // mcq: index (number) of the correct option. fill: expected string answer.
  @IsOptional()
  answer?: number | string;

  // code: a regex pattern the submitted answer must match
  @IsOptional()
  @IsString()
  pattern?: string;

  @IsOptional()
  @IsString()
  hint?: string;

  @IsOptional()
  @IsString()
  placeholder?: string;

  @IsOptional()
  @IsInt()
  order?: number;
}
