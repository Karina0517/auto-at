const { FlutterHelpers } = require('../../utils/flutter-helpers');
const { BottomSheetComponent } = require('./bottom-sheet.component');

class VariantSelectorComponent {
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

  async getAvailableColors() {
    return this._getOptionLabels('Color');
  }

  async getAvailableSizes() {
    return this._getOptionLabels('Talla');
  }

  async _getOptionLabels(prefix) {
    const options = await this.sheet.container.locator(`[aria-label^="${prefix}"], [role="radio"][aria-label]`).all();
    const labels = [];
    for (const opt of options) {
      const label = await opt.getAttribute('aria-label').catch(() => null);
      if (label) labels.push(label);
    }
    return labels;
  }

  async selectColor(color) {
    await this._selectOption(color, 'Color');
  }

  async selectSize(size) {
    await this._selectOption(size, 'Talla');
  }

  async _selectOption(value, prefix) {
    const strategies = [
      () => this.sheet.container.locator(`[aria-label="${prefix} ${value}"]`).first().click(),
      () => this.sheet.container.locator(`[aria-label="${value}"]`).first().click(),
      () => this.sheet.container.locator(`[aria-label*="${value}"]`).first().click(),
      () => this.sheet.container.locator(`text=${value}`).first().click(),
      () => this.flutter.clickByText(value, { exact: true })
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(800);
        return;
      } catch {
        continue;
      }
    }
    throw new Error(`No se pudo seleccionar "${prefix}: ${value}" en el bottom sheet de variante`);
  }

  async confirmSelection() {
    const strategies = [
      () => this.sheet.container.locator('text=Agregar al carrito').first().click(),
      () => this.sheet.container.locator('text=Agregar').first().click(),
      () => this.flutter.clickByText('Agregar al carrito'),
      () => this.flutter.clickByText('Agregar'),
      () => this.page.getByRole('button', { name: /agregar/i }).first().click()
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
    throw new Error('No se pudo confirmar la selección de variante (color/talla)');
  }

  async close() {
    await this.sheet.close();
  }
}

module.exports = { VariantSelectorComponent };
