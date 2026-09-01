const { FlutterHelpers } = require('../../utils/flutter-helpers');

// Opciones "Agregar combo" del PDP. El combo NO es un renglón único: al agregarlo
// se agregan al carrito las unidades de cada producto que lo compone (ver
// docs/plan-carrito-checkout.md, sección "Reglas de negocio confirmadas").
class ComboSelectorComponent {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  get comboButtons() {
    return this.page.locator('[aria-label*="Agregar combo"]');
  }

  async isVisible() {
    return (await this.comboButtons.count()) > 0;
  }

  async getComboCount() {
    return this.comboButtons.count();
  }

  async getComboDescription(index = 0) {
    const option = this.page.locator('[aria-label*="combo" i]').nth(index);
    return option.textContent().catch(() => null);
  }

  async getComboButtonLabel(index = 0) {
    return this.comboButtons.nth(index).getAttribute('aria-label').catch(() => null);
  }

  async isComboActive(index = 0) {
    const label = await this.getComboButtonLabel(index);
    return !!label && /agregado|añadido|quitar/i.test(label);
  }

  async addCombo(index = 0) {
    const strategies = [
      () => this.comboButtons.nth(index).click(),
      () => this.page.getByRole('button', { name: /agregar combo/i }).nth(index).click(),
      () => this.flutter.clickByText('Agregar combo')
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
    throw new Error(`No se pudo agregar el combo en la posición ${index}`);
  }
}

module.exports = { ComboSelectorComponent };
