import { test, expect } from '../support/fixtures.js';

// The user name and password are never written in the code.
// Set TOOLSHOP_EMAIL and TOOLSHOP_PASSWORD to run this test.
const email = process.env.TOOLSHOP_EMAIL;
const password = process.env.TOOLSHOP_PASSWORD;

test('a customer can sign in', async ({ page }) => {
  test.skip(!email || !password, 'No test user is set');
  await page.goto('/auth/login');
  await page.getByTestId('email').fill(email);
  await page.getByTestId('password').fill(password);
  await page.getByTestId('login-submit').click();
  await expect(page).toHaveURL(/\/account/);
});
