const { FlutterHelpers } = require('../../utils/flutter-helpers');

class AuthModal {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async waitForModal(timeout = 15000) {
    await this.page.waitForTimeout(2000);
    const dropdown = this.page.locator('flt-semantics[flt-semantics-identifier="login_document_type_dropdown"]');
    await dropdown.waitFor({ timeout }).catch(() => {});
    await this.page.waitForTimeout(1000);
  }

  async selectDocumentType(docType) {
    const menuLabel = docType === 'CC' ? 'Cédula de ciudadanía' : 'Cédula de extranjería';

    await this.page.locator('flt-semantics[flt-semantics-identifier="login_document_type_dropdown"]').first().click();
    await this.page.waitForTimeout(1000);

    const strategies = [
      () => this.page.locator(`flt-semantics[role="menuitem"][aria-label="${menuLabel}"]`).click(),
      () => this.page.locator(`[aria-label="${menuLabel}"]`).first().click(),
      () => this.page.locator(`text=${menuLabel}`).first().click(),
      () => this.flutter.clickByText(menuLabel),
      () => this.flutter.clickByAriaLabel(menuLabel),
      () => this.page.locator('flt-semantics[role="menuitem"]').filter({ hasText: menuLabel }).first().click(),
      () => this.page.getByRole('menuitem', { name: menuLabel }).click(),
      () => this.page.locator('flt-semantics[role="menuitem"]').first().click(),
      () => this.page.locator('flt-semantics[role="menuitem"]').nth(1).click()
    ];

    for (const fn of strategies) {
      try {
        await fn();
        await this.page.waitForTimeout(1000);
        return;
      } catch {
        continue;
      }
    }
    throw new Error(`No se pudo seleccionar tipo de documento: ${docType}`);
  }

  async enterDocumentNumber(number) {
    const input = this.page.locator('[aria-label="Escribe número de identificación"]');
    await input.first().click({ force: true }).catch(() => {});
    await this.page.waitForTimeout(1000);

    for (const digit of number) {
      const clicked = await this._clickKeypadDigit(digit);
      if (!clicked) {
        throw new Error(`No se pudo hacer clic en el dígito ${digit} del teclado numérico`);
      }
      await this.page.waitForTimeout(200);
    }

    await this.page.waitForTimeout(1000);
  }

  async _clickKeypadDigit(digit) {
    const strategies = [
      () => this.page.locator('flt-semantics span').filter({ hasText: new RegExp(`^${digit}$`) }).locator('..').click(),
      () => this.page.locator(`flt-semantics:has-text("${digit}")`).first().click(),
      () => this.page.evaluate((d) => {
        const all = document.querySelectorAll('flt-semantics');
        for (const el of all) {
          if (el.textContent?.trim() === d && el.style.pointerEvents !== 'none') {
            el.click();
            return true;
          }
        }
        return false;
      }, digit)
    ];

    for (const fn of strategies) {
      try {
        await fn();
        return true;
      } catch {
        continue;
      }
    }
    return false;
  }

  async clickContinuar() {
    const strategies = [
      () => this.flutter.clickByText('Continuar'),
      () => this.flutter.clickByText('Ingresar'),
      () => this.flutter.clickByText('Validar'),
      () => this.flutter.clickByText('Siguiente'),
      () => this.flutter.clickByText('Entrar'),
      () => this.page.locator('text=Continuar').first().click(),
      () => this.page.locator('text=Ingresar').first().click(),
      () => this.page.locator('text=Validar').first().click(),
      () => this.page.locator('text=Siguiente').first().click(),
      () => this.page.getByRole('button', { name: /continuar|ingresar|validar|siguiente|entrar/i }).first().click()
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
    throw new Error('No se pudo hacer clic en Continuar');
  }

  async authenticate(docType, docNumber) {
    await this.waitForModal();
    await this.selectDocumentType(docType);
    await this.enterDocumentNumber(docNumber);
    await this.clickContinuar();
  }
}

module.exports = { AuthModal };
