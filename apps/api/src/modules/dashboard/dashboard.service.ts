import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import {
  BUDGET_DEFAULTS,
  CASH_FLOW_STATUS,
  INSIGHT_SOURCE,
  TransactionType,
  WishlistStatus,
  computeBudgetEngine,
  getMonthEnd,
  getMonthStart,
  getRemainingDaysInMonth,
  getSevenDayWindowStart,
  sumRecurringExpenses,
  todayIsoDate,
  type DashboardSnapshot,
} from '@finmind/shared-types';
import { Repository } from 'typeorm';
import { toTransaction } from '../../common/mappers/entity.mapper';
import {
  divideToDecimalString,
  parseDecimal,
  toDecimalString,
} from '../../common/utils/decimal.util';
import { Transaction } from '../../entities/transaction.entity';
import { WishlistItem } from '../../entities/wishlist-item.entity';
import { RecurringExpensesService } from '../recurring-expenses/recurring-expenses.service';
import { UsersService } from '../users/users.service';
import { BEHAVIORAL_INSIGHTS_ADAPTER, type BehavioralInsightsAdapter } from './insights/insights.adapter';

interface TransactionAggregates {
  monthSpend: number;
  sevenDaySpend: number;
  todaySpend: number;
}

interface WillpowerAggregates {
  totalMoney: number;
  totalHours: number;
  count: number;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    @InjectRepository(WishlistItem)
    private readonly wishlistRepository: Repository<WishlistItem>,
    private readonly usersService: UsersService,
    private readonly recurringExpensesService: RecurringExpensesService,
    private readonly configService: ConfigService,
    @Inject(BEHAVIORAL_INSIGHTS_ADAPTER)
    private readonly insightsAdapter: BehavioralInsightsAdapter,
  ) {}

  async getSnapshot(userId: string): Promise<DashboardSnapshot> {
    const today = todayIsoDate();
    const monthStart = getMonthStart(today);
    const sevenDayStart = getSevenDayWindowStart(today);
    const rangeStart = monthStart <= sevenDayStart ? monthStart : sevenDayStart;

    const [user, recurringExpenses, aggregates, willpower, recentTransactions] =
      await Promise.all([
        this.usersService.findById(userId),
        this.recurringExpensesService.findAll(userId),
        this.fetchTransactionAggregates(
          userId,
          monthStart,
          sevenDayStart,
          today,
          rangeStart,
        ),
        this.fetchWillpowerAggregates(userId),
        this.fetchRecentTransactions(userId),
      ]);

    const hourlyRate = parseDecimal(user.hourlyRate);
    const criticalReserve =
      this.configService.get<number>('budget.criticalReserve') ??
      BUDGET_DEFAULTS.CRITICAL_RESERVE;
    const minSafetyReserve =
      this.configService.get<number>('budget.minSafetyReserve') ??
      BUDGET_DEFAULTS.MIN_SAFETY_RESERVE;

    const totalRecurring = sumRecurringExpenses(
      recurringExpenses.map((e) => ({
        monthlyAmount: parseDecimal(e.monthlyAmount),
      })),
    );

    const budget = computeBudgetEngine({
      monthlyIncome: parseDecimal(user.monthlyIncome),
      savingsGoal: parseDecimal(user.savingsGoal),
      totalRecurringMonthly: totalRecurring,
      monthStandardSpend: aggregates.monthSpend,
      sevenDayStandardSpend: aggregates.sevenDaySpend,
      todayStandardSpend: aggregates.todaySpend,
      remainingDaysInMonth: getRemainingDaysInMonth(today),
      criticalReserveThreshold: criticalReserve,
      minSafetyReserve,
    });

    const dailyLimitHours = this.moneyToHours(
      budget.dailySafeToSpendLimit,
      hourlyRate,
    );
    const todaySpentHours = this.moneyToHours(
      aggregates.todaySpend,
      hourlyRate,
    );
    const velocity7DayHours = this.moneyToHours(budget.velocity7Day, hourlyRate);
    const emergencyLimitHours = this.moneyToHours(
      budget.emergencyDailyLimit,
      hourlyRate,
    );

    const cashFlowStatus = budget.isCashFlowAtRisk
      ? CASH_FLOW_STATUS.AT_RISK
      : CASH_FLOW_STATUS.SECURE;

    const insightMessage =
      cashFlowStatus === CASH_FLOW_STATUS.SECURE
        ? await this.insightsAdapter.getTip({
            budget,
            willpowerCanceledCount: willpower.count,
            willpowerTotalSavedMoney: toDecimalString(willpower.totalMoney),
            dailyLimitHours: parseDecimal(dailyLimitHours),
            velocity7DayHours: parseDecimal(velocity7DayHours),
            upcomingFixedExpenses: recurringExpenses.map((e) => ({
              name: e.name,
              monthlyAmount: e.monthlyAmount,
            })),
          })
        : undefined;

    return {
      safeToSpend: {
        dailyLimitMoney: toDecimalString(budget.dailySafeToSpendLimit),
        dailyLimitHours,
        todaySpentMoney: toDecimalString(aggregates.todaySpend),
        todaySpentHours,
        progressPercent: Math.round(budget.todayProgressRatio * 100),
        currency: BUDGET_DEFAULTS.CURRENCY,
      },
      cashFlow: {
        status: cashFlowStatus,
        projectedBalance: toDecimalString(budget.projectedEndOfMonthBalance),
        velocity7DayMoney: toDecimalString(budget.velocity7Day),
        velocity7DayHours,
        remainingDaysInMonth: getRemainingDaysInMonth(today),
        monthEndDate: getMonthEnd(today),
        ...(budget.isCashFlowAtRisk
          ? {
              alert: {
                projectedDeficit: toDecimalString(budget.projectedDeficit),
                emergencyDailyLimitMoney: toDecimalString(
                  budget.emergencyDailyLimit,
                ),
                emergencyDailyLimitHours: emergencyLimitHours,
              },
            }
          : {
              insight: {
                source: INSIGHT_SOURCE.RULES,
                message: insightMessage ?? '',
              },
            }),
      },
      willpowerWins: {
        totalSavedMoney: toDecimalString(willpower.totalMoney),
        totalSavedHours: toDecimalString(willpower.totalHours),
        canceledCount: willpower.count,
      },
      recentTransactions,
    };
  }

  private async fetchTransactionAggregates(
    userId: string,
    monthStart: string,
    sevenDayStart: string,
    today: string,
    rangeStart: string,
  ): Promise<TransactionAggregates> {
    const raw = await this.transactionsRepository
      .createQueryBuilder('t')
      .select(
        `COALESCE(SUM(CASE WHEN t.type = :expenseType AND t."isForceMajeure" = false AND t.date >= :monthStart AND t.date <= :today THEN CAST(t.amount AS numeric) ELSE 0 END), 0)`,
        'monthSpend',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN t.type = :expenseType AND t."isForceMajeure" = false AND t.date >= :sevenDayStart AND t.date <= :today THEN CAST(t.amount AS numeric) ELSE 0 END), 0)`,
        'sevenDaySpend',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN t.type = :expenseType AND t."isForceMajeure" = false AND t.date = :today THEN CAST(t.amount AS numeric) ELSE 0 END), 0)`,
        'todaySpend',
      )
      .where('t.userId = :userId', { userId })
      .andWhere('t.date >= :rangeStart', { rangeStart })
      .andWhere('t.date <= :today', { today })
      .setParameter('expenseType', TransactionType.EXPENSE)
      .setParameter('monthStart', monthStart)
      .setParameter('sevenDayStart', sevenDayStart)
      .setParameter('today', today)
      .getRawOne<{
        monthSpend: string;
        sevenDaySpend: string;
        todaySpend: string;
      }>();

    return {
      monthSpend: parseDecimal(raw?.monthSpend ?? '0'),
      sevenDaySpend: parseDecimal(raw?.sevenDaySpend ?? '0'),
      todaySpend: parseDecimal(raw?.todaySpend ?? '0'),
    };
  }

  private async fetchWillpowerAggregates(
    userId: string,
  ): Promise<WillpowerAggregates> {
    const raw = await this.wishlistRepository
      .createQueryBuilder('w')
      .select('COALESCE(SUM(CAST(w.price AS numeric)), 0)', 'totalMoney')
      .addSelect(
        'COALESCE(SUM(CAST(w."hoursRequired" AS numeric)), 0)',
        'totalHours',
      )
      .addSelect('COUNT(*)', 'count')
      .where('w.userId = :userId', { userId })
      .andWhere('w.status = :status', { status: WishlistStatus.CANCELED })
      .getRawOne<{ totalMoney: string; totalHours: string; count: string }>();

    return {
      totalMoney: parseDecimal(raw?.totalMoney ?? '0'),
      totalHours: parseDecimal(raw?.totalHours ?? '0'),
      count: parseInt(raw?.count ?? '0', 10),
    };
  }

  private async fetchRecentTransactions(userId: string) {
    const items = await this.transactionsRepository.find({
      where: { userId },
      order: { date: 'DESC', createdAt: 'DESC' },
      take: 2,
    });
    return items.map(toTransaction);
  }

  private moneyToHours(amount: number, hourlyRate: number): string {
    if (hourlyRate <= 0) {
      return '0.00';
    }
    return divideToDecimalString(amount, hourlyRate) ?? '0.00';
  }
}
