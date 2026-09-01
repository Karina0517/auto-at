const { test, expect } = require('../../fixtures/auth.fixture');
const { addProductByPlu } = require('../../utils/shopping-flow');

// Reglas de negocio: docs/plan-carrito-checkout.md, sección "Obsequio".
// El obsequio es puramente informativo: no seleccionable, no cuenta en subtotal/unidades,
// vive dentro de la card del producto principal y desaparece si ese producto se elimina.
test.describe('Carrito - Productos con obsequio', () => {

  test.beforeEach(async ({ homePage, searchResultsPage, productDetailPage, variantSelector, miniCart, cartPage, testData }) => {
    const [plu] = testData.getProducts().gift.plu;
    await homePage.goto();
    await addProductByPlu(plu, { homePage, searchResultsPage, productDetailPage, variantSelector, miniCart });
    await miniCart.goToCart();
    await cartPage.waitForCartScreen();
  });

  test('Debe mostrar el obsequio informativo en la card del producto principal', { tag: ['@smoke', '@gift'] },
    async ({ cartPage, productDetailPage, testData }) => {
      const [plu] = testData.getProducts().gift.plu;
      const giftPreviewOnPdp = await productDetailPage.getGiftPreview();

      const items = await cartPage.getItems();
      expect(items.length).toBeGreaterThanOrEqual(1);

      if (giftPreviewOnPdp) {
        const productName = items[0].raw;
        const hasGift = await cartPage.hasGiftItem(productName);
        expect(hasGift).toBeTruthy();
      }
    }
  );

  test('Agregar más unidades del producto principal no debe duplicar el obsequio', { tag: ['@regression', '@gift'] },
    async ({ cartPage }) => {
      const items = await cartPage.getItems();
      const productName = items[0].raw;

      const hasGiftBefore = await cartPage.hasGiftItem(productName);
      test.skip(!hasGiftBefore, 'El producto de prueba no tiene obsequio configurado en este momento');

      const giftTextBefore = await cartPage.getGiftInfo(productName);

      await cartPage.increaseQuantity(productName);

      const giftTextAfter = await cartPage.getGiftInfo(productName);
      expect(giftTextAfter).toBe(giftTextBefore);
    }
  );

  test('Eliminar el producto principal debe eliminar la información del obsequio', { tag: ['@regression', '@gift'] },
    async ({ cartPage }) => {
      const items = await cartPage.getItems();
      const productName = items[0].raw;

      const hasGiftBefore = await cartPage.hasGiftItem(productName);
      test.skip(!hasGiftBefore, 'El producto de prueba no tiene obsequio configurado en este momento');

      await cartPage.removeItem(productName);

      const remainingItems = await cartPage.getItems();
      const stillThere = remainingItems.some(item => item.raw === productName);
      expect(stillThere).toBeFalsy();
    }
  );
});
