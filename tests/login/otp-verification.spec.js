const { test, expect } = require('../../fixtures/auth.fixture');

test.describe('Login - Verificación OTP', () => {

  test.beforeEach(async ({ loginPage, testData }) => {
    const user = testData.getUser('test-mock');
    await loginPage.goto();
    await loginPage.selectDocumentType(user.documentType);
    await loginPage.enterDocumentNumber(user.documentNumber);
    await loginPage.clickContinuar();
  });

  test('Debe mostrar la pantalla de ingreso de OTP', async ({ otpPage }) => {
    await otpPage.waitForOtpScreen();
  });

  test('Debe permitir ingresar el código OTP', async ({ otpPage, testData }) => {
    const user = testData.getUser('test-mock');
    await otpPage.waitForOtpScreen();
    await otpPage.enterOtp(user.otp);
  });

  test('Debe validar OTP correcto y autenticar usuario', async ({ otpPage, testData }) => {
    const user = testData.getUser('test-mock');
    await otpPage.verifyOtpAndContinue(user.otp);
  });

  test('Debe mostrar error con OTP inválido', async ({ otpPage }) => {
    await otpPage.waitForOtpScreen();
    await otpPage.enterOtp('000000');
    await otpPage.clickValidar();
    const error = await otpPage.waitForInvalidOtpError();
    expect(error).not.toBeNull();
  });

  test('Debe permitir reenviar código OTP', async ({ otpPage }) => {
    await otpPage.waitForOtpScreen();
    await otpPage.clickReenviarCodigo();
  });
});
