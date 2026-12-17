const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../src/pages/LoginPage');
const { InventoryPage } = require('../src/pages/InventoryPage');
const { USERS } = require('../src/data/testData');

const STORAGE_STATE = 'tests/.auth/standard-user.json';

/**
 * Runs once before the browser tests (the ui-chromium project depends on it).
 * Every UI test starts from this saved session, so a broken login fails here
 * with a clear message instead of in twenty places.
 */
test('log in as standard_user and save the session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(USERS.standard.username, USERS.standard.password);

  const inventoryPage = new InventoryPage(page);
  await inventoryPage.expectLoaded();
  await expect(inventoryPage.items).toHaveCount(6);

  await page.context().storageState({ path: STORAGE_STATE });
});
