const { test, expect } = require('../../fixtures/auth.fixture');

test.describe('Búsqueda de productos', () => {

  test('Debe mostrar resultados al buscar por PLU de un producto de moda', { tag: ['@smoke', '@search'] },
    async ({ homePage, searchResultsPage, testData }) => {
      const [plu] = testData.getProducts().fashion.plu;

      await homePage.goto();
      await homePage.tapSearchBar();
      await searchResultsPage.searchByTerm(plu);

      const count = await searchResultsPage.getResultsCount();
      expect(count).toBeGreaterThanOrEqual(1);
    }
  );

  test('Debe permitir buscar por opción rápida y abrir el primer resultado', { tag: ['@regression', '@search'] },
    async ({ homePage, searchResultsPage, productDetailPage }) => {
      await homePage.goto();
      await homePage.tapSearchBar();
      await searchResultsPage.clickQuickSearchOption('celulares');
      await searchResultsPage.selectFirstResult();

      await productDetailPage.waitForScreen();
      const name = await productDetailPage.getProductName();
      expect(name).toBeTruthy();
    }
  );
});
