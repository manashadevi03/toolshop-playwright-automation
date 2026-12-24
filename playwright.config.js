import { defineConfig, devices } from '@playwright/test';

const SHOP = 'https://practicesoftwaretesting.com';
const SHOP_WITH_BUGS = 'https://with-bugs.practicesoftwaretesting.com';
const API = 'https://api.practicesoftwaretesting.com';
const inCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2, // a public site that other people use too, so we go easy on it
  retries: inCI ? 1 : 0,
  forbidOnly: inCI, // stops a forgotten test.only from hiding the other tests
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'results.json' }],
  ],
  use: {
    baseURL: SHOP,
    testIdAttribute: 'data-test', // the shop marks its elements with data-test
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testMatch: /api\.spec\.js/, use: { baseURL: API } },
    {
      name: 'chrome',
      testIgnore: /(api|known-bugs)\.spec\.js/,
      use: { ...devices['Desktop Chrome'] },
    },
    // The other browsers run only the most important tests
    {
      name: 'firefox',
      testIgnore: /(api|known-bugs)\.spec\.js/,
      grep: /@smoke/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'safari',
      testIgnore: /(api|known-bugs)\.spec\.js/,
      grep: /@smoke/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'phone',
      testIgnore: /(api|known-bugs)\.spec\.js/,
      grep: /@smoke/,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'known-bugs',
      testMatch: /known-bugs\.spec\.js/,
      // This version of the shop has addresses like /#/contact
      use: { ...devices['Desktop Chrome'], baseURL: SHOP_WITH_BUGS, routePrefix: '/#' },
    },
  ],
});
