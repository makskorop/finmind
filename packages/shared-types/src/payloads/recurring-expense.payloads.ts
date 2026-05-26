import type { RecurringExpenseCategory } from '../enums/recurring-expense-category.enum';

export interface CreateRecurringExpensePayload {
  name: string;
  category: RecurringExpenseCategory;
  monthlyAmount: number;
}

export interface UpdateRecurringExpensePayload {
  name?: string;
  category?: RecurringExpenseCategory;
  monthlyAmount?: number;
}
