const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../src/pages/LoginPage');
const { InventoryPage } = require('../../src/pages/InventoryPage');

test.describe('Without a session', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('TC-UI-13 a protected page cannot be opened while logged out', async ({ page }) => {
    await page.goto('/inventory.html');

    const loginPage = new LoginPage(page);
    await loginPage.expectErrorMessage("You can only access '/inventory.html' when you are logged in");
    await expect(page.getByTestId('inventory-item')).toHaveCount(0);
  });
});

test.describe('With a session', () => {
  test('TC-UI-14 logout ends the session', async ({ page }) => {
    await page.goto('/inventory.html');
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.expectLoaded();
    await inventoryPage.logout();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.getByTestId('login-button')).toBeVisible();

    // The old session must not survive a logout.
    await page.goto('/inventory.html');
    const loginPage = new LoginPage(page);
    await loginPage.expectErrorMessage('You can only access');
  });
});
