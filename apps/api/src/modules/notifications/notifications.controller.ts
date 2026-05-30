import { Controller, Get, Patch, Param, ParseUUIDPipe } from '@nestjs/common';
import { UserId } from '../../common/decorators/user-id.decorator';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(@UserId() userId: string) {
    return this.notificationsService.findAll(userId);
  }

  @Get('unread-count')
  getUnreadCount(@UserId() userId: string) {
    return this.notificationsService.getUnreadCount(userId);
  }

  @Patch('read-all')
  markAllAsRead(@UserId() userId: string) {
    return this.notificationsService.markAllAsRead(userId);
  }

  @Patch(':id/read')
  markAsRead(
    @UserId() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.notificationsService.markAsRead(userId, id);
  }
}
