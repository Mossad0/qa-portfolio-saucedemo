# Bug reports

Three defects in the demo shop. I found them on 16 December while exploring the site, and on 17 December I re-ran every step below by hand in a browser to confirm them, so the steps and the numbers here are from that manual run. Where a defect could be automated, a test was added afterwards to keep it visible in the suite.

## BUG-01 Checkout accepts an empty cart

Severity medium, priority medium. Reproduced three times out of three.

Logged in as `standard_user` with nothing in the cart. Open the cart: no products, but the Checkout button is there and enabled. Click it, fill first name, last name and postal code, click Continue. The overview shows Item total: $0, Tax: $0.00 and Total: $0.00. Click Finish and the shop answers "Thank you for your order!".

I expected checkout to be unavailable with an empty cart: the button disabled, or a message sending me back to the products page. An order with no items and no price reaching the confirmation step means whatever comes after it gets a meaningless order.

`tests/ui/known-defects.spec.js` covers this case and is marked `test.fail()`. The checks before that marker are normal assertions, so the test still goes red if the login or the cart page breaks. When the last assertion starts passing the defect is fixed and the marker can come off.

## BUG-02 Every product image is broken for problem_user

Severity medium, priority low. Seen on all six products, in two separate runs.

Logged in as `problem_user`, the product list shows the same picture six times: a dog with a tennis ball, which is the site's placeholder for a missing image. Every image on the page points at `/assets/sl-404-Cq1a9k9X.jpg`, so the real product photo is never requested.

I expected each product to show its own photo. Without pictures the catalogue can only be read, not browsed.

## BUG-03 The sort menu does nothing for problem_user

Severity medium, priority medium. Three attempts, every sort option.

Logged in as `problem_user`, choose Price (low to high) in the sort menu. The menu goes straight back to Name (A to Z) and the list keeps its order: $29.99, $9.99, $15.99, $49.99, $7.99, $15.99. Price (high to low) and Name (Z to A) behave the same way.

To check it was the account and not the browser, I logged out and did the same thing as `standard_user` in the same session: the menu accepts the choice and the list comes back $7.99, $9.99, $15.99, $15.99, $29.99, $49.99. So the control itself works, it just refuses the selection for this account.

I expected the list to be re-ordered. Sorting by price is the main reason someone opens that menu.

A note on the last two: `problem_user` is a demo account built with faults, so BUG-02 and BUG-03 are probably intended by whoever runs the site. I kept them because they are what I actually found, and because writing them up is the same work as writing up a real one.
