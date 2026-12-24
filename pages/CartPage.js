import { BasePage } from './BasePage.js';

export class CartPage extends BasePage {
  constructor(page, routePrefix) {
    super(page, routePrefix);
    this.titles = page.getByTestId('product-title');
    this.quantity = page.getByTestId('product-quantity');
    this.linePrice = page.getByTestId('line-price');
    this.total = page.getByTestId('cart-total');
    this.removeButtons = page.locator('tbody .btn-danger');
    this.proceed = page.getByTestId('proceed-1');
  }

  // Uses the cart icon like a customer. On a phone the menu must be opened first.
  async open() {
    if (await this.phoneMenuButton.isVisible()) await this.phoneMenuButton.click();
    await this.cartIcon.click();
    await this.titles.first().waitFor();
  }

  async changeQuantity(value) {
    await this.quantity.first().fill(String(value));
    await this.quantity.first().press('Tab'); // the cart saves when you leave the box
  }
}
