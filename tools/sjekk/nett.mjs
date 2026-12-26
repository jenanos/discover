/**
 * Sjekker det publiserte nettstedet: hver inngangsside gjennom to timeskift, og oppslagene du navngir.
 * node tools/sjekk/nett.mjs [id …]            BASE=http://… for et annet sted
 */
import { each, launch, open } from './felles.mjs';

const base = process.env.BASE ?? 'https://jenanos.github.io/discover/';
const browser = await launch();
const report = (name, text, problems) => { console.log(problems.length ? 'FEIL' : 'ok  ', name, text, ...problems); if (problems.length) process.exitCode = 1; };
const now = (page) => page.evaluate(() => [document.getElementById('name').textContent, document.documentElement.getAttribute('data-side')].join(' '));
await each(['', 'elements/', 'cosmos/', 'atlas/', ...process.argv.slice(2).map((id) => `?id=${encodeURIComponent(id)}`)], 5, async (path) => {
  const { page, problems, size } = await open(browser, base + path, { height: 1080 });
  const seen = [await now(page)];
  const first = Math.round(size() / 1000);
  if (path.startsWith('?')) {
    const id = await page.getAttribute('html', 'data-item');
    if (id !== decodeURIComponent(path.slice(4))) problems.push(`viste ${id}`);
  } else for (let i = 0; i < 2; i++) {
    const old = await page.getAttribute('html', 'data-item');
    await page.clock.runFor(i ? 3_600_000 : 3_601_000);
    await page.waitForFunction((id) => document.documentElement.getAttribute('data-item') !== id, old);
    await page.clock.runFor(1_500);
    seen.push(await now(page));
  }
  report(path || 'forsiden', `${first} kB: ${seen.join(' → ')}`, problems);
  await page.close();
});
await browser.close();
