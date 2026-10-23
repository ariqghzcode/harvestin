const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createTestServer } = require('./testHelper');

describe('API Security, Healthcheck & Middleware Tests', () => {
  const testServer = createTestServer();
  let baseUrl;

  before(async () => {
    await testServer.start();
    baseUrl = testServer.getBaseUrl();
  });

  after(async () => {
    await testServer.stop();
  });

  test('GET /health - responds with status healthy', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);

    const json = await res.json();
    assert.equal(json.status, 'healthy');
    assert.equal(json.service, 'harvestin-backend');
    assert.ok(json.timestamp);
  });

  test('GET / - returns API welcome message', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);

    const json = await res.json();
    assert.ok(json.message.includes('HarvestIn'));
  });

  test('GET /api/v1/invalid-route-xyz - handles 404 with structured error', async () => {
    const res = await fetch(`${baseUrl}/api/v1/invalid-route-xyz`);
    assert.equal(res.status, 404);

    const json = await res.json();
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'NOT_FOUND');
  });

  test('Security Headers - Helmet security headers are present', async () => {
    const res = await fetch(`${baseUrl}/health`);
    // Helmet sets Content-Security-Policy or X-DNS-Prefetch-Control or X-Content-Type-Options
    const nosniff = res.headers.get('x-content-type-options');
    assert.equal(nosniff, 'nosniff');
  });
});
