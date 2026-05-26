import type { RecurringExpenseCategory } from '../enums/recurring-expense-category.enum';

export interface RecurringExpense {
  id: string;
  userId: string;
  name: string;
  category: RecurringExpenseCategory;
  monthlyAmount: string;
  createdAt: string;
}
