import { test, expect } from '../support/fixtures.js';
import { money } from '../support/helpers.js';

test.beforeEach(async ({ homePage, productPage }) => {
  await homePage.open();
  await homePage.openProductInStock();
  await expect(productPage.addToCartButton).toBeEnabled();
});

test('plus and minus change the quantity', async ({ productPage }) => {
  await productPage.plus.click();
  await productPage.plus.click();
  await expect(productPage.quantity).toHaveValue('3');
  await productPage.minus.click();
  await expect(productPage.quantity).toHaveValue('2');
});

test('adding a product shows a message and the cart count', async ({ productPage }) => {
  await productPage.addToCart();
  await expect(productPage.message('Product added to shopping cart')).toBeVisible();
  await expect(productPage.cartCount).toHaveText('1');
});

test('line total and grand total are correct', async ({ productPage, cartPage }) => {
  const price = await productPage.price();
  await productPage.addToCart(3);
  await cartPage.open();
  await expect(cartPage.linePrice).toHaveText(money(price * 3));
  await expect(cartPage.total).toHaveText(money(price * 3));
});

test('adding the same product again adds up', async ({ productPage, cartPage }) => {
  await productPage.addToCart(1);
  await productPage.addToCart(3);
  await cartPage.open();
  await expect(cartPage.titles).toHaveCount(1);
  await expect(cartPage.quantity).toHaveValue('4');
});

test('quantity can be changed in the cart', async ({ productPage, cartPage }) => {
  const price = await productPage.price();
  await productPage.addToCart();
  await cartPage.open();
  await cartPage.changeQuantity(5);
  await expect(cartPage.message('Product quantity updated')).toBeVisible();
  await expect(cartPage.total).toHaveText(money(price * 5));
});

test('quantity 0 is corrected to 1', async ({ productPage, cartPage }) => {
  await productPage.addToCart(2);
  await cartPage.open();
  await cartPage.changeQuantity(0);
  await expect(cartPage.quantity).toHaveValue('1');
});

test('a product can be removed', async ({ productPage, cartPage }) => {
  await productPage.addToCart();
  await cartPage.open();
  await cartPage.removeButtons.first().click();
  await expect(cartPage.message('Product deleted')).toBeVisible();
  await expect(cartPage.titles).toHaveCount(0);
});

test('the cart is kept after a refresh', async ({ page, productPage, cartPage }) => {
  await productPage.addToCart(2);
  await cartPage.open();
  await page.reload();
  await cartPage.waitForPage(cartPage.quantity);
  await expect(cartPage.quantity).toHaveValue('2');
});
