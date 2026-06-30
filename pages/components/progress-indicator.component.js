class ProgressIndicatorComponent {
  constructor(page) {
    this.page = page;
  }

  async isVisible() {
    const indicator = this.page.locator('[role="progressbar"], [role="progress"]').first();
    return (await indicator.count()) > 0;
  }

  async getCurrentStep() {
    const active = this.page.locator('[aria-current="step"]').first();
    const count = await active.count();
    if (count > 0) {
      return active.textContent();
    }
    return null;
  }

  async getTotalSteps() {
    const steps = await this.page.locator('[role="progressbar"] [role="step"]').all();
    return steps.length;
  }
}

module.exports = { ProgressIndicatorComponent };
