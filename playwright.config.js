// @ts-check
const { defineConfig, devices } = require('@playwright/test');

const STORAGE_STATE = 'tests/.auth/standard-user.json';

/**
 * Three projects:
 *  - ui-setup    : logs in once and saves the session to STORAGE_STATE
 *  - ui-chromium : browser tests against https://www.saucedemo.com, reusing that session
 *  - api         : request-only tests against https://restful-booker.herokuapp.com
 *
 * Reports are written to reports/ (HTML + JUnit). Both are ignored by git and
 * uploaded as CI artifacts.
 */
module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
  ],

  use: {
    baseURL: 'https://www.saucedemo.com',
    // saucedemo marks its stable hooks with data-test, not the default data-testid.
    testIdAttribute: 'data-test',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'ui-setup',
      testMatch: /auth\.setup\.js/,
    },
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      dependencies: ['ui-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: STORAGE_STATE,
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL || 'https://restful-booker.herokuapp.com',
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
