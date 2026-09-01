const { FlutterHelpers } = require('../../utils/flutter-helpers');

class BottomSheetComponent {
  constructor(page, flutter) {
    this.page = page;
    this.flutter = flutter || new FlutterHelpers(page);
    this.selector = '[role="dialog"], [role="alertdialog"]';
  }

  get container() {
    return this.page.locator(this.selector).first();
  }

  async waitForOpen(timeout = 10000) {
    await this.flutter.waitForBottomSheet(this.selector, { state: 'visible', timeout, settleMs: 600 });
  }

  async waitForClose(timeout = 10000) {
    await this.flutter.waitForBottomSheet(this.selector, { state: 'hidden', timeout, settleMs: 300 });
  }

  async isOpen() {
    const count = await this.container.count();
    if (count === 0) return false;
    return this.container.isVisible().catch(() => false);
  }

  async close() {
    const strategies = [
      () => this.page.locator('[aria-label="Cerrar"], [aria-label="Close"]').first().click(),
      () => this.page.keyboard.press('Escape')
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.waitForClose();
        return;
      } catch {
        continue;
      }
    }
  }
}

module.exports = { BottomSheetComponent };
