import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../../entities/notification.entity';
import { NotificationDto, NotificationType } from '@finmind/shared-types';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
  ) {}

  private mapToDto(entity: Notification): NotificationDto {
    return {
      id: entity.id,
      userId: entity.userId,
      type: entity.type as NotificationType,
      message: entity.message,
      isRead: entity.isRead,
      linkUrl: entity.linkUrl,
      createdAt: entity.createdAt.toISOString(),
    };
  }

  async findAll(userId: string): Promise<NotificationDto[]> {
    const notifications = await this.notificationsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return notifications.map((n) => this.mapToDto(n));
  }

  async getUnreadCount(userId: string): Promise<{ count: number }> {
    const count = await this.notificationsRepository.count({
      where: { userId, isRead: false },
    });
    return { count };
  }

  async markAsRead(userId: string, id: string): Promise<NotificationDto> {
    const notification = await this.notificationsRepository.findOne({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    notification.isRead = true;
    const updated = await this.notificationsRepository.save(notification);
    return this.mapToDto(updated);
  }

  async markAllAsRead(userId: string): Promise<{ success: boolean }> {
    await this.notificationsRepository.update(
      { userId, isRead: false },
      { isRead: true },
    );
    return { success: true };
  }
}
