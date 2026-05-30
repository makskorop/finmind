import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TransactionCategory, TransactionType } from '@finmind/shared-types';
import { Repository } from 'typeorm';
import { HourlyRateNotSetError } from '../../common/errors/hourly-rate-not-set.error';
import { toTransaction } from '../../common/mappers/entity.mapper';
import {
  divideToDecimalString,
  parseDecimal,
  toDecimalString,
} from '../../common/utils/decimal.util';
import { Transaction } from '../../entities/transaction.entity';
import { UsersService } from '../users/users.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { GetTransactionsQueryDto } from './dto/get-transactions.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

/** Dashboard safe-to-spend is derived on each GET /dashboard (stateless recompute). */
@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    private readonly usersService: UsersService,
  ) {}

  async findAll(userId: string, query?: GetTransactionsQueryDto) {
    const qb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .where('transaction.userId = :userId', { userId })
      .orderBy('transaction.date', 'DESC')
      .addOrderBy('transaction.createdAt', 'DESC');

    if (query?.type) {
      qb.andWhere('transaction.type = :type', { type: query.type });
    }

    if (query?.startDate) {
      qb.andWhere('transaction.date >= :startDate', {
        startDate: query.startDate,
      });
    }

    if (query?.endDate) {
      qb.andWhere('transaction.date <= :endDate', { endDate: query.endDate });
    }

    if (query?.categories && query.categories.length > 0) {
      qb.andWhere('transaction.category IN (:...categories)', {
        categories: query.categories,
      });
    }

    const items = await qb.getMany();
    return items.map(toTransaction);
  }

  async create(userId: string, dto: CreateTransactionDto) {
    const user = await this.usersService.findById(userId);
    const hourlyRate = parseDecimal(user.hourlyRate);
    if (hourlyRate <= 0) {
      throw new HourlyRateNotSetError();
    }

    const isForceMajeure =
      dto.isForceMajeure === true ||
      dto.category === TransactionCategory.FORCE_MAJEURE;

    const hoursValue = this.computeHoursValue(dto.type, dto.amount, hourlyRate);

    const transaction = this.transactionsRepository.create({
      userId,
      type: dto.type,
      name: dto.name,
      category: dto.category,
      amount: toDecimalString(dto.amount),
      hoursValue,
      date: dto.date ?? new Date().toISOString().slice(0, 10),
      isForceMajeure,
    });

    const saved = await this.transactionsRepository.save(transaction);
    return toTransaction(saved);
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    const transaction = await this.findOwned(userId, id);
    const user = await this.usersService.findById(userId);
    const hourlyRate = parseDecimal(user.hourlyRate);
    if (hourlyRate <= 0) {
      throw new HourlyRateNotSetError();
    }

    if (dto.type != null) transaction.type = dto.type;
    if (dto.name != null) transaction.name = dto.name;
    if (dto.category != null) transaction.category = dto.category;
    if (dto.amount != null) transaction.amount = toDecimalString(dto.amount);
    if (dto.date != null) transaction.date = dto.date;

    const category = dto.category ?? transaction.category;
    const isForceMajeure =
      dto.isForceMajeure === true ||
      category === TransactionCategory.FORCE_MAJEURE ||
      (dto.isForceMajeure == null && transaction.isForceMajeure);
    transaction.isForceMajeure = isForceMajeure;

    const type = dto.type ?? transaction.type;
    const amount = dto.amount ?? parseDecimal(transaction.amount);
    transaction.hoursValue = this.computeHoursValue(type, amount, hourlyRate);

    const saved = await this.transactionsRepository.save(transaction);
    return toTransaction(saved);
  }

  async remove(userId: string, id: string) {
    const transaction = await this.findOwned(userId, id);
    await this.transactionsRepository.remove(transaction);
  }

  private computeHoursValue(
    type: TransactionType,
    amount: number,
    hourlyRate: number,
  ): string | null {
    if (type === TransactionType.INCOME) {
      return '0.00';
    }
    return divideToDecimalString(amount, hourlyRate);
  }

  private async findOwned(userId: string, id: string) {
    const transaction = await this.transactionsRepository.findOne({
      where: { id, userId },
    });
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }
    return transaction;
  }
}
