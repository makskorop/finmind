import { WishlistStatus } from '@finmind/shared-types';
import { IsEnum } from 'class-validator';

export class UpdateWishlistStatusDto {
  @IsEnum(WishlistStatus)
  status: WishlistStatus;
}
