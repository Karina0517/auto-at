class TermsCheckboxComponent {
  constructor(page) {
    this.page = page;
  }

  async getCheckboxes() {
    return this.page.locator('[role="checkbox"]').all();
  }

  async checkByLabel(label) {
    const checkbox = this.page.locator(`[aria-label="${label}"]`).first();
    const count = await checkbox.count();
    if (count > 0) {
      const isChecked = await checkbox.isChecked().catch(() => false);
      if (!isChecked) await checkbox.click();
    }
  }

  async checkAll() {
    const checks = await this.getCheckboxes();
    for (const check of checks) {
      const isChecked = await check.isChecked().catch(() => false);
      if (!isChecked) await check.click();
    }
  }

  async isChecked(label) {
    const checkbox = this.page.locator(`[aria-label="${label}"]`).first();
    if ((await checkbox.count()) > 0) {
      return checkbox.isChecked();
    }
    return false;
  }
}

module.exports = { TermsCheckboxComponent };
