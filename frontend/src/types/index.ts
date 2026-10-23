export type SeasonType = 'all' | 'regular' | 'seasonal';
export type CategorySlug = 'all' | 'rempah' | 'sayur' | 'buah' | 'palawija';
export type HarvestStatus = 'ready' | 'preorder' | 'outofstock';
export type DeliveryMethod = 'pickup' | 'delivery' | 'transfer';

export interface UmkmLocation {
  id: string;
  name: string;
  businessType: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  initials: string;
}

export interface Category {
  id: string;
  name: string;
  slug: CategorySlug;
  iconEmoji: string;
  description: string;
}

export interface Farmer {
  id: number;
  name: string;
  group: string;
  address: string;
  lat: number;
  lng: number;
  commodity: string;
  icon: string;
  price: number;
  unit: string;
  status: HarvestStatus;
  season: 'regular' | 'seasonal';
  category: CategorySlug;
  distance: string;
  distanceKm: number;
  capacity: number;
  minOrder: number;
  rating: number;
  reviewCount: number;
  badgeText: string;
  harvestProjection?: string;
}

export interface VerifiedReview {
  id: string;
  orderNumber: string;
  farmerName: string;
  farmerGroup: string;
  buyerName: string;
  buyerInitial: string;
  quantityOrdered: string;
  rating: number;
  freshnessScore: number;
  accuracyScore: number;
  onTimeScore: number;
  comment: string;
  reviewPhotos: string[];
  farmerReply?: string;
  createdAt: string;
}

export interface DealOffer {
  commodity: string;
  farmer: string;
  basePrice: number;
  unit: string;
  quantity: number;
  offeredPrice: number;
  deliveryMethod: DeliveryMethod;
  notes?: string;
}
