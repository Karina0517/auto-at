const { test, expect } = require('../../fixtures/auth.fixture');

test.describe('Checkout - Método de entrega', () => {

  test.beforeEach(async ({ loginPage, otpPage, tusDatosPage, deliveryPage, testData }) => {
    const user = testData.getUser('test-mock');
    await loginPage.goto();
    await loginPage.selectDocumentType(user.documentType);
    await loginPage.enterDocumentNumber(user.documentNumber);
    await loginPage.clickContinuar();
    await otpPage.verifyOtpAndContinue(user.otp);

    await tusDatosPage.waitForScreen();
    await tusDatosPage.acceptAllMandatoryTerms();
    await tusDatosPage.clickContinuar();

    await deliveryPage.waitForScreen();
  });

  test('Debe mostrar opciones de método de entrega', async ({ deliveryPage }) => {
    const options = await deliveryPage.getDeliveryOptions();
    expect(options.length).toBeGreaterThanOrEqual(2);
  });

  test('Debe permitir seleccionar un método de entrega', async ({ deliveryPage }) => {
    await deliveryPage.selectFirstOption();
    const selected = await deliveryPage.isOptionSelected();
    expect(selected).toBeTruthy();
  });

  test('Debe tener botón Continuar', async ({ deliveryPage }) => {
    await deliveryPage.selectFirstOption();
    await deliveryPage.clickContinuar();
  });
});
