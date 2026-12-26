import { expect, type Page } from '@playwright/test';
import { buildContent, COLLECTIONS } from '../../build/content.ts';
import type { CollectionKey, ManifestItem } from '../../src/collections/types.ts';
import { pickFrom, strideOf } from '../../src/core/selection.ts';

const { manifests, files } = buildContent('content');
const groups = COLLECTIONS.map((key) => ({ key, ids: manifests[key].items.map((i) => i.id) }));
const items = COLLECTIONS.flatMap((key) => manifests[key].items);

/**
 * Alle publiserte oppslag. Nye oppslag blir testet av seg selv. OPPSLAG=10,japan tester bare noen
 * av dem, og OPPSLAG=atlas bare én samling.
 */
const only = process.env['OPPSLAG']?.split(',');
export const ENTRIES = items.filter((i) => !only || only.includes(i.id) || only.includes(i.collection))
  .map((i) => ({ collection: i.collection, id: i.id, facts: (JSON.parse(String(files.get(i.data))) as { facts: unknown[] }).facts.length }));
if (!ENTRIES.length) throw new Error(`OPPSLAG=${only} passer ikke med noen oppslag`);

/** Oppslagene siden skal vise etter tur på et gitt døgn etter startdatoen. Uten samling gjelder det forsiden. */
export function rotation(collection: CollectionKey | null, count: number, { day = 0, perDay = false } = {}): ManifestItem[] {
  const own = collection ? groups.filter((g) => g.key === collection) : groups;
  const start = perDay ? day : day * strideOf(own);
  return Array.from({ length: count }, (_, i) => items.find((item) => item.id === pickFrom(own, 'sequential', start, i))!);
}

export const imageOf = (id: string): string => items.find((i) => i.id === id)!.image;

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
