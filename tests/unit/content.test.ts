import { describe, expect, it } from 'vitest';
import { readContent, validate, type RawContent } from '../../build/content.ts';
import { periodicTableSvg, positionOf } from '../../src/elements/periodicTable.ts';

const content = readContent('content');
const broken = (change: (c: RawContent) => void): string => {
  const copy: RawContent = { ...structuredClone({ ...content, imageSize: undefined }), imageSize: content.imageSize } as RawContent;
  change(copy);
  return validate(copy).join('\n');
};
const first = (c: RawContent) => c.entries[0]!.entry;

describe('innhold', () => {
  it('er gyldig', () => expect(validate(content)).toEqual([]));

  it('har de ti avtalte oppslagene', () => {
    expect(content.entries.map((e) => e.entry.number)).toEqual([1, 2, 6, 8, 13, 14, 26, 29, 47, 79]);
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
