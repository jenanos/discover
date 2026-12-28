import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

// Systembiblioteker for maskiner der `playwright install --with-deps` ikke kan kjøres.
const libs = resolve('.data/libs/usr/lib/x86_64-linux-gnu');
if (existsSync(libs)) process.env['LD_LIBRARY_PATH'] = libs;

// En maskin med sin egen Chromium kan peke på den, for eksempel CHROMIUM=/opt/pw-browsers/chromium.
const executablePath = process.env['CHROMIUM'];

const port = 4173;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env['CI'] ? 2 : 5,
  forbidOnly: !!process.env['CI'],
  timeout: 30_000,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${port}/discover/`, viewport: { width: 1280, height: 720 }, ...(executablePath && { launchOptions: { executablePath } }) },
  // Tester produksjonsbygget under en prosjektsti, slik GitHub Pages serverer det.
  webServer: { command: 'node build/serve.ts', port, env: { PORT: String(port) }, reuseExistingServer: false },
});
