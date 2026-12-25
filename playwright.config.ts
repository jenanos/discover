import { defineConfig } from '@playwright/test';

const port = 4173;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env['CI'] ? 2 : 5,
  forbidOnly: !!process.env['CI'],
  timeout: 30_000,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${port}/discover/`, viewport: { width: 1280, height: 720 } },
  // Tester produksjonsbygget under en prosjektsti, slik GitHub Pages serverer det.
  webServer: { command: 'node build/serve.ts', port, env: { PORT: String(port) }, reuseExistingServer: false },
});
