import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CASH_FLOW_STATUS, INSIGHT_SOURCE } from '@finmind/shared-types';
import { Transaction } from '../../entities/transaction.entity';
import { WishlistItem } from '../../entities/wishlist-item.entity';
import { RecurringExpensesService } from '../recurring-expenses/recurring-expenses.service';
import { UsersService } from '../users/users.service';
import { DashboardService } from './dashboard.service';
import { BEHAVIORAL_INSIGHTS_ADAPTER } from './insights/insights.adapter';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockUser = {
    monthlyIncome: '10000.00',
    savingsGoal: '1000.00',
    hourlyRate: '50.00',
  };

  const transactionsQb = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    setParameter: jest.fn().mockReturnThis(),
    getRawOne: jest.fn().mockResolvedValue({
      monthSpend: '2000',
      sevenDaySpend: '700',
      todaySpend: '100',
    }),
  };

  const wishlistQb = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getRawOne: jest.fn().mockResolvedValue({
      totalMoney: '500',
      totalHours: '10',
      count: '2',
    }),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: BEHAVIORAL_INSIGHTS_ADAPTER,
          useValue: {
            getTip: jest.fn().mockResolvedValue('Mocked tip from AI'),
          },
        },
        {
          provide: getRepositoryToken(Transaction),
          useValue: {
            createQueryBuilder: jest.fn(() => transactionsQb),
            find: jest.fn().mockResolvedValue([]),
          },
        },
        {
          provide: getRepositoryToken(WishlistItem),
          useValue: {
            createQueryBuilder: jest.fn(() => wishlistQb),
          },
        },
        {
          provide: UsersService,
          useValue: { findById: jest.fn().mockResolvedValue(mockUser) },
        },
        {
          provide: RecurringExpensesService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([
              { monthlyAmount: '4000.00' },
            ]),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'budget.criticalReserve') return 0;
              if (key === 'budget.minSafetyReserve') return 500;
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(DashboardService);
  });

  it('returns dashboard snapshot with computed safe-to-spend and secure cash flow', async () => {
    const snapshot = await service.getSnapshot('user-1');

    expect(snapshot.safeToSpend.dailyLimitMoney).toBeDefined();
    expect(parseFloat(snapshot.safeToSpend.dailyLimitMoney)).toBeGreaterThan(0);
    expect(snapshot.safeToSpend.currency).toBe('UAH');
    expect(snapshot.cashFlow.status).toBe(CASH_FLOW_STATUS.SECURE);
    expect(snapshot.cashFlow.insight?.source).toBe(INSIGHT_SOURCE.RULES);
    expect(snapshot.willpowerWins.canceledCount).toBe(2);
    expect(snapshot.willpowerWins.totalSavedMoney).toBe('500.00');
  });
});
