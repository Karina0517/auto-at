class YopmailHelper {
  constructor(browser) {
    this.browser = browser;
    this.page = null;
  }

  async getOtp(userEmail, timeout = 60000) {
    const yopmailUser = userEmail.split('@')[0];
    const page = await this.browser.newPage();
    this.page = page;

    try {
      await page.goto(`https://yopmail.com/en/wm?login=${yopmailUser}`, {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      });

      const captcha = page.locator('#captcha, [class*="captcha"], iframe[src*="captcha"]');
      if (await captcha.first().isVisible().catch(() => false)) {
        console.log('CAPTCHA detectado en Yopmail, esperando resolución manual...');
        await page.waitForTimeout(5000);
      }

      const startTime = Date.now();
      let lastEmailCount = 0;

      while (Date.now() - startTime < timeout) {
        const inboxFrame = page.frameLocator('#ifinbox');
        const emailRows = inboxFrame.locator('div[class*="m"], div.m, button[onclick*="mail"]');

        const count = await emailRows.count().catch(() => 0);
        if (count > 0 && count > lastEmailCount) {
          lastEmailCount = count;
          await emailRows.first().click();
          await page.waitForTimeout(2000);

          const mailFrame = page.frameLocator('#ifmail');
          const body = mailFrame.locator('body');
          const text = await body.textContent().catch(() => '');

          if (text) {
            const otp = this._extractOtp(text);
            if (otp) {
              await page.close();
              return otp;
            }
          }
        }

        const refreshBtn = page.locator('#refreshbut button, button[onclick*="refresh"], button[title*="Refresh"]');
        if (await refreshBtn.isVisible().catch(() => false)) {
          await refreshBtn.click();
        } else {
          await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
        }

        await page.waitForTimeout(3000);
      }

      throw new Error(`No se recibió OTP en Yopmail después de ${timeout}ms`);
    } catch (error) {
      await page.close().catch(() => {});
      throw error;
    }
  }

  _extractOtp(text) {
    const patterns = [
      /\b(\d{6})\b/,
      /c[oó]digo[:\s]*(\d{6})/i,
      /otp[:\s]*(\d{6})/i,
      /(\d{6})\s*es\s*tu/i,
      /c[oó]digo\s+de\s+verificaci[oó]n[:\s]*(\d{6})/i
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return null;
  }
}

module.exports = { YopmailHelper };
