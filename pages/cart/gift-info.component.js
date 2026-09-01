// Lectura del obsequio dentro de la card del producto principal en el carrito.
// Sin interacción: el obsequio no es seleccionable ni editable por el usuario
// (ver docs/plan-carrito-checkout.md, sección "Reglas de negocio confirmadas").
class GiftInfoComponent {
  constructor(page) {
    this.page = page;
  }

  locator(cardLocator) {
    return cardLocator.locator('[aria-label*="Obsequio"], [aria-label*="obsequio"]').first();
  }

  async hasGift(cardLocator) {
    const gift = this.locator(cardLocator);
    const count = await gift.count();
    if (count === 0) return false;
    return gift.isVisible().catch(() => false);
  }

  async getGiftText(cardLocator) {
    const has = await this.hasGift(cardLocator);
    if (!has) return null;
    return this.locator(cardLocator).textContent().catch(() => null);
  }
}

module.exports = { GiftInfoComponent };
