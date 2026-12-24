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
});

export { expect };
