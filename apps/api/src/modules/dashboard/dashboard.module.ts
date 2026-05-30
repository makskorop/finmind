import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { budgetConfig } from '../../config/budget.config';
import { Transaction } from '../../entities/transaction.entity';
import { WishlistItem } from '../../entities/wishlist-item.entity';
import { RecurringExpensesModule } from '../recurring-expenses/recurring-expenses.module';
import { UsersModule } from '../users/users.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { BEHAVIORAL_INSIGHTS_ADAPTER } from './insights/insights.adapter';
import { GeminiInsightsAdapter } from './insights/gemini-insights.adapter';

@Module({
  imports: [
    ConfigModule.forFeature(budgetConfig),
    TypeOrmModule.forFeature([Transaction, WishlistItem]),
    UsersModule,
    RecurringExpensesModule,
  ],
  controllers: [DashboardController],
  providers: [
    DashboardService,
    {
      provide: BEHAVIORAL_INSIGHTS_ADAPTER,
      useClass: GeminiInsightsAdapter,
    },
  ],
})
export class DashboardModule {}
