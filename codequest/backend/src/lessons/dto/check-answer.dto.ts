import { IsInt, IsOptional, IsString } from 'class-validator';

export class CheckAnswerDto {
  @IsOptional()
  @IsInt()
  selected?: number;

  @IsOptional()
  @IsString()
  textAnswer?: string;
}
