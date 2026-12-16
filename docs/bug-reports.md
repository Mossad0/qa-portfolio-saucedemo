# Bug reports

Three defects I found on 16 December 2026 while exploring the demo shop. The exploration was done with short throwaway Playwright scripts driving headless Chromium (160), not by clicking through the site by hand, and every reproduction below was re-run the same way.

## BUG-01 Checkout accepts an empty cart

Severity medium, priority medium. Reproduced three times out of three.

Logged in as `standard_user` with nothing in the cart, the cart page still offers Checkout. Fill first name, last name and postal code, continue, and the overview shows "Item total: $0". Finish goes through and the shop thanks me for the order.

I expected checkout to be unavailable with an empty cart: the button disabled, or a message sending me back to the products page. An order with no items and no price reaching the confirmation step means whatever comes after it gets a meaningless order.

`tests/ui/known-defects.spec.js` covers this case and is marked `test.fail()`. The checks before that marker are normal assertions, so the test still goes red if the login or the cart page breaks. When the last assertion starts passing the defect is fixed and the marker can come off.

## BUG-02 Every product image is broken for problem_user

Severity medium, priority low. Seen on all six products, in two script runs.

Logged in as `problem_user`, the product list shows the same missing image placeholder six times. Every image points at `sl-404.jpg`, so the correct picture is never requested at all.

I expected each product to show its own photo. Without pictures the catalogue can only be read, not browsed.

## BUG-03 Sorting does nothing for problem_user

Severity medium, priority medium. Three attempts, every sort option.

Choose Price (low to high) as `problem_user` and the list stays as it was: $29.99, $9.99, $15.99, $49.99, $7.99, $15.99. Same with Price (high to low) and with Name (Z to A). The menu shows the chosen option, the order never changes. The same actions work for `standard_user`, so it is specific to this account.

I expected the list to be re-ordered. Sorting by price is the main reason someone opens that menu.

A note on the last two: `problem_user` is a demo account built with faults, so BUG-02 and BUG-03 are probably intended by whoever runs the site. I kept them because they are what I actually found, and because writing them up is the same work as writing up a real one.
