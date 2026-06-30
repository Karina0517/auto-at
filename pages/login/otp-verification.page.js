const { FlutterHelpers } = require('../../utils/flutter-helpers');

class OtpVerificationPage {
  constructor(page) {
    this.page = page;
    this.flutter = new FlutterHelpers(page);
  }

  async waitForOtpScreen(timeout = 15000) {
    await this.page.waitForTimeout(2000);
    const otpField = this.page.locator('[aria-label="Código OTP"], [aria-label="Ingresa el código"]').first();
    await otpField.waitFor({ timeout }).catch(() => {});
  }

  async enterOtp(otp) {
    const otpFields = this.page.locator('flt-text-editing[placeholder="*"], [aria-label="Código OTP"]');
    const count = await otpFields.count();
    if (count > 0) {
      await otpFields.first().click();
      await otpFields.first().fill(otp);
    } else {
      for (let i = 0; i < otp.length; i++) {
        await this.page.keyboard.press('Tab');
        await this.page.waitForTimeout(200);
        await this.page.keyboard.type(otp[i], { delay: 100 });
      }
    }
  }

  async clickValidar() {
    const btn = this.page.locator('text=Validar').first();
    const count = await btn.count();
    if (count > 0) {
      await btn.click();
    } else {
      await this.flutter.clickByText('Validar');
    }
  }

  async clickReenviarCodigo() {
    const link = this.page.locator('text=Reenviar código').first();
    await link.click().catch(() => {});
  }

  async verifyOtpAndContinue(otp) {
    await this.waitForOtpScreen();
    await this.enterOtp(otp);
    await this.page.waitForTimeout(1000);
    await this.clickValidar();
    await this.page.waitForTimeout(3000);
  }

  async waitForInvalidOtpError() {
    return this.page.locator('text=Código inválido').first().waitFor({ timeout: 8000 }).catch(() => null);
  }
}

module.exports = { OtpVerificationPage };
