export interface SafeToSpendLimit {
    dailyLimit: number;
    remainingToday: number;
    currency: string;
}
export interface WishlistItem {
    id: string;
    title: string;
    price: number;
    hoursRequired: number;
    coolingOffExpiresAt: string;
    status: 'ACTIVE' | 'ARCHIVED';
}
