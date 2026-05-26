import type { CreateWishlistItemPayload } from '@finmind/shared-types';

export type WishlistFormValues = CreateWishlistItemPayload & {
  priceInput: string;
  coolingOffHoursInput: string;
};
