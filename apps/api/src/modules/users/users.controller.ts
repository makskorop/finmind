import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.usersService.register(dto);
  }

  @Get(':userId/profile')
  getProfile(@Param('userId') userId: string) {
    return this.usersService.getProfile(userId);
  }

  @Post(':userId/onboarding')
  completeOnboarding(
    @Param('userId') userId: string,
    @Body() dto: CompleteOnboardingDto,
  ) {
    return this.usersService.completeOnboarding(userId, dto);
  }
}
