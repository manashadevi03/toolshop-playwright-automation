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
    // The first product sends two calls: POST /carts makes the cart and
    // POST /carts/<id> puts the product in it. Only the second one means "saved".
    const saved = this.page.waitForResponse(
      (r) => /\/carts\/\w+$/.test(r.url()) && r.request().method() === 'POST' && r.ok(),
    );
    await this.addToCartButton.click();
    await saved;
  }
}
