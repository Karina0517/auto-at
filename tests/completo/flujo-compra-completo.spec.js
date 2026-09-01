const { test, expect } = require('../../fixtures/auth.fixture');

test.describe('Flujo completo: Búsqueda → Carrito → Checkout → Login → OTP → Métodos de entrega', () => {

  test('Usuario CC: Debe completar el flujo de compra hasta ver métodos de entrega',
    async ({ homePage, searchResultsPage, productDetailPage, miniCart, cartPage, authModal, otpPage, tusDatosPage, deliveryPage, testData, yopmail }) => {

      const user = testData.getUser('default');
      test.setTimeout(180000);

      await homePage.goto();

      await homePage.tapSearchBar();
      await searchResultsPage.clickQuickSearchOption('celulares');
      await searchResultsPage.selectFirstResult();
      await productDetailPage.waitForScreen();
      await productDetailPage.clickAgregar();

      const miniCartOpened = await miniCart.isOpen();
      if (miniCartOpened) {
        await miniCart.goToCart();
      } else {
        await cartPage.openCart();
      }

      console.log(`✅ Producto agregado al carrito. Email: ${user.email}`);

      await cartPage.waitForCartScreen();
      await cartPage.proceedToCheckout();

      console.log('✅ Avanzó a pantalla de pago. Esperando modal de autenticación...');

      await authModal.authenticate(user.documentType, user.documentNumber);

      console.log('✅ Autenticación enviada. Esperando OTP en Yopmail...');

      const otp = await yopmail.getOtp(user.email, 90000);

      console.log(`✅ OTP recibido de Yopmail: ${otp}`);

      await otpPage.waitForOtpScreen();
      await otpPage.verifyOtpAndContinue(otp);

      console.log('✅ OTP validado. Esperando pantalla Tus datos...');

      await tusDatosPage.waitForScreen();
      const title = await tusDatosPage.getHeaderTitle();
      expect(title).toContain('Tus datos');

      await tusDatosPage.acceptAllMandatoryTerms();
      await tusDatosPage.clickContinuar();

      console.log('✅ Datos confirmados. Esperando métodos de entrega...');

      await deliveryPage.waitForScreen();
      const options = await deliveryPage.getDeliveryOptions();
      expect(options.length).toBeGreaterThanOrEqual(1);

      console.log(`✅ Flujo completado exitosamente. Métodos de entrega visibles: ${options.length}`);
    }
  );

  test('Usuario CE: Debe completar el flujo de compra hasta ver métodos de entrega',
    async ({ homePage, searchResultsPage, productDetailPage, miniCart, cartPage, authModal, otpPage, tusDatosPage, deliveryPage, testData, yopmail }) => {

      const user = testData.getUser('ce-user');
      test.setTimeout(180000);

      await homePage.goto();

      await homePage.tapSearchBar();
      await searchResultsPage.clickQuickSearchOption('celulares');
      await searchResultsPage.selectFirstResult();
      await productDetailPage.waitForScreen();
      await productDetailPage.clickAgregar();

      const miniCartOpened = await miniCart.isOpen();
      if (miniCartOpened) {
        await miniCart.goToCart();
      } else {
        await cartPage.openCart();
      }

      console.log(`✅ Producto agregado al carrito. Email: ${user.email}`);

      await cartPage.waitForCartScreen();
      await cartPage.proceedToCheckout();

      console.log('✅ Avanzó a pantalla de pago. Esperando modal de autenticación...');

      await authModal.authenticate(user.documentType, user.documentNumber);

      console.log('✅ Autenticación enviada. Esperando OTP en Yopmail...');

      const otp = await yopmail.getOtp(user.email, 90000);

      console.log(`✅ OTP recibido de Yopmail: ${otp}`);

      await otpPage.waitForOtpScreen();
      await otpPage.verifyOtpAndContinue(otp);

      console.log('✅ OTP validado. Esperando pantalla Tus datos...');

      await tusDatosPage.waitForScreen();
      const title = await tusDatosPage.getHeaderTitle();
      expect(title).toContain('Tus datos');

      await tusDatosPage.acceptAllMandatoryTerms();
      await tusDatosPage.clickContinuar();

      console.log('✅ Datos confirmados. Esperando métodos de entrega...');

      await deliveryPage.waitForScreen();
      const options = await deliveryPage.getDeliveryOptions();
      expect(options.length).toBeGreaterThanOrEqual(1);

      console.log(`✅ Flujo completado exitosamente. Métodos de entrega visibles: ${options.length}`);
    }
  );
});
