import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TransactionCategory, TransactionType } from '@finmind/shared-types';
import { HourlyRateNotSetError } from '../../common/errors/hourly-rate-not-set.error';
import { Transaction } from '../../entities/transaction.entity';
import { UsersService } from '../users/users.service';
import { TransactionsService } from './transactions.service';

const mockTransaction = {
  id: '123',
  userId: 'user-1',
  type: TransactionType.EXPENSE,
  name: 'Groceries',
  category: TransactionCategory.GROCERIES,
  amount: '50.00',
  hoursValue: '2.50',
  date: '2023-10-01',
  isForceMajeure: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('TransactionsService', () => {
  let service: TransactionsService;
  let mockRepository: any;
  let mockUsersService: any;
  let queryBuilder: any;

  beforeEach(async () => {
    queryBuilder = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([mockTransaction]),
    };

    mockRepository = {
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
      create: jest.fn().mockImplementation((dto) => ({ id: '124', createdAt: new Date(), ...dto })),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      findOne: jest.fn().mockResolvedValue(mockTransaction),
      remove: jest.fn().mockResolvedValue(undefined),
    };

    mockUsersService = {
      findById: jest.fn().mockResolvedValue({ id: 'user-1', hourlyRate: '20.00' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockRepository,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return transactions mapped to DTO', async () => {
      const result = await service.findAll('user-1');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(mockTransaction.id);
      expect(mockRepository.createQueryBuilder).toHaveBeenCalledWith('transaction');
      expect(queryBuilder.where).toHaveBeenCalledWith('transaction.userId = :userId', { userId: 'user-1' });
    });

    it('should apply filters when provided', async () => {
      await service.findAll('user-1', {
        type: TransactionType.EXPENSE,
        startDate: '2023-01-01',
        endDate: '2023-12-31',
        categories: [TransactionCategory.GROCERIES],
      });
      
      expect(queryBuilder.andWhere).toHaveBeenCalledWith('transaction.type = :type', { type: TransactionType.EXPENSE });
      expect(queryBuilder.andWhere).toHaveBeenCalledWith('transaction.date >= :startDate', { startDate: '2023-01-01' });
      expect(queryBuilder.andWhere).toHaveBeenCalledWith('transaction.date <= :endDate', { endDate: '2023-12-31' });
      expect(queryBuilder.andWhere).toHaveBeenCalledWith('transaction.category IN (:...categories)', { categories: [TransactionCategory.GROCERIES] });
    });
  });

  describe('create', () => {
    it('should create an expense transaction and compute hoursValue', async () => {
      const dto = {
        type: TransactionType.EXPENSE,
        name: 'New Expense',
        category: TransactionCategory.CLOTHING,
        amount: 40,
      };

      const result = await service.create('user-1', dto);

      expect(mockUsersService.findById).toHaveBeenCalledWith('user-1');
      expect(mockRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'user-1',
        type: TransactionType.EXPENSE,
        name: 'New Expense',
        category: TransactionCategory.CLOTHING,
        amount: '40.00',
        hoursValue: '2.00', // 40 / 20 = 2
        isForceMajeure: false,
      }));
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.amount).toBe('40.00');
      expect(result.hoursValue).toBe('2.00');
    });

    it('should throw HourlyRateNotSetError if user hourly rate is 0', async () => {
      mockUsersService.findById.mockResolvedValue({ id: 'user-1', hourlyRate: '0.00' });
      
      const dto = {
        type: TransactionType.EXPENSE,
        name: 'New Expense',
        category: TransactionCategory.CLOTHING,
        amount: 40,
      };

      await expect(service.create('user-1', dto)).rejects.toThrow(HourlyRateNotSetError);
    });

    it('should create an income transaction with hoursValue as 0', async () => {
      const dto = {
        type: TransactionType.INCOME,
        name: 'Salary',
        category: TransactionCategory.SALARY,
        amount: 1000,
      };

      const result = await service.create('user-1', dto);
      expect(result.hoursValue).toBe('0.00');
    });
  });

  describe('update', () => {
    it('should update a transaction and recompute hoursValue', async () => {
      const dto = {
        amount: 60,
      };

      const result = await service.update('user-1', '123', dto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: '123', userId: 'user-1' } });
      expect(mockUsersService.findById).toHaveBeenCalledWith('user-1');
      
      // Since mockRepository.save returns the modified entity, we can inspect what was passed to it
      const savedEntity = mockRepository.save.mock.calls[0][0];
      expect(savedEntity.amount).toBe('60.00');
      expect(savedEntity.hoursValue).toBe('3.00'); // 60 / 20 = 3
    });

    it('should throw NotFoundException if transaction not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      await expect(service.update('user-1', 'invalid', {})).rejects.toThrow('Transaction not found');
    });
  });

  describe('remove', () => {
    it('should remove a transaction', async () => {
      await service.remove('user-1', '123');
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: '123', userId: 'user-1' } });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockTransaction);
    });
  });
});
