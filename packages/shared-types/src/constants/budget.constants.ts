export const BUDGET_DEFAULTS = {
  CRITICAL_RESERVE: 0,
  MIN_SAFETY_RESERVE: 0,
  CURRENCY: 'UAH',
  VELOCITY_WINDOW_DAYS: 7,
} as const;

export type BudgetCurrency = (typeof BUDGET_DEFAULTS)['CURRENCY'];
