const base = require('@playwright/test');
const { LoginPage } = require('../pages/login/login.page');
const { OtpVerificationPage } = require('../pages/login/otp-verification.page');
const { AuthModal } = require('../pages/login/auth-modal.page');
const { TusDatosPage } = require('../pages/datos/tus-datos.page');
const { DeliveryPage } = require('../pages/checkout/delivery.page');
const { HomePage } = require('../pages/home/home.page');
const { CartPage } = require('../pages/cart/cart.page');
const { SearchResultsPage } = require('../pages/search/search-results.page');
const { ProductDetailPage } = require('../pages/product/product-detail.page');
const { ComboSelectorComponent } = require('../pages/product/combo-selector.component');
const { VariantSelectorComponent } = require('../pages/components/variant-selector.component');
const { MiniCartComponent } = require('../pages/components/mini-cart.component');
const { GiftInfoComponent } = require('../pages/cart/gift-info.component');
const { CouponComponent } = require('../pages/cart/coupon.component');
const { TestData } = require('../utils/test-data');
const { YopmailHelper } = require('../utils/yopmail-helper');

const testData = new TestData().load();

const test = base.test.extend({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  otpPage: async ({ page }, use) => {
    await use(new OtpVerificationPage(page));
  },
  authModal: async ({ page }, use) => {
    await use(new AuthModal(page));
  },
  tusDatosPage: async ({ page }, use) => {
    await use(new TusDatosPage(page));
  },
  deliveryPage: async ({ page }, use) => {
    await use(new DeliveryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  searchResultsPage: async ({ page }, use) => {
    await use(new SearchResultsPage(page));
  },
  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },
  comboSelector: async ({ page }, use) => {
    await use(new ComboSelectorComponent(page));
  },
  variantSelector: async ({ page }, use) => {
    await use(new VariantSelectorComponent(page));
  },
  miniCart: async ({ page }, use) => {
    await use(new MiniCartComponent(page));
  },
  giftInfo: async ({ page }, use) => {
    await use(new GiftInfoComponent(page));
  },
  couponComponent: async ({ page }, use) => {
    await use(new CouponComponent(page));
  },
  testData: async ({}, use) => {
    await use(testData);
  },
  yopmail: async ({ browser }, use) => {
    await use(new YopmailHelper(browser));
  }
});

module.exports = { test, expect: base.expect };
