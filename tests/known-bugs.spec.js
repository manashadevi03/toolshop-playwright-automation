import { test, expect } from '../support/fixtures.js';
import { contact } from '../support/data.js';
import { ascending, descending, expectOrder, expectStillBroken, money } from '../support/helpers.js';

// These run on the version of the shop with planted bugs.
// The numbers are from the bug reports in toolshop-manual-testing.
const quick = { timeout: 4_000 };

test.describe('Product and cart', () => {
  test.beforeEach(async ({ homePage, productPage }) => {
    await homePage.open();
    await homePage.openProductInStock();
    await expect(productPage.addToCartButton).toBeEnabled();
  });

  test('B01 items cannot be removed', async ({ productPage, cartPage }) => {
    await productPage.addToCart();
    await cartPage.open();
    await cartPage.removeButtons.first().click();
    await expectStillBroken(() => expect(cartPage.titles).toHaveCount(0, quick));
  });

  test('B02 no success message after adding', async ({ productPage }) => {
    await productPage.addToCart();
    await expect(productPage.cartCount).toHaveText('1');
    await expectStillBroken(() =>
      expect(productPage.message('Product added to shopping cart')).toBeVisible(quick));
  });

  test('B03 plus does not change the quantity', async ({ productPage }) => {
    await expect(productPage.quantity).toHaveValue('1');
    await productPage.plus.click();
    await expectStillBroken(() => expect(productPage.quantity).toHaveValue('2', quick));
  });

  test('B04 adding again replaces the quantity', async ({ productPage, cartPage }) => {
    await productPage.addToCart(1);
    await productPage.addToCart(3);
    await cartPage.open();
    await expectStillBroken(() => expect(cartPage.quantity).toHaveValue('4', quick));
  });

  test('B05 line total is wrong', async ({ productPage, cartPage }) => {
    const price = await productPage.price();
    await productPage.addToCart();
    await cartPage.open();
    await expect(cartPage.total).toHaveText(money(price));
    await expectStillBroken(() => expect(cartPage.linePrice).toHaveText(money(price), quick));
  });

  test('B06 quantity 0 is accepted', async ({ productPage, cartPage }) => {
    await productPage.addToCart();
    await cartPage.open();
    await cartPage.changeQuantity(0);
    await expect(cartPage.total).toHaveText('$0.00');
    await expectStillBroken(() => expect(cartPage.quantity).not.toHaveValue('0', quick));
  });
});

test.describe('Product list', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('B07 sorting is reversed', async ({ homePage }) => {
    await homePage.sortList.selectOption({ label: 'Price (High - Low)' });
    // first be sure that the list was sorted at all
    await expectOrder(() => homePage.prices(), ascending);
    await expectStillBroken(() => expectOrder(() => homePage.prices(), descending, 3_000));
  });

  test('B08 price filter has no effect', async ({ homePage }) => {
    await homePage.setMaxPriceTo20();
    await expect(homePage.maxPriceHandle).toHaveAttribute('aria-valuenow', '20');
    await expectStillBroken(() =>
      expect(async () => {
        expect(Math.max(...(await homePage.prices()))).toBeLessThanOrEqual(20);
      }).toPass(quick));
  });

  test('B10 ECO badge is on products with a bad rating', async ({ homePage }) => {
    const eco = homePage.cards.filter({ hasText: 'ECO' });
    await expect(eco.first()).toBeVisible();
    await expectStillBroken(() =>
      expect(eco.first().locator('[data-test="co2-rating-badge"] .active')).toHaveText(/[AB]/, quick));
  });

  test('B11 Home link opens the Contact page', async ({ page, homePage }) => {
    await homePage.homeLink.click();
    await expect(page.getByRole('heading', { name: 'Contact' })).toBeVisible();
    await expectStillBroken(() => expect(homePage.cards.first()).toBeVisible(quick));
  });

  test('B16 Chainsaws opens a 404 page', async ({ page, homePage }) => {
    await homePage.categoriesMenu.click();
    await page.getByRole('link', { name: 'Chainsaws' }).click();
    await expect(page).toHaveURL(/chainsaws/);
    await expectStillBroken(() => expect(homePage.cards.first()).toBeVisible(quick));
  });

  test('B20 logo picture is broken', async ({ page }) => {
    const logo = page.locator('.navbar-brand img').first();
    await expect(logo).toBeAttached();
    await expectStillBroken(() =>
      expect.poll(() => logo.evaluate((img) => img.naturalWidth), quick).toBeGreaterThan(0));
  });

  test('B28 pictures have no alternative text', async ({ homePage }) => {
    const picture = homePage.cards.locator('img').first();
    await expect(picture).toBeAttached();
    await expectStillBroken(() => expect(picture).toHaveAttribute('alt', /\w+/, quick));
  });
});

test.describe('Forms', () => {
  test('B12 forgot password accepts an empty email', async ({ page }) => {
    await page.goto('/#/auth/forgot-password');
    await page.getByTestId('forgot-password-submit').click();
    await expect(page.getByText('successfully updated')).toBeVisible();
    await expectStillBroken(() =>
      expect(page.getByText('Email is required')).toBeVisible(quick));
  });

  test('B13 contact form accepts a wrong email', async ({ page, contactPage }) => {
    await contactPage.mockServer();
    await contactPage.open();
    await contactPage.fill(contact);
    // The email check works at first and is switched off a moment after the page opens.
    // A person never sees that, but Playwright is fast enough to. So try again for a while.
    // If the message can never be sent, the bug is fixed and this test fails.
    await expect(async () => {
      await page.getByTestId('email').fill('');
      await page.getByTestId('email').fill('testuser.com');
      await contactPage.sendButton.click();
      await expect(contactPage.message('Thanks for your message')).toBeVisible({ timeout: 1_500 });
    }).toPass({ timeout: 15_000 });
  });

  test('B19 empty login does not name the fields', async ({ page }) => {
    await page.goto('/#/auth/login');
    await page.getByTestId('login-submit').click();
    await expect(page.getByText('Invalid email or password').first()).toBeVisible();
    await expectStillBroken(() => expect(page.getByText('Email is required')).toBeVisible(quick));
  });
});
