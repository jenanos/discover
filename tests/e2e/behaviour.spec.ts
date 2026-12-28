import { expect, test } from '@playwright/test';
import { expectItem, imageOf, item, open, rotation, title, watch } from './helpers';

for (const [path, id, heading] of [
  ['', rotation(null, 1)[0]!.id, 'Discover: forsiden'], ['?id=79', '79', 'Discover: forsiden'], ['?id=saturn', 'saturn', 'Discover: forsiden'], ['?id=chile', 'chile', 'Discover: forsiden'],
  ['elements/', rotation('elements', 1)[0]!.id, 'Discover: Elements'], ['elements/?id=79&motion=off', '79', 'Discover: Elements'],
  ['cosmos/', rotation('cosmos', 1)[0]!.id, 'Discover: Cosmos'], ['cosmos/?id=saturn', 'saturn', 'Discover: Cosmos'],
  ['atlas/', rotation('atlas', 1)[0]!.id, 'Discover: Atlas'], ['atlas/?id=new-zealand', 'new-zealand', 'Discover: Atlas'],
] as const) {
  test(`«${path || '/'}» laster alt fra prosjektstien`, async ({ page }) => {
    const problems = watch(page);
    const urls: string[] = [];
    page.on('request', (r) => urls.push(r.url()));
    await open(page, path);
    await expect(page.locator('.scene img')).toHaveCount(1);
    expect(await page.locator('.scene img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1920);
    await expectItem(page, id);
    await expect(page).toHaveTitle(heading);
    await page.reload();
    await page.waitForSelector('.is-ready .scene img');
    expect(problems).toEqual([]);
    expect(urls.filter((u) => !u.startsWith('http://localhost:4173/discover/') && !u.startsWith('data:'))).toEqual([]);
    expect(urls.filter((u) => u.endsWith('.webp')).every((u) => u.endsWith(imageOf(id)))).toBe(true);
  });
}

for (const url of ['elements/?id=79', 'cosmos/?id=andromeda', 'atlas/?id=india']) test(`første åpning av ${url} er godt under 1 MB`, async ({ page }) => {
  const sizes: Promise<number>[] = [];
  page.on('requestfinished', (r) => { if (!r.url().startsWith('data:')) sizes.push(r.sizes().then((s) => s.responseBodySize)); });
  await open(page, url);
  await expect(page.locator('.scene img')).toHaveCount(1);
  await page.waitForLoadState('networkidle');
  const bytes = (await Promise.all(sizes)).reduce((a, b) => a + b, 0);
  expect(sizes.length).toBe(8); // side, skript, stil, data, bilde og tre fontfiler
  expect(bytes).toBeGreaterThan(50_000);
  expect(bytes).toBeLessThan(400_000);
});

test('viser ett grunnstoff i ti minutter og går så til det neste', async ({ page }) => {
  const problems = watch(page);
  const [first, second] = rotation('elements', 2);
  await open(page, 'elements/', '2027-01-01T07:20:00+01:00');
  const titles = new Set<string>();
  await page.clock.runFor(10_000); // les midt i hver tekst, ikke under overgangen
  for (let i = 0; i < 8; i++) {
    titles.add((await title(page).textContent())!);
    await page.clock.runFor(30_000);
  }
  expect(titles.size).toBe(8);
  await page.clock.runFor(5 * 60_000);
  await expectItem(page, first!.id);
  await page.clock.runFor(61_000);
  await expectItem(page, second!.id);
  await page.clock.runFor(2_000);
  await expect(page.locator('#name')).toHaveText(second!.name);
  await expect(page.locator('.scene')).toHaveCount(1);
  expect(problems).toEqual([]);
});

test('bytter oppslag ved midnatt og etter dvale', async ({ page }) => {
  const days = rotation('elements', 5, { perDay: true });
  await open(page, 'elements/?interval=86400', '2027-01-01T23:59:20+01:00');
  await expectItem(page, days[0]!.id);
  await page.clock.runFor(41_000);
  await expectItem(page, days[1]!.id);
  await page.clock.runFor(2_000);
  await expect(page.locator('#name')).toHaveText(days[1]!.name);
  await expect(page.locator('.scene')).toHaveCount(1);
  // Siden sover i tre døgn og blir så synlig igjen.
  await page.clock.pauseAt(new Date('2027-01-05T07:00:00+01:00'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expectItem(page, days[4]!.id);
  await page.clock.runFor(2_000);
  await expect(page.locator('#name')).toHaveText(days[4]!.name);
});

test('går flere runder uten å hope opp lag eller miste tråden', async ({ page }) => {
  const problems = watch(page);
  await open(page, 'elements/?interval=60&facts=20');
  const seen: (string | null)[] = [await item(page)];
  for (let i = 0; i < 22; i++) {
    // Midt mellom to bytter: ett intervall fram gir nøyaktig ett nytt oppslag.
    await page.clock.runFor(i === 0 ? 40_000 : 38_000);
    await page.clock.runFor(20_500);
    await expect.poll(() => item(page)).not.toBe(seen[i]);
    seen.push(await item(page));
    await page.clock.runFor(1_500);
    expect(await page.locator('.scene').count()).toBe(1);
  }
  expect(seen).toEqual(rotation('elements', seen.length).map((e) => e.id));
  expect(problems).toEqual([]);
});

test('ugyldige parametere gir dagens oppslag', async ({ page }) => {
  const problems = watch(page);
  await open(page, 'elements/?id=999&facts=0&interval=-1&order=tull');
  await expectItem(page, rotation('elements', 1)[0]!.id);
  const before = await title(page).textContent();
  await page.clock.runFor(29_000);
  await expect(title(page)).toHaveText(before!);
  await page.clock.runFor(2_000);
  await expect(title(page)).not.toHaveText(before!);
  expect(problems).toEqual([]);
});

test('manglende bilde lar tekst og periodesystem stå', async ({ page }) => {
  await page.route('**/*.webp', (r) => r.abort());
  await open(page, 'elements/?id=79');
  await expect(page.locator('#name')).toHaveText('Gull');
  await expect(page.locator('.scene img')).toHaveCount(0);
  await expect(page.locator('#caption-text')).toHaveText('');
  await expect(page.locator('.cell-current')).toHaveCount(1);
  await expect(title(page)).toBeVisible();
  await page.clock.runFor(31_000);
  await expect(title(page)).not.toHaveText('Hvor tung er en liter gull?');
});

test('manglende innholdsfil gir navn og periodesystem, og siden henter seg inn igjen', async ({ page }) => {
  await page.route('**/079-gull-*.json', (r) => r.fulfill({ status: 404 }));
  await open(page, 'elements/?id=79');
  await expect(page.locator('#name')).toHaveText('Gull');
  await expect(page.locator('#symbol')).toHaveText('Au');
  await page.unroute('**/079-gull-*.json');
  await page.clock.runFor(31_000);
  await expect(page.locator('.scene img')).toHaveCount(1);
});

test('motion=off slår av all animasjon, men ikke faktabyttet', async ({ page }) => {
  await open(page, 'elements/?id=79&motion=off&facts=10');
  const style = await page.locator('.scene img').evaluate((e) => [getComputedStyle(e).animationName, getComputedStyle(document.getElementById('fact')!).transitionDuration]);
  expect(style).toEqual(['none', '0s']);
  await page.clock.runFor(10_050);
  await expect(title(page)).toHaveText('Alt gullet får plass i en bygård');
});

test('systemvalget redusert bevegelse gir det samme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'elements/?id=79&facts=10');
  expect(await page.locator('.scene img').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  await page.clock.runFor(10_050);
  await expect(title(page)).toHaveText('Alt gullet får plass i en bygård');
});

test('en enhet i en annen tidssone følger datoen i Oslo', async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: 'America/Los_Angeles' });
  const page = await context.newPage();
  await open(page, 'http://localhost:4173/discover/elements/', '2027-01-01T23:30:00Z');
  await expectItem(page, rotation('elements', 1, { day: 1 })[0]!.id);
  await context.close();
});

test('Cosmos reiser videre utover hvert tiende minutt', async ({ page }) => {
  const problems = watch(page);
  await open(page, 'cosmos/', '2027-01-01T07:20:00+01:00');
  const names = rotation('cosmos', 5).map((e) => e.name);
  for (const [i, name] of names.entries()) {
    await expect(page.locator('#name')).toHaveText(name);
    await expect(page.locator('.stop-current')).toHaveCount(1);
    if (i === names.length - 1) break;
    await page.clock.runFor(i === 0 ? 601_000 : 600_000);
    await expect.poll(() => item(page)).not.toBeNull();
    await page.waitForTimeout(150); // la bildet lastes
    await page.clock.runFor(1_000);
  }
  expect(problems).toEqual([]);
});

test('Cosmos klarer seg uten innholdsfil', async ({ page }) => {
  await page.route('**/*-saturn-*.json', (r) => r.fulfill({ status: 404 }));
  await open(page, 'cosmos/?id=saturn');
  await expect(page.locator('#name')).toHaveText('Saturn');
  await expect(page.locator('.stop-current text')).toHaveText('Saturn');
});

test('forsiden veksler mellom samlingene hvert tiende minutt, uten klikk', async ({ page }) => {
  const problems = watch(page);
  await open(page, '', '2027-01-01T07:20:00+01:00');
  const expected = rotation(null, 6).map((e) => [e.name, e.collection] as const);
  expect(expected.map((e) => e[1])).toEqual(['elements', 'cosmos', 'atlas', 'elements', 'cosmos', 'atlas']);
  for (const [i, [name, collection]] of expected.entries()) {
    await expect(page.locator('#name')).toHaveText(name);
    await expect(page.locator('html')).toHaveAttribute('data-collection', collection);
    await expect(page.locator('.cell-current')).toHaveCount(collection === 'elements' ? 1 : 0);
    await expect(page.locator('.stop-current')).toHaveCount(collection === 'cosmos' ? 1 : 0);
    await expect(page.locator('.country-current')).toHaveCount(collection === 'atlas' ? 1 : 0);
    await expect(page.locator('.scene')).toHaveCount(1);
    if (i === expected.length - 1) break;
    const before = await item(page);
    await page.clock.runFor(i === 0 ? 601_000 : 600_000);
    await expect.poll(() => item(page)).not.toBe(before);
    await page.clock.runFor(1_500);
  }
  expect(problems).toEqual([]);
});

test('forsiden begynner på noe nytt hver dag', async ({ page }) => {
  await open(page, '', '2027-01-02T07:00:00+01:00');
  const [first] = rotation(null, 1, { day: 1 });
  await expect(page.locator('#name')).toHaveText(first!.name);
  expect(first!.id).not.toBe(rotation(null, 1)[0]!.id);
});

test('en del kan ikke hente oppslag fra en annen', async ({ page }) => {
  await open(page, 'elements/?id=saturn');
  await expectItem(page, '1');
});

test('bildet og teksten bytter plass ved hvert nytt oppslag', async ({ page }) => {
  const problems = watch(page);
  await open(page, 'atlas/', '2027-01-01T07:20:00+01:00');
  const places = () => page.evaluate(() => {
    const middle = (s: string) => { const b = document.querySelector(s)!.getBoundingClientRect(); return (b.left + b.right) / 2 / window.innerWidth; };
    return { picture: middle('#foot') < 0.5 ? 'venstre' : 'høyre', text: middle('#panel') < 0.5 ? 'venstre' : 'høyre', scene: document.querySelector('.scene')!.className };
  });
  expect(await places()).toEqual({ picture: 'venstre', text: 'høyre', scene: 'scene scene-left' });
  await page.clock.runFor(601_000);
  const next = rotation('atlas', 2)[1]!;
  await expectItem(page, next.id);
  await page.clock.runFor(1_500);
  await expect(page.locator('#name')).toHaveText(next.name);
  expect(await places()).toEqual({ picture: 'høyre', text: 'venstre', scene: 'scene scene-right' });
  expect(problems).toEqual([]);
});

test('et fast oppslag bytter side hver time uten å hente noe på nytt', async ({ page }) => {
  await open(page, 'cosmos/?id=saturn', '2027-01-01T07:20:00+01:00');
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await expect(page.locator('html')).toHaveAttribute('data-side', 'left');
  await page.clock.runFor(3_602_000);
  await expect(page.locator('html')).toHaveAttribute('data-side', 'right');
  await expect(page.locator('#name')).toHaveText('Saturn');
  await expect(page.locator('.scene')).toHaveCount(1);
  await expect(page.locator('.scene-right img')).toHaveCount(1);
  await expect(page.locator('.stop-current text')).toHaveText('Saturn');
  expect(requests).toEqual([]);
});

test('faktateksten tones rolig ut og inn, og bare nye oppslag flytter alt en piksel', async ({ page }) => {
  await open(page, 'elements/?interval=60', '2027-01-01T07:00:00+01:00');
  const nudge = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--nudge-x'));
  const start = await nudge();
  const before = (await title(page).textContent())!;
  await page.clock.pauseAt(new Date('2027-01-01T07:00:29+01:00'));
  // Stopp midt i uttoningen: den gamle teksten står til den er helt borte.
  while (!(await page.locator('#fact.is-out').count())) await page.clock.runFor(100);
  await page.clock.runFor(300);
  await expect(title(page)).toHaveText(before);
  const duration = () => page.locator('#fact').evaluate((e) => getComputedStyle(e).transitionDuration);
  expect(await duration()).toBe('0.5s');
  await page.clock.runFor(300);
  await expect(title(page)).not.toHaveText(before);
  await expect(page.locator('#fact')).not.toHaveClass(/is-out/);
  expect(await duration()).toBe('0.8s');
  expect(await nudge()).toBe(start);
  await page.clock.runFor(31_000);
  await expectItem(page, rotation('elements', 2)[1]!.id);
  await page.clock.runFor(1_500);
  expect(await nudge()).not.toBe(start);
});

test('det gamle bildet er borte før den nye teksten kommer', async ({ page }) => {
  await open(page, 'atlas/?interval=60', '2027-01-01T07:00:00+01:00');
  await page.clock.pauseAt(new Date('2027-01-01T07:00:55+01:00'));
  await page.clock.runFor(6_000);
  await expectItem(page, rotation('atlas', 2)[1]!.id);
  await expect(page.locator('.scene')).toHaveCount(2);
  const times = await page.locator('.scene').evaluateAll((all) => all.map((e) => {
    const css = getComputedStyle(e);
    return { out: e.classList.contains('is-out'), length: parseFloat(css.transitionDuration), wait: parseFloat(css.transitionDelay) };
  }));
  // Teksten byttes etter 0,28 sekunder.
  expect(times).toEqual([{ out: true, length: 0.28, wait: 0 }, { out: false, length: 0.9, wait: 0.28 }]);
  await page.clock.runFor(1_500);
  await expect(page.locator('.scene')).toHaveCount(1);
});

test('Atlas viser navnet og verdenskartet selv om innholdsfila mangler', async ({ page }) => {
  await page.route('**/*-chile-*.json', (r) => r.fulfill({ status: 404 }));
  await open(page, 'atlas/?id=chile');
  await expect(page.locator('#name')).toHaveText('Chile');
  await expect(page.locator('#map .world')).toHaveCount(1);
  await expect(page.locator('#map .country-ring')).toHaveCount(0);
  await page.unroute('**/*-chile-*.json');
  await page.clock.runFor(31_000);
  await expect(page.locator('#map .country-ring')).toHaveCount(1);
});
