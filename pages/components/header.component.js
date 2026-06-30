class HeaderComponent {
  constructor(page) {
    this.page = page;
  }

  async clickBack() {
    const backBtn = this.page.locator('[aria-label="Regresar"], [aria-label="Back"]').first();
    const count = await backBtn.count();
    if (count > 0) {
      await backBtn.click();
    }
  }

  async getTitle() {
    const title = this.page.locator('[aria-label="header title"], header').first();
    return title.textContent().catch(() => null);
  }
}

module.exports = { HeaderComponent };
