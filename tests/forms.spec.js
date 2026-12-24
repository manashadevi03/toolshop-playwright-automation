import { test, expect } from '../support/fixtures.js';
import { contact } from '../support/data.js';

test.describe('Contact form', () => {
  test('a valid message is sent', async ({ contactPage }) => {
    await contactPage.mockServer();
    await contactPage.open();
    await contactPage.fill(contact);
    await contactPage.sendButton.click();
    await expect(contactPage.message('Thanks for your message')).toBeVisible();
  });

  test('empty fields are pointed out', async ({ contactPage }) => {
    await contactPage.open();
    await contactPage.sendButton.click();
    // soft: check all five, even if one of them fails
    await expect.soft(contactPage.error('first-name')).toHaveText('First name is required');
    await expect.soft(contactPage.error('last-name')).toHaveText('Last name is required');
    await expect.soft(contactPage.error('email')).toHaveText('Email is required');
    await expect.soft(contactPage.error('subject')).toHaveText('Subject is required');
    await expect.soft(contactPage.error('message')).toHaveText('Message is required');
  });

  const wrong = [
    { title: 'email without @', change: { email: 'testuser.com' }, field: 'email', error: 'Email format is invalid' },
    { title: 'message with 49 characters', change: { message: 'a'.repeat(49) }, field: 'message', error: 'Message must be minimal 50 characters' },
  ];
  for (const { title, change, field, error } of wrong) {
    test(`refuses ${title}`, async ({ contactPage }) => {
      await contactPage.mockServer();
      await contactPage.open();
      await contactPage.fill({ ...contact, ...change });
      await contactPage.sendButton.click();
      await expect(contactPage.error(field)).toHaveText(error);
      await expect(contactPage.message('Thanks for your message')).toBeHidden();
    });
  }

  test('accepts a message with 50 characters', async ({ contactPage }) => {
    await contactPage.mockServer();
    await contactPage.open();
    await contactPage.fill({ ...contact, message: 'a'.repeat(50) });
    await contactPage.sendButton.click();
    await expect(contactPage.message('Thanks for your message')).toBeVisible();
  });
});

test('empty login points out both fields', async ({ page, homePage }) => {
  await page.goto('/auth/login');
  await homePage.waitForPage(page.getByTestId('login-submit'));
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('email-error')).toHaveText('Email is required');
  await expect(page.getByTestId('password-error')).toHaveText('Password is required');
});

test('forgot password needs an email', async ({ page, homePage }) => {
  await page.goto('/auth/forgot-password');
  await homePage.waitForPage(page.getByTestId('forgot-password-submit'));
  await page.getByTestId('forgot-password-submit').click();
  await expect(page.getByText('Email is required')).toBeVisible();
});
