import { IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateQuestionDto {
  @IsString()
  lessonId: string;

  @IsString()
  type: string;

  @IsString()
  @MinLength(1)
  prompt: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  options?: any;

  @IsOptional()
  answer?: any;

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