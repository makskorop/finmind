// Фіча 1: Safe-to-Spend
export interface SafeToSpendLimit {
    dailyLimit: number;
    remainingToday: number;
    currency: string;
  }
  
  // Фіча 3: Wishlist item
  export interface WishlistItem {
    id: string;
    title: string;
    price: number;
    hoursRequired: number; // Фіча 2: Конвертація в години
    coolingOffExpiresAt: string;
    status: 'ACTIVE' | 'ARCHIVED';
  }