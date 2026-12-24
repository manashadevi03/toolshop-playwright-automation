import { BasePage } from './BasePage.js';

export class HomePage extends BasePage {
  constructor(page, routePrefix) {
    super(page, routePrefix);
    this.cards = page.locator('a[data-test^="product-"]');
    this.names = this.cards.getByTestId('product-name');
    this.sortList = page.getByTestId('sort');
    this.searchBox = page.getByTestId('search-query');
    this.searchButton = page.getByTestId('search-submit');
    this.clearSearchButton = page.getByTestId('search-reset');
    this.ecoFilter = page.getByTestId('eco-friendly-filter');
    this.maxPriceHandle = page.getByRole('slider', { name: 'ngx-slider-max' });
    this.nextPage = page.locator('.pagination-next a, [data-test="pagination-next"]').first();
  }

  async open(path = '/') {
    await super.open(path);
    await this.cards.first().waitFor();
  }

  async sortBy(value) {
    await this.andWaitForProducts(() => this.sortList.selectOption(value));
  }

  async searchFor(word) {
    await this.searchBox.fill(word);
    await this.andWaitForProducts(() => this.searchButton.click());
  }

  async filterByCategory(name) {
    await this.andWaitForProducts(() => this.page.getByLabel(name, { exact: true }).check());
  }

  async showOnlyEco() {
    await this.andWaitForProducts(() => this.ecoFilter.check());
  }

  // Page Down moves the handle 20 steps, so 4 times takes it from 100 to 20
  async setMaxPriceTo20() {
    await this.maxPriceHandle.focus();
    for (let i = 0; i < 4; i++) await this.maxPriceHandle.press('PageDown');
  }

  async prices() {
    const texts = await this.cards.allInnerTexts();
    return texts.map((t) => Number(t.match(/\$([\d.]+)/)[1]));
  }

  // The letter that is highlighted in the A B C D E rating
  async ratings() {
    return this.cards.locator('[data-test="co2-rating-badge"] .active').allInnerTexts();
  }

  // Stock changes on this site, so the tests take any product that is in stock
  async openProductInStock(position = 0) {
    await this.cards
      .filter({ hasNotText: 'Out of stock' })
      .nth(position)
      .click();
  }
}
