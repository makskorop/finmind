import { BadRequestException } from '@nestjs/common';

export class HourlyRateNotSetError extends BadRequestException {
  constructor() {
    super(
      'Hourly rate must be greater than zero. Complete onboarding before creating transactions or wishlist items.',
    );
  }
}
