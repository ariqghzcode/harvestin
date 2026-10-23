const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createTestServer } = require('./testHelper');

describe('Farmer Proximity & Spatial Search API', () => {
  const testServer = createTestServer();
  let baseUrl;

  before(async () => {
    await testServer.start();
    baseUrl = testServer.getBaseUrl();
  });

  after(async () => {
    await testServer.stop();
  });

  describe('Success Scenarios', () => {
    test('GET /api/v1/farmers/nearby - returns nearby farmers within default 20km radius', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=20`);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.count > 0);

      // Verify each farmer has required distance and commodity fields
      for (const farmer of json.data) {
        assert.ok(farmer.name, 'Farmer should have a name');
        assert.ok(farmer.commodity, 'Farmer should have a commodity');
        assert.ok(typeof farmer.lat === 'number', 'Latitude should be number');
        assert.ok(typeof farmer.lng === 'number', 'Longitude should be number');
        assert.ok(farmer.distanceKm <= 20, `Distance ${farmer.distanceKm} should be <= 20km`);
      }
    });

    test('GET /api/v1/farmers/nearby - filters by seasonal cycle (season_type=seasonal)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=50&season_type=seasonal`);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      for (const farmer of json.data) {
        assert.equal(farmer.season, 'seasonal');
      }
    });

    test('GET /api/v1/farmers/nearby - filters by regular cycle (season_type=regular)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=30&season_type=regular`);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      for (const farmer of json.data) {
        assert.equal(farmer.season, 'regular');
      }
    });

    test('GET /api/v1/farmers/nearby - filters by category (category=rempah)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=30&category=rempah`);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      for (const farmer of json.data) {
        assert.equal(farmer.category, 'rempah');
      }
    });

    test('GET /api/v1/farmers/:id - returns farmer detail by ID', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/1`);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.data);
    });
  });

  describe('Failure & Edge Cases Scenarios', () => {
    test('GET /api/v1/farmers/nearby - rejects invalid latitude (> 90)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=999&lng=107.5750`);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_COORDINATES');
    });

    test('GET /api/v1/farmers/nearby - rejects invalid longitude (> 180)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=-6.9175&lng=500`);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_COORDINATES');
    });

    test('GET /api/v1/farmers/nearby - rejects non-numeric coordinates', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=bandung&lng=kulon`);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_COORDINATES');
    });

    test('GET /api/v1/farmers/nearby - rejects negative radius_km', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=-5`);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_RADIUS');
    });

    test('GET /api/v1/farmers/nearby - rejects zero radius_km', async () => {
      const res = await fetch(`${baseUrl}/api/v1/farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=0`);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_RADIUS');
    });
  });
});
