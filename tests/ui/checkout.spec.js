const { test, expect } = require('@playwright/test');
const { InventoryPage } = require('../../src/pages/InventoryPage');
const { CartPage } = require('../../src/pages/CartPage');
const { CheckoutPage } = require('../../src/pages/CheckoutPage');
const { PRODUCTS, CUSTOMER } = require('../../src/data/testData');
const { round2 } = require('../../src/utils/money');

test.describe('Checkout', () => {
  let inventoryPage;
  let cartPage;

  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
    inventoryPage = new InventoryPage(page);
    await inventoryPage.expectLoaded();
    cartPage = new CartPage(page);
  });

  test('TC-UI-10 a customer can buy two products end to end @smoke', async ({ page }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.slug);
    await inventoryPage.addToCart(PRODUCTS.bikeLight.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillCustomerInfo(CUSTOMER);
    await checkoutPage.continueToOverview();

    const expectedSubtotal = round2(PRODUCTS.backpack.price + PRODUCTS.bikeLight.price);
    const summary = await checkoutPage.summary();
    expect(summary.subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(summary.total).toBeCloseTo(round2(summary.subtotal + summary.tax), 2);

    await checkoutPage.finish();
    await expect(checkoutPage.completeText).toContainText('Your order has been dispatched');
  });

  test('TC-UI-11 checkout cannot continue without a first name', async ({ page }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillCustomerInfo({ lastName: CUSTOMER.lastName, postalCode: CUSTOMER.postalCode });
    await checkoutPage.continueButton.click();

    await checkoutPage.expectValidationError('First Name is required');
  });

  test('TC-UI-12 the order overview lists exactly the products in the cart', async ({ page }) => {
    await inventoryPage.addToCart(PRODUCTS.boltTShirt.slug);
    await inventoryPage.addToCart(PRODUCTS.bikeLight.slug);
    await inventoryPage.openCart();
    const cartNames = await cartPage.names();
    await cartPage.checkout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillCustomerInfo(CUSTOMER);
    await checkoutPage.continueToOverview();

    expect(await checkoutPage.overviewItemNames()).toEqual(cartNames);
    expect(await checkoutPage.subtotalLabel.textContent()).toContain('$25.98');
  });
});
