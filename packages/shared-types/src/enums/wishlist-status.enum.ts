export const WishlistStatus = {
  ACTIVE_COOLING: 'ACTIVE_COOLING',
  ACTIVE_AVAILABLE: 'ACTIVE_AVAILABLE',
  COMPLETED: 'COMPLETED',
  ARCHIVED: 'ARCHIVED',
  CANCELED: 'CANCELED',
} as const;

export type WishlistStatus =
  (typeof WishlistStatus)[keyof typeof WishlistStatus];
