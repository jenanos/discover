import { expect, type Page } from '@playwright/test';
import { COLLECTIONS, readContent } from '../../build/content.ts';

/** Alle publiserte oppslag, lest fra innholdet. Nye oppslag blir testet av seg selv. */
export const ENTRIES = COLLECTIONS.flatMap((collection) =>
  readContent('content').entries[collection].filter((e) => e.entry.status === 'published')
    .map((e) => ({ collection, id: e.entry.id, facts: e.entry.facts.length })));

/** Samler alt som går galt under lasting. */
export function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`konsoll: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`feil: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`avbrutt: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`); });
  return problems;
}

export async function open(page: Page, url: string, time = '2027-01-01T07:00:00+01:00'): Promise<void> {
  await page.clock.install({ time: new Date(time) });
  await page.goto(url);
  await page.waitForSelector('.is-ready');
  await page.evaluate(() => document.fonts.ready);
}

export const item = (page: Page): Promise<string | null> => page.locator('html').getAttribute('data-item');
export const title = (page: Page) => page.locator('#fact-title');

export async function expectItem(page: Page, id: string): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-item', id);
}
