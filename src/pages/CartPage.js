const { expect } = require('@playwright/test');
const { toAmount } = require('../utils/money');

/** Shopping cart page. */
class CartPage {
  constructor(page) {
    this.page = page;
    this.cartItems = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemQuantities = page.getByTestId('item-quantity');
    this.cartList = page.getByTestId('cart-list');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  /** The cart page is drawn by the app after navigation, so wait for its list. */
  async waitForCart() {
    await expect(this.page).toHaveURL(/cart\.html/);
    await expect(this.cartList).toBeVisible();
  }

  async expectItems(names) {
    await expect(this.itemNames).toHaveText(names);
  }

  async names() {
    await this.waitForCart();
    return this.itemNames.allTextContents();
  }

  async prices() {
    await this.waitForCart();
    return (await this.itemPrices.allTextContents()).map(toAmount);
  }

  async quantities() {
    await this.waitForCart();
    return this.itemQuantities.allTextContents();
  }

  async remove(slug) {
    await this.waitForCart();
    await this.page.getByTestId(`remove-${slug}`).click();
  }

  async checkout() {
    await this.checkoutButton.click();
    await expect(this.page).toHaveURL(/checkout-step-one\.html/);
  }
}

module.exports = { CartPage };
