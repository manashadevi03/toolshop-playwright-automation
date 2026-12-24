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
