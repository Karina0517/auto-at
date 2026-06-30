const { FlutterHelpers } = require('../../utils/flutter-helpers');

class DeliveryPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async waitForScreen(timeout = 15000) {
    await this.page.waitForTimeout(2000);
    const title = this.page.locator('text=Método de entrega, text=Entrega').first();
    await title.waitFor({ timeout }).catch(() => {});
  }

  async getDeliveryOptions() {
    const cards = await this.page.locator('[role="radio"], [role="option"]').all();
    const options = [];
    for (const card of cards) {
      const text = await card.textContent();
      options.push(text?.trim());
    }
    return options;
  }

  async selectDeliveryOption(optionText) {
    const option = this.page.locator(`text=${optionText}`).first();
    const count = await option.count();
    if (count > 0) {
      await option.click();
    }
  }

  async selectFirstOption() {
    const cards = await this.page.locator('[role="radio"]').all();
    if (cards.length > 0) {
      await cards[0].click();
    } else {
      const options = await this.page.locator('flt-semantics >> [role="radio"]').all();
      if (options.length > 0) {
        await options[0].click();
      }
    }
  }

  async clickContinuar() {
    const btn = this.page.locator('text=Continuar').first();
    await btn.waitFor({ timeout: 5000 });
    await btn.click();
  }

  async isOptionSelected() {
    const selected = this.page.locator('[aria-checked="true"]');
    return (await selected.count()) > 0;
  }
}

module.exports = { DeliveryPage };
