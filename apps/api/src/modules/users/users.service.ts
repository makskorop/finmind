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
import {
  sumRecurringExpenses,
  maxAllowedSavings,
} from '@finmind/shared-types';
import { User } from '../../entities/user.entity';
import { RecurringExpense } from '../../entities/recurring-expense.entity';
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

    user.monthlyIncome = toDecimalString(dto.monthlyIncome);
    user.savingsGoal = toDecimalString(dto.savingsGoal);
    user.hourlyRate = toDecimalString(hourlyRate);

    await this.usersRepository.save(user);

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

    if (dto.fullName) {
      user.fullName = dto.fullName;
    }

    if (dto.password) {
      user.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    if (dto.monthlyIncome !== undefined) {
      user.monthlyIncome = toDecimalString(dto.monthlyIncome);
    }

    if (dto.savingsGoal !== undefined) {
      user.savingsGoal = toDecimalString(dto.savingsGoal);
    }

    if (dto.hourlyRate !== undefined) {
      user.hourlyRate = toDecimalString(dto.hourlyRate);
    }

    const saved = await this.usersRepository.save(user);
    return toUserPublic(saved);
  }
}
