export type SeasonType = 'all' | 'regular' | 'seasonal';
export type CategorySlug = 'all' | 'rempah' | 'sayur' | 'buah' | 'palawija';
export type HarvestStatus = 'ready' | 'preorder' | 'outofstock';
export type DeliveryMethod = 'pickup' | 'delivery' | 'transfer';
export type UserRole = 'umkm' | 'farmer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  avatarUrl?: string;
  umkmProfile?: UmkmLocation;
  farmerProfile?: any;
}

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
  id: string | number;
  farmerProfileId?: string;
  listingId?: string;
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
  listings?: any[];
}

export interface VerifiedReview {
  id: string;
  orderId?: string;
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
  farmerId?: string | number;
  harvestListingId?: string;
  commodity: string;
  farmer: string;
  basePrice: number;
  unit: string;
  quantity: number;
  offeredPrice: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod?: string;
  notes?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  farmerId: string;
  umkmId: string;
  harvestListingId?: string;
  quantity: number;
  unit: string;
  listingPricePerUnit: number;
  currentOfferedPrice: number;
  agreedPricePerUnit?: number;
  totalAgreedAmount?: number;
  negotiationStatus: 'bidding' | 'counter_offered' | 'deal_agreed' | 'in_fulfillment' | 'ready_for_pickup' | 'completed' | 'cancelled' | 'rejected';
  lastOfferedBy: 'umkm' | 'petani';
  deliveryMethod: string;
  paymentMethod: string;
  notes?: string;
  agreedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
