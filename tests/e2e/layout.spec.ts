import { expect, test } from '@playwright/test';
import { ENTRIES, open, watch } from './helpers';

const sizes = [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }];

for (const size of sizes) {
  for (const { collection, id, facts } of ENTRIES) {
    test(`${collection} ${id} får plass i ${size.height}p med alle fakta`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(size);
      await open(page, `${collection}/?id=${id}&facts=10&motion=off`);
      await expect(page.locator('.scene img')).toHaveCount(1);
      const titles = new Set<string>();
      let still = '';
      for (let i = 0; i < facts; i++) {
        const state = await page.evaluate(() => {
          const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(document.getElementById('fact')!);
          const text = range.getBoundingClientRect();
          const fixed = ['#name', '.identity', '#properties', '.scene img', '#map svg', '#fact-title'].map((s) => { const b = box(s); return [b.left, b.top, s === '#fact-title' ? 0 : b.width]; });
          const props = Array.from(document.querySelectorAll('#properties dt, #properties dd')).filter((e) => e.scrollWidth > e.clientWidth + 1).length;
          return {
            title: document.getElementById('fact-title')!.textContent!, fixed: JSON.stringify(fixed), props,
            textBottom: text.bottom, textRight: text.right, nameRight: box('#name').left + document.getElementById('name')!.scrollWidth,
            factBottom: box('#fact').bottom, propsBottom: box('#properties').bottom, factTop: box('#fact').top, table: box('#map svg'), cells: Array.from(document.querySelectorAll('#map rect, #map .stop-name, #map .stop-light, #map .country, #map .country-norway')).map((r) => r.getBoundingClientRect()).reduce((a, r) => ({ left: Math.min(a.left, r.left), bottom: Math.max(a.bottom, r.bottom) }), { left: 9999, bottom: 0 }),
            caption: box('.caption'), panelLeft: box('#panel').left, current: box('.cell-current, .stop-current, .country-ring'), fontSize: parseFloat(getComputedStyle(document.getElementById('fact-text')!).fontSize),
            bodyFont: document.fonts.check('24px "Source Sans 3"') && document.fonts.check('24px Marcellus'),
          };
        });
        titles.add(state.title);
        const safeX = size.width * 0.05 - 0.5, safeY = size.height * 0.05 - 0.5; // 5 % margin, med rom for avrunding
        expect(state.textBottom, state.title).toBeLessThanOrEqual(Math.min(state.factBottom, size.height - safeY));
        expect(state.textRight, state.title).toBeLessThanOrEqual(size.width - safeX);
        expect(state.nameRight).toBeLessThanOrEqual(size.width - safeX);
        expect(state.propsBottom).toBeLessThan(state.factTop);
        expect(state.props).toBe(0);
        expect(state.cells.bottom).toBeLessThanOrEqual(size.height - safeY);
        expect(state.cells.left).toBeGreaterThanOrEqual(safeX);
        if (collection === 'elements') {
          // Bildeteksten står i åpningen mellom gruppe 2 og 13 og skal ikke dekke noen ruter.
          const cell = state.table.width / (18 + 0.48);
          expect(state.caption.left).toBeGreaterThan(state.table.left + 2.2 * cell);
          expect(state.caption.right).toBeLessThan(state.table.left + 12.3 * cell);
          expect(state.caption.bottom).toBeLessThan(state.table.top + state.table.height * 0.345);
        } else {
          expect(state.caption.bottom, 'bildeteksten skal stå over kartet').toBeLessThanOrEqual(state.table.top + 1);
          expect(state.current.right, 'kartet skal ikke nå inn i teksten').toBeLessThan(state.panelLeft);
        }
        const c = state.current, k = state.caption;
        expect(c.left < k.right && c.right > k.left && c.top < k.bottom && c.bottom > k.top, 'markeringen dekker bildeteksten').toBe(false);
        expect(state.fontSize).toBeGreaterThanOrEqual(size.height / 30);
        expect(state.bodyFont).toBe(true);
        still ||= state.fixed;
        expect(state.fixed, 'navn, motiv og nøkkeltall skal ligge i ro').toBe(still);
        await page.clock.runFor(10_000);
      }
      expect(titles.size).toBe(facts);
      const scroll = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
      expect(scroll).toEqual([size.width, size.height]);
      expect(problems).toEqual([]);
    });
  }
}
