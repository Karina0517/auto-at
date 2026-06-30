const base = require('@playwright/test');
const { LoginPage } = require('../pages/login/login.page');
const { OtpVerificationPage } = require('../pages/login/otp-verification.page');
const { TusDatosPage } = require('../pages/datos/tus-datos.page');
const { DeliveryPage } = require('../pages/checkout/delivery.page');
const { TestData } = require('../utils/test-data');

const testData = new TestData().load();

const test = base.test.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  otpPage: async ({ page }, use) => {
    await use(new OtpVerificationPage(page));
  },
  tusDatosPage: async ({ page }, use) => {
    await use(new TusDatosPage(page));
  },
  deliveryPage: async ({ page }, use) => {
    await use(new DeliveryPage(page));
  },
  testData: async ({}, use) => {
    await use(testData);
  }
});

module.exports = { test, expect: base.expect };
