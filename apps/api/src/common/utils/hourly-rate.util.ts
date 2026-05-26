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
