import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class CheckoutPage extends BasePage {
  constructor(page, routePrefix) {
    super(page, routePrefix);
    this.guestTab = page.getByRole('tab', { name: 'Continue as Guest' });
    this.street = page.getByTestId('street');
    this.toPayment = page.getByTestId('proceed-3');
    this.finish = page.getByTestId('finish');
    this.confirmation = page.locator('#order-confirmation');
  }

  async continueAsGuest(guest) {
    await this.page.getByTestId('proceed-1').click();
    await this.guestTab.click();
    await this.page.getByTestId('guest-email').fill(guest.email);
    await this.page.getByTestId('guest-first-name').fill(guest.firstName);
    await this.page.getByTestId('guest-last-name').fill(guest.lastName);
    await this.page.getByTestId('guest-submit').click();
    await this.page.getByTestId('proceed-2-guest').click();
  }

  async fillAddress(address) {
    await this.page.getByTestId('country').selectOption(address.country);
    await this.page.getByTestId('postal_code').fill(address.postcode);
    await this.page.getByTestId('house_number').fill(address.houseNumber);
    await this.page.getByTestId('house_number').press('Tab');
    // The site looks up the street, city and state by itself
    await expect(this.street).not.toHaveValue('');
    await this.toPayment.click();
  }

  async payWith(method) {
    await this.page.getByTestId('payment-method').selectOption(method);
    await this.finish.click(); // first click checks the payment
    await expect(this.page.getByTestId('payment-success-message')).toBeVisible();
    await this.finish.click(); // second click places the order
  }
}
