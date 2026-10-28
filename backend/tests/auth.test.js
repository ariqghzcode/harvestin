const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createTestServer } = require('./testHelper');

describe('User Authentication & RBAC API', () => {
  const testServer = createTestServer();
  let baseUrl;
  let testUmkmToken;
  let testFarmerToken;

  const uniqueId = Date.now();
  const testUmkmUser = {
    name: `Bu Dewi Katering ${uniqueId}`,
    email: `dewi_${uniqueId}@katering.id`,
    password: 'password123',
    phoneNumber: `0819${Math.floor(10000000 + Math.random() * 90000000)}`,
    role: 'umkm',
    businessName: `Katering Bu Dewi ${uniqueId}`,
    districtName: 'Bandung Kulon',
    address: 'Jl. Holis No. 99',
  };

  const testFarmerUser = {
    name: `Kang Herman ${uniqueId}`,
    email: `herman_${uniqueId}@petani.id`,
    password: 'password123',
    phoneNumber: `0818${Math.floor(10000000 + Math.random() * 90000000)}`,
    role: 'farmer',
    farmName: `Kebun Sayur Kang Herman ${uniqueId}`,
    poktanName: 'Kelompok Tani Cisarua',
    address: 'Cisarua, Bandung Barat',
  };

  before(async () => {
    await testServer.start();
    baseUrl = testServer.getBaseUrl();
  });

  after(async () => {
    await testServer.stop();
  });

  describe('User Registration Scenarios', () => {
    test('POST /api/v1/auth/register - successfully registers UMKM user with profile', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testUmkmUser),
      });

      assert.equal(res.status, 201);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.token, 'Should return JWT token');
      assert.equal(json.user.role, 'umkm');
      assert.equal(json.user.email, testUmkmUser.email);
      assert.ok(json.user.profile, 'Should create UMKM profile');

      testUmkmToken = json.token;
    });

    test('POST /api/v1/auth/register - successfully registers Farmer user with profile', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testFarmerUser),
      });

      assert.equal(res.status, 201);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.token, 'Should return JWT token');
      assert.equal(json.user.role, 'farmer');
      assert.equal(json.user.email, testFarmerUser.email);

      testFarmerToken = json.token;
    });

    test('POST /api/v1/auth/register - rejects missing required fields', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'incomplete@test.com' }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/auth/register - rejects invalid email format', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Invalid Email User',
          email: 'not-an-email',
          password: 'password123',
          phoneNumber: '081234567899',
          role: 'umkm',
        }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/auth/register - rejects password shorter than 6 characters', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Short Pass User',
          email: `shortpass_${uniqueId}@test.com`,
          password: '123',
          phoneNumber: `0817${Math.floor(10000000 + Math.random() * 90000000)}`,
          role: 'umkm',
        }),
      });

      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/auth/register - rejects duplicate email registration', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...testUmkmUser,
          phoneNumber: '089999999999',
        }),
      });

      assert.equal(res.status, 409);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'DUPLICATE_EMAIL');
    });
  });

  describe('User Login Scenarios', () => {
    test('POST /api/v1/auth/login - successfully authenticates with valid credentials', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUmkmUser.email,
          password: testUmkmUser.password,
        }),
      });

      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.token, 'Should return JWT token');
      assert.equal(json.user.role, 'umkm');
      assert.equal(json.user.email, testUmkmUser.email);
    });

    test('POST /api/v1/auth/login - rejects incorrect password', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUmkmUser.email,
          password: 'wrongpassword',
        }),
      });

      assert.equal(res.status, 401);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_CREDENTIALS');
    });

    test('POST /api/v1/auth/login - rejects non-existent email', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'unknown_account@nowhere.com',
          password: 'password123',
        }),
      });

      assert.equal(res.status, 401);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_CREDENTIALS');
    });
  });

  describe('Profile & Current UMKM Retrieval', () => {
    test('GET /api/v1/auth/me - returns user profile with valid JWT', async () => {
      assert.ok(testUmkmToken, 'Requires token from register');

      const res = await fetch(`${baseUrl}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${testUmkmToken}` },
      });

      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.data.email, testUmkmUser.email);
      assert.equal(json.data.role, 'umkm');
    });

    test('GET /api/v1/auth/me - rejects unauthorized access without Bearer token', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/me`);
      assert.equal(res.status, 401);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'UNAUTHORIZED');
    });

    test('GET /api/v1/umkm/current - returns default or active UMKM data', async () => {
      const res = await fetch(`${baseUrl}/api/v1/umkm/current`);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.data.name, 'Should have business name');
      assert.ok(typeof json.data.lat === 'number', 'Should have numeric latitude');
      assert.ok(typeof json.data.lng === 'number', 'Should have numeric longitude');
    });
  });
});
