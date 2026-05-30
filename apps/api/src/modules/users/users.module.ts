import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecurringExpense } from '../../entities/recurring-expense.entity';
import { User } from '../../entities/user.entity';
import { OnboardingResult } from '../../entities/onboarding-result.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, RecurringExpense, OnboardingResult])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
