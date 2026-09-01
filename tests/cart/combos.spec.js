const { test, expect } = require('../../fixtures/auth.fixture');

// Reglas de negocio: docs/plan-carrito-checkout.md, sección "Combo".
// El combo no es un renglón único: agregarlo suma al carrito las unidades de cada
// producto que lo compone, y la lógica de sincronización vive en el PDP.
test.describe('PDP - Productos en combo', () => {

  test.beforeEach(async ({ homePage, searchResultsPage, productDetailPage, testData }) => {
    const [plu] = testData.getProducts().combo.plu;
    await homePage.goto();
    await homePage.tapSearchBar();
    await searchResultsPage.searchByTerm(plu);
    await searchResultsPage.selectFirstResult();
    await productDetailPage.waitForScreen();
  });

  test('Debe mostrar al menos una opción de combo con botón "Agregar combo"', { tag: ['@smoke', '@combo'] },
    async ({ comboSelector }) => {
      const visible = await comboSelector.isVisible();
      test.skip(!visible, 'El producto de prueba no tiene combos configurados en este momento');

      const count = await comboSelector.getComboCount();
      expect(count).toBeGreaterThanOrEqual(1);
    }
  );

  test('Agregar un combo debe agregar al carrito las unidades de cada producto que lo compone', { tag: ['@regression', '@combo'] },
    async ({ comboSelector, miniCart, cartPage }) => {
      const visible = await comboSelector.isVisible();
      test.skip(!visible, 'El producto de prueba no tiene combos configurados en este momento');

      await comboSelector.addCombo(0);

      const miniCartOpened = await miniCart.isOpen();
      if (miniCartOpened) {
        await miniCart.goToCart();
      } else {
        await cartPage.openCart();
      }
      await cartPage.waitForCartScreen();

      const items = await cartPage.getItems();
      expect(items.length).toBeGreaterThanOrEqual(2);
    }
  );

  test('El botón del combo debe reflejar estado activo tras agregarlo', { tag: ['@regression', '@combo'] },
    async ({ comboSelector }) => {
      const visible = await comboSelector.isVisible();
      test.skip(!visible, 'El producto de prueba no tiene combos configurados en este momento');

      await comboSelector.addCombo(0);
      const isActive = await comboSelector.isComboActive(0);
      expect(isActive).toBeTruthy();
    }
  );
});
