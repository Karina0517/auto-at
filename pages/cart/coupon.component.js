const { FlutterHelpers } = require('../../utils/flutter-helpers');

// Un único campo de cupón por carrito, sin apilamiento (ver docs/plan-carrito-checkout.md).
class CouponComponent {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  get input() {
    return this.page.locator('[aria-label*="Cupón"], [placeholder*="Cupón"]').first();
  }

  get applyButton() {
    return this.page.getByRole('button', { name: /aplicar/i }).first();
  }

  async typeCoupon(code) {
    const strategies = [
      () => this.input.click().then(() => this.input.fill(code)),
      () => this.flutter.typeInField('Cupón de descuento', code),
      () => this.flutter.fillInputByLabel('Cupón de descuento', code)
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(500);
        return;
      } catch {
        continue;
      }
    }
    throw new Error(`No se pudo escribir el cupón: ${code}`);
  }

  async clearCoupon() {
    await this.input.fill('').catch(() => {});
    await this.page.waitForTimeout(300);
  }

  async isApplyButtonEnabled() {
    return this.applyButton.isEnabled().catch(() => false);
  }

  async clickApply() {
    await this.applyButton.click();
    await this.page.waitForTimeout(2000);
  }

  async applyCoupon(code) {
    await this.typeCoupon(code);
    await this.clickApply();
  }

  async removeCoupon() {
    const strategies = [
      () => this.page.getByRole('button', { name: /quitar cupón|eliminar cupón/i }).first().click(),
      () => this.clearCoupon().then(() => this.clickApply())
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(1500);
        return;
      } catch {
        continue;
      }
    }
  }

  async isAlertVisible() {
    const alert = this.page.locator('[role="alert"], [aria-label*="inválido"], [aria-label*="no válido"]').first();
    const count = await alert.count();
    if (count === 0) return false;
    return alert.isVisible().catch(() => false);
  }

  async getAlertMessage() {
    const visible = await this.isAlertVisible();
    if (!visible) return null;
    return this.page.locator('[role="alert"]').first().textContent().catch(() => null);
  }
}

module.exports = { CouponComponent };
