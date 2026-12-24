import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { ProductPage } from '../pages/ProductPage.js';
import { CartPage } from '../pages/CartPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';
import { ContactPage } from '../pages/ContactPage.js';

// Every test gets the page objects it names, already created.
export const test = base.extend({
  routePrefix: ['', { option: true }], // set in playwright.config.js for each project
  homePage: async ({ page, routePrefix }, use) => use(new HomePage(page, routePrefix)),
  productPage: async ({ page, routePrefix }, use) => use(new ProductPage(page, routePrefix)),
  cartPage: async ({ page, routePrefix }, use) => use(new CartPage(page, routePrefix)),
  checkoutPage: async ({ page, routePrefix }, use) => use(new CheckoutPage(page, routePrefix)),
  contactPage: async ({ page, routePrefix }, use) => use(new ContactPage(page, routePrefix)),

  // Runs for every test by itself. When a test fails, its report also lists the
  // network calls that went wrong, which often shows the reason at once.
  networkProblems: [
    async ({ page }, use, testInfo) => {
      const problems = [];
      const short = (url) => url.split('?')[0];
      page.on('requestfailed', (r) => problems.push(`${r.method()} ${short(r.url())} ${r.failure()?.errorText}`));
      page.on('response', (r) => {
        if (r.status() >= 400) problems.push(`${r.request().method()} ${short(r.url())} ${r.status()}`);
      });
      await use();
      if (testInfo.status !== testInfo.expectedStatus && problems.length)
        await testInfo.attach('network-problems', { body: problems.join('\n'), contentType: 'text/plain' });
    },
    { auto: true },
  ],
});

export { expect };
