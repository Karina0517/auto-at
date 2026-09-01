const { FlutterHelpers } = require('../../utils/flutter-helpers');

class ProductDetailPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async waitForScreen(timeout = 15000) {
    const addBtn = this.page.locator('text=Agregar').first();
    await addBtn.waitFor({ timeout }).catch(() => {});
    await this.page.waitForTimeout(1000);
  }

  async getProductName() {
    const name = this.page.locator('[aria-label*="Nombre del producto"], h1').first();
    return name.textContent().catch(() => null);
  }

  async getPrice() {
    const price = this.page.locator('[aria-label*="Precio"]').first();
    const text = await price.textContent().catch(() => null);
    if (text) return text.trim();
    const fallback = this.page.getByText(/\$[\d.,]+/).first();
    return fallback.textContent().catch(() => null);
  }

  // Obsequio: sección netamente informativa, sin interacción propia (ver docs/plan-carrito-checkout.md).
  async isGiftSectionVisible() {
    const section = this.page.locator('[aria-label*="Obsequio"], [aria-label*="obsequio"]').first();
    const count = await section.count();
    if (count === 0) return false;
    return section.isVisible().catch(() => false);
  }

  async getGiftPreview() {
    const visible = await this.isGiftSectionVisible();
    if (!visible) return null;
    const section = this.page.locator('[aria-label*="Obsequio"], [aria-label*="obsequio"]').first();
    return section.textContent().catch(() => null);
  }

  async clickAgregar() {
    const strategies = [
      () => this.flutter.clickByText('Agregar'),
      () => this.flutter.clickByAriaLabel('Agregar al carrito'),
      () => this.page.locator('text=Agregar al carrito').first().click(),
      () => this.page.locator('text=Agregar').first().click(),
      () => this.page.locator('[aria-label*="carrito"][aria-label*="Agregar"]').click(),
      () => this.page.getByRole('button', { name: /agregar|comprar|carrito/i }).first().click()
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
    throw new Error('No se pudo hacer clic en Agregar del PDP');
  }
}

module.exports = { ProductDetailPage };
