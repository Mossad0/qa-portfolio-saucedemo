# Test plan

What the suite covers, what it leaves out and how it runs. Both applications are public demo sites, so anyone can clone the repository and run the same tests.

## Applications

saucedemo.com is a demo shop with a login, a product list, a cart and a three step checkout. It also ships a few deliberately broken accounts (`problem_user`, `error_user`), which are used only for the defects in `bug-reports.md`.

restful-booker.herokuapp.com is a demo booking API with token authentication and create, read, update and delete on bookings. It is shared with everyone who uses it, so the data changes under us.

## Covered

- Login: valid credentials, wrong password, locked out account, empty username, empty password.
- Product list: six products load, sorting by price orders them.
- Cart: add to cart, the badge, the cart page contents, removing one product.
- Checkout: required field validation, the order overview totals, a full purchase to the confirmation page.
- Session: a protected page without a session, and logout ending the session.
- Booking API: health check, token, create and read back, PUT, PATCH, DELETE, 404 for an unknown id, search by guest name, and a PUT without a token.

## Not covered

- Payment. The demo shop never charges anything, so there is nothing to test there.
- Cross-browser and mobile. The suite is Chromium only; Firefox and WebKit are one line each in the config but I have not run them.
- Performance, accessibility and visual regression.
- The other demo accounts of saucedemo as a regression suite. They are broken on purpose and covered only by the bug reports.

## How it runs

Three Playwright projects: `ui-setup` logs in once and saves the session, `ui-chromium` runs the browser tests from that session, and `api` runs the request tests. `npm test` runs the setup step and both suites; `npm run test:ui` and `npm run test:api` run one suite each; `npm run test:smoke` runs the three tests tagged `@smoke` (login, the full purchase, and the API health check).

Reports land in `reports/html` (HTML) and `reports/junit.xml`. CI keeps a retry and uploads both.

## Test data

`standard_user` / `secret_sauce` for most UI tests, `locked_out_user` for the locked out case. Products used are the Backpack ($29.99), Bike Light ($9.99) and Bolt T-Shirt ($15.99). API bookings get a guest name with a timestamp suffix so parallel runs and other people on the same API never collide.

Only the published demo credentials of the two sites are in the repository. No personal account, token or secret.

## Risks

The shared demo data is the main one. Tests assert on what they created, never on fixed ids, because anyone else can change the catalogue between runs. The booking API sits on a free dyno and can take seconds to answer the first request, which is why timeouts are generous and CI retries once. The shop can change its markup; every selector is a `data-test` hook kept in one page object, so a change means one file to fix.

## Defects

Written up in `bug-reports.md`. The one that can be automated is covered by a test in `tests/ui/known-defects.spec.js`.
