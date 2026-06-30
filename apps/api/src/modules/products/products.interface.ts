export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviews: number;
  category: 'cakes' | 'cookies' | 'savories' | 'gifts' | 'breads';
  tag?: string;
  isEgglessAvailable?: boolean;
  availableWeights?: number[]; // in kg, e.g. [0.5, 1, 2]
  availableFlavors?: string[];
  serves?: string;
  prepTime?: string;
  sweetness?: string;
  deletedAt?: string; // ISO timestamp, present means soft-deleted
}

export interface Addon {
  id: string;
  name: string;
  price: number;
  image: string;
  category: 'candles' | 'poppers' | 'drinks' | 'flowers' | 'gift-wrap' | 'macarons';
}
