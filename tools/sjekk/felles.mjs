/** Felles hjelp for sjekkene: nettleser, lokal server og klokke. */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

/** Systembiblioteker nettleseren trenger på maskiner der de ikke kan installeres. Ligger i .data/libs. */
const libs = resolve('.data/libs/usr/lib/x86_64-linux-gnu');
export const env = existsSync(libs) ? { ...process.env, LD_LIBRARY_PATH: libs } : process.env;

export const launch = () => chromium.launch({ env, executablePath: process.env.CHROMIUM });

/** Serverer dist/ mens `work` kjører, og stopper etterpå. */
export async function withServer(port, work) {
  const server = spawn(process.execPath, ['build/serve.ts'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    await new Promise((ok, fail) => { server.stdout.once('data', ok); server.once('exit', () => fail(new Error(`Serveren startet ikke. Er port ${port} i bruk?`))); });
    return await work(`http://localhost:${port}/discover/`);
  } finally { server.kill(); }
}

/** Åpner en side med styrt klokke og samler alt som går galt. */
export async function open(browser, url, { height = 720, time = '2027-01-01T07:00:00+01:00' } = {}) {
  const page = await browser.newPage({ viewport: { width: Math.round(height * 16 / 9), height } });
  const problems = [];
  let bytes = 0;
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  page.on('requestfailed', (r) => problems.push(`avbrutt ${r.url()}`));
  page.on('requestfinished', async (r) => { bytes += await r.sizes().then((s) => s.responseBodySize, () => 0); });
  await page.clock.install({ time: new Date(time) });
  await page.goto(url);
  await page.waitForSelector('.is-ready .scene img');
  await page.evaluate(() => document.fonts.ready);
  return { page, problems, size: () => bytes };
}

/** Kjører høyst `limit` oppgaver samtidig. */
export async function each(list, limit, work) {
  const queue = list.map((item, i) => [item, i]);
  await Promise.all(Array.from({ length: limit }, async () => { for (let next; (next = queue.shift());) await work(...next); }));
}
