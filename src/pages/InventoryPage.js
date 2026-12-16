const { expect } = require('@playwright/test');
const { toAmount } = require('../utils/money');

/** Product listing page shown after a successful login. */
class InventoryPage {
  constructor(page) {
    this.page = page;
    this.pageTitle = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.pageTitle).toHaveText('Products');
    await expect(this.items).toHaveCount(6);
  }

  addToCartButton(slug) {
    return this.page.getByTestId(`add-to-cart-${slug}`);
  }

  removeButton(slug) {
    return this.page.getByTestId(`remove-${slug}`);
  }

  /** Adds a product and waits until the button flips to "Remove" (cart state is saved). */
  async addToCart(slug) {
    await this.addToCartButton(slug).click();
    await expect(this.removeButton(slug)).toBeVisible();
  }

  async openCart() {
    await this.cartLink.click();
    await expect(this.page).toHaveURL(/cart\.html/);
  }

  async sortBy(value) {
    await this.sortSelect.selectOption(value);
  }

  async names() {
    await expect(this.items).toHaveCount(6);
    return this.itemNames.allTextContents();
  }

  async prices() {
    await expect(this.itemPrices).toHaveCount(6);
    return (await this.itemPrices.allTextContents()).map(toAmount);
  }

  async logout() {
    await this.openMenuButton.click();
    await this.logoutLink.click();
  }
}

module.exports = { InventoryPage };
