/**
 * Pure onboarding calculation helpers.
 * Framework-free — safe to use in both the web app and the API.
 */

export function computeHourlyRate(
  monthlyIncome: number,
  workDaysPerMonth: number,
  hoursPerDay: number,
): number {
  const divisor = workDaysPerMonth * hoursPerDay;
  if (divisor <= 0) {
    return 0;
  }
  return monthlyIncome / divisor;
}

export function sumRecurringExpenses(
  expenses: { monthlyAmount: number }[],
): number {
  return expenses.reduce((total, e) => total + e.monthlyAmount, 0);
}

export function maxAllowedSavings(
  monthlyIncome: number,
  totalFixed: number,
): number {
  return Math.max(0, monthlyIncome - totalFixed);
}
