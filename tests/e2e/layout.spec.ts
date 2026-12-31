import { expect, test } from '@playwright/test';
import { ENTRIES, open, watch } from './helpers';

const sizes = [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }];

for (const size of sizes) for (const side of ['left', 'right'] as const) {
  for (const { collection, id, facts } of ENTRIES) {
    test(`${collection} ${id} får plass i ${size.height}p med alle fakta, bildet ${side === 'left' ? 'til venstre' : 'til høyre'}`, async ({ page }) => {
      const problems = watch(page);
      await page.setViewportSize(size);
      await open(page, `${collection}/?id=${id}&facts=10&motion=off&side=${side}`);
      await expect(page.locator('.scene img')).toHaveCount(1);
      const titles = new Set<string>();
      const nudges = new Set<string>();
      let still = '';
      for (let i = 0; i < facts; i++) {
        const state = await page.evaluate(() => {
          // Alt måles fra midtstillingen. Forskyvningen er høyst en halv rem, se placement.test.ts.
          const css = getComputedStyle(document.documentElement);
          const nudge = { x: parseFloat(css.getPropertyValue('--nudge-x')), y: parseFloat(css.getPropertyValue('--nudge-y')) };
          const still = (r: DOMRect) => new DOMRect(r.x - nudge.x, r.y - nudge.y, r.width, r.height);
          const box = (s: string) => still(document.querySelector(s)!.getBoundingClientRect());
          const range = document.createRange();
          range.selectNodeContents(document.getElementById('fact')!);
          const text = still(range.getBoundingClientRect());
          const fixed = ['#name', '.identity', '#properties', '#flag', '#label', '.scene img', '#map svg', '#fact-title'].map((s) => { const b = box(s); return [b.left, b.top, s === '#fact-title' ? 0 : b.width].map((v) => Math.round(v * 10) / 10); });
          const props = Array.from(document.querySelectorAll('#properties dt, #properties dd')).filter((e) => e.scrollWidth > e.clientWidth + 1).length;
          return {
            title: document.getElementById('fact-title')!.textContent!, fixed: JSON.stringify(fixed), props,
            flag: box('#flag'), flagLoaded: (document.getElementById('flag') as HTMLImageElement).naturalWidth > 0, labelRight: box('#label').right, propsTop: box('#properties').top,
            textBottom: text.bottom, textRight: text.right, nameRight: box('#name').left + document.getElementById('name')!.scrollWidth,
            factBottom: box('#fact').bottom, propsBottom: box('#properties').bottom, factTop: box('#fact').top, table: box('#map svg'), cells: Array.from(document.querySelectorAll('#map rect, #map .stop-name, #map .stop-light, #map .country, #map .country-norway')).map((r) => still(r.getBoundingClientRect())).reduce((a, r) => ({ left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), bottom: Math.max(a.bottom, r.bottom) }), { left: 9999, right: 0, bottom: 0 }),
            caption: box('.caption'), panelLeft: box('#panel').left, nudge, current: box(['.cell-current', '.stop-current', '.country-ring', '.country-current'].find((s) => document.querySelector(s))!), fontSize: parseFloat(getComputedStyle(document.getElementById('fact-text')!).fontSize),
            bodyFont: document.fonts.check('24px "Source Sans 3"') && document.fonts.check('24px Marcellus'),
          };
        });
        titles.add(state.title);
        const safeX = size.width * 0.05 - 0.5, safeY = size.height * 0.05 - 0.5; // 5 % margin, med rom for avrunding
        expect(state.textBottom, state.title).toBeLessThanOrEqual(Math.min(state.factBottom, size.height - safeY));
        expect(state.textRight, state.title).toBeLessThanOrEqual(size.width - safeX);
        expect(state.nameRight).toBeLessThanOrEqual(size.width - safeX);
        expect(state.propsBottom).toBeLessThan(state.factTop);
        expect(state.labelRight, 'linja under navnet er for lang').toBeLessThanOrEqual(state.panelLeft + size.width * 28.6 / 80 + 0.5);
        expect(state.flagLoaded, 'bare land har flagg').toBe(collection === 'atlas');
        if (collection === 'atlas') {
          expect(state.flag.height).toBeGreaterThan(size.height / 45 * 2.4);
          expect(state.flag.bottom).toBeLessThan(state.propsTop);
        }
        expect(state.props).toBe(0);
        expect(state.cells.bottom).toBeLessThanOrEqual(size.height - safeY);
        expect(state.cells.left).toBeGreaterThanOrEqual(safeX);
        expect(state.cells.right).toBeLessThanOrEqual(size.width - safeX);
        expect(state.panelLeft).toBeGreaterThanOrEqual(safeX);
        if (side === 'left') expect(state.cells.right, 'kartet skal ikke nå inn i teksten').toBeLessThan(state.panelLeft);
        else expect(state.cells.left, 'teksten skal ikke nå inn i kartet').toBeGreaterThan(state.textRight);
        nudges.add(`${state.nudge.x},${state.nudge.y}`);
        if (collection === 'elements') {
          // Bildeteksten står i åpningen mellom gruppe 2 og 13 og skal ikke dekke noen ruter.
          const cell = state.table.width / (18 + 0.48);
          expect(state.caption.left).toBeGreaterThan(state.table.left + 2.2 * cell);
          expect(state.caption.right).toBeLessThan(state.table.left + 12.3 * cell);
          expect(state.caption.bottom).toBeLessThan(state.table.top + state.table.height * 0.345);
        } else {
          expect(state.caption.bottom, 'bildeteksten skal stå over kartet').toBeLessThanOrEqual(state.table.top + 1);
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
      expect(nudges.size, 'ingenting skal flytte seg når bare teksten byttes').toBe(1);
      const scroll = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
      expect(scroll).toEqual([size.width, size.height]);
      expect(problems).toEqual([]);
    });
  }
}
