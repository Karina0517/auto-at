const { FlutterHelpers } = require('../../utils/flutter-helpers');
const { GiftInfoComponent } = require('./gift-info.component');

class CartPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
    this.giftInfo = new GiftInfoComponent(page);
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

  // --- Lectura de estado (fundamento de los sub-flujos de obsequio/combo/cupón) ---

  get itemCards() {
    return this.page.locator('[role="listitem"], [aria-label*="Producto"]');
  }

  async getItems() {
    const cards = await this.itemCards.all();
    const items = [];
    for (const card of cards) {
      const text = (await card.textContent().catch(() => '')) || '';
      const prices = text.match(/\$[\d.,]+/g) || [];
      const qtyMatch = text.match(/(?:Cantidad|Cant\.?)\s*:?\s*(\d+)/i);
      items.push({
        raw: text.trim(),
        unitPrice: prices[0] || null,
        quantity: qtyMatch ? Number(qtyMatch[1]) : null
      });
    }
    return items;
  }

  async getItemCard(productName) {
    return this.page
      .locator(`[aria-label*="${productName}"], text=${productName}`)
      .first()
      .locator('xpath=ancestor-or-self::*[@role="listitem"][1]');
  }

  async getItemQuantity(productName) {
    const card = await this.getItemCard(productName);
    const text = (await card.textContent().catch(() => '')) || '';
    const match = text.match(/(?:Cantidad|Cant\.?)\s*:?\s*(\d+)/i);
    return match ? Number(match[1]) : null;
  }

  async increaseQuantity(productName) {
    const card = await this.getItemCard(productName);
    const btn = card.locator('[aria-label*="Aumentar"], [aria-label*="incrementar" i]').first();
    await btn.click();
    await this.page.waitForTimeout(1000);
  }

  async decreaseQuantity(productName) {
    const card = await this.getItemCard(productName);
    const btn = card.locator('[aria-label*="Disminuir"], [aria-label*="decrementar" i]').first();
    await btn.click();
    await this.page.waitForTimeout(1000);
  }

  async removeItem(productName) {
    const card = await this.getItemCard(productName);
    const removeBtn = card.locator('[aria-label*="Eliminar" i]').first();
    await removeBtn.click();
    await this.page.waitForTimeout(1500);
  }

  async getSubtotal() {
    return this._getAmountByLabel(/Subtotal/i);
  }

  async getTotal() {
    return this._getAmountByLabel(/Total a pagar|^Total$/i);
  }

  async getDiscountAmount() {
    return this._getAmountByLabel(/Descuento/i);
  }

  async _getAmountByLabel(labelRegex) {
    const row = this.page.locator('flt-semantics, [role="text"]').filter({ hasText: labelRegex }).first();
    const text = await row.textContent().catch(() => null);
    if (!text) return null;
    const match = text.match(/\$[\d.,]+/);
    return match ? match[0] : null;
  }

  async getAppliedCoupon() {
    const row = this.page.locator('[aria-label*="Cupón aplicado"], [aria-label*="cupón aplicado" i]').first();
    const count = await row.count();
    if (count === 0) return null;
    return row.textContent().catch(() => null);
  }

  // Obsequio: solo lectura, dentro de la card del producto principal.
  async hasGiftItem(productName) {
    const card = await this.getItemCard(productName);
    return this.giftInfo.hasGift(card);
  }

  async getGiftInfo(productName) {
    const card = await this.getItemCard(productName);
    return this.giftInfo.getGiftText(card);
  }
}

module.exports = { CartPage };
