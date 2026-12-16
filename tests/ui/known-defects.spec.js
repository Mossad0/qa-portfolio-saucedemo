const { test, expect } = require('@playwright/test');
const { CartPage } = require('../../src/pages/CartPage');

/**
 * A defect found while exploring the demo shop is written here as a test that
 * asserts the CORRECT behaviour. It is reported as "expected to fail" so the
 * suite stays green while the defect is tracked in docs/bug-reports.md (BUG-01).
 *
 * The setup assertions run before test.fail() is called, so a broken login, a
 * cart page that does not render or a cart that is not empty makes this test
 * fail for real. When the shop is fixed the last assertion passes, Playwright
 * reports an unexpected pass, and the marker plus test.fail() can come off.
 */
test('TC-UI-15 BUG-01: checkout with an empty cart should be blocked', async ({ page }) => {
  // Session comes from tests/auth.setup.js; if that step failed, this fails too.
  await page.goto('/cart.html');

  const cartPage = new CartPage(page);
  await cartPage.waitForCart();
  await expect(cartPage.cartItems).toHaveCount(0);
  await expect(cartPage.checkoutButton).toBeVisible();

  // Everything above has to work. Only the check below is expected to fail today.
  test.fail(true, 'BUG-01: the shop lets an empty cart through checkout');

  await expect(cartPage.checkoutButton).toBeDisabled({ timeout: 2_000 });
});
