const { expect } = require('@playwright/test');

/**
 * Login screen of saucedemo.com.
 * Every selector uses a data-test attribute, which the site keeps stable for
 * automation. Avoid CSS classes and text here: both change with styling.
 */
class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
  }

  async open() {
    await this.page.goto('/');
    await expect(this.loginButton).toBeVisible();
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** The site prefixes every message with "Epic sadface: " - we only assert the useful part. */
  async expectErrorMessage(text) {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(text);
  }
}

module.exports = { LoginPage };
