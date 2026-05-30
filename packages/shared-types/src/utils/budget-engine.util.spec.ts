import {
  computeAvailableFreeBudget,
  computeBudgetEngine,
  computeDailySafeToSpendLimit,
  computeProjectedEndOfMonthBalance,
  isCashFlowAtRisk,
} from './budget-engine.util';

describe('budget-engine.util', () => {
  const baseInput = {
    monthlyIncome: 10000,
    savingsGoal: 1000,
    totalRecurringMonthly: 4000,
    monthStandardSpend: 0,
    sevenDayStandardSpend: 0,
    todayStandardSpend: 0,
    remainingDaysInMonth: 10,
    criticalReserveThreshold: 0,
    minSafetyReserve: 500,
  };

  it('computes base monthly budget as income minus fixed and savings', () => {
    const result = computeBudgetEngine(baseInput);
    expect(result.baseMonthlyBudget).toBe(5000);
  });

  it('self-balances: underspend increases future daily limit via available pool', () => {
    const afterUnderspend = computeBudgetEngine({
      ...baseInput,
      monthStandardSpend: 1000,
      remainingDaysInMonth: 5,
    });
    const available = computeAvailableFreeBudget(5000, 1000);
    expect(afterUnderspend.availableFreeBudget).toBe(available);
    expect(afterUnderspend.dailySafeToSpendLimit).toBe(800);
  });

  it('self-balances: overspend reduces daily limit', () => {
    const afterOverspend = computeBudgetEngine({
      ...baseInput,
      monthStandardSpend: 4500,
      remainingDaysInMonth: 10,
    });
    expect(afterOverspend.availableFreeBudget).toBe(500);
    expect(afterOverspend.dailySafeToSpendLimit).toBe(50);
  });

  it('excludes force majeure from spend via zero month spend input', () => {
    const withFmExcluded = computeBudgetEngine({
      ...baseInput,
      monthStandardSpend: 0,
    });
    expect(withFmExcluded.availableFreeBudget).toBe(5000);
  });

  it('computes velocity and projected balance', () => {
    const result = computeBudgetEngine({
      ...baseInput,
      sevenDayStandardSpend: 700,
      remainingDaysInMonth: 10,
    });
    expect(result.velocity7Day).toBe(100);
    expect(result.projectedEndOfMonthBalance).toBe(
      computeProjectedEndOfMonthBalance(5000, 100, 10),
    );
    expect(result.projectedEndOfMonthBalance).toBe(4000);
  });

  it('flags cash-flow risk when projected balance is negative', () => {
    const result = computeBudgetEngine({
      ...baseInput,
      sevenDayStandardSpend: 4200,
      remainingDaysInMonth: 10,
    });
    expect(result.isCashFlowAtRisk).toBe(true);
    expect(result.projectedDeficit).toBe(1000);
    expect(isCashFlowAtRisk(result.projectedEndOfMonthBalance, 0)).toBe(true);
  });

  it('flags cash-flow risk when below critical reserve threshold', () => {
    const projected = 200;
    expect(isCashFlowAtRisk(projected, 500)).toBe(true);
  });

  it('computes emergency daily limit with safety reserve', () => {
    const result = computeBudgetEngine(baseInput);
    expect(result.emergencyDailyLimit).toBe(450);
  });

  it('handles last day of month with remainingDays = 1', () => {
    const limit = computeDailySafeToSpendLimit(500, 1);
    expect(limit).toBe(500);
  });

  it('computes today progress ratio with overflow when over limit', () => {
    const result = computeBudgetEngine({
      ...baseInput,
      todayStandardSpend: 600,
      remainingDaysInMonth: 10,
    });
    expect(result.todayProgressRatio).toBeGreaterThan(1);
  });

  it('computes today progress ratio as over limit (ratio > 1) when daily limit is zero or negative and spend is positive', () => {
    const result1 = computeBudgetEngine({
      ...baseInput,
      monthlyIncome: 4000, // availableFreeBudget becomes -1000, so dailySafeToSpendLimit <= 0
      todayStandardSpend: 100,
      remainingDaysInMonth: 10,
    });
    const result2 = computeBudgetEngine({
      ...baseInput,
      monthlyIncome: 4000,
      todayStandardSpend: 200,
      remainingDaysInMonth: 10,
    });
    expect(result1.todayProgressRatio).toBeGreaterThan(1);
    expect(result2.todayProgressRatio).toBeGreaterThan(result1.todayProgressRatio);
  });
});
