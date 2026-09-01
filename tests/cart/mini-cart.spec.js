const { test, expect } = require('../../fixtures/auth.fixture');
const { addProductByPlu } = require('../../utils/shopping-flow');

test.describe('Mini carrito', () => {

  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('Debe mostrar el mini carrito tras agregar un producto de moda', { tag: ['@smoke', '@cart'] },
    async ({ homePage, searchResultsPage, productDetailPage, variantSelector, miniCart, testData }) => {
      const [plu] = testData.getProducts().fashion.plu;
      await addProductByPlu(plu, { homePage, searchResultsPage, productDetailPage, variantSelector, miniCart });

      const isOpen = await miniCart.isOpen();
      expect(isOpen).toBeTruthy();

      const quantity = await miniCart.getQuantity();
      if (quantity !== null) {
        expect(quantity).toBeGreaterThanOrEqual(1);
      }
    }
  );

  test('Debe navegar al carrito completo desde el mini carrito', { tag: ['@regression', '@cart'] },
    async ({ homePage, searchResultsPage, productDetailPage, variantSelector, miniCart, cartPage, testData }) => {
      const [plu] = testData.getProducts().fashion.plu;
      await addProductByPlu(plu, { homePage, searchResultsPage, productDetailPage, variantSelector, miniCart });

      await miniCart.goToCart();
      await cartPage.waitForCartScreen();

      const items = await cartPage.getItems();
      expect(items.length).toBeGreaterThanOrEqual(1);
    }
  );

  test('Debe permitir seguir comprando y cerrar el mini carrito', { tag: ['@regression', '@cart'] },
    async ({ homePage, searchResultsPage, productDetailPage, variantSelector, miniCart, testData }) => {
      const [plu] = testData.getProducts().fashion.plu;
      await addProductByPlu(plu, { homePage, searchResultsPage, productDetailPage, variantSelector, miniCart });

      await miniCart.continueShopping();

      const isOpen = await miniCart.isOpen();
      expect(isOpen).toBeFalsy();
    }
  );
});
