import type { CreateRecurringExpensePayload } from './recurring-expense.payloads';

export interface CompleteOnboardingPayload {
  monthlyIncome: number;
  savingsGoal: number;
  hourlyRate?: number;
  workDaysPerMonth?: number;
  hoursPerDay?: number;
  recurringExpenses: CreateRecurringExpensePayload[];
}
