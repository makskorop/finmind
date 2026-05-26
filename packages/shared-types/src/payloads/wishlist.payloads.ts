export interface CreateWishlistItemPayload {
  title: string;
  price: number;
  coolingOffHours: number;
}

export interface UpdateWishlistItemPayload {
  title?: string;
  price?: number;
}
