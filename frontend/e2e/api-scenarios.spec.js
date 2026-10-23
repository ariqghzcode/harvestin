const { test, expect } = require('@playwright/test');

const API_BASE = process.env.API_BASE_URL || 'http://localhost:5000/api/v1';

test.describe('HarvestIn Backend API - Skenario Sukses & Gagal (Playwright)', () => {

  test.describe('1. Fitur Peta Geospasial & Pencarian Radius Terdekat', () => {
    test('[Sukses] GET /farmers/nearby - Mengambil petani dalam radius 20km', async ({ request }) => {
      const res = await request.get(`${API_BASE}/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=20`);
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.count).toBeGreaterThan(0);

      // Verifikasi setiap record memiliki atribut esensial
      for (const farmer of body.data) {
        expect(farmer.name).toBeTruthy();
        expect(farmer.commodity).toBeTruthy();
        expect(typeof farmer.distanceKm).toBe('number');
        expect(farmer.distanceKm).toBeLessThanOrEqual(20);
      }
    });

    test('[Sukses] GET /farmers/nearby - Filter berdasarkan siklus panen musiman (pre-order)', async ({ request }) => {
      const res = await request.get(`${API_BASE}/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=50&season_type=seasonal`);
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.success).toBe(true);
      for (const farmer of body.data) {
        expect(farmer.season).toBe('seasonal');
      }
    });

    test('[Sukses] GET /farmers/nearby - Filter berdasarkan kategori komoditas rempah', async ({ request }) => {
      const res = await request.get(`${API_BASE}/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=30&category=rempah`);
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.success).toBe(true);
      for (const farmer of body.data) {
        expect(farmer.category).toBe('rempah');
      }
    });

    test('[Gagal] GET /farmers/nearby - Ditolak jika koordinat latitude tidak valid (> 90)', async ({ request }) => {
      const res = await request.get(`${API_BASE}/farmers/nearby?lat=999&lng=107.5750`);
      expect(res.status()).toBe(400);

      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('INVALID_COORDINATES');
    });

    test('[Gagal] GET /farmers/nearby - Ditolak jika radius negatif atau 0', async ({ request }) => {
      const res = await request.get(`${API_BASE}/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=-10`);
      expect(res.status()).toBe(400);

      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('INVALID_RADIUS');
    });
  });

  test.describe('2. Fitur Tawar-Menawar Dua Arah & Deal Locked (Model inDrive)', () => {
    let orderId;

    test('[Sukses] POST /orders/bid - UMKM mengajukan tawaran kuantitas & harga awal', async ({ request }) => {
      const res = await request.post(`${API_BASE}/orders/bid`, {
        data: {
          commodityName: 'Cabai Rawit Merah Domba',
          farmerName: 'Pak Asep Ridwan',
          quantity: 40,
          unit: 'kg',
          basePrice: 35000,
          offeredPrice: 31000,
          deliveryMethod: 'pickup',
          paymentMethod: 'cod_cash',
          notes: 'Ambil langsung ke kebun Cibodas fajar hari.',
        },
      });

      expect(res.status()).toBe(201);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.id).toBeTruthy();
      expect(body.data.negotiationStatus).toBe('bidding');
      expect(body.data.lastOfferedBy).toBe('umkm');
      expect(Number(body.data.currentOfferedPrice)).toBe(31000);

      orderId = body.data.id;
    });

    test('[Sukses] POST /orders/:id/counter - Petani merespon dengan tawar balik (counter-offer)', async ({ request }) => {
      expect(orderId).toBeTruthy();

      const res = await request.post(`${API_BASE}/orders/${orderId}/counter`, {
        data: {
          counterPrice: 33000,
          notes: 'Untuk 40 kg kualitas super, harga pasnya Rp 33.000 ya.',
        },
      });

      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.negotiationStatus).toBe('counter_offered');
      expect(body.data.lastOfferedBy).toBe('petani');
      expect(Number(body.data.currentOfferedPrice)).toBe(33000);
    });

    test('[Sukses] POST /orders/:id/accept-deal - Mengunci kesepakatan harga final (Deal Locked)', async ({ request }) => {
      expect(orderId).toBeTruthy();

      const res = await request.post(`${API_BASE}/orders/${orderId}/accept-deal`, {
        data: {
          agreedPrice: 33000,
        },
      });

      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.negotiationStatus).toBe('deal_agreed');
      expect(Number(body.data.agreedPricePerUnit)).toBe(33000);
      expect(Number(body.data.totalAgreedAmount)).toBe(40 * 33000);
    });

    test('[Gagal] POST /orders/bid - Ditolak jika kuantitas atau harga tidak disertakan', async ({ request }) => {
      const res = await request.post(`${API_BASE}/orders/bid`, {
        data: { offeredPrice: 30000 },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('VALIDATION_ERROR');
    });

    test('[Gagal] POST /orders/bid - Ditolak jika kuantitas bernilai negatif', async ({ request }) => {
      const res = await request.post(`${API_BASE}/orders/bid`, {
        data: { quantity: -50, offeredPrice: 30000 },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('VALIDATION_ERROR');
    });

    test('[Gagal] POST /orders/:id/counter - Ditolak jika harga tawar balik non-positif', async ({ request }) => {
      const res = await request.post(`${API_BASE}/orders/${orderId || 'dummy'}/counter`, {
        data: { counterPrice: 0 },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('VALIDATION_ERROR');
    });

    test('[Gagal] GET /orders/:id - Ditolak dengan 404 jika order tidak ditemukan', async ({ request }) => {
      const res = await request.get(`${API_BASE}/orders/00000000-0000-0000-0000-000000000000`);
      expect(res.status()).toBe(404);

      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('NOT_FOUND');
    });
  });

  test.describe('3. Fitur Ulasan Terverifikasi & Penilaian Multi-Kriteria', () => {
    let reviewId;

    test('[Sukses] GET /reviews/farmer/:id - Mengambil ulasan riil beserta 3 skor kriteria', async ({ request }) => {
      const res = await request.get(`${API_BASE}/reviews/farmer/1`);
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.count).toBeGreaterThan(0);

      const first = body.data[0];
      expect(first.comment).toBeTruthy();
      expect(Number(first.rating)).toBeGreaterThanOrEqual(1);
    });

    test('[Sukses] POST /reviews - Menulis ulasan dengan skor kesegaran, akurasi grade, ketepatan waktu', async ({ request }) => {
      const res = await request.post(`${API_BASE}/reviews`, {
        data: {
          orderId: '00000000-0000-0000-0000-000000000001',
          farmerId: '00000000-0000-0000-0000-000000000002',
          rating: 5,
          freshnessScore: 5.0,
          accuracyScore: 4.8,
          onTimeScore: 5.0,
          comment: 'Kualitas cabai sangat segar, timbangan digital tepat tanpa selisih!',
        },
      });

      expect(res.status()).toBe(201);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.id).toBeTruthy();
      reviewId = body.data.id;
    });

    test('[Sukses] PATCH /reviews/:id/reply - Petani memberikan tanggapan resmi kemitraan', async ({ request }) => {
      const res = await request.patch(`${API_BASE}/reviews/${reviewId || '1'}/reply`, {
        data: {
          replyText: 'Terima kasih atas kepercayaannya Bu Siti, kami jaga selalu mutu petikannya.',
        },
      });

      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.data.farmerReply).toBeTruthy();
    });

    test('[Gagal] POST /reviews - Ditolak jika orderId tidak ada (wajib verifikasi transaksi riil)', async ({ request }) => {
      const res = await request.post(`${API_BASE}/reviews`, {
        data: {
          rating: 5,
          comment: 'Ulasan tanpa transaksi',
        },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('VALIDATION_ERROR');
    });

    test('[Gagal] POST /reviews - Ditolak jika skor rating melebihi 5.0', async ({ request }) => {
      const res = await request.post(`${API_BASE}/reviews`, {
        data: {
          orderId: '00000000-0000-0000-0000-000000000001',
          rating: 6.5,
          comment: 'Skor tidak valid',
        },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  test.describe('4. Keamanan Server & Healthcheck', () => {
    test('[Sukses] GET /health - Server sehat dan operasional', async ({ request }) => {
      const res = await request.get('http://localhost:5000/health');
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.status).toBe('healthy');
      expect(body.service).toBe('harvestin-backend');
    });

    test('[Gagal] GET /api/v1/invalid-route - 404 terformat rapi', async ({ request }) => {
      const res = await request.get(`${API_BASE}/non-existent-route-404`);
      expect(res.status()).toBe(404);

      const body = await res.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('NOT_FOUND');
    });
  });
});
