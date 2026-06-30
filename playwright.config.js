const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60000,
  retries: 1,
  fullyParallel: false,
  use: {
    baseURL: 'https://exito-atendido-qa-3cd25.web.app',
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'headed',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        headless: false,
        launchOptions: {
          args: [
            '--no-sandbox',
            '--disable-web-security',
            '--disable-notifications',
            '--disable-popup-blocking',
            '--disable-features=TranslateUI'
          ]
        },
        contextOptions: {
          permissions: []
        }
      }
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
        launchOptions: {
          args: [
            '--no-sandbox',
            '--disable-web-security',
            '--disable-notifications',
            '--disable-popup-blocking',
            '--disable-features=IsolateOrigins,TranslateUI',
            '--disable-site-isolation-trials',
            '--headless=new',
            '--use-gl=angle',
            '--enable-webgl',
            '--ignore-gpu-blocklist'
          ]
        }
      }
    }
  ]
});
