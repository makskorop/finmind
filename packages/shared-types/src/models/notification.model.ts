import { NotificationType } from '../enums/notification-type.enum';

export interface NotificationDto {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  linkUrl: string | null;
  createdAt: string;
}
