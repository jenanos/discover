import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { withCredits } from '../../build/credits.ts';
import { buildContent, COLLECTIONS, readContent, validate, type RawContent } from '../../build/content.ts';
import { aroundTheWorld, centreOf, distance } from '../../build/order.ts';
import type { Entry } from '../../src/collections/types.ts';
import { atlasMapSvg } from '../../src/atlas/map.ts';
import { cosmosMapSvg, DWARFS, GALAXY, PLACES, STATIONS, UNIVERSE } from '../../src/cosmos/map.ts';
import { periodicTableSvg, positionOf } from '../../src/elements/periodicTable.ts';

const content = readContent('content');
const broken = (change: (c: RawContent) => void): string => {
  const copy: RawContent = { ...structuredClone({ ...content, imageSize: undefined, flagSize: undefined }), imageSize: content.imageSize, flagSize: content.flagSize } as RawContent;
  change(copy);
  return validate(copy).join('\n');
};
const built = buildContent('content');
const first = (c: RawContent) => c.entries.elements[0]!.entry;

describe('innhold', () => {
  it('er gyldig', () => expect(validate(content)).toEqual([]));

  it('viser samlingene i riktig rekkefølge', () => {
    const { manifests } = buildContent('content');
    expect(manifests.elements.items.slice(0, 2).map((i) => i.name)).toEqual(['Hydrogen', 'Helium']);
    for (const key of COLLECTIONS) {
      const place = new Map(content.entries[key].map(({ entry: e }) => [e.id, (e.number ?? e.order)!]));
      const places = manifests[key].items.map((i) => place.get(i.id)!);
      if (key !== 'atlas') expect(places).toEqual([...places].sort((a, b) => a - b));
      expect(places.length).toBeGreaterThanOrEqual(10);
    }
  });

  it('hopper rundt i verden i Atlas', () => {
    const items = built.manifests.atlas.items;
    const ids = items.map((i) => i.id);
    expect(ids[0]).toBe('chile');
    expect([...ids].sort()).toEqual(content.entries.atlas.filter((e) => e.entry.status === 'published').map((e) => e.entry.id).sort());
    expect(buildContent('content').manifests.atlas.items.map((i) => i.id)).toEqual(ids);
    // Rekka går i ring, så det siste landet følges av det første. Én enhet på kartet er rundt 40 km.
    const points = items.map((i) => centreOf(content.countries[i.place]!));
    const nearest = (step: number): number => Math.min(...points.map((p, i) => distance(p, points[(i + step) % points.length]!)));
    expect(nearest(1)).toBeGreaterThan(75);
    expect(nearest(2)).toBeGreaterThan(20);
  });
  it('regner avstanden den korteste veien rundt jorda', () => {
    expect(distance({ x: 990, y: 10 }, { x: 10, y: 10 })).toBe(20);
    expect(aroundTheWorld([], () => ({ x: 0, y: 0 }))).toEqual([]);
    // To naboer, og så to andre naboer langt unna, skal flettes.
    expect(aroundTheWorld([100, 101, 600, 601, 350, 850], (x) => ({ x, y: 0 })).slice(0, 2)).not.toEqual([100, 101]);
  });
  it('står i KREDITERING.md (kjør «npm run kreditering» hvis denne feiler)', () => {
    const file = readFileSync('KREDITERING.md', 'utf8');
    expect(withCredits(file, content)).toBe(file);
  });

  it('oppdager typiske feil', () => {
    expect(broken((c) => { first(c).facts[0]!.sources = ['finnes-ikke']; })).toContain('ukjent kilde');
    expect(broken((c) => { first(c).facts[0]!.sources = []; })).toContain('mangler kilde');
    expect(broken((c) => { first(c).facts.pop(); })).toContain('faktatekster');
    expect(broken((c) => { first(c).image.file = 'borte.webp'; })).toContain('mangler i content/images');
    expect(broken((c) => { first(c).image.credit = 'ukjent'; })).toContain('ukjent kreditering');
    expect(broken((c) => { first(c).properties[0]!.value = '1.008 u'; })).toContain('desimalkomma');
    expect(broken((c) => { c.table.pop(); })).toContain('118');
    expect(broken((c) => { first(c).accent = '#332211'; })).toContain('kontrast');
    expect(broken((c) => { c.duplicates.push('snl-gull'); })).toContain('mer enn én fil');
  });

  it('godtar fem fakta bare for grunnstoffene fra 104', () => {
    const cut = (number: number) => broken((c) => {
      const { entry } = c.entries.elements.find((e) => e.entry.number === number)!;
      entry.facts = entry.facts.slice(0, 5);
    });
    expect(cut(104)).toBe('');
    expect(cut(103)).toContain('trenger minst 8');
  });

  it('krever 20 fakta om et land', () => {
    expect(broken((c) => { c.entries.atlas[0]!.entry.facts.length = 19; })).toContain('trenger minst 20');
  });

  it('krever flagg til alle land, og sender det med landet', () => {
    expect(broken((c) => { c.flagSize = (id) => (id === 'japan' ? null : 1000); })).toBe('atlas/02-japan.json: flagget japan.webp mangler i content/flagg, se tools/images/flagg.mjs');
    expect(broken((c) => { c.flagSize = () => 40_000; })).toContain('flagget er 40 kB');
    const entryOf = (key: 'atlas' | 'cosmos') => built.manifests[key].items.map((i) => JSON.parse(String(built.files.get(i.data))) as Entry);
    const flags = entryOf('atlas').map((e) => e.flag);
    for (const flag of flags) expect(flag).toMatch(/^data:image\/webp;base64,UklGR/);
    expect(new Set(flags).size, 'to land har fått samme flagg').toBe(flags.length);
    expect(entryOf('cosmos').some((e) => e.flag)).toBe(false);
  });

  it('oppdager feil i Cosmos', () => {
    const mercury = (c: RawContent) => c.entries.cosmos[0]!.entry;
    expect(broken((c) => { mercury(c).place = 'vulkan'; })).toContain('stedene på kartet');
    expect(broken((c) => { mercury(c).order = 7; })).toContain('filnavnet');
    expect(broken((c) => { delete mercury(c).label; })).toContain('mangler name eller label');
    expect(broken((c) => { mercury(c).id = '79'; })).toContain('oppslag, id: «79»');
    expect(broken((c) => { c.entries.cosmos = []; })).toContain('cosmos: ingen publiserte');
  });

  it('godtar bare land som har et omriss', () => {
    expect(broken((c) => { c.entries.atlas[0]!.entry.place = 'atlantis'; })).toContain('content/land');
    const norway = (c: RawContent, compare?: string) => {
      Object.assign(c.entries.atlas[0]!.entry, { place: 'norge', compare: compare && { place: compare, name: 'Sted' } });
    };
    expect(broken((c) => norway(c))).toContain('legg til compare');
    expect(broken((c) => norway(c, 'atlantis'))).toContain('«atlantis» finnes ikke');
    expect(broken((c) => norway(c, 'sverige'))).toBe('');
  });

  it('lar utkast ligge uten at de stopper bygget', () => {
    expect(broken((c) => { first(c).status = 'draft'; first(c).facts = []; })).toBe('');
  });
});

describe('periodesystemet', () => {
  const at = (n: number) => positionOf(content.table[n - 1]!);
  it('plasserer kjente stoffer riktig', () => {
    const spot = (n: number): string => { const e = content.table[n - 1]!; return `${e.symbol} ${e.period}/${e.group}`; };
    expect([1, 2, 5, 13, 21, 26, 57, 72, 79, 104, 118].map(spot)).toEqual(
      ['H 1/1', 'He 1/18', 'B 2/13', 'Al 3/13', 'Sc 4/3', 'Fe 4/8', 'La 6/null', 'Hf 6/4', 'Au 6/11', 'Rf 7/4', 'Og 7/18']);
    expect(at(57).x).toBe(at(21).x);
    expect(at(89).y).toBeGreaterThan(at(57).y);
    expect(at(71).x).toBe(at(9).x);
  });
  it('gir hver rute sin egen plass', () => {
    expect(new Set(content.table.map((e) => JSON.stringify(positionOf(e)))).size).toBe(118);
  });
  it('markerer dagens stoff og gruppen', () => {
    const svg = periodicTableSvg(content.table, 79);
    expect(svg.match(/cell-current/g)).toHaveLength(1);
    expect(svg.match(/cell-group/g)).toHaveLength(4);
    expect(svg.match(/<text/g)).toHaveLength(118 + 2 + 1);
  });
});

describe('kartet i Cosmos', () => {
  it.each([...PLACES])('markerer bare «%s»', (place) => {
    const svg = cosmosMapSvg(place);
    expect(svg.match(/stop-current/g)).toHaveLength(1);
    expect(svg.match(/stop-halo/g)).toHaveLength(1);
    expect(svg).not.toMatch(/NaN|undefined/);
    const name = /class="stop-current">.*?<text[^>]*>([^<]+)</.exec(svg)![1]!;
    expect(svg).toContain(`. ${name} er markert.`);
    expect(svg).not.toMatch(new RegExp(`stop-name[^>]*>${name}<`));
  });
  it('viser hvert sted på riktig nivå', () => {
    const level = (place: string) => /aria-label="([^."]+)/.exec(cosmosMapSvg(place))![1];
    const far = [...GALAXY, ...UNIVERSE].map((s) => s.place);
    expect(new Set(PLACES.filter((p) => far.indexOf(p) < 0).map(level))).toEqual(new Set(['Kart fra sola og utover']));
    expect(new Set(GALAXY.filter((s) => s.place).map((s) => level(s.place)))).toEqual(new Set(['Kart over steder i Melkeveien']));
    expect(new Set(UNIVERSE.map((s) => level(s.place)))).toEqual(new Set(['Kart fra Melkeveien og ut i universet']));
    expect(new Set(PLACES).size).toBe(PLACES.length);
  });
  it('kan ha sola til høyre, med de samme navnene i motsatt rekkefølge', () => {
    const order = (svg: string) => [...svg.matchAll(/<text[^>]* x="([\d.]+)" y="326">([^<]+)</g)].sort((p, q) => Number(p[1]) - Number(q[1])).map((m) => m[2]);
    const left = order(cosmosMapSvg('månen'));
    expect(left).toHaveLength(9);
    expect(order(cosmosMapSvg('månen', true))).toEqual(left.reverse());
  });
  it('har reisetider for lyset som stemmer med NASAs middelavstander', () => {
    const million = { merkur: 57.9, venus: 108.2, jorda: 149.6, mars: 228, jupiter: 778.5, saturn: 1432, uranus: 2867, neptun: 4515,
      // Dvergplanetene: 39,5, 43, 45,8 og 68 ganger så langt fra sola som jorda.
      pluto: 5906, haumea: 6433, makemake: 6852, eris: 10_173 };
    const minutes = (text: string): number => {
      const [h, m] = [/(\d+) t/.exec(text), /(\d+) min/.exec(text)];
      return Number(h?.[1] ?? 0) * 60 + Number(m?.[1] ?? 0);
    };
    for (const s of [...STATIONS, ...DWARFS]) {
      const real = (million[s.place as keyof typeof million] * 1e6) / 299_792.458 / 60;
      expect(Math.abs(minutes(s.light) - real) / real, s.name).toBeLessThan(0.08);
    }
  });
});

describe('kartet i Atlas', () => {
  const { countries } = content;
  const world = { ...content.world, norway: countries['norge']! };
  /** Begge omrissene skal ha nøyaktig samme målestokk, ellers er sammenligningen feil. */
  const scales = (svg: string) => [...svg.matchAll(/translate\([^)]*\) scale\(([\d.]+)\)/g)].map((m) => m[1]).slice(1);
  const published = content.entries.atlas.map((e) => e.entry).filter((e) => e.status === 'published');

  it.each(published)('markerer $name og sammenligner i samme målestokk', (entry) => {
    const { manifests, files } = built;
    const entryFile = JSON.parse(String(files.get(manifests.atlas.items.find((i) => i.id === entry.id)!.data))) as Entry;
    const svg = atlasMapSvg(world, entryFile.name, entryFile);
    expect(svg.match(/country-current/g)).toHaveLength(1);
    expect(svg.match(/country-ring/g) ?? [], 'bare et land som er lett å se, står uten ring').toHaveLength(entry.place === 'russland' ? 0 : 1);
    expect(svg.match(/stop-name/g)).toHaveLength(2);
    expect(svg).toContain(`>${entryFile.compare?.name ?? 'Norge'}<`);
    expect(scales(svg)).toHaveLength(2);
    expect(scales(svg)[0]).toBe(scales(svg)[1]);
  });
  it('setter ringen rundt hovedlandet, ikke midt i havet', () => {
    const ring = (place: string) => Number(/country-ring"[^>]* r="(\d+)"/.exec(atlasMapSvg(world, place, { country: countries[place]! }))![1]);
    expect(ring('frankrike')).toBeLessThan(40); // Fransk Guyana er med på kartet, men ikke i ringen.
    expect(ring('norge')).toBeLessThan(60);
    expect(ring('new-zealand')).toBeLessThan(60);
  });
  it('kan sammenligne Norge med et annet land', () => {
    const svg = atlasMapSvg(world, 'Norge', { country: countries['norge']!, compare: { name: 'Sverige', country: countries['kenya']! } });
    expect(svg).toContain('>Sverige<');
    expect(scales(svg)[0]).toBe(scales(svg)[1]);
  });
  it('tegner bare verdenskartet når omrisset mangler', () => {
    expect(atlasMapSvg(world, 'Chile', {})).not.toMatch(/country|NaN|undefined/);
  });

  /** Land der det offisielle arealet måler noe annet enn omrisset, med riktig tall i km² og grunnen. */
  const measured: Record<string, number> = {
    sverige: 447_000, // Verdensbanken regner med havområder. Tallet er fra Natural Earth.
    vatikanet: 0.49, // Traktaten sier 0,44. Omrisset fra OpenStreetMap er litt større.
    nederland: 37_400, // Verdensbanken regner med store havområder. Tallet er fra Natural Earth.
    'saudi-arabia': 1_921_725, // Kildene er uenige om grensene i ørkenen. Tallet er fra Natural Earth.
    jemen: 453_076, // Det samme gjelder grensen mot Saudi-Arabia og Oman.
    maldivene: 26_200, // Øyene er for små til å synes, så omrisset viser atollene med det grunne havet.
    seychellene: 224, // Omrisset viser bare de indre øyene. De ytre ligger for langt unna til å få plass.
    komorene: 1_646, // Øyene måler mindre enn det offisielle arealet. Tallet er fra omrisset.
    liberia: 95_346, // Verdensbanken regner trolig med vann. Tallet er fra omrisset.
    'guinea-bissau': 32_783, // Mye av arealet er elvemunninger som står under vann. Tallet er fra omrisset.
    pakistan: 873_365, // Verdensbanken regner ikke med den delen av Kashmir som Pakistan styrer. Tallet er fra omrisset.
  };
  const areaOf = (value: string): number => Number(/[\d ]+(,\d+)?/.exec(value)![0].replace(/ /g, '').replace(',', '.')) * (value.includes('million') ? 1e6 : 1);
  const outline = (shape: string): number => shape.split('M').filter(Boolean).reduce((sum, ring) => {
    const p = ring.replace('Z', '').split('L').map((q) => q.split(' ').map(Number) as [number, number]);
    return sum + Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return a + x * v - u * y; }, 0)) / 2;
  }, 0);
  it.each([...published.map((e) => [e.place!, measured[e.place!] ?? areaOf(e.properties.find((p) => p.label.startsWith('Areal'))!.value)] as const), ['norge', 323_807] as const])(
    'har omriss av %s med riktig areal', (place, real) => {
      // Små øyer mangler i omrissene, derfor litt slingringsmonn.
      expect(Math.abs(outline(countries[place]!.shape) - real) / real).toBeLessThan(0.08);
    });
});
