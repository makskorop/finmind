import type { BudgetCurrency } from '../constants/budget.constants';
import type { Transaction } from '../models/transaction.model';

export const CASH_FLOW_STATUS = {
  SECURE: 'secure',
  AT_RISK: 'at_risk',
} as const;

export type CashFlowStatus =
  (typeof CASH_FLOW_STATUS)[keyof typeof CASH_FLOW_STATUS];

export const INSIGHT_SOURCE = {
  RULES: 'rules',
  LLM: 'llm',
} as const;

export type InsightSource = (typeof INSIGHT_SOURCE)[keyof typeof INSIGHT_SOURCE];

export interface SafeToSpendWidget {
  dailyLimitMoney: string;
  dailyLimitHours: string;
  todaySpentMoney: string;
  todaySpentHours: string;
  progressPercent: number;
  currency: BudgetCurrency;
}

export interface CashFlowAlert {
  projectedDeficit: string;
  emergencyDailyLimitMoney: string;
  emergencyDailyLimitHours: string;
}

export interface BehavioralInsight {
  source: InsightSource;
  message: string;
}

export interface CashFlowInsight {
  status: CashFlowStatus;
  projectedBalance: string;
  velocity7DayMoney: string;
  velocity7DayHours: string;
  remainingDaysInMonth: number;
  monthEndDate: string;
  alert?: CashFlowAlert;
  insight?: BehavioralInsight;
}

export interface WillpowerWins {
  totalSavedMoney: string;
  totalSavedHours: string;
  canceledCount: number;
}

export interface DashboardSnapshot {
  safeToSpend: SafeToSpendWidget;
  cashFlow: CashFlowInsight;
  willpowerWins: WillpowerWins;
  recentTransactions: Transaction[];
}

/** @deprecated Use SafeToSpendWidget inside DashboardSnapshot */
export interface SafeToSpendLimit {
  dailyLimit: string;
  remainingToday: string;
  currency: string;
}
