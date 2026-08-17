import {
  IsOptional,
  IsString,
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

// Custom validator: accepts either a single integer (mcq) or a non-empty array of integers (multi)
function IsIntOrIntArray(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isIntOrIntArray',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (value === undefined) return true;
          if (Number.isInteger(value)) return true;
          if (Array.isArray(value) && value.length > 0) {
            return value.every((v) => Number.isInteger(v));
          }
          return false;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must be an integer or a non-empty array of integers`;
        },
      },
    });
  };
}

export class CheckAnswerDto {
  @IsOptional()
  @IsIntOrIntArray()
  selected?: number | number[];

  @IsOptional()
  @IsString()
  textAnswer?: string;
}