import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TransactionType, WishlistStatus } from '@finmind/shared-types';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { HourlyRateNotSetError } from '../../common/errors/hourly-rate-not-set.error';
import { WishlistItem } from '../../entities/wishlist-item.entity';
import { TransactionsService } from '../transactions/transactions.service';
import { UsersService } from '../users/users.service';
import { WishlistService } from './wishlist.service';

const mockDate = new Date('2023-10-01T12:00:00Z');

const mockWishlistItem = {
  id: 'item-1',
  userId: 'user-1',
  title: 'New Laptop',
  price: '2000.00',
  hoursRequired: '100.00',
  coolingOffHours: 48,
  status: WishlistStatus.ACTIVE_COOLING,
  createdAt: mockDate,
  coolingOffExpiresAt: new Date(mockDate.getTime() + 48 * 60 * 60 * 1000), // +48 hours
  updatedAt: mockDate,
};

describe('WishlistService', () => {
  let service: WishlistService;
  let mockRepository: any;
  let mockUsersService: any;
  let mockTransactionsService: any;

  beforeEach(async () => {
    // Reset date mock
    jest.useFakeTimers();
    jest.setSystemTime(mockDate);

    mockRepository = {
      find: jest.fn().mockResolvedValue([{ ...mockWishlistItem }]),
      findOne: jest.fn().mockResolvedValue({ ...mockWishlistItem }),
      create: jest.fn().mockImplementation((dto) => ({ id: 'item-new', createdAt: new Date(), coolingOffExpiresAt: new Date(), ...dto })),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      remove: jest.fn().mockResolvedValue(undefined),
    };

    mockUsersService = {
      findById: jest.fn().mockResolvedValue({ id: 'user-1', hourlyRate: '20.00' }),
    };

    mockTransactionsService = {
      create: jest.fn().mockResolvedValue({ id: 'txn-1' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WishlistService,
        {
          provide: getRepositoryToken(WishlistItem),
          useValue: mockRepository,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: TransactionsService,
          useValue: mockTransactionsService,
        },
      ],
    }).compile();

    service = module.get<WishlistService>(WishlistService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return items and refresh status if needed', async () => {
      // Advance time past coolingOffExpiresAt
      jest.setSystemTime(new Date(mockDate.getTime() + 50 * 60 * 60 * 1000));
      
      const result = await service.findAll('user-1');
      expect(result).toHaveLength(1);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        order: { createdAt: 'DESC' },
      });
      // Should have refreshed status and saved
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result[0].status).toBe(WishlistStatus.ACTIVE_AVAILABLE);
    });

    it('should not save if status did not change', async () => {
      const result = await service.findAll('user-1');
      expect(result[0].status).toBe(WishlistStatus.ACTIVE_COOLING);
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should create a wishlist item correctly', async () => {
      const dto = {
        title: 'Monitor',
        price: 500,
        coolingOffHours: 24,
      };

      const result = await service.create('user-1', dto);

      expect(mockUsersService.findById).toHaveBeenCalledWith('user-1');
      expect(mockRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'user-1',
        title: 'Monitor',
        price: '500.00',
        hoursRequired: '25.00', // 500 / 20
        coolingOffHours: 24,
        status: WishlistStatus.ACTIVE_COOLING,
      }));
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.id).toBe('item-new');
    });

    it('should throw HourlyRateNotSetError if hourly rate is <= 0', async () => {
      mockUsersService.findById.mockResolvedValue({ id: 'user-1', hourlyRate: '0.00' });
      await expect(service.create('user-1', { title: 'T', price: 100, coolingOffHours: 24 }))
        .rejects.toThrow(HourlyRateNotSetError);
    });
  });

  describe('update', () => {
    it('should update price and recalculate hoursRequired', async () => {
      const result = await service.update('user-1', 'item-1', { price: 400 });
      expect(mockRepository.save).toHaveBeenCalled();
      const savedEntity = mockRepository.save.mock.calls[0][0];
      expect(savedEntity.price).toBe('400.00');
      expect(savedEntity.hoursRequired).toBe('20.00'); // 400 / 20 = 20
      expect(result.price).toBe('400.00');
    });

    it('should throw NotFoundException if item not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      await expect(service.update('user-1', 'invalid', { title: 'Test' }))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should throw BadRequestException if completing an item still in cooling-off', async () => {
      // It's still in ACTIVE_COOLING
      await expect(service.updateStatus('user-1', 'item-1', { status: WishlistStatus.COMPLETED }))
        .rejects.toThrow(BadRequestException);
    });

    it('should create transaction and update status when completing an available item', async () => {
      // Fast forward to make it ACTIVE_AVAILABLE
      jest.setSystemTime(new Date(mockDate.getTime() + 50 * 60 * 60 * 1000));
      
      const result = await service.updateStatus('user-1', 'item-1', { status: WishlistStatus.COMPLETED });
      
      expect(mockTransactionsService.create).toHaveBeenCalledWith('user-1', {
        type: TransactionType.EXPENSE,
        name: 'New Laptop',
        amount: 2000,
        category: 'WISHLIST_PURCHASE',
      });
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.status).toBe(WishlistStatus.COMPLETED);
    });

    it('should simply update status if canceling', async () => {
      const result = await service.updateStatus('user-1', 'item-1', { status: WishlistStatus.CANCELED });
      expect(mockTransactionsService.create).not.toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.status).toBe(WishlistStatus.CANCELED);
    });
  });

  describe('remove', () => {
    it('should remove a wishlist item', async () => {
      await service.remove('user-1', 'item-1');
      expect(mockRepository.remove).toHaveBeenCalled();
    });
  });
});
