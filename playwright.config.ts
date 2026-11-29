import { defineConfig, devices } from '@playwright/test';

const PORT = 3000;
const IS_CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: IS_CI,
  retries: IS_CI ? 2 : 0,
  reporter: IS_CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: IS_CI ? 'npm run start' : 'npm run dev',
    url: `http://localhost:${PORT}/api/v1/health`,
    reuseExistingServer: !IS_CI,
    timeout: 120_000,
  },
});
