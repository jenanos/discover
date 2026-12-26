import { describe, expect, it } from 'vitest';
import { pick, pickFrom, shuffledRound } from '../../src/core/selection.ts';

const ids = ['1', '2', '6', '8', '13', '14', '26', '29', '47', '79'];
const days = (from: number, to: number): number[] => Array.from({ length: to - from }, (_, i) => from + i);

describe('sekvensiell rekkefølge', () => {
  it('starter på første oppslag og begynner på nytt etter siste', () => {
    expect(days(0, 12).map((d) => pick(ids, 'sequential', 's', d))).toEqual([...ids, '1', '2']);
  });
  it('fungerer før startdatoen', () => {
    expect(days(-3, 1).map((d) => pick(ids, 'sequential', 's', d))).toEqual(['29', '47', '79', '1']);
  });
});

describe('blandet rekkefølge', () => {
  it('viser alle oppslag én gang per runde, også før startdatoen', () => {
    for (let round = -50; round < 300; round++) {
      const seen = days(round * 10, round * 10 + 10).map((d) => pick(ids, 'shuffle', 'elements', d));
      expect([...seen].sort()).toEqual([...ids].sort());
    }
  });
  it.each([2, 3, 4, 10, 118])('gir aldri samme oppslag to dager på rad med %i oppslag', (n) => {
    const list = Array.from({ length: n }, (_, i) => String(i + 1));
    let last = '';
    for (const d of days(-2000, 4000)) {
      const now = pick(list, 'shuffle', 'elements', d);
      expect(now).not.toBe(last);
      last = now;
    }
  });
  it('er stabil, men forskjellig fra runde til runde', () => {
    expect(shuffledRound(ids, 'elements', 4)).toEqual(shuffledRound(ids, 'elements', 4));
    const rounds = new Set(days(0, 50).map((r) => shuffledRound(ids, 'elements', r).join()));
    expect(rounds.size).toBe(50);
  });
});

describe('tilfeldig valg', () => {
  it('er likt for samme dag og fordeler seg jevnt', () => {
    const count: Record<string, number> = {};
    for (const d of days(-500, 9500)) {
      const id = pick(ids, 'random', 'elements', d);
      expect(pick(ids, 'random', 'elements', d)).toBe(id);
      count[id] = (count[id] ?? 0) + 1;
    }
    for (const id of ids) expect(count[id]).toBeGreaterThan(850);
  });
  it('gjentar ikke samme oppslag ved bytter samme dag', () => {
    for (let s = 1; s < 500; s++) expect(pick(ids, 'random', 'x', 3, s)).not.toBe(pick(ids, 'random', 'x', 3, s - 1));
  });
});

describe('flere samlinger', () => {
  const groups = [{ key: 'a', ids: ['a1', 'a2', 'a3'] }, { key: 'b', ids: ['b1', 'b2', 'b3', 'b4', 'b5'] }];
  it('bytter på annenhver gang og holder rekkefølgen i hver samling', () => {
    expect(days(0, 8).map((d) => pickFrom(groups, 'sequential', d))).toEqual(['a1', 'b1', 'a2', 'b2', 'a3', 'b3', 'a1', 'b4']);
    expect(days(-2, 1).map((d) => pickFrom(groups, 'sequential', d))).toEqual(['a3', 'b5', 'a1']);
  });
  it.each(['shuffle', 'random'] as const)('veksler også med %s', (order) => {
    days(-50, 200).forEach((d) => expect(pickFrom(groups, order, 0, d)[0]).toBe(Math.abs(d) % 2 ? 'b' : 'a'));
  });
  it('viser alt i begge samlingene, også når de er ulike i størrelse', () => {
    expect(new Set(days(0, 10).map((d) => pickFrom(groups, 'shuffle', d))).size).toBe(8);
  });
  it('gir samme svar som før med én samling', () => {
    for (const order of ['sequential', 'shuffle', 'random'] as const) {
      expect(pickFrom([{ key: 'elements', ids }], order, 9, 4)).toBe(pick(ids, order, 'elements', 9, 4));
    }
  });
});

it('tåler ett oppslag og avviser null', () => {
  for (const order of ['sequential', 'shuffle', 'random'] as const) {
    expect(pick(['79'], order, 's', -7, 3)).toBe('79');
    expect(() => pick([], order, 's', 0)).toThrow();
  }
});
