import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NOTIFICATION_TYPES } from '@finmind/shared-types';
import { NotFoundException } from '@nestjs/common';
import { Notification } from '../../entities/notification.entity';
import { NotificationsService } from './notifications.service';

const mockDate = new Date('2023-10-01T12:00:00Z');

const mockNotification = {
  id: 'notif-1',
  userId: 'user-1',
  type: NOTIFICATION_TYPES.WISHLIST_GOAL,
  message: 'Your item is available!',
  isRead: false,
  linkUrl: '/wishlist',
  createdAt: mockDate,
  updatedAt: mockDate,
};

describe('NotificationsService', () => {
  let service: NotificationsService;
  let mockRepository: any;

  beforeEach(async () => {
    mockRepository = {
      find: jest.fn().mockResolvedValue([mockNotification]),
      findOne: jest.fn().mockResolvedValue(mockNotification),
      count: jest.fn().mockResolvedValue(1),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: getRepositoryToken(Notification),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return mapped notifications', async () => {
      const result = await service.findAll('user-1');
      expect(result).toHaveLength(1);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        order: { createdAt: 'DESC' },
      });
      expect(result[0]).toEqual({
        id: 'notif-1',
        userId: 'user-1',
        type: NOTIFICATION_TYPES.WISHLIST_GOAL,
        message: 'Your item is available!',
        isRead: false,
        linkUrl: '/wishlist',
        createdAt: mockDate.toISOString(),
      });
    });
  });

  describe('getUnreadCount', () => {
    it('should return the count of unread notifications', async () => {
      const result = await service.getUnreadCount('user-1');
      expect(mockRepository.count).toHaveBeenCalledWith({
        where: { userId: 'user-1', isRead: false },
      });
      expect(result.count).toBe(1);
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      const result = await service.markAsRead('user-1', 'notif-1');
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'notif-1', userId: 'user-1' },
      });
      expect(mockRepository.save).toHaveBeenCalled();
      const savedEntity = mockRepository.save.mock.calls[0][0];
      expect(savedEntity.isRead).toBe(true);
      expect(result.isRead).toBe(true);
    });

    it('should throw NotFoundException if not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      await expect(service.markAsRead('user-1', 'invalid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('markAllAsRead', () => {
    it('should update all unread notifications for a user', async () => {
      const result = await service.markAllAsRead('user-1');
      expect(mockRepository.update).toHaveBeenCalledWith(
        { userId: 'user-1', isRead: false },
        { isRead: true },
      );
      expect(result.success).toBe(true);
    });
  });
});
