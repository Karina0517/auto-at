const { test, expect } = require('../../fixtures/auth.fixture');

test.describe('PDP moda - Bottom sheet color/talla', () => {

  test.beforeEach(async ({ homePage, searchResultsPage, productDetailPage, testData }) => {
    const [plu] = testData.getProducts().fashion.plu;
    await homePage.goto();
    await homePage.tapSearchBar();
    await searchResultsPage.searchByTerm(plu);
    await searchResultsPage.selectFirstResult();
    await productDetailPage.waitForScreen();
  });

  test('Debe abrir el bottom sheet de color/talla al presionar Agregar', { tag: ['@smoke', '@moda'] },
    async ({ productDetailPage, variantSelector }) => {
      await productDetailPage.clickAgregar();
      await variantSelector.waitForOpen();

      const isOpen = await variantSelector.isOpen();
      expect(isOpen).toBeTruthy();
    }
  );

  test('Debe permitir seleccionar color y talla, y confirmar la adición al carrito', { tag: ['@regression', '@moda'] },
    async ({ productDetailPage, variantSelector, miniCart }) => {
      await productDetailPage.clickAgregar();
      await variantSelector.waitForOpen();

      const colors = await variantSelector.getAvailableColors();
      const sizes = await variantSelector.getAvailableSizes();
      expect(colors.length).toBeGreaterThanOrEqual(1);
      expect(sizes.length).toBeGreaterThanOrEqual(1);

      await variantSelector.selectColor(colors[0]);
      await variantSelector.selectSize(sizes[0]);
      await variantSelector.confirmSelection();

      const sheetClosed = await variantSelector.isOpen();
      expect(sheetClosed).toBeFalsy();

      await miniCart.waitForOpen();
      const miniCartOpen = await miniCart.isOpen();
      expect(miniCartOpen).toBeTruthy();
    }
  );
});
