const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createTestServer } = require('./testHelper');

describe('inDrive Bidding & Deal Agreement API', () => {
  const testServer = createTestServer();
  let baseUrl;
  let createdOrderId;

  before(async () => {
    await testServer.start();
    baseUrl = testServer.getBaseUrl();
  });

  after(async () => {
    await testServer.stop();
  });

  describe('Success Scenarios (inDrive Flow)', () => {
    test('POST /api/v1/orders/bid - Step 1: UMKM creates initial bid offer', async () => {
      const bidPayload = {
        commodityName: 'Cabai Rawit Merah Domba',
        farmerName: 'Pak Asep Ridwan',
        quantity: 50,
        unit: 'kg',
        basePrice: 35000,
        offeredPrice: 31000,
        deliveryMethod: 'pickup',
        paymentMethod: 'cod_cash',
        notes: 'Penawaran untuk Warung Bu Siti, ambil langsung ke kebun.',
      };

      const res = await fetch(`${baseUrl}/api/v1/orders/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bidPayload),
      });

      assert.equal(res.status, 201);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.data.id, 'Should generate order ID');
      assert.equal(json.data.negotiationStatus, 'bidding');
      assert.equal(json.data.lastOfferedBy, 'umkm');
      assert.equal(Number(json.data.currentOfferedPrice), 31000);

      createdOrderId = json.data.id;
    });

    test('POST /api/v1/orders/:id/counter - Step 2: Farmer submits counter-offer (harga tengah)', async () => {
      assert.ok(createdOrderId, 'Requires order from step 1');

      const counterPayload = {
        counterPrice: 33000,
        notes: 'Untuk 50 kg cabai super petik fajar, harga tengah pasnya di Rp 33.000/kg ya Bu Siti.',
      };

      const res = await fetch(`${baseUrl}/api/v1/orders/${createdOrderId}/counter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(counterPayload),
      });

      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.data.negotiationStatus, 'counter_offered');
      assert.equal(json.data.lastOfferedBy, 'petani');
      assert.equal(Number(json.data.currentOfferedPrice), 33000);
    });

    test('POST /api/v1/orders/:id/accept-deal - Step 3: UMKM accepts counter-offer (Deal Locked)', async () => {
      assert.ok(createdOrderId, 'Requires order from step 1');

      const acceptPayload = {
        agreedPrice: 33000,
      };

      const res = await fetch(`${baseUrl}/api/v1/orders/${createdOrderId}/accept-deal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(acceptPayload),
      });

      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.data.negotiationStatus, 'deal_agreed');
      assert.equal(Number(json.data.agreedPricePerUnit), 33000);
      // Total amount should be 50 * 33000 = 1,650,000
      assert.equal(Number(json.data.totalAgreedAmount), 1650000);
      assert.ok(json.data.agreedAt, 'Should record agreed timestamp');
    });

    test('GET /api/v1/orders/:id - Step 4: Retrieve locked order details', async () => {
      assert.ok(createdOrderId, 'Requires order from step 1');

      const res = await fetch(`${baseUrl}/api/v1/orders/${createdOrderId}`);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.data.id, createdOrderId);
      assert.equal(json.data.negotiationStatus, 'deal_agreed');
    });
  });

  describe('Failure & Edge Cases Scenarios', () => {
    test('POST /api/v1/orders/bid - rejects request missing quantity', async () => {
      const res = await fetch(`${baseUrl}/api/v1/orders/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offeredPrice: 30000 }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/orders/bid - rejects request missing offeredPrice', async () => {
      const res = await fetch(`${baseUrl}/api/v1/orders/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: 50 }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/orders/bid - rejects negative quantity', async () => {
      const res = await fetch(`${baseUrl}/api/v1/orders/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: -10, offeredPrice: 30000 }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/orders/bid - rejects zero or negative offeredPrice', async () => {
      const res = await fetch(`${baseUrl}/api/v1/orders/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: 10, offeredPrice: 0 }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/orders/:id/counter - rejects counterPrice <= 0', async () => {
      const res = await fetch(`${baseUrl}/api/v1/orders/${createdOrderId || 'dummy'}/counter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ counterPrice: -5000 }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('GET /api/v1/orders/:id - returns 404 for unknown order ID', async () => {
      const res = await fetch(`${baseUrl}/api/v1/orders/00000000-0000-0000-0000-000000000000`);
      assert.equal(res.status, 404);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'NOT_FOUND');
    });
  });
});
