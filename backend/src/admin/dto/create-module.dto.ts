import { IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateModuleDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @MinLength(1)
  name!: string;

  @IsInt()
  unit!: number;
}