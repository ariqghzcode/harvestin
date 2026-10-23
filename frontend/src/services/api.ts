import { Farmer, DealOffer, VerifiedReview, SeasonType, CategorySlug } from '@/types';
import { initialFarmers, initialReviews } from '@/data/mockData';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export async function fetchNearbyFarmers(
  radiusKm: number = 20,
  season: SeasonType = 'all',
  category: CategorySlug = 'all'
): Promise<Farmer[]> {
  try {
    const params = new URLSearchParams({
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
    // Graceful offline fallback to client mock dataset
    console.warn('[API] Backend offline or unreachable, using client mock data:', err);
  }

  // Fallback client filter
  return initialFarmers.filter((f) => {
    const matchRadius = f.distanceKm <= radiusKm;
    const matchSeason = season === 'all' || f.season === season;
    const matchCat = category === 'all' || f.category === category;
    return matchRadius && matchSeason && matchCat;
  });
}

export async function submitBid(offer: DealOffer) {
  try {
    const res = await fetch(`${API_BASE_URL}/orders/bid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(offer),
    });

    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[API] Bid submission offline fallback:', err);
  }

  return {
    success: true,
    message: 'Tawaran berhasil diajukan (Mode Simulasi)',
    data: offer,
  };
}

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
    console.warn('[API] Reviews offline fallback:', err);
  }

  return initialReviews;
}
