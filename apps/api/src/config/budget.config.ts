import { registerAs } from '@nestjs/config';
import { BUDGET_DEFAULTS } from '@finmind/shared-types';

export const budgetConfig = registerAs('budget', () => ({
  criticalReserve: parseFloat(
    process.env.BUDGET_CRITICAL_RESERVE ??
      String(BUDGET_DEFAULTS.CRITICAL_RESERVE),
  ),
  minSafetyReserve: parseFloat(
    process.env.BUDGET_MIN_SAFETY_RESERVE ??
      String(BUDGET_DEFAULTS.MIN_SAFETY_RESERVE),
  ),
}));
