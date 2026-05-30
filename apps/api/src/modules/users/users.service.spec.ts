import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RecurringExpenseCategory } from '@finmind/shared-types';
import { RecurringExpense } from '../../entities/recurring-expense.entity';
import { User } from '../../entities/user.entity';
import { OnboardingResult } from '../../entities/onboarding-result.entity';
import { UsersService } from './users.service';

function makeUser(overrides: any = {}): User {
  const onboardingResult = {
    id: 'onboarding-1',
    userId: 'user-1',
    monthlyIncome: overrides.monthlyIncome ?? '0.00',
    savingsGoal: overrides.savingsGoal ?? '0.00',
    hourlyRate: overrides.hourlyRate ?? '0.00',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const user = {
    id: 'user-1',
    email: 'test@example.com',
    passwordHash: 'hash',
    refreshTokenHash: null,
    fullName: 'Test User',
    onboardingResult,
    get monthlyIncome() { return this.onboardingResult?.monthlyIncome ?? '0.00'; },
    get savingsGoal() { return this.onboardingResult?.savingsGoal ?? '0.00'; },
    get hourlyRate() { return this.onboardingResult?.hourlyRate ?? '0.00'; },
    createdAt: new Date(),
    updatedAt: new Date(),
    recurringExpenses: [],
    transactions: [],
    wishlistItems: [],
  } as unknown as User;

  return user;
}

describe('UsersService.completeOnboarding', () => {
  let service: UsersService;

  const usersRepo = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  const expensesRepo = {
    delete: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const onboardingResultRepo = {
    create: jest.fn().mockImplementation((val) => val),
    save: jest.fn().mockImplementation((val) => Promise.resolve(val)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: usersRepo },
        {
          provide: getRepositoryToken(RecurringExpense),
          useValue: expensesRepo,
        },
        {
          provide: getRepositoryToken(OnboardingResult),
          useValue: onboardingResultRepo,
        },
      ],
    }).compile();

    service = module.get(UsersService);
    jest.clearAllMocks();
  });

  it('throws ConflictException when user already onboarded (hourlyRate > 0)', async () => {
    usersRepo.findOne.mockResolvedValue(makeUser({ hourlyRate: '25.00' }));

    await expect(
      service.completeOnboarding('user-1', {
        monthlyIncome: 3000,
        savingsGoal: 500,
        workDaysPerMonth: 20,
        hoursPerDay: 8,
        recurringExpenses: [],
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws BadRequestException when savingsGoal exceeds disposable income', async () => {
    usersRepo.findOne.mockResolvedValue(makeUser({ hourlyRate: '0.00' }));

    await expect(
      service.completeOnboarding('user-1', {
        monthlyIncome: 3000,
        savingsGoal: 2001,
        workDaysPerMonth: 20,
        hoursPerDay: 8,
        recurringExpenses: [
          {
            name: 'Rent',
            category: RecurringExpenseCategory.HOUSING,
            monthlyAmount: 1000,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('computes hourlyRate correctly from work schedule when not provided', async () => {
    const user = makeUser({ hourlyRate: '0.00' });
    usersRepo.findOne.mockResolvedValue(user);
    usersRepo.save.mockResolvedValue(user);
    onboardingResultRepo.save.mockResolvedValue({ ...user.onboardingResult, hourlyRate: '18.75' });
    expensesRepo.delete.mockResolvedValue(undefined);
    expensesRepo.create.mockReturnValue({});
    expensesRepo.save.mockResolvedValue([]);

    await service.completeOnboarding('user-1', {
      monthlyIncome: 3000,
      savingsGoal: 0,
      workDaysPerMonth: 20,
      hoursPerDay: 8,
      recurringExpenses: [],
    });

    // 3000 / (20 * 8) = 18.75
    expect(onboardingResultRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ hourlyRate: '18.75' }),
    );
  });

  it('accepts empty recurringExpenses array', async () => {
    const user = makeUser({ hourlyRate: '0.00' });
    usersRepo.findOne.mockResolvedValue(user);
    usersRepo.save.mockResolvedValue(user);
    expensesRepo.delete.mockResolvedValue(undefined);

    await expect(
      service.completeOnboarding('user-1', {
        monthlyIncome: 3000,
        savingsGoal: 0,
        workDaysPerMonth: 20,
        hoursPerDay: 8,
        recurringExpenses: [],
      }),
    ).resolves.toBeDefined();

    expect(expensesRepo.save).not.toHaveBeenCalled();
  });

  it('accepts savingsGoal = 0', async () => {
    const user = makeUser({ hourlyRate: '0.00' });
    usersRepo.findOne.mockResolvedValue(user);
    usersRepo.save.mockResolvedValue(user);
    expensesRepo.delete.mockResolvedValue(undefined);

    await expect(
      service.completeOnboarding('user-1', {
        monthlyIncome: 3000,
        savingsGoal: 0,
        workDaysPerMonth: 20,
        hoursPerDay: 8,
        recurringExpenses: [],
      }),
    ).resolves.toBeDefined();
  });

  it('throws NotFoundException when user does not exist', async () => {
    usersRepo.findOne.mockResolvedValue(null);

    await expect(
      service.completeOnboarding('nonexistent', {
        monthlyIncome: 3000,
        savingsGoal: 0,
        workDaysPerMonth: 20,
        hoursPerDay: 8,
        recurringExpenses: [],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
