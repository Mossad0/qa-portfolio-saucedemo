const { test, expect } = require('@playwright/test');
const { InventoryPage } = require('../../src/pages/InventoryPage');
const { CartPage } = require('../../src/pages/CartPage');
const { PRODUCTS } = require('../../src/data/testData');

test.describe('Shopping cart', () => {
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    // The session comes from tests/auth.setup.js; the cart in it is empty.
    await page.goto('/inventory.html');
    inventoryPage = new InventoryPage(page);
    await inventoryPage.expectLoaded();
  });

  test('TC-UI-06 adding products updates the cart badge', async ({ page }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.slug);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.addToCart(PRODUCTS.bikeLight.slug);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // The button of an added product switches to "Remove".
    await expect(inventoryPage.removeButton(PRODUCTS.backpack.slug)).toBeVisible();
    await expect(inventoryPage.addToCartButton(PRODUCTS.backpack.slug)).toHaveCount(0);
  });

  test('TC-UI-07 the cart page lists each added product with quantity and price', async ({ page }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.slug);
    await inventoryPage.addToCart(PRODUCTS.bikeLight.slug);
    await inventoryPage.openCart();

    const cartPage = new CartPage(page);
    await cartPage.expectItems([PRODUCTS.backpack.name, PRODUCTS.bikeLight.name]);
    expect(await cartPage.quantities()).toEqual(['1', '1']);
    expect(await cartPage.prices()).toEqual([PRODUCTS.backpack.price, PRODUCTS.bikeLight.price]);
  });

  test('TC-UI-08 removing a product from the cart keeps the other one', async ({ page }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.slug);
    await inventoryPage.addToCart(PRODUCTS.boltTShirt.slug);
    await inventoryPage.openCart();

    const cartPage = new CartPage(page);
    await cartPage.remove(PRODUCTS.backpack.slug);
    await cartPage.expectItems([PRODUCTS.boltTShirt.name]);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('TC-UI-09 sorting by price low to high orders the products by price', async ({ page }) => {
    await inventoryPage.sortBy('lohi');

    // The list is re-rendered after the selection, so poll instead of reading once.
    await expect
      .poll(async () => {
        const prices = await inventoryPage.prices();
        return prices.join(',') === [...prices].sort((a, b) => a - b).join(',');
      })
      .toBe(true);
  });
});
