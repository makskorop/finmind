import { getRemainingDaysInMonth } from './budget-date.util';

export interface BudgetEngineInput {
  monthlyIncome: number;
  savingsGoal: number;
  totalRecurringMonthly: number;
  monthStandardSpend: number;
  sevenDayStandardSpend: number;
  todayStandardSpend: number;
  remainingDaysInMonth: number;
  criticalReserveThreshold: number;
  minSafetyReserve: number;
}

export interface BudgetEngineResult {
  baseMonthlyBudget: number;
  availableFreeBudget: number;
  dailySafeToSpendLimit: number;
  velocity7Day: number;
  projectedEndOfMonthBalance: number;
  isCashFlowAtRisk: boolean;
  projectedDeficit: number;
  emergencyDailyLimit: number;
  todayProgressRatio: number;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeBaseMonthlyBudget(
  monthlyIncome: number,
  totalRecurringMonthly: number,
  savingsGoal: number,
): number {
  return roundMoney(monthlyIncome - totalRecurringMonthly - savingsGoal);
}

export function computeAvailableFreeBudget(
  baseMonthlyBudget: number,
  monthStandardSpend: number,
): number {
  return roundMoney(baseMonthlyBudget - monthStandardSpend);
}

export function computeDailySafeToSpendLimit(
  availableFreeBudget: number,
  remainingDaysInMonth: number,
): number {
  if (remainingDaysInMonth <= 0) {
    return 0;
  }
  return roundMoney(availableFreeBudget / remainingDaysInMonth);
}

export function computeVelocity7Day(sevenDayStandardSpend: number): number {
  return roundMoney(sevenDayStandardSpend / 7);
}

export function computeProjectedEndOfMonthBalance(
  availableFreeBudget: number,
  velocity7Day: number,
  remainingDaysInMonth: number,
): number {
  return roundMoney(availableFreeBudget - velocity7Day * remainingDaysInMonth);
}

export function computeProjectedDeficit(projectedEndOfMonthBalance: number): number {
  return roundMoney(Math.abs(Math.min(0, projectedEndOfMonthBalance)));
}

export function computeEmergencyDailyLimit(
  availableFreeBudget: number,
  minSafetyReserve: number,
  remainingDaysInMonth: number,
): number {
  if (remainingDaysInMonth <= 0) {
    return 0;
  }
  const adjusted = availableFreeBudget - minSafetyReserve;
  return roundMoney(adjusted / remainingDaysInMonth);
}

export function isCashFlowAtRisk(
  projectedEndOfMonthBalance: number,
  criticalReserveThreshold: number,
): boolean {
  return (
    projectedEndOfMonthBalance < 0 ||
    projectedEndOfMonthBalance < criticalReserveThreshold
  );
}

export function computeTodayProgressRatio(
  todayStandardSpend: number,
  availableFreeBudget: number,
  remainingDaysInMonth: number,
): number {
  const limitBeforeToday = (availableFreeBudget + todayStandardSpend) / remainingDaysInMonth;
  if (limitBeforeToday <= 0) {
    return todayStandardSpend > 0 ? 2 + todayStandardSpend / 100 : 0;
  }
  return todayStandardSpend / limitBeforeToday;
}

export function computeBudgetEngine(input: BudgetEngineInput): BudgetEngineResult {
  const baseMonthlyBudget = computeBaseMonthlyBudget(
    input.monthlyIncome,
    input.totalRecurringMonthly,
    input.savingsGoal,
  );
  const availableFreeBudget = computeAvailableFreeBudget(
    baseMonthlyBudget,
    input.monthStandardSpend,
  );
  const dailySafeToSpendLimit = computeDailySafeToSpendLimit(
    availableFreeBudget,
    input.remainingDaysInMonth,
  );
  const velocity7Day = computeVelocity7Day(input.sevenDayStandardSpend);
  const projectedEndOfMonthBalance = computeProjectedEndOfMonthBalance(
    availableFreeBudget,
    velocity7Day,
    input.remainingDaysInMonth,
  );
  const cashFlowAtRisk = isCashFlowAtRisk(
    projectedEndOfMonthBalance,
    input.criticalReserveThreshold,
  );
  const projectedDeficit = computeProjectedDeficit(projectedEndOfMonthBalance);
  const emergencyDailyLimit = computeEmergencyDailyLimit(
    availableFreeBudget,
    input.minSafetyReserve,
    input.remainingDaysInMonth,
  );
  const todayProgressRatio = computeTodayProgressRatio(
    input.todayStandardSpend,
    availableFreeBudget,
    input.remainingDaysInMonth,
  );

  return {
    baseMonthlyBudget,
    availableFreeBudget,
    dailySafeToSpendLimit,
    velocity7Day,
    projectedEndOfMonthBalance,
    isCashFlowAtRisk: cashFlowAtRisk,
    projectedDeficit,
    emergencyDailyLimit,
    todayProgressRatio,
  };
}

export function buildBudgetEngineInput(
  params: Omit<BudgetEngineInput, 'remainingDaysInMonth'> & { referenceDate: string },
): BudgetEngineInput {
  return {
    ...params,
    remainingDaysInMonth: getRemainingDaysInMonth(params.referenceDate),
  };
}
