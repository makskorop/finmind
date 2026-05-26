import type { WishlistStatus } from '../enums/wishlist-status.enum';

export interface WishlistItem {
  id: string;
  userId: string;
  title: string;
  price: string;
  hoursRequired: string;
  coolingOffHours: number;
  status: WishlistStatus;
  createdAt: string;
  coolingOffExpiresAt: string;
}
