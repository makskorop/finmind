import { RecurringExpenseCategory } from '@finmind/shared-types';
import {
  IsEnum,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateRecurringExpenseDto {
  @IsString()
  @MaxLength(120)
  name: string;

  @IsEnum(RecurringExpenseCategory)
  category: RecurringExpenseCategory;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  monthlyAmount: number;
}
