# Test cases

The IDs match the test titles, so a failure in the report points straight back to the case it came from. P1 means the customer cannot log in or buy without it, P2 has a workaround, P3 is low risk.

## Login

| ID | Case | Steps | Expected | Pri | Spec |
| --- | --- | --- | --- | --- | --- |
| TC-UI-01 | Valid login | Open the shop, enter `standard_user` / `secret_sauce`, click Login | Products page with six products, URL `/inventory.html` | P1 | `login.spec.js` |
| TC-UI-02 | Wrong password | Same user, wrong password, click Login | "Username and password do not match any user in this service", stays on the login page | P1 | `login.spec.js` |
| TC-UI-03 | Locked out account | `locked_out_user` / `secret_sauce` | "Sorry, this user has been locked out", no session | P2 | `login.spec.js` |
| TC-UI-04 | Empty username | Password only, click Login | "Username is required" | P2 | `login.spec.js` |
| TC-UI-05 | Empty password | Username only, click Login | "Password is required" | P2 | `login.spec.js` |

## Cart

Logged in as `standard_user`.

| ID | Case | Steps | Expected | Pri | Spec |
| --- | --- | --- | --- | --- | --- |
| TC-UI-06 | Add products | Add the Backpack, then the Bike Light | Badge shows 1 then 2, each button turns into "Remove" | P1 | `cart.spec.js` |
| TC-UI-07 | Cart page contents | Add both, open the cart | One row per product, quantity 1, prices $29.99 and $9.99 | P1 | `cart.spec.js` |
| TC-UI-08 | Remove one product | Add Backpack and Bolt T-Shirt, open the cart, remove the Backpack | Only the T-Shirt stays, badge shows 1 | P1 | `cart.spec.js` |
| TC-UI-09 | Sort by price | Choose "Price (low to high)" | Prices in ascending order | P2 | `cart.spec.js` |

## Checkout

| ID | Case | Steps | Expected | Pri | Spec |
| --- | --- | --- | --- | --- | --- |
| TC-UI-10 | Buy two products | Add Backpack and Bike Light, checkout, fill the form, continue, finish | Item total $39.98, total equals item total plus tax, confirmation reads "Thank you for your order!" | P1 | `checkout.spec.js` |
| TC-UI-11 | Missing first name | Add a product, checkout, fill last name and postal code only, continue | "First Name is required", still on the details step | P1 | `checkout.spec.js` |
| TC-UI-12 | Overview matches the cart | Add Bolt T-Shirt and Bike Light, note the cart names, checkout and continue | Overview lists the same products in the same order, item total $25.98 | P1 | `checkout.spec.js` |
| TC-UI-15 | Empty cart checkout (BUG-01) | Log in with an empty cart, open the cart, try to check out | Checkout disabled, no order possible. Fails today, see `bug-reports.md` | P2 | `known-defects.spec.js`, marked `test.fail()` |

## Session

| ID | Case | Steps | Expected | Pri | Spec |
| --- | --- | --- | --- | --- | --- |
| TC-UI-13 | Protected page, no session | Open `/inventory.html` without logging in | "You can only access '/inventory.html' when you are logged in", no products | P1 | `session.spec.js` |
| TC-UI-14 | Logout | Log in, open the menu, click Logout, then try `/inventory.html` | Login page shown, protected page refused again | P1 | `session.spec.js` |

## API

Base URL `https://restful-booker.herokuapp.com`. Demo credentials `admin` / `password123`.

| ID | Case | Request | Expected | Pri | Spec |
| --- | --- | --- | --- | --- | --- |
| TC-API-01 | Health check | `GET /ping` | 201, body `Created` | P1 | `bookings.spec.js` |
| TC-API-02 | Valid token | `POST /auth` with the demo credentials | 200, non-empty `token` | P1 | `bookings.spec.js` |
| TC-API-03 | Wrong password | `POST /auth` with a wrong password | 200 with `{"reason":"Bad credentials"}` and no token | P1 | `bookings.spec.js` |
| TC-API-04 | Create and read | `POST /booking`, then `GET /booking/{id}` | New `bookingid`, payload echoed, same payload on read | P1 | `bookings.spec.js` |
| TC-API-05 | Replace | `PUT /booking/{id}` with a token | 200, every field replaced | P1 | `bookings.spec.js` |
| TC-API-06 | One field | `PATCH /booking/{id}` with `{"totalprice":300}` | 200, only the price changes | P2 | `bookings.spec.js` |
| TC-API-07 | Delete | `DELETE /booking/{id}` with a token | 201, then `GET` returns 404 | P1 | `bookings.spec.js` |
| TC-API-08 | Unknown booking | `GET /booking/99999999` | 404 | P2 | `bookings.spec.js` |
| TC-API-09 | Search by guest | `GET /booking?firstname=..&lastname=..` for a booking just created | 200, the created id comes back, nothing else matches | P2 | `bookings.spec.js` |
| TC-API-10 | Update without a token | `PUT /booking/{id}` with no token | 403, body `Forbidden` | P1 | `bookings.spec.js` |
