const { test, expect } = require('../../fixtures/auth.fixture');

test.describe('Login - Ingreso con documento', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('Debe mostrar la pantalla de login al cargar la app', async ({ loginPage }) => {
    const visible = await loginPage.isLoginScreenVisible();
    expect(visible).toBeTruthy();
  });

  test('Debe permitir seleccionar tipo de documento C.C', async ({ loginPage }) => {
    await loginPage.selectDocumentType('CC');
  });

  test('Debe permitir seleccionar tipo de documento C.E', async ({ loginPage }) => {
    await loginPage.selectDocumentType('CE');
  });

  test('Debe permitir ingresar número de documento', async ({ loginPage }) => {
    await loginPage.selectDocumentType('CC');
    await loginPage.enterDocumentNumber('123456789');
  });

  test('Debe habilitar el botón Continuar con datos válidos', async ({ loginPage, testData }) => {
    const user = testData.getUser('test-mock');
    await loginPage.selectDocumentType(user.documentType);
    await loginPage.enterDocumentNumber(user.documentNumber);
    await loginPage.clickContinuar();
  });

  test('Debe mostrar error con documento inválido', async ({ loginPage }) => {
    await loginPage.selectDocumentType('CC');
    await loginPage.enterDocumentNumber('000000000');
    await loginPage.clickContinuar();
    const error = await loginPage.waitForErrorMessage();
    expect(error).not.toBeNull();
  });
});
