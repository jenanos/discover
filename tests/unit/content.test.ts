import { describe, expect, it } from 'vitest';
import { buildContent, readContent, validate, type RawContent } from '../../build/content.ts';
import { atlasMapSvg } from '../../src/atlas/map.ts';
import { cosmosMapSvg, PLACES, STATIONS } from '../../src/cosmos/map.ts';
import { periodicTableSvg, positionOf } from '../../src/elements/periodicTable.ts';

const content = readContent('content');
const broken = (change: (c: RawContent) => void): string => {
  const copy: RawContent = { ...structuredClone({ ...content, imageSize: undefined }), imageSize: content.imageSize } as RawContent;
  change(copy);
  return validate(copy).join('\n');
};
const first = (c: RawContent) => c.entries.elements[0]!.entry;

describe('innhold', () => {
  it('er gyldig', () => expect(validate(content)).toEqual([]));

  it('viser samlingene i riktig rekkefølge', () => {
    const { manifests } = buildContent('content');
    expect(manifests.elements.items.slice(0, 3).map((i) => i.name)).toEqual(['Hydrogen', 'Helium', 'Karbon']);
    expect(manifests.cosmos.items.map((i) => i.id)).toEqual(
      ['merkur', 'venus', 'jorda', 'manen', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun', 'andromeda']);
    expect(manifests.atlas.items.map((i) => i.name)).toEqual(
      ['Chile', 'Japan', 'Kenya', 'Island', 'Mexico', 'India', 'Nederland', 'New Zealand', 'Egypt', 'Brasil']);
    for (const { items } of Object.values(manifests)) expect(items.length).toBeGreaterThanOrEqual(10);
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
  });

  it('oppdager feil i Cosmos', () => {
    const mercury = (c: RawContent) => c.entries.cosmos[0]!.entry;
    expect(broken((c) => { mercury(c).place = 'vulkan'; })).toContain('stedene på kartet');
    expect(broken((c) => { mercury(c).order = 7; })).toContain('filnavnet');
    expect(broken((c) => { delete mercury(c).label; })).toContain('mangler name eller label');
    expect(broken((c) => { mercury(c).id = '79'; })).toContain('oppslag, id: «79»');
    expect(broken((c) => { c.entries.cosmos = []; })).toContain('cosmos: ingen publiserte');
  });

  it('godtar bare land som finnes på verdenskartet', () => {
    expect(broken((c) => { c.entries.atlas[0]!.entry.place = 'norge'; })).toContain('stedene på kartet');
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
    expect(svg.match(/stop-name/g)).toHaveLength(PLACES.length - 1);
  });
  it('kan ha sola til høyre, med de samme navnene i motsatt rekkefølge', () => {
    const order = (svg: string) => [...svg.matchAll(/<text[^>]* x="([\d.]+)" y="326">([^<]+)</g)].sort((p, q) => Number(p[1]) - Number(q[1])).map((m) => m[2]);
    const left = order(cosmosMapSvg('månen'));
    expect(left).toHaveLength(9);
    expect(order(cosmosMapSvg('månen', true))).toEqual(left.reverse());
  });
  it('har reisetider for lyset som stemmer med NASAs middelavstander', () => {
    const million = { merkur: 57.9, venus: 108.2, jorda: 149.6, mars: 228, jupiter: 778.5, saturn: 1432, uranus: 2867, neptun: 4515 };
    const minutes = (text: string): number => {
      const [h, m] = [/(\d+) t/.exec(text), /(\d+) min/.exec(text)];
      return Number(h?.[1] ?? 0) * 60 + Number(m?.[1] ?? 0);
    };
    for (const s of STATIONS) {
      const real = (million[s.place as keyof typeof million] * 1e6) / 299_792.458 / 60;
      expect(Math.abs(minutes(s.light) - real) / real, s.name).toBeLessThan(0.08);
    }
  });
});

describe('kartet i Atlas', () => {
  const { countries } = content.world;
  it.each(content.entries.atlas.map((e) => e.entry))('markerer $name og sammenligner med Norge', (entry) => {
    const svg = atlasMapSvg(content.world, entry.place!, entry.name!);
    expect(svg.match(/country-current/g)).toHaveLength(1);
    expect(svg.match(/country-ring/g)).toHaveLength(1);
    expect(svg.match(/stop-name/g)).toHaveLength(2);
    expect(svg).toContain('>Norge<');
    // Begge omrissene skal ha nøyaktig samme målestokk, ellers er sammenligningen feil.
    const scales = [...svg.matchAll(/translate\([^)]*\) scale\(([\d.]+)\)/g)].map((m) => m[1]);
    expect(scales).toHaveLength(3);
    expect(scales[1]).toBe(scales[2]);
  });
  it('har omriss med riktig areal', () => {
    // Tusen km² fra Verdensbanken og Kartverket. Små øyer mangler i omrissene. For Nederland regner
    // Verdensbanken med store havområder, så der brukes arealet i Natural Earth.
    const real = { chile: 757, japan: 378, kenya: 592, island: 103, mexico: 1957, india: 3287, nederland: 37.4, 'new-zealand': 268, egypt: 1001, brasil: 8510, norge: 324 };
    for (const [key, thousand] of Object.entries(real)) {
      const area = countries[key]!.shape.split('M').filter(Boolean).reduce((sum, ring) => {
        const p = ring.replace('Z', '').split('L').map((q) => q.split(' ').map(Number) as [number, number]);
        return sum + Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return a + x * v - u * y; }, 0)) / 2;
      }, 0);
      expect(Math.abs(area / 1000 - thousand) / thousand, key).toBeLessThan(0.08);
    }
  });
});
