class FlutterHelpers {
  constructor(page) {
    this.page = page;
  }

  async waitForAppReady(timeout = 45000) {
    await this.page.waitForLoadState('load');
    await this.page.waitForSelector('flt-semantics', { timeout: 20000 }).catch(() => {});
    const canvas = this.page.locator('canvas');
    await canvas.waitFor({ state: 'attached', timeout }).catch(() => {});
    await this.page.waitForTimeout(5000);
  }

  async getByText(text, { exact = false, timeout = 10000 } = {}) {
    const exactMatch = exact ? 'text="' + text + '"' : 'text=' + text;
    return this.page.locator(exactMatch).first().waitFor({ timeout }).then(() =>
      this.page.locator(exactMatch).first()
    ).catch(() =>
      this.getByAriaLabel(text, { timeout })
    );
  }

  async clickByText(text, { exact = false, timeout = 10000 } = {}) {
    const btn = await this.getByText(text, { exact, timeout });
    await btn.click();
  }

  async getByAriaLabel(label, { timeout = 10000 } = {}) {
    return this.page.locator(`[aria-label="${label}"]`).first().waitFor({ timeout }).then(() =>
      this.page.locator(`[aria-label="${label}"]`).first()
    );
  }

  async clickByAriaLabel(label, { timeout = 10000 } = {}) {
    const el = await this.getByAriaLabel(label, { timeout });
    await el.click();
  }

  async typeInField(placeholder, value) {
    const field = this.page.locator(`flt-text-editing[placeholder="${placeholder}"]`);
    await field.waitFor({ timeout: 10000 }).catch(() => {});
    const count = await field.count();
    if (count > 0) {
      await field.click();
      await field.fill(value);
    } else {
      await this.page.keyboard.press('Tab');
      await this.page.keyboard.press('Tab');
      await this.page.waitForTimeout(500);
      await this.page.keyboard.type(value, { delay: 100 });
    }
  }

  async fillInputByLabel(label, value) {
    const input = this.page.locator(`[aria-label="${label}"]`);
    const count = await input.count();
    if (count > 0) {
      await input.click();
      await input.fill(value);
    } else {
      await this.page.getByLabel(label).fill(value);
    }
  }

  async navigateToApp() {
    await this.page.goto('/', { waitUntil: 'load', timeout: 60000 });
    await this.waitForAppReady();
  }

  async waitForBottomSheet(selector = '[role="dialog"], [role="alertdialog"]', { state = 'visible', timeout = 10000, settleMs = 600 } = {}) {
    await this.page.locator(selector).first().waitFor({ state, timeout }).catch(() => {});
    await this.page.waitForTimeout(settleMs);
  }

  async takeScreenshot(name) {
    await this.page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: true });
  }
}

module.exports = { FlutterHelpers };
