import { Controller, Get } from '@nestjs/common';
import { UserId } from '../../common/decorators/user-id.decorator';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  getDashboard(@UserId() userId: string) {
    return this.dashboardService.getSnapshot(userId);
  }
}
