# Toolshop - Playwright Automation

[![Playwright tests](https://github.com/manashadevi03/toolshop-playwright-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/manashadevi03/toolshop-playwright-automation/actions/workflows/playwright.yml)

End to end tests in JavaScript for [Toolshop](https://practicesoftwaretesting.com/), a public practice web shop made by [Testsmith](https://github.com/testsmith-io/practice-software-testing). It follows my manual testing project of the same shop: [toolshop-manual-testing](https://github.com/manashadevi03/toolshop-manual-testing).

## What is tested

The shop has a normal version and a [version with planted bugs](https://with-bugs.practicesoftwaretesting.com/#/). The same page objects are used for both.

| Project | Runs on | What it checks |
|---|---|---|
| api | the shop's API | Product list, pages, search, unknown product |
| chrome | normal version | Menu, sorting, filters, search, cart, guest checkout, forms |
| firefox, safari, phone | normal version | The 2 most important tests (@smoke) |
| known-bugs | version with bugs | 16 bugs from the manual bug reports are still found |

A **known-bugs** test holds the correct behaviour. It passes while the bug is still there and fails when the bug looks fixed, so the report can be closed.

The newest results are under [Actions](https://github.com/manashadevi03/toolshop-playwright-automation/actions). Open a run to see the table.

## Run it

You need Node.js 20 or newer.

```bash
npm ci
npx playwright install
npm test              # everything
npm run test:chrome   # one browser
npm run test:smoke    # the most important tests
npm run test:ui       # watch each step
npm run report        # open the last report
```

The login test is skipped until you set your own test user in `TOOLSHOP_EMAIL` and `TOOLSHOP_PASSWORD`.

## Folders

- `tests` - what is checked
- `pages` - page objects, one class for each page
- `support` - fixtures, fake data, helpers and the result table
- `.github/workflows` - runs the tests on every push

## Good to know

- There are no fixed waits. Tests wait for a text, a value or a network answer.
- The contact form is tested with a mocked answer, so no dummy messages reach the real site.
- The checkout test places a dummy order with fake data and cash on delivery.
- The site has a security check for bots. The tests do not try to get around it. When it appears, a test is skipped and says why.

The [guide (PDF)](Playwright-Project-Guide-and-Interview-Preparation.pdf) explains every concept used here.

Toolshop belongs to its owners. This is a practice project and has no connection with Testsmith.

Built with help from Claude (AI).
