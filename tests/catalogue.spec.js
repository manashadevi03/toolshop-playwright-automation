import { test, expect } from '../support/fixtures.js';
import { ascending, descending, expectOrder } from '../support/helpers.js';

test.beforeEach(async ({ homePage }) => {
  await homePage.open();
});

test.describe('Sort', () => {
  const options = [
    { value: 'name,asc', title: 'name A to Z', read: 'names', order: ascending },
    { value: 'name,desc', title: 'name Z to A', read: 'names', order: descending },
    { value: 'price,asc', title: 'price low to high', read: 'prices', order: ascending },
    { value: 'price,desc', title: 'price high to low', read: 'prices', order: descending },
    { value: 'co2_rating,asc', title: 'CO2 rating A to E', read: 'ratings', order: ascending },
  ];
  for (const { value, title, read, order } of options) {
    test(title, async ({ homePage }) => {
      await homePage.sortBy(value);
      const readers = {
        names: () => homePage.names.allInnerTexts(),
        prices: () => homePage.prices(),
        ratings: () => homePage.ratings(),
      };
      await expectOrder(readers[read], order);
    });
  }
});

test.describe('Filter', () => {
  test('by category', async ({ homePage }) => {
    await homePage.filterByCategory('Hammer');
    await expect(homePage.names.first()).toContainText(/hammer/i);
    for (const name of await homePage.names.allInnerTexts()) expect(name).toMatch(/hammer/i);
  });

  test('by maximum price', async ({ homePage }) => {
    await homePage.setMaxPriceTo20();
    await expect(homePage.maxPriceHandle).toHaveAttribute('aria-valuenow', '20');
    await expect(async () => {
      expect(Math.max(...(await homePage.prices()))).toBeLessThanOrEqual(20);
    }).toPass({ timeout: 10_000 });
  });

  test('only eco-friendly products', async ({ homePage }) => {
    await homePage.showOnlyEco();
    await expect(homePage.cards.filter({ hasNotText: 'ECO' })).toHaveCount(0);
    await expect(homePage.cards.first()).toBeVisible();
  });
});

test.describe('Search', () => {
  test('finds matching products', async ({ homePage }) => {
    await homePage.searchFor('hammer');
    await expect(homePage.message("products found for 'hammer'")).toBeVisible();
    for (const name of await homePage.names.allInnerTexts()) expect(name).toMatch(/hammer/i);
  });

  test('says when nothing is found', async ({ homePage }) => {
    await homePage.searchFor('xyz123');
    await expect(homePage.message('There are no products found.')).toBeVisible();
    await expect(homePage.cards).toHaveCount(0);
  });

  test('can be cleared', async ({ homePage }) => {
    await homePage.searchFor('xyz123');
    await expect(homePage.cards).toHaveCount(0);
    await homePage.clearSearchButton.click();
    await expect(homePage.cards).toHaveCount(9);
  });
});

test('next page shows other products', async ({ homePage }) => {
  const first = await homePage.names.first().innerText();
  await homePage.nextPage.click();
  await expect(homePage.names.first()).not.toHaveText(first);
});
