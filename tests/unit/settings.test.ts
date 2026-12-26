import { describe, expect, it } from 'vitest';
import { parseSettings } from '../../src/core/settings.ts';

const ids = ['1', '29', '79'];
const parse = (q: string) => parseSettings(q, ids);

describe('URL-parametere', () => {
  it('har trygge standardverdier', () => {
    expect(parse('')).toEqual({ order: 'sequential', id: null, factsMs: 30_000, intervalMs: 3_600_000, motion: true, side: null });
  });
  it('leser gyldige verdier', () => {
    expect(parse('?id=29&facts=20&motion=off&order=shuffle&interval=300')).toEqual({ order: 'shuffle', id: '29', factsMs: 20_000, intervalMs: 300_000, motion: false, side: null });
  });
  it.each(['0', '-5', 'abc', '', 'NaN', 'Infinity', '1e9', '30s'])('ignorerer ugyldig tid «%s»', (v) => {
    const s = parse(`?facts=${v}&interval=${v}`);
    expect(s.factsMs).toBe(30_000);
    expect(s.intervalMs).toBe(3_600_000);
  });
  it('holder tidene innenfor grensene', () => {
    expect(parse('?facts=0.1&interval=1')).toMatchObject({ factsMs: 10_000, intervalMs: 60_000 });
    expect(parse('?facts=999999&interval=86399')).toMatchObject({ factsMs: 3_600_000, intervalMs: 86_399_000 });
  });
  it.each(['86400', '999999'])('et døgn eller mer (%s) betyr ett oppslag per kalenderdag', (v) => {
    expect(parse(`?interval=${v}`).intervalMs).toBeNull();
  });
  it.each(['999', '3', 'gull', '079', '', '%00', '<script>'])('ignorerer ukjent id «%s»', (v) => {
    expect(parse(`?id=${v}`).id).toBeNull();
  });
  it('leser side og ignorerer ukjente verdier', () => {
    expect(['left', 'RIGHT', 'opp', ''].map((s) => parse(`?side=${s}`).side)).toEqual(['left', 'right', null, null]);
  });
  it('godtar id med store bokstaver', () => {
    expect(parseSettings('?id=Saturn', ['saturn']).id).toBe('saturn');
  });
  it('ignorerer ukjent rekkefølge og bevegelse', () => {
    expect(parse('?order=baklengs&motion=kanskje')).toMatchObject({ order: 'sequential', motion: true });
  });
});
