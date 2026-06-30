const { FlutterHelpers } = require('../../utils/flutter-helpers');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
    this.url = '/';
  }

  async goto() {
    await this.flutter.navigateToApp();
  }

  async selectDocumentType(docType) {
    const ariaLabel = docType === 'CC' ? 'C.C' : 'C.E';
    const strategies = [
      () => this.page.locator(`[aria-label="${ariaLabel}"]`).click(),
      () => this.page.locator(`text=${docType}`).first().click(),
      () => this.page.locator(`text=${ariaLabel}`).first().click(),
      () => this.page.getByRole('option', { name: ariaLabel }).click(),
      () => this.page.getByRole('button', { name: ariaLabel }).click()
    ];
    for (const fn of strategies) {
      try {
        await fn();
        return;
      } catch {
        continue;
      }
    }
    throw new Error(`No se pudo seleccionar tipo de documento: ${docType}`);
  }

  async enterDocumentNumber(number) {
    const strategies = [
      () => this.flutter.fillInputByLabel('Número de documento', number),
      () => this.page.getByRole('textbox', { name: /documento/i }).fill(number),
      () => this.page.locator('input').first().fill(number),
      () => {
        return this.page.evaluate((val) => {
          const input = document.querySelector('flt-text-editing') || document.querySelector('input');
          if (input) { input.focus(); return true; }
          return false;
        }, number).then(focused => {
          if (focused) return this.page.keyboard.type(number, { delay: 50 });
          throw new Error('No input found');
        });
      }
    ];
    for (const fn of strategies) {
      try {
        await fn();
        return;
      } catch {
        continue;
      }
    }
    throw new Error(`No se pudo ingresar el número de documento`);
  }

  async clickContinuar() {
    const strategies = [
      () => this.page.locator('text=Continuar').first().click(),
      () => this.flutter.clickByText('Continuar'),
      () => this.page.getByRole('button', { name: /continuar/i }).click(),
      () => {
        return this.page.evaluate(() => {
          const all = document.querySelectorAll('flt-semantics');
          for (const el of all) {
            if (el.textContent?.includes('Continuar')) { el.click(); return true; }
          }
          return false;
        }).then(clicked => { if (!clicked) throw new Error('No Continuar found'); });
      }
    ];
    for (const fn of strategies) {
      try {
        await fn();
        return;
      } catch {
        continue;
      }
    }
    throw new Error('No se pudo hacer clic en Continuar');
  }

  async loginAs(docType, docNumber) {
    await this.selectDocumentType(docType);
    await this.enterDocumentNumber(docNumber);
    await this.clickContinuar();
    await this.page.waitForTimeout(2000);
  }

  async waitForErrorMessage() {
    return this.page.locator('text=error').first().waitFor({ timeout: 5000 }).catch(() => null);
  }

  async isLoginScreenVisible() {
    try {
      await this.page.waitForSelector('canvas', { timeout: 15000 });
      await this.page.waitForTimeout(3000);
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = { LoginPage };
