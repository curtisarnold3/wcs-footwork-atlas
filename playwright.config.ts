import { defineConfig, devices } from '@playwright/test';

/** Browser tests run against the production build (vite preview) in system Chrome. */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4193', channel: 'chrome' },
  webServer: { command: 'npm run build && npm run preview -- --strictPort', url: 'http://localhost:4193', reuseExistingServer: true, timeout: 120_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1280, height: 860 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 }, channel: 'chrome', hasTouch: true } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, channel: 'chrome', hasTouch: true, isMobile: true } },
    { name: 'phone-landscape', use: { viewport: { width: 844, height: 390 }, channel: 'chrome', hasTouch: true, isMobile: true } },
  ],
});
