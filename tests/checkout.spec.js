import { test, expect } from '../support/fixtures.js';
import { address, guest } from '../support/data.js';

test('a guest can buy a product from start to end @smoke', async ({
  homePage, productPage, cartPage, checkoutPage,
}) => {
  await test.step('Choose a product', async () => {
    await homePage.open();
    await homePage.openProductInStock();
    await productPage.addToCart();
  });
  await test.step('Open the cart', async () => {
    await cartPage.open();
    await expect(cartPage.titles).toHaveCount(1);
  });
  await test.step('Continue as guest', () => checkoutPage.continueAsGuest(guest));
  await test.step('Fill in the address', () => checkoutPage.fillAddress(address));
  await test.step('Pay with cash on delivery', () => checkoutPage.payWith('cash-on-delivery'));
  await test.step('See the invoice number', async () => {
    await expect(checkoutPage.confirmation).toContainText(/invoice number is INV-\d+/);
  });
});

test('an empty address blocks the payment step', async ({
  homePage, productPage, cartPage, checkoutPage,
}) => {
  await homePage.open();
  await homePage.openProductInStock();
  await productPage.addToCart();
  await cartPage.open();
  await checkoutPage.continueAsGuest(guest);
  await expect(checkoutPage.toPayment).toBeDisabled();
});
