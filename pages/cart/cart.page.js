const { FlutterHelpers } = require('../../utils/flutter-helpers');

class CartPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async openCart() {
    const strategies = [
      () => this.flutter.clickByAriaLabel('Carrito'),
      () => this.flutter.clickByAriaLabel('carrito'),
      () => this.flutter.clickByText('Carrito'),
      () => this.page.locator('[aria-label*="Carrito"], [aria-label*="carrito"]').first().click(),
      () => this.page.locator('[role="button"][aria-label*="carrito"]').click(),
      () => this.page.locator('flt-semantics[aria-label*="carrito"]').click(),
      () => this.page.goto('/carrito', { waitUntil: 'load', timeout: 30000 }).catch(() => {}),
      () => this.page.goto('/cart', { waitUntil: 'load', timeout: 30000 }).catch(() => {})
    ];

    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(2000);
        return;
      } catch {
        continue;
      }
    }
    throw new Error('No se pudo abrir el carrito');
  }

  async waitForCartScreen(timeout = 15000) {
    await this.page.waitForTimeout(2000);
    const cartTitle = this.page.locator('text=Carrito, text=Mi carrito, text=Tu carrito').first();
    await cartTitle.waitFor({ timeout }).catch(() => {});
    await this.page.waitForTimeout(1000);
  }

  async proceedToCheckout() {
    const strategies = [
      () => this.flutter.clickByText('Continuar'),
      () => this.flutter.clickByText('Ir a pagar'),
      () => this.flutter.clickByText('Pagar'),
      () => this.flutter.clickByText('Iniciar compra'),
      () => this.page.locator('text=Continuar').first().click(),
      () => this.page.locator('text=Ir a pagar').first().click(),
      () => this.page.locator('text=Pagar').first().click(),
      () => this.page.locator('text=Iniciar compra').first().click(),
      () => this.page.locator('[aria-label*="pagar"], [aria-label*="checkout"]').first().click(),
      () => this.page.getByRole('button', { name: /continuar|pagar|comprar|checkout/i }).first().click()
    ];

    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(3000);
        return;
      } catch {
        continue;
      }
    }
    throw new Error('No se pudo continuar al proceso de pago');
  }
}

module.exports = { CartPage };
