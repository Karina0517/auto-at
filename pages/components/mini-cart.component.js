const { FlutterHelpers } = require('../../utils/flutter-helpers');
const { BottomSheetComponent } = require('./bottom-sheet.component');

class MiniCartComponent {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
    this.sheet = new BottomSheetComponent(page, this.flutter);
  }

  async waitForOpen(timeout = 10000) {
    await this.sheet.waitForOpen(timeout);
  }

  async isOpen() {
    return this.sheet.isOpen();
  }

  async getProductName() {
    const name = this.sheet.container.locator('[aria-label*="nombre"], h2, h3').first();
    return name.textContent().catch(() => null);
  }

  async getQuantity() {
    const qty = this.sheet.container.locator('[aria-label*="Cantidad"], [aria-label*="cantidad"]').first();
    const text = await qty.textContent().catch(() => null);
    const match = text && text.match(/\d+/);
    return match ? Number(match[0]) : null;
  }

  async goToCart() {
    const strategies = [
      () => this.sheet.container.locator('text=Ver carrito').first().click(),
      () => this.sheet.container.locator('text=Ir al carrito').first().click(),
      () => this.flutter.clickByText('Ver carrito'),
      () => this.flutter.clickByText('Ir al carrito'),
      () => this.page.getByRole('button', { name: /ver carrito|ir al carrito/i }).first().click()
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
    throw new Error('No se pudo ir al carrito desde el mini carrito');
  }

  async continueShopping() {
    const strategies = [
      () => this.sheet.container.locator('text=Seguir comprando').first().click(),
      () => this.flutter.clickByText('Seguir comprando'),
      () => this.sheet.close()
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.sheet.waitForClose();
        return;
      } catch {
        continue;
      }
    }
  }

  async close() {
    await this.sheet.close();
  }
}

module.exports = { MiniCartComponent };
