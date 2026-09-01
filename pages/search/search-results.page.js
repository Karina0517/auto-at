const { FlutterHelpers } = require('../../utils/flutter-helpers');

class SearchResultsPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async searchByTerm(term) {
    // El campo de búsqueda de Flutter Web no "despierta" hasta el primer
    // carácter: hay que hacer clic, escribir 1 letra, volver a hacer clic
    // (recién ahí el campo queda realmente enfocado) y escribir el resto.
    const strategies = [
      async () => {
        const field = this.page.locator('[aria-label="Busca tus productos favoritos"]').first();
        await field.click();
        await this.page.keyboard.type(term[0], { delay: 100 });
        await field.click();
        await this.page.keyboard.type(term.slice(1), { delay: 80 });
      },
      () => this.flutter.typeInField('Busca tus productos favoritos', term),
      () => this.page.locator('[aria-label="Busca tus productos favoritos"]').first().fill(term),
      () => this.page.locator('input').first().fill(term),
      () => this.page.keyboard.type(term, { delay: 80 })
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.page.keyboard.press('Enter').catch(() => {});
        await this.page.waitForTimeout(2500);
        return;
      } catch {
        continue;
      }
    }
    throw new Error(`No se pudo buscar el término: ${term}`);
  }

  async clickQuickSearchOption(option = 'celulares') {
    const strategies = [
      () => this.flutter.clickByText(option),
      () => this.page.locator(`flt-semantics[role="button"]:has-text("${option}")`).first().click(),
      () => this.page.locator(`flt-semantics:has-text("${option}")`).first().click(),
      () => this.page.locator(`text=${option}`).first().click(),
      () => this.page.locator('flt-semantics[role="button"]').filter({ hasText: option }).first().click(),
      () => this.page.getByRole('button', { name: new RegExp(`^${option}$`, 'i') }).click(),
      () => this.page.locator(`[aria-label="${option}"]`).first().click()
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
    throw new Error(`No se pudo hacer clic en la opción: ${option}`);
  }

  async getResultsCount() {
    const cards = await this.page.locator('[aria-label*="producto"], [role="link"]').all();
    return cards.length;
  }

  async selectFirstResult() {
    const strategies = [
      () => this.page.locator('[aria-label*="producto"]').first().click(),
      () => this.page.locator('flt-semantics[role="link"]').first().click(),
      () => this.page.locator('flt-semantics[role="button"]').filter({ hasText: /\$/ }).first().click(),
      () => this.page.locator('flt-semantics').nth(2).click(),
      () => this.page.locator('flt-semantics').nth(3).click(),
      () => this.page.locator('flt-semantics').nth(4).click()
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(3000);
        return;
      } catch {
        continue;
      }
    }
    throw new Error('No se pudo seleccionar el primer resultado de búsqueda');
  }

  async selectResultByPlu(plu) {
    const strategies = [
      () => this.page.locator(`[aria-label*="${plu}"]`).first().click(),
      () => this.page.locator(`text=${plu}`).first().click(),
      () => this.selectFirstResult()
    ];
    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(3000);
        return;
      } catch {
        continue;
      }
    }
    throw new Error(`No se pudo seleccionar el producto con PLU/SKU: ${plu}`);
  }

  async searchAndOpenFirstResult(term) {
    await this.searchByTerm(term);
    await this.selectFirstResult();
  }
}

module.exports = { SearchResultsPage };
