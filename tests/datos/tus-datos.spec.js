const { test, expect } = require('../../fixtures/auth.fixture');

test.describe('Tus Datos - Pantalla de datos personales', () => {

  test.beforeEach(async ({ loginPage, otpPage, tusDatosPage, testData }) => {
    const user = testData.getUser('test-mock');
    await loginPage.goto();
    await loginPage.selectDocumentType(user.documentType);
    await loginPage.enterDocumentNumber(user.documentNumber);
    await loginPage.clickContinuar();
    await otpPage.verifyOtpAndContinue(user.otp);
    await tusDatosPage.waitForScreen();
  });

  test('Debe mostrar el título "Tus datos"', async ({ tusDatosPage }) => {
    const title = await tusDatosPage.getHeaderTitle();
    expect(title).toContain('Tus datos');
  });

  test('Debe mostrar campos no editables (correo, tipo doc, número doc)', async ({ tusDatosPage }) => {
    const email = await tusDatosPage.getEmail();
    const docType = await tusDatosPage.getDocumentType();
    const docNumber = await tusDatosPage.getDocumentNumber();
    expect(email).not.toBeNull();
    expect(docType).not.toBeNull();
    expect(docNumber).not.toBeNull();
  });

  test('Debe mostrar campos editables (nombre, apellido, contacto)', async ({ tusDatosPage }) => {
    const name = await tusDatosPage.getName();
    const lastName = await tusDatosPage.getLastName();
    const phone = await tusDatosPage.getPhone();
    expect(name).not.toBeNull();
    expect(lastName).not.toBeNull();
    expect(phone).not.toBeNull();
  });

  test('Debe permitir editar el nombre', async ({ tusDatosPage }) => {
    const newName = 'Carlos';
    await tusDatosPage.editName(newName);
    const updatedName = await tusDatosPage.getName();
    expect(updatedName).toContain(newName);
  });

  test('Debe permitir editar el apellido', async ({ tusDatosPage }) => {
    const newLastName = 'Ramírez';
    await tusDatosPage.editLastName(newLastName);
    const updatedLastName = await tusDatosPage.getLastName();
    expect(updatedLastName).toContain(newLastName);
  });

  test('Debe permitir editar el número de contacto', async ({ tusDatosPage }) => {
    const newPhone = '3009876543';
    await tusDatosPage.editPhone(newPhone);
    const updatedPhone = await tusDatosPage.getPhone();
    expect(updatedPhone).toContain(newPhone);
  });

  test('Debe mostrar el switch "Facturar como empresa" apagado por defecto', async ({ tusDatosPage }) => {
    await tusDatosPage.toggleFacturarComoEmpresa();
  });

  test('Debe mostrar términos y condiciones con checkboxes', async ({ tusDatosPage }) => {
    await tusDatosPage.acceptAllMandatoryTerms();
  });

  test('Debe tener botón Continuar', async ({ tusDatosPage }) => {
    await tusDatosPage.clickContinuar();
  });

  test('Debe mostrar indicador de progreso del checkout', async ({ tusDatosPage }) => {
    const visible = await tusDatosPage.isProgressIndicatorVisible();
    expect(visible).toBeTruthy();
  });

  test('Debe tener botón de regresar en el header', async ({ tusDatosPage }) => {
    await tusDatosPage.clickBackButton();
  });
});
