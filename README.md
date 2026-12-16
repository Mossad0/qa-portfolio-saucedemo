# QA portfolio - saucedemo and restful-booker

Practice project I built while applying for testing jobs. Two public demo sites, one Playwright suite.

- saucedemo.com: the shop in a browser (login, cart, checkout, session).
- restful-booker.herokuapp.com: the booking API (auth, CRUD, error cases).

25 tests. A full run, including the login setup step, takes about 20 seconds.

## Running it

Node 20 or newer:

    npm install
    npx playwright install chromium
    npm test

Reports go to `reports/html`, and `npm run report` opens the last one. `npm run test:smoke` runs only login and the full purchase. GitHub Actions runs the same command on every push and uploads the report as an artifact.

## Layout

    tests/auth.setup.js  logs in once and saves the session the browser tests reuse
    tests/ui             browser tests, one file per area
    tests/api            booking API tests
    src/pages            page objects, all the selectors live here
    src/schemas          JSON schemas for the API responses
    src/data             demo accounts, products, generated test data
    docs                 test plan, test cases, bug reports

## Notes from building it

- The shop marks its stable hooks with `data-test` rather than `data-testid`, so the config sets `testIdAttribute`.
- Logging in once and reusing the saved session keeps the browser tests short. `tests/ui/login.spec.js` and the logged-out session case opt out with an empty state, because they test the login screen itself.
- API responses are checked against the JSON schemas in `src/schemas` with ajv, so a changed field fails with the field name instead of a vague mismatch.
- The booking API is shared with everyone. Each test creates its own booking with a timestamped guest name and deletes it afterwards, so runs do not collide.
- `tests/ui/known-defects.spec.js` checks that checkout is blocked with an empty cart, which the site does not do. The checks before `test.fail()` are normal assertions, so the test goes red if the login or the cart page breaks. When the site is fixed the last assertion passes and Playwright reports it as an unexpected pass.
- Chromium only for now. Firefox and WebKit are one line each in the config, but I have not run them.
- The demo API takes a few seconds to wake up after a quiet period, so CI retries once.

The three bugs I found are written up in `docs/bug-reports.md`. The empty cart one is the one I would actually raise.

![Playwright HTML report after a full run](docs/report-screenshot.png)
