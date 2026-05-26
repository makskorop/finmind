import {
  WishlistStatus,
  type WishlistItem,
} from '@finmind/shared-types';

export type WishlistTab = 'active' | 'archived';

const ACTIVE_STATUSES: WishlistStatus[] = [
  WishlistStatus.ACTIVE_COOLING,
  WishlistStatus.ACTIVE_AVAILABLE,
];

const ARCHIVED_STATUSES: WishlistStatus[] = [
  WishlistStatus.COMPLETED,
  WishlistStatus.ARCHIVED,
  WishlistStatus.CANCELED,
];

export function filterWishlistByTab(
  items: WishlistItem[],
  tab: WishlistTab,
): WishlistItem[] {
  const allowed = tab === 'active' ? ACTIVE_STATUSES : ARCHIVED_STATUSES;
  return items.filter((item) => allowed.includes(item.status));
}
