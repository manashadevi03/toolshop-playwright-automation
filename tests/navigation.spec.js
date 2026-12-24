import { test, expect } from '../support/fixtures.js';

test('home page shows products @smoke', async ({ homePage }) => {
  await homePage.open();
  await expect(homePage.cards).toHaveCount(9);
});

// One test written once, run for each row
const links = [
  { link: 'nav-contact', address: /\/contact$/, heading: 'Contact' },
  { link: 'nav-sign-in', address: /\/auth\/login$/, heading: 'Login' },
];
for (const { link, address, heading } of links) {
  test(`menu opens the ${heading} page`, async ({ page, homePage }) => {
    await homePage.open();
    await page.getByTestId(link).click();
    await expect(page).toHaveURL(address);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  });
}

for (const [link, name] of [['nav-hand-tools', 'Hand Tools'], ['nav-power-tools', 'Power Tools']]) {
  test(`category menu opens ${name}`, async ({ page, homePage }) => {
    await homePage.open();
    await homePage.categoriesMenu.click();
    await page.getByTestId(link).click();
    await expect(page.getByRole('heading', { name: `Category: ${name}` })).toBeVisible();
    await expect(homePage.cards.first()).toBeVisible();
  });
}

test('Home link goes back to the home page', async ({ page, homePage, contactPage }) => {
  await contactPage.open();
  await homePage.homeLink.click();
  await homePage.waitForPage(homePage.cards);
  await expect(page).toHaveURL('/');
  await expect(homePage.cards).toHaveCount(9);
});

test('product pictures have alternative text', async ({ homePage }) => {
  await homePage.open();
  const pictures = homePage.cards.locator('img');
  await expect(pictures).toHaveCount(9);
  for (const picture of await pictures.all()) await expect(picture).toHaveAttribute('alt', /\w+/);
});
