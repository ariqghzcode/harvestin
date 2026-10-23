const { defineConfig, devices } = require('@playwright/test');

// Detect if headed mode is enabled via CLI flag (--headed) or environment variable
const isHeaded = process.argv.includes('--headed') || Boolean(process.env.HEADED);

// When headed, introduce a comfortable delay (slowMo: 1000ms / 1s) so user can visually inspect every interaction
const slowMoDelay = isHeaded
  ? (process.env.SLOWMO ? parseInt(process.env.SLOWMO, 10) : 1000)
  : 0;

module.exports = defineConfig({
  testDir: './e2e',
  timeout: isHeaded ? 90000 : 45000,
  expect: {
    timeout: 10000,
  },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    launchOptions: {
      slowMo: slowMoDelay,
    },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
