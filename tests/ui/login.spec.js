const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../src/pages/LoginPage');
const { InventoryPage } = require('../../src/pages/InventoryPage');
const { USERS } = require('../../src/data/testData');

// The login screen has to be tested from a logged out browser, so this file
// ignores the session saved by tests/auth.setup.js.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test('TC-UI-01 valid credentials open the products page @smoke', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.itemNames).toHaveCount(6);
  });

  test('TC-UI-02 wrong password shows a credentials error and stays on the login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(USERS.standard.username, 'not_the_password');

    await loginPage.expectErrorMessage('Username and password do not match any user in this service');
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });

  test('TC-UI-03 a locked out user is rejected with a clear message', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(USERS.lockedOut.username, USERS.lockedOut.password);

    await loginPage.expectErrorMessage('Sorry, this user has been locked out');
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });

  test('TC-UI-04 an empty username is rejected', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('', USERS.standard.password);

    await loginPage.expectErrorMessage('Username is required');
  });

  test('TC-UI-05 a missing password is rejected', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(USERS.standard.username, '');

    await loginPage.expectErrorMessage('Password is required');
  });
});
