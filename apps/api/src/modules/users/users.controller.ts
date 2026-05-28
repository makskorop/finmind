import { Body, Controller, Get, Post } from '@nestjs/common';
import { UserId } from '../../common/decorators/user-id.decorator';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getProfile(@UserId() userId: string) {
    return this.usersService.getProfile(userId);
  }

  @Post('me/onboarding')
  completeOnboarding(
    @UserId() userId: string,
    @Body() dto: CompleteOnboardingDto,
  ) {
    return this.usersService.completeOnboarding(userId, dto);
  }

  @Post('onboarding')
  completeOnboardingAlias(
    @UserId() userId: string,
    @Body() dto: CompleteOnboardingDto,
  ) {
    return this.usersService.completeOnboarding(userId, dto);
  }
}

