import { expect } from '@playwright/test';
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

  // Waits until the cart icon shows a new number. That is what a user waits for too,
  // and it works on both versions of the shop (one saves on the server, one in the browser).
  async addToCart(quantity = 1) {
    if (quantity !== 1) await this.quantity.fill(String(quantity));
    const before = (await this.cartCount.count()) ? await this.cartCount.textContent() : null;
    await this.addToCartButton.click();
    await expect(this.cartCount).toBeAttached();
    if (before !== null) await expect(this.cartCount).not.toHaveText(before);
  }
}
