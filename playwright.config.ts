import { defineConfig, devices } from '@playwright/test';
import { targets } from './e2e/ha';

// Needs running HA instances: `npm run build && npm run ha:up -- 2024.8.0 8124 && npm run ha:up -- stable 8125`.
export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/ha-setup.ts',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Home Assistant reloads the page once its service worker takes control, about 3 s into a
    // fresh browser context: mid-test.
    serviceWorkers: 'block',
  },
  projects: targets().flatMap((t) => [
    {
      name: t.name,
      testIgnore: /shelly\.spec/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        baseURL: t.url,
      },
    },
    {
      name: `${t.name}-shelly`,
      testMatch: /shelly\.spec/,
      use: {
        // As the panel reports itself: 1440 × 720 physical pixels at 1.5x.
        viewport: { width: 960, height: 480 },
        deviceScaleFactor: 1.5,
        hasTouch: true,
        isMobile: true,
        userAgent:
          'Mozilla/5.0 (Linux; Android 8.1.0; Pegasus Build/OPM2.171019.012; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/128.0.6613.99 Mobile Safari/537.36 ShellyStargate/2.8.7',
        baseURL: t.url,
      },
    },
  ]),
});
