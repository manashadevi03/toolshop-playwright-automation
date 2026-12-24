import { BasePage } from './BasePage.js';

export class ContactPage extends BasePage {
  constructor(page, routePrefix) {
    super(page, routePrefix);
    this.sendButton = page.getByTestId('contact-submit');
  }

  async open() {
    await super.open('/contact');
    await this.waitForPage(this.sendButton);
  }

  // Answers the form in place of the server, so no dummy mail reaches the real site
  async mockServer() {
    await this.page.route('**/messages', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 200, json: { id: 'fake-1', status: 'NEW' } })
        : route.continue(),
    );
  }

  async fill(data) {
    await this.page.getByTestId('first-name').fill(data.firstName);
    await this.page.getByTestId('last-name').fill(data.lastName);
    await this.page.getByTestId('email').fill(data.email);
    // One version of the shop stores a value only when you leave the field.
    // selectOption does not enter the list, so enter and leave it here.
    const subject = this.page.getByTestId('subject');
    await subject.focus();
    await subject.selectOption({ label: data.subject });
    await subject.blur();
    await this.page.getByTestId('message').fill(data.message);
    await this.page.getByTestId('message').blur();
  }

  error(field) {
    return this.page.getByTestId(`${field}-error`);
  }
}
