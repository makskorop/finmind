import { Injectable } from '@nestjs/common';
import type {
  BehavioralInsightsAdapter,
  InsightContext,
} from './insights.adapter';

@Injectable()
export class RuleBasedInsightsAdapter implements BehavioralInsightsAdapter {
  async getTip(context: InsightContext): Promise<string> {
    const { budget, willpowerCanceledCount, dailyLimitHours, velocity7DayHours } =
      context;

    if (willpowerCanceledCount >= 3) {
      return 'Your mindful waiting is paying off — keep using the cooling-off window before big purchases.';
    }

    if (
      budget.velocity7Day > 0 &&
      budget.dailySafeToSpendLimit > 0 &&
      budget.velocity7Day < budget.dailySafeToSpendLimit * 0.7
    ) {
      return `Your 7-day spending pace (${velocity7DayHours.toFixed(1)}h/day) is below today's safe limit (${dailyLimitHours.toFixed(1)}h). Staying steady builds runway for the rest of the month.`;
    }

    if (budget.projectedEndOfMonthBalance > budget.availableFreeBudget * 0.5) {
      return 'Your projected month-end balance looks healthy. Consider moving a small surplus toward your savings goal.';
    }

    if (budget.todayProgressRatio < 0.5 && budget.dailySafeToSpendLimit > 0) {
      return "You're under today's safe-to-spend pace. Unspent allowance automatically boosts your limits on upcoming days.";
    }

    return 'Track expenses as they happen so your daily safe-to-spend limit stays accurate through the month.';
  }
}
