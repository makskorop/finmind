import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { toUserPublic } from '../../common/mappers/entity.mapper';
import { computeHourlyRate } from '../../common/utils/hourly-rate.util';
import { toDecimalString } from '../../common/utils/decimal.util';
import { sumRecurringExpenses, maxAllowedSavings } from '@finmind/shared-types';
import { User } from '../../entities/user.entity';
import { RecurringExpense } from '../../entities/recurring-expense.entity';
import { OnboardingResult } from '../../entities/onboarding-result.entity';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(RecurringExpense)
    private readonly recurringExpensesRepository: Repository<RecurringExpense>,
    @InjectRepository(OnboardingResult)
    private readonly onboardingResultRepository: Repository<OnboardingResult>,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersRepository.findOne({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException({
        code: 'EMAIL_TAKEN',
        message: 'Email already registered',
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepository.create({
      email: dto.email,
      passwordHash,
      fullName: dto.fullName,
    });
    const saved = await this.usersRepository.save(user);
    return toUserPublic(saved);
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOne({ where: { email } });
  }

  async validateCredentials(email: string, password: string) {
    const user = await this.findByEmail(email);
    if (!user) {
      return null;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return null;
    }

    return user;
  }

  async updateRefreshTokenHash(
    userId: string,
    refreshTokenHash: string | null,
  ) {
    await this.usersRepository.update({ id: userId }, { refreshTokenHash });
  }

  async findById(userId: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getProfile(userId: string) {
    const user = await this.findById(userId);
    return toUserPublic(user);
  }

  async completeOnboarding(userId: string, dto: CompleteOnboardingDto) {
    const user = await this.findById(userId);

    if (parseFloat(user.hourlyRate) > 0) {
      throw new ConflictException('Onboarding already completed');
    }

    const fixedTotal = sumRecurringExpenses(
      dto.recurringExpenses.map((e) => ({ monthlyAmount: e.monthlyAmount })),
    );

    if (dto.savingsGoal > maxAllowedSavings(dto.monthlyIncome, fixedTotal)) {
      throw new BadRequestException(
        'Savings goal exceeds disposable income after fixed expenses',
      );
    }

    let hourlyRate = dto.hourlyRate;
    if (hourlyRate == null) {
      if (dto.workDaysPerMonth == null || dto.hoursPerDay == null) {
        throw new BadRequestException(
          'Provide hourlyRate or both workDaysPerMonth and hoursPerDay',
        );
      }
      hourlyRate = computeHourlyRate(
        dto.monthlyIncome,
        dto.workDaysPerMonth,
        dto.hoursPerDay,
      );
    }

    if (hourlyRate <= 0) {
      throw new BadRequestException('Hourly rate must be greater than zero');
    }

    let onboardingResult = user.onboardingResult;
    if (!onboardingResult) {
      onboardingResult = this.onboardingResultRepository.create({
        userId,
        monthlyIncome: toDecimalString(dto.monthlyIncome),
        savingsGoal: toDecimalString(dto.savingsGoal),
        hourlyRate: toDecimalString(hourlyRate),
      });
    } else {
      onboardingResult.monthlyIncome = toDecimalString(dto.monthlyIncome);
      onboardingResult.savingsGoal = toDecimalString(dto.savingsGoal);
      onboardingResult.hourlyRate = toDecimalString(hourlyRate);
    }

    await this.onboardingResultRepository.save(onboardingResult);
    user.onboardingResult = onboardingResult;

    await this.recurringExpensesRepository.delete({ userId });

    if (dto.recurringExpenses.length > 0) {
      const expenses = dto.recurringExpenses.map((expense) =>
        this.recurringExpensesRepository.create({
          userId,
          name: expense.name,
          category: expense.category,
          monthlyAmount: toDecimalString(expense.monthlyAmount),
        }),
      );
      await this.recurringExpensesRepository.save(expenses);
    }

    return toUserPublic(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.findById(userId);

    let hasOnboardingChanges = false;
    let onboardingResult = user.onboardingResult;

    if (dto.monthlyIncome !== undefined || dto.savingsGoal !== undefined || dto.hourlyRate !== undefined) {
      hasOnboardingChanges = true;
      if (!onboardingResult) {
        onboardingResult = this.onboardingResultRepository.create({
          userId: user.id,
          monthlyIncome: toDecimalString(dto.monthlyIncome ?? 0),
          savingsGoal: toDecimalString(dto.savingsGoal ?? 0),
          hourlyRate: toDecimalString(dto.hourlyRate ?? 0),
        });
      } else {
        if (dto.monthlyIncome !== undefined) {
          onboardingResult.monthlyIncome = toDecimalString(dto.monthlyIncome);
        }
        if (dto.savingsGoal !== undefined) {
          onboardingResult.savingsGoal = toDecimalString(dto.savingsGoal);
        }
        if (dto.hourlyRate !== undefined) {
          onboardingResult.hourlyRate = toDecimalString(dto.hourlyRate);
        }
      }
    }

    if (dto.fullName) {
      user.fullName = dto.fullName;
    }

    if (dto.password) {
      user.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    if (hasOnboardingChanges && onboardingResult) {
      await this.onboardingResultRepository.save(onboardingResult);
      user.onboardingResult = onboardingResult;
    }

    const saved = await this.usersRepository.save(user);
    return toUserPublic(saved);
  }
}
