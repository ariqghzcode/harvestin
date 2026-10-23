const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createTestServer } = require('./testHelper');

describe('Verified Reviews & Multi-Criteria Reputation API', () => {
  const testServer = createTestServer();
  let baseUrl;
  let testReviewId;

  before(async () => {
    await testServer.start();
    baseUrl = testServer.getBaseUrl();
  });

  after(async () => {
    await testServer.stop();
  });

  describe('Success Scenarios', () => {
    test('GET /api/v1/reviews/farmer/:farmerId - returns verified reviews with 3 criteria breakdown', async () => {
      const res = await fetch(`${baseUrl}/api/v1/reviews/farmer/1`);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.count > 0);

      const firstReview = json.data[0];
      assert.ok(firstReview.orderNumber || firstReview.order?.orderNumber, 'Should be tied to a verified order');
      assert.ok(Number(firstReview.rating) >= 1 && Number(firstReview.rating) <= 5);
      assert.ok(firstReview.comment, 'Should have user review text');
    });

    test('POST /api/v1/reviews - creates a new verified review with 3 criteria scores', async () => {
      const reviewPayload = {
        orderId: '00000000-0000-0000-0000-000000000001',
        farmerId: '00000000-0000-0000-0000-000000000002',
        rating: 5,
        freshnessScore: 4.9,
        accuracyScore: 4.8,
        onTimeScore: 5.0,
        comment: 'Cabai segar sekali baru dipetik pagi hari, timbangan digital sangat transparan!',
      };

      const res = await fetch(`${baseUrl}/api/v1/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewPayload),
      });

      assert.equal(res.status, 201);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.data.id);
      assert.equal(Number(json.data.rating), 5);
      assert.equal(Number(json.data.freshnessScore), 4.9);

      testReviewId = json.data.id;
    });

    test('PATCH /api/v1/reviews/:id/reply - farmer submits official response', async () => {
      const replyPayload = {
        replyText: 'Terima kasih Bu Siti! Senang bermitra dengan Warung Bu Siti, langganan terus ya.',
      };

      const res = await fetch(`${baseUrl}/api/v1/reviews/${testReviewId || '1'}/reply`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(replyPayload),
      });

      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.data.farmerReply, replyPayload.replyText);
    });
  });

  describe('Failure & Edge Cases Scenarios', () => {
    test('POST /api/v1/reviews - rejects review missing orderId (unverified transaction violation)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: 5,
          comment: 'Ulasan tanpa transaksi riil',
        }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/reviews - rejects rating greater than 5', async () => {
      const res = await fetch(`${baseUrl}/api/v1/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: '00000000-0000-0000-0000-000000000001',
          rating: 6,
          comment: 'Rating terlalu tinggi',
        }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/reviews - rejects rating less than 1', async () => {
      const res = await fetch(`${baseUrl}/api/v1/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: '00000000-0000-0000-0000-000000000001',
          rating: 0,
          comment: 'Rating nol tidak valid',
        }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('PATCH /api/v1/reviews/:id/reply - rejects empty reply text', async () => {
      const res = await fetch(`${baseUrl}/api/v1/reviews/${testReviewId || '1'}/reply`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replyText: '' }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });
  });
});
