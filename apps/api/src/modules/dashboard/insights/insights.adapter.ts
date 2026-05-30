import type { BudgetEngineResult } from '@finmind/shared-types';

export interface InsightContext {
  budget: BudgetEngineResult;
  willpowerCanceledCount: number;
  willpowerTotalSavedMoney: string;
  dailyLimitHours: number;
  velocity7DayHours: number;
  upcomingFixedExpenses: { name: string; monthlyAmount: string }[];
}

export const BEHAVIORAL_INSIGHTS_ADAPTER = 'BEHAVIORAL_INSIGHTS_ADAPTER';

export interface BehavioralInsightsAdapter {
  getTip(context: InsightContext): Promise<string>;
}
