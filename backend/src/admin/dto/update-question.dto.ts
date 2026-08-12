import { IsIn, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateQuestionDto {
  @IsOptional()
  @IsIn(['mcq', 'multi', 'fill', 'code'])
  type?: 'mcq' | 'multi' | 'fill' | 'code';

  @IsOptional()
  @IsString()
  @MinLength(1)
  prompt?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  options?: string[];

  // number: mcq answer index. number[]: multi-select correct indices. string: fill-in-the-blank answer.
  @IsOptional()
  answer?: number | number[] | string;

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