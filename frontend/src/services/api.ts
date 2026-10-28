import {
  Farmer,
  DealOffer,
  VerifiedReview,
  SeasonType,
  CategorySlug,
  UmkmLocation,
  User,
  OrderRecord,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

// Helper to get stored auth token
function getAuthHeader(token?: string | null): Record<string, string> {
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem('harvestin_token') : null);
  if (authToken) {
    return { Authorization: `Bearer ${authToken}` };
  }
  return {};
}

// ----------------------------------------------------------------------------
// 1. Authentication & User Management API
// ----------------------------------------------------------------------------
export async function loginUser(payload: { email: string; password: string }) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error?.message || 'Login gagal, periksa email dan kata sandi Anda');
  }
  return json;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  role: 'umkm' | 'farmer';
  businessName?: string;
  districtName?: string;
  farmName?: string;
  poktanName?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error?.message || 'Registrasi gagal');
  }
  return json;
}

export async function fetchCurrentUser(token?: string | null): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(token),
      },
    });

    if (res.ok) {
      const json = await res.json();
      return json.data || null;
    }
  } catch (err) {
    console.warn('[API] fetchCurrentUser error:', err);
  }
  return null;
}

export async function fetchCurrentUmkm(token?: string | null): Promise<UmkmLocation> {
  try {
    const res = await fetch(`${API_BASE_URL}/umkm/current`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(token),
      },
    });

    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('[API] fetchCurrentUmkm fallback:', err);
  }

  return {
    id: 'guest',
    name: 'Guest',
    businessType: 'Mode Tamu',
    district: 'Bandung Kulon',
    address: 'Bandung Kulon, Kota Bandung',
    lat: -6.9175,
    lng: 107.575,
    initials: 'G',
  };
}

// ----------------------------------------------------------------------------
// 2. Proximity Farmers & Listings API
// ----------------------------------------------------------------------------
export async function fetchNearbyFarmers(
  radiusKm: number = 20,
  season: SeasonType = 'all',
  category: CategorySlug = 'all',
  lat: number = -6.9175,
  lng: number = 107.575
): Promise<Farmer[]> {
  try {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radius_km: radiusKm.toString(),
      ...(season !== 'all' ? { season_type: season } : {}),
      ...(category !== 'all' ? { category } : {}),
    });

    const res = await fetch(`${API_BASE_URL}/farmers/nearby?${params.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('[API] Backend offline or unreachable:', err);
  }

  return [];
}

// ----------------------------------------------------------------------------
// 3. inDrive Bidding & Deal Agreement API
// ----------------------------------------------------------------------------
export async function submitBid(offer: DealOffer, token?: string | null) {
  const payload = {
    farmerId: offer.farmerId,
    harvestListingId: offer.harvestListingId,
    commodityName: offer.commodity,
    farmerName: offer.farmer,
    quantity: offer.quantity,
    unit: offer.unit || 'kg',
    basePrice: offer.basePrice,
    offeredPrice: offer.offeredPrice,
    deliveryMethod: offer.deliveryMethod,
    paymentMethod: offer.paymentMethod || 'cod_cash',
    notes: offer.notes,
  };

  const res = await fetch(`${API_BASE_URL}/orders/bid`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(token),
    },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error?.message || 'Gagal mengajukan tawaran harga');
  }
  return json;
}

export async function counterBid(orderId: string, counterPrice: number, notes?: string, token?: string | null) {
  const res = await fetch(`${API_BASE_URL}/orders/${orderId}/counter`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(token),
    },
    body: JSON.stringify({ counterPrice, notes }),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error?.message || 'Gagal mengirim tawar balik');
  }
  return json;
}

export async function acceptDeal(orderId: string, agreedPrice: number, token?: string | null) {
  const res = await fetch(`${API_BASE_URL}/orders/${orderId}/accept-deal`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(token),
    },
    body: JSON.stringify({ agreedPrice }),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error?.message || 'Gagal mengunci kesepakatan');
  }
  return json;
}

export async function fetchOrders(token?: string | null): Promise<OrderRecord[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(token),
      },
    });

    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('[API] fetchOrders error:', err);
  }
  return [];
}

// ----------------------------------------------------------------------------
// 4. Verified Reviews & Multi-Criteria Reputation API
// ----------------------------------------------------------------------------
export async function fetchFarmerReviews(farmerId: string | number): Promise<VerifiedReview[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/reviews/farmer/${farmerId}`);
    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('[API] Reviews fetch error:', err);
  }

  return [];
}

export async function createReview(formData: FormData, token?: string | null) {
  const res = await fetch(`${API_BASE_URL}/reviews`, {
    method: 'POST',
    headers: {
      ...getAuthHeader(token),
    },
    body: formData,
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error?.message || 'Gagal mengirim ulasan');
  }
  return json;
}
