import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { toRecurringExpense } from '../../common/mappers/entity.mapper';
import { toDecimalString } from '../../common/utils/decimal.util';
import { RecurringExpense } from '../../entities/recurring-expense.entity';
import { CreateRecurringExpenseDto } from './dto/create-recurring-expense.dto';
import { UpdateRecurringExpenseDto } from './dto/update-recurring-expense.dto';

@Injectable()
export class RecurringExpensesService {
  constructor(
    @InjectRepository(RecurringExpense)
    private readonly recurringExpensesRepository: Repository<RecurringExpense>,
  ) {}

  async findAll(userId: string) {
    const items = await this.recurringExpensesRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return items.map(toRecurringExpense);
  }

  async create(userId: string, dto: CreateRecurringExpenseDto) {
    const expense = this.recurringExpensesRepository.create({
      userId,
      name: dto.name,
      category: dto.category,
      monthlyAmount: toDecimalString(dto.monthlyAmount),
    });
    const saved = await this.recurringExpensesRepository.save(expense);
    return toRecurringExpense(saved);
  }

  async update(userId: string, id: string, dto: UpdateRecurringExpenseDto) {
    const expense = await this.findOwned(userId, id);
    if (dto.name != null) expense.name = dto.name;
    if (dto.category != null) expense.category = dto.category;
    if (dto.monthlyAmount != null) {
      expense.monthlyAmount = toDecimalString(dto.monthlyAmount);
    }
    const saved = await this.recurringExpensesRepository.save(expense);
    return toRecurringExpense(saved);
  }

  async remove(userId: string, id: string) {
    const expense = await this.findOwned(userId, id);
    await this.recurringExpensesRepository.remove(expense);
  }

  private async findOwned(userId: string, id: string) {
    const expense = await this.recurringExpensesRepository.findOne({
      where: { id, userId },
    });
    if (!expense) {
      throw new NotFoundException('Recurring expense not found');
    }
    return expense;
  }
}
