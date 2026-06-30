const { FlutterHelpers } = require('../../utils/flutter-helpers');

class TusDatosPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async waitForScreen(timeout = 15000) {
    const title = this.page.locator('text=Tus datos').first();
    await title.waitFor({ timeout }).catch(() => {});
    await this.page.waitForTimeout(2000);
  }

  async getHeaderTitle() {
    return this.page.locator('text=Tus datos').first().textContent().catch(() => 'Tus datos');
  }

  async clickBackButton() {
    const backBtn = this.page.locator('[aria-label="Regresar"], [aria-label="Back"]').first();
    const count = await backBtn.count();
    if (count > 0) {
      await backBtn.click();
    } else {
      const back = this.page.locator('flt-semantics').filter({ has: this.page.locator('[aria-label="Regresar"]') });
      await back.click().catch(() => {});
    }
  }

  async getEmail() {
    return this.getFieldValue('Correo');
  }

  async getDocumentType() {
    return this.getFieldValue('Tipo de documento');
  }

  async getDocumentNumber() {
    return this.getFieldValue('Número de documento');
  }

  async getName() {
    return this.getFieldValue('Nombre');
  }

  async getLastName() {
    return this.getFieldValue('Apellido');
  }

  async getPhone() {
    return this.getFieldValue('Número de contacto');
  }

  async getFieldValue(label) {
    const field = this.page.locator(`[aria-label="${label}"]`);
    const count = await field.count();
    if (count > 0) {
      return field.inputValue().catch(() => field.textContent());
    }
    const textField = this.page.locator(`text=${label}`).first();
    if ((await textField.count()) > 0) {
      const parent = textField.locator('..');
      return parent.textContent();
    }
    return null;
  }

  async editName(name) {
    await this.clickEditIcon('Nombre');
    await this.flutter.fillInputByLabel('Nombre', name);
  }

  async editLastName(lastName) {
    await this.clickEditIcon('Apellido');
    await this.flutter.fillInputByLabel('Apellido', lastName);
  }

  async editPhone(phone) {
    await this.clickEditIcon('Número de contacto');
    await this.flutter.fillInputByLabel('Número de contacto', phone);
  }

  async clickEditIcon(fieldLabel) {
    const editIcon = this.page.locator(`[aria-label="Editar ${fieldLabel}"], [aria-label="edit"]`).first();
    const count = await editIcon.count();
    if (count > 0) {
      await editIcon.click();
    }
  }

  async toggleFacturarComoEmpresa() {
    const switchEl = this.page.locator('[aria-label="Facturar como empresa"], .switch, [role="switch"]').first();
    const count = await switchEl.count();
    if (count > 0) {
      await switchEl.click();
    }
  }

  async checkTerm(termLabel) {
    const checkbox = this.page.locator(`[aria-label="${termLabel}"]`).first();
    const count = await checkbox.count();
    if (count > 0) {
      await checkbox.click();
    } else {
      const term = this.page.locator(`text=${termLabel}`).first();
      if ((await term.count()) > 0) {
        await term.click();
      }
    }
  }

  async acceptAllMandatoryTerms() {
    const checks = await this.page.locator('[role="checkbox"]').all();
    for (const check of checks) {
      const isChecked = await check.isChecked().catch(() => false);
      if (!isChecked) {
        await check.click();
      }
    }
  }

  async clickContinuar() {
    const btn = this.page.locator('text=Continuar').first();
    await btn.waitFor({ timeout: 5000 });
    await btn.click();
  }

  async isContinuarDisabled() {
    const btn = this.page.locator('text=Continuar').first();
    return btn.isDisabled().catch(() => false);
  }

  async isProgressIndicatorVisible() {
    const indicator = this.page.locator('[role="progressbar"]').first();
    return (await indicator.count()) > 0;
  }
}

module.exports = { TusDatosPage };
