const { expect } = require('@playwright/test');
const { toAmount } = require('../utils/money');

/**
 * The three checkout screens share one object:
 *   step one   - customer details form
 *   step two   - order overview with subtotal / tax / total
 *   complete   - confirmation message
 */
class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.errorMessage = page.getByTestId('error');
  }

  async fillCustomerInfo({ firstName = '', lastName = '', postalCode = '' } = {}) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async continueToOverview() {
    await this.continueButton.click();
    await expect(this.page).toHaveURL(/checkout-step-two\.html/);
    // The overview is drawn by the app after the navigation, so wait for it.
    await expect(this.subtotalLabel).toBeVisible();
  }

  async overviewItemNames() {
    await expect(this.subtotalLabel).toBeVisible();
    return this.itemNames.allTextContents();
  }

  async expectValidationError(text) {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(text);
    await expect(this.page).toHaveURL(/checkout-step-one\.html/);
  }

  /** Returns the money summary of the overview page as numbers. */
  async summary() {
    return {
      subtotal: toAmount(await this.subtotalLabel.textContent()),
      tax: toAmount(await this.taxLabel.textContent()),
      total: toAmount(await this.totalLabel.textContent()),
    };
  }

  async finish() {
    await this.finishButton.click();
    await expect(this.page).toHaveURL(/checkout-complete\.html/);
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }
}

module.exports = { CheckoutPage };
