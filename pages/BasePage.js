import { test } from '@playwright/test';

// Things that every page has: the menu, the cart icon and the messages.
export class BasePage {
  constructor(page, routePrefix = '') {
    this.page = page;
    this.routePrefix = routePrefix;
    this.homeLink = page.getByTestId('nav-home');
    this.categoriesMenu = page.getByTestId('nav-categories');
    this.cartIcon = page.getByTestId('nav-cart');
    this.phoneMenuButton = page.getByRole('button', { name: 'Toggle navigation' });
    this.cartCount = page.getByTestId('cart-quantity');
  }

  async open(path = '/') {
    await this.page.goto(this.routePrefix + path);
  }

  // Waits for the page. The site is protected by a security service that sometimes
  // asks "are you a bot?". We do not try to get past it: the test is skipped and says why.
  async waitForPage(element) {
    const securityCheck = this.page.getByRole('heading', { name: /security verification/i });
    await element.first().or(securityCheck).first().waitFor();
    test.skip(await securityCheck.isVisible(), 'Stopped by the security check of the site');
  }

  message(text) {
    return this.page.getByText(text).first();
  }

  // Starts listening before the action, so a fast answer is not missed.
  // The method is not checked, because the shop asks for its lists with QUERY, not GET.
  async andWaitForProducts(action) {
    const answer = this.page.waitForResponse(
      (r) => r.url().includes('/products') && r.request().method() !== 'OPTIONS' && r.ok(),
    );
    await action();
    await answer;
  }
}
