/**
 * Fryser byttet fra ett oppslag til det neste på fire tidspunkter. Bruk det når visningen endres:
 * testene måler sluttresultatet og ser ikke om gammelt bilde ligger bak ny tekst underveis.
 * node tools/sjekk/overgang.mjs <utmappe> [samling]
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { each, launch, open, withServer } from './felles.mjs';

const TEXT = 280; // teksten byttes etter så mange millisekunder, se FADE i src/collections/view.ts
const [out, collection = 'atlas'] = process.argv.slice(2);
if (!out) throw new Error('Bruk: node tools/sjekk/overgang.mjs <utmappe> [samling]');
mkdirSync(out, { recursive: true });
const browser = await launch();
const moments = [150, 350, 600, 900];
await withServer(4302, (base) => each(moments, 4, async (ms) => {
  const { page, problems } = await open(browser, `${base}${collection}/?interval=60`);
  const first = await page.getAttribute('html', 'data-item');
  await page.clock.pauseAt(new Date('2027-01-01T07:00:55+01:00'));
  await page.clock.runFor(6_000);
  await page.waitForFunction((id) => document.documentElement.getAttribute('data-item') !== id, first);
  if (ms >= TEXT) await page.clock.runFor(ms);
  await page.evaluate(([at, text]) => document.getAnimations().forEach((a) => {
    a.pause();
    const late = a.effect.target.closest('.panel, .foot') && at >= text ? at - text : at;
    a.currentTime = Math.min(late, a.effect.getComputedTiming().endTime - 1);
  }), [ms, TEXT]);
  await page.screenshot({ path: join(out, `overgang-${ms}.png`) });
  if (problems.length) { console.log(problems); process.exitCode = 1; }
}));
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.setContent(`<body style="margin:0;font-size:0">${moments.map((ms) => `<img width="960" height="540" src="data:image/png;base64,${readFileSync(join(out, `overgang-${ms}.png`), 'base64')}">`).join('')}`);
await page.screenshot({ path: join(out, 'overgang.jpg'), type: 'jpeg', quality: 88 });
console.log(join(out, 'overgang.jpg'));
await browser.close();
