import { IsIn, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateQuestionDto {
  @IsOptional()
  @IsIn(['mcq', 'fill', 'code'])
  type?: 'mcq' | 'fill' | 'code';

  @IsOptional()
  @IsString()
  @MinLength(1)
  prompt?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  options?: string[];

  @IsOptional()
  answer?: number | string;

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
