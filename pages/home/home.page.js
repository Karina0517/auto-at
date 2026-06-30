const { FlutterHelpers } = require('../../utils/flutter-helpers');

class HomePage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async goto() {
    await this.flutter.navigateToApp();
    await this.dismissOverlays();
  }

  async dismissOverlays() {
    const dialogs = [
      { role: 'dialog' },
      { role: 'alertdialog' },
      { text: /permitir|bloquear|notificaciones|notifications|save password|guardar/i },
      { text: 'Entendido' },
      { text: 'Cerrar' },
      { text: 'Aceptar' }
    ];

    for (const d of dialogs) {
      try {
        if (d.role) {
          const el = this.page.locator(`[role="${d.role}"]`).first();
          if (await el.isVisible().catch(() => false)) {
            const btn = el.locator('button, [role="button"]').first();
            await btn.click().catch(() => {});
            await this.page.waitForTimeout(500);
          }
        }
        if (d.text) {
          const el = this.page.locator(`text=${d.text}`).first();
          if (await el.isVisible().catch(() => false)) {
            await el.click().catch(() => {});
            await this.page.waitForTimeout(500);
          }
        }
      } catch {
        // ignore
      }
    }
  }

  async tapSearchBar() {
    const strategies = [
      () => this.page.locator('[aria-label="Busca tus productos favoritos"]').first().click(),
      () => this.page.locator('[aria-label="Busca tus productos favoritos"]').first().tap(),
      () => this.page.locator('[placeholder="Busca tus productos favoritos"]').first().click(),
      () => this.page.locator('[data-semantics-role="text-field"]').first().click(),
      () => this.flutter.clickByAriaLabel('Busca tus productos favoritos'),
      () => this.flutter.clickByAriaLabel('Buscar'),
      () => this.flutter.clickByAriaLabel('¿Qué buscas?'),
      () => this.page.locator('text=Busca tus productos favoritos').first().click(),
      () => this.page.locator('flt-semantics[aria-label*="Busca"]').click(),
      () => this.page.locator('input').first().click(),
      () => this.page.locator('flt-text-editing').first().click(),
      () => this.page.evaluate(() => {
        const inputs = document.querySelectorAll('input[aria-label="Busca tus productos favoritos"]');
        if (inputs.length > 0) {
          inputs[0].focus();
          inputs[0].click();
          return true;
        }
        const semantics = document.querySelectorAll('flt-semantics[aria-label*="Busca"]');
        if (semantics.length > 0) {
          semantics[0].click();
          return true;
        }
        return false;
      })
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
    throw new Error('No se pudo hacer tap en la barra de búsqueda');
  }

  async clickQuickSearchOption(option = 'celulares') {
    const strategies = [
      () => this.flutter.clickByText(option),
      () => this.page.locator(`flt-semantics[role="button"]:has-text("${option}")`).first().click(),
      () => this.page.locator(`flt-semantics:has-text("${option}")`).first().click(),
      () => this.page.locator(`text=${option}`).first().click(),
      () => this.page.locator(`flt-semantics[role="button"]`).filter({ hasText: option }).first().click(),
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

  async selectFirstProduct() {
    const strategies = [
      () => this.flutter.clickByText('Agregar'),
      () => this.flutter.clickByAriaLabel('Agregar al carrito'),
      () => this.page.locator('text=Agregar al carrito').first().click(),
      () => this.page.locator('text=Agregar').first().click(),
      () => this.page.locator('[aria-label*="Agregar"]').first().click(),
      () => this.page.locator('flt-semantics[role="button"]').filter({ hasText: /agregar|comprar/i }).first().click(),
      () => this.page.locator('flt-semantics[role="button"]').first().click(),
      () => this.page.locator('flt-semantics').nth(2).click(),
      () => this.page.locator('flt-semantics').nth(3).click(),
      () => this.page.locator('flt-semantics').nth(4).click(),
      () => this.page.locator('flt-semantics').nth(5).click()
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
    throw new Error('No se pudo seleccionar un producto');
  }

  async addToCart() {
    const strategies = [
      () => this.flutter.clickByText('Agregar'),
      () => this.flutter.clickByAriaLabel('Agregar al carrito'),
      () => this.page.locator('text=Agregar al carrito').first().click(),
      () => this.page.locator('text=Agregar').first().click(),
      () => this.page.locator('[aria-label*="carrito"][aria-label*="Agregar"]').click(),
      () => this.page.getByRole('button', { name: /agregar|comprar|carrito/i }).first().click(),
      () => this.page.locator('flt-semantics[role="button"]').filter({ hasText: /agregar/i }).first().click()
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
    throw new Error('No se pudo agregar el producto al carrito');
  }

  async searchAndAddToCart(productName = 'celulares') {
    await this.tapSearchBar();
    await this.clickQuickSearchOption(productName);
    await this.selectFirstProduct();
    await this.addToCart();
  }
}

module.exports = { HomePage };
