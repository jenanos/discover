/**
 * Tar skjermbilder av oppslag fra dist/ og setter dem sammen på ark, seks på hvert.
 * node tools/sjekk/bilder.mjs <utmappe> <id>[:høyde[:fakta[:left|right]]] …      (fakta teller fra 0)
 * Uten side vises annethvert oppslag til venstre og høyre.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { each, launch, open, withServer } from './felles.mjs';

const [out, ...jobs] = process.argv.slice(2);
if (!out || !jobs.length) throw new Error('Bruk: node tools/sjekk/bilder.mjs <utmappe> <id>[:høyde[:fakta[:side]]] …');
mkdirSync(out, { recursive: true });
const shots = [];
const browser = await launch();
await withServer(4300, (base) => each(jobs, 5, async (job, i) => {
  const [id, height = '720', fact = '0', side = i % 2 ? 'right' : 'left'] = job.split(':');
  const { page, problems } = await open(browser, `${base}?id=${encodeURIComponent(id)}&side=${side}&motion=off&facts=10`, { height: Number(height) });
  if (await page.getAttribute('html', 'data-item') !== id) problems.push('ukjent id, siden viste noe annet');
  if (Number(fact)) await page.clock.runFor(Number(fact) * 10_000 + 50);
  shots[i] = join(out, `${id}-${height}-${fact}-${side}.png`);
  await page.screenshot({ path: shots[i] });
  await page.close();
  if (problems.length) { console.log(id, problems); process.exitCode = 1; }
}));
for (let i = 0; i < shots.length; i += 6) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 540 * Math.ceil(Math.min(6, shots.length - i) / 2) } });
  await page.setContent(`<body style="margin:0;font-size:0">${shots.slice(i, i + 6).map((s) => `<img width="960" height="540" src="data:image/png;base64,${readFileSync(s, 'base64')}">`).join('')}`);
  const sheet = join(out, `ark-${i / 6 + 1}.jpg`);
  await page.screenshot({ path: sheet, type: 'jpeg', quality: 88 });
  console.log(sheet);
}
await browser.close();
