const { test, expect } = require('../../fixtures/auth.fixture');
const { addProductByPlu } = require('../../utils/shopping-flow');

// Reglas de negocio: docs/plan-carrito-checkout.md, sección "Cupón".
// Un único campo de cupón por carrito, sin apilamiento.
test.describe('Carrito - Cupones de descuento', () => {

  test.beforeEach(async ({ homePage, searchResultsPage, productDetailPage, variantSelector, miniCart, cartPage, testData }) => {
    const [plu] = testData.getProducts().fashion.plu;
    await homePage.goto();
    await addProductByPlu(plu, { homePage, searchResultsPage, productDetailPage, variantSelector, miniCart });
    await miniCart.goToCart();
    await cartPage.waitForCartScreen();
  });

  test('El botón Aplicar debe iniciar inactivo y habilitarse al escribir', { tag: ['@smoke', '@coupon'] },
    async ({ couponComponent }) => {
      const enabledBefore = await couponComponent.isApplyButtonEnabled();
      expect(enabledBefore).toBeFalsy();

      await couponComponent.typeCoupon('a');
      const enabledAfter = await couponComponent.isApplyButtonEnabled();
      expect(enabledAfter).toBeTruthy();
    }
  );

  test('El botón Aplicar debe volver a inactivo si se borra todo el contenido', { tag: ['@regression', '@coupon'] },
    async ({ couponComponent }) => {
      await couponComponent.typeCoupon('temporal');
      await couponComponent.clearCoupon();

      const enabled = await couponComponent.isApplyButtonEnabled();
      expect(enabled).toBeFalsy();
    }
  );

  test('Un cupón inválido debe mostrar el estado de alerta', { tag: ['@regression', '@coupon'] },
    async ({ couponComponent, testData }) => {
      await couponComponent.applyCoupon(testData.getProducts().coupons.invalid);

      const alertVisible = await couponComponent.isAlertVisible();
      expect(alertVisible).toBeTruthy();
    }
  );

  test('Un cupón de monto fijo válido debe reflejar el descuento en el subtotal', { tag: ['@regression', '@coupon'] },
    async ({ couponComponent, cartPage, testData }) => {
      const subtotalBefore = await cartPage.getSubtotal();

      await couponComponent.applyCoupon(testData.getProducts().coupons.fixedAmount);

      const discount = await cartPage.getDiscountAmount();
      const totalAfter = await cartPage.getTotal();

      expect(discount).not.toBeNull();
      expect(totalAfter).not.toBeNull();
      expect(totalAfter).not.toBe(subtotalBefore);
    }
  );

  test('Un cupón porcentual válido debe reflejar el descuento en el subtotal', { tag: ['@regression', '@coupon'] },
    async ({ couponComponent, cartPage, testData }) => {
      const subtotalBefore = await cartPage.getSubtotal();

      await couponComponent.applyCoupon(testData.getProducts().coupons.percentage);

      const discount = await cartPage.getDiscountAmount();
      const totalAfter = await cartPage.getTotal();

      expect(discount).not.toBeNull();
      expect(totalAfter).not.toBeNull();
      expect(totalAfter).not.toBe(subtotalBefore);
    }
  );

  test('Eliminar el cupón aplicado debe volver el carrito al precio previo', { tag: ['@regression', '@coupon'] },
    async ({ couponComponent, cartPage, testData }) => {
      const totalBefore = await cartPage.getTotal();

      await couponComponent.applyCoupon(testData.getProducts().coupons.fixedAmount);
      await couponComponent.removeCoupon();

      const totalAfter = await cartPage.getTotal();
      expect(totalAfter).toBe(totalBefore);
    }
  );
});
