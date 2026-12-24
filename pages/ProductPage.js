import { BasePage } from './BasePage.js';

export class ProductPage extends BasePage {
  constructor(page, routePrefix) {
    super(page, routePrefix);
    this.name = page.locator('h1[data-test="product-name"]');
    this.unitPrice = page.getByTestId('unit-price');
    this.quantity = page.getByTestId('quantity');
    this.plus = page.getByTestId('increase-quantity');
    this.minus = page.getByTestId('decrease-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  async price() {
    return Number((await this.unitPrice.innerText()).replace('$', ''));
  }

  async addToCart(quantity = 1) {
    if (quantity !== 1) await this.quantity.fill(String(quantity));
    const saved = this.page.waitForResponse(
      (r) => r.url().includes('/carts') && r.request().method() === 'POST',
    );
    await this.addToCartButton.click();
    await saved;
  }
}
