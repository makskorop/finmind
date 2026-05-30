import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HourlyRateNotSetError } from './errors/hourly-rate-not-set.error';
import { RecurringExpense } from '../entities/recurring-expense.entity';
import { Transaction } from '../entities/transaction.entity';
import { User } from '../entities/user.entity';
import { WishlistItem } from '../entities/wishlist-item.entity';
import { OnboardingResult } from '../entities/onboarding-result.entity';
import { TransactionCategory, TransactionType } from '@finmind/shared-types';
import { TransactionsService } from '../modules/transactions/transactions.service';
import { UsersService } from '../modules/users/users.service';

const usePostgres = process.env.SMOKE_TEST_DB === 'true';

(usePostgres ? describe : describe.skip)('Database smoke integration', () => {
  let usersService: UsersService;
  let transactionsService: TransactionsService;
  let userId: string;
  let moduleRef: TestingModule;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DATABASE_HOST ?? 'localhost',
          port: parseInt(process.env.DATABASE_PORT ?? '5432', 10),
          username: process.env.DATABASE_USER ?? 'postgres',
          password: process.env.DATABASE_PASSWORD ?? 'root',
          database: process.env.DATABASE_NAME ?? 'finmind',
          entities: [User, RecurringExpense, Transaction, WishlistItem, OnboardingResult],
          synchronize: false,
        }),
        TypeOrmModule.forFeature([
          User,
          RecurringExpense,
          Transaction,
          WishlistItem,
          OnboardingResult,
        ]),
      ],
      providers: [UsersService, TransactionsService],
    }).compile();

    usersService = moduleRef.get(UsersService);
    transactionsService = moduleRef.get(TransactionsService);
    const user = await usersService.register({
      email: `smoke-${Date.now()}@example.com`,
      password: 'password123',
      fullName: 'Smoke Test',
    });
    userId = user.id;
  });

  it('blocks transaction create when hourly rate is zero', async () => {
    await expect(
      transactionsService.create(userId, {
        type: TransactionType.EXPENSE,
        name: 'Coffee',
        category: TransactionCategory.CAFE,
        amount: 5,
      }),
    ).rejects.toBeInstanceOf(HourlyRateNotSetError);
  });

  it('creates transaction after onboarding with decimal strings', async () => {
    await usersService.completeOnboarding(userId, {
      monthlyIncome: 3000,
      savingsGoal: 500,
      hourlyRate: 25,
      recurringExpenses: [],
    });

    const transaction = await transactionsService.create(userId, {
      type: TransactionType.EXPENSE,
      name: 'Lunch',
      category: TransactionCategory.FOOD,
      amount: 50,
    });

    expect(transaction.amount).toBe('50.00');
    expect(transaction.hoursValue).toBe('2.00');
  });

  afterAll(async () => {
    await moduleRef?.close();
  });
});
