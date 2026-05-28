import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { CreateRecurringExpenseDto } from '../../recurring-expenses/dto/create-recurring-expense.dto';

export class CompleteOnboardingDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  monthlyIncome: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  savingsGoal: number;

  @ValidateIf((o: CompleteOnboardingDto) => !o.workDaysPerMonth)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  hourlyRate?: number;

  @ValidateIf((o: CompleteOnboardingDto) => !o.hourlyRate)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(31)
  workDaysPerMonth?: number;

  @ValidateIf((o: CompleteOnboardingDto) => !o.hourlyRate)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(24)
  hoursPerDay?: number;

  @IsArray()
  @ArrayMinSize(0)
  @ValidateNested({ each: true })
  @Type(() => CreateRecurringExpenseDto)
  recurringExpenses: CreateRecurringExpenseDto[];
}
