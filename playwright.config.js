import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './frontend/tests',
  timeout: 30000,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5174',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1440, height: 1000 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run dev -w frontend -- --port 5174',
    url: 'http://localhost:5174',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
