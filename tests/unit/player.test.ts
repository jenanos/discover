import { describe, expect, it } from 'vitest';
import { parseDay } from '../../src/core/calendar.ts';
import { createPlayer } from '../../src/core/player.ts';
import { slotAt } from '../../src/core/schedule.ts';
import { parseSettings } from '../../src/core/settings.ts';

const ids = ['1', '2', '6', '8', '13', '14', '26', '29', '47', '79'];
const at = (iso: string): number => Date.parse(iso);
const flush = async (): Promise<void> => { for (let i = 0; i < 6; i++) await Promise.resolve(); };

/** Simulert klokke og skjerm. */
function rig(start: string, query = '', facts = 8) {
  let now = at(start);
  let nextHandle = 1;
  const timers = new Map<number, { due: number; run: () => void }>();
  const log: string[] = [];
  const state = { fail: false, loads: 0, maxTimers: 0, ticks: 0 };
  const player = createPlayer<{ id: string }>({
    ids, settings: parseSettings(query, ids), startDay: parseDay('2027-01-01'), seed: 'elements',
    now: () => now,
    setTimer: (run, ms) => { timers.set(nextHandle, { due: now + ms, run }); state.maxTimers = Math.max(state.maxTimers, timers.size); return nextHandle++; },
    clearTimer: (h) => { timers.delete(h); },
    load: async (id) => { state.loads++; if (state.fail) throw new Error('nett'); return { id }; },
    factCount: () => facts,
    showItem: (item) => log.push(item.id),
    showFact: (item, i) => log.push(`${item.id}/${i}`),
    showFallback: (id) => log.push(`reserve ${id}`),
  });
  return {
    log, state, player,
    async open() { player.tick(); await flush(); },
    async run(ms: number) {
      const end = now + ms;
      for (;;) {
        const due = [...timers].sort((a, b) => a[1].due - b[1].due)[0];
        if (!due || due[1].due > end) break;
        now = Math.max(now, due[1].due);
        timers.delete(due[0]);
        state.ticks++;
        due[1].run();
        await flush();
      }
      now = end;
    },
    /** Flytter klokka uten at tidtakerne får kjøre, som når enheten sover. */
    sleep(ms: number) { now += ms; },
    timers,
  };
}

describe('tidsplan', () => {
  const plan = (now: string, opened: string, query = '') =>
    slotAt(at(now), at(opened), { ids, settings: parseSettings(query, ids), startDay: parseDay('2027-01-01'), seed: 'elements' });

  it('viser hydrogen på startdatoen og gull dagen før', () => {
    expect(plan('2027-01-01T07:00:00+01:00', '2027-01-01T07:00:00+01:00')).toEqual({ id: '1', until: at('2027-01-01T08:00:00+01:00') });
    expect(plan('2026-12-31T07:00:00+01:00', '2026-12-31T07:00:00+01:00').id).toBe('79');
  });
  it('gir hvert oppslag en hel time fra siden åpnes', () => {
    const o = '2027-01-01T07:20:00+01:00';
    expect(plan('2027-01-01T08:19:59+01:00', o)).toEqual({ id: '1', until: at('2027-01-01T08:20:00+01:00') });
    expect(plan('2027-01-01T08:20:00+01:00', o)).toEqual({ id: '2', until: at('2027-01-01T09:20:00+01:00') });
    expect(plan('2027-01-01T17:20:00+01:00', o).id).toBe('1');
  });
  it('starter på et nytt oppslag hver dag, uansett når siden åpnes', () => {
    expect(ids.map((_, i) => { const t = `2027-01-${String(i + 1).padStart(2, '0')}T0${i % 5 + 5}:13:00+01:00`; return plan(t, t).id; })).toEqual(ids);
  });
  it.each([['2027-03-28', '2027-03-29'], ['2027-10-31', '2027-11-01']])('ett oppslag per dag varer til midnatt også når klokka stilles (%s)', (day, next) => {
    const midnight = Date.parse(`${day}T00:00:00Z`) - (day < '2027-05' ? 1 : 2) * 3_600_000;
    const end = Date.parse(`${next}T00:00:00Z`) - (day < '2027-05' ? 2 : 1) * 3_600_000;
    const daily = { ids, settings: parseSettings('?interval=86400', ids), startDay: parseDay('2027-01-01'), seed: 'elements' };
    const first = slotAt(midnight, midnight, daily);
    expect(first.until).toBe(end);
    expect(slotAt(end - 1, midnight, daily)).toEqual(first);
    expect(slotAt(end, midnight, daily).id).not.toBe(first.id);
  });
  it('fortsetter sekvensen over et årsskifte', () => {
    const before = ids.indexOf(plan('2027-12-31T23:59:59+01:00', '2027-12-31T07:00:00+01:00', '?interval=86400').id);
    const after = ids.indexOf(plan('2028-01-01T00:00:00+01:00', '2027-12-31T07:00:00+01:00', '?interval=86400').id);
    expect(after).toBe((before + 1) % ids.length);
  });
  it('fast id går foran dato, rekkefølge og intervall', () => {
    expect(plan('2027-01-05T07:00:00Z', '2027-01-05T06:00:00Z', '?id=79&order=random&interval=60')).toEqual({ id: '79', until: Infinity });
  });
  it('intervall starter med dagens oppslag og begynner på nytt ved midnatt', () => {
    const o = '2027-01-01T23:50:00+01:00';
    expect(plan(o, o, '?interval=300').id).toBe('1');
    expect(plan('2027-01-01T23:55:00+01:00', o, '?interval=300').id).toBe('2');
    expect(plan('2027-01-01T23:59:59+01:00', o, '?interval=300').id).toBe('2');
    expect(plan('2027-01-02T00:00:00+01:00', o, '?interval=300')).toEqual({ id: '2', until: at('2027-01-02T00:05:00+01:00') });
    expect(plan('2027-01-02T00:05:00+01:00', o, '?interval=300').id).toBe('6');
  });
});

describe('avspilling', () => {
  it('går gjennom alle fakta og begynner på nytt', async () => {
    const r = rig('2027-01-01T07:00:00+01:00', '', 3);
    await r.open();
    await r.run(4 * 30_000);
    expect(r.log).toEqual(['1', '1/1', '1/2', '1/0', '1/1']);
  });
  it('bytter etter en time og starter på første faktum', async () => {
    const r = rig('2027-01-01T07:20:00+01:00', '?facts=1200', 8);
    await r.open();
    await r.run(3_600_000 + 1_200_000);
    expect(r.log).toEqual(['1', '1/1', '1/2', '2', '2/1']);
  });
  it('bytter ved midnatt og starter på første faktum', async () => {
    const r = rig('2027-01-01T23:59:00+01:00');
    await r.open();
    await r.run(95_000);
    expect(r.log).toEqual(['1', '1/1', '2', '2/1']);
  });
  it('har aldri mer enn én tidtaker, heller ikke etter mange oppvåkninger', async () => {
    const r = rig('2027-01-01T07:00:00+01:00', '?interval=60&facts=10');
    await r.open();
    for (let i = 0; i < 50; i++) { r.player.tick(); await flush(); }
    await r.run(3_600_000);
    expect(r.state.maxTimers).toBe(1);
    expect(r.state.loads).toBe(61);
    expect(r.state.ticks).toBeLessThan(500);
  });
  it('viser riktig dag når enheten våkner etter midnatt', async () => {
    const r = rig('2027-01-01T20:00:00+01:00', '?interval=86400');
    await r.open();
    r.sleep(11 * 3_600_000);
    r.player.tick();
    await flush();
    expect(r.log).toEqual(['1', '2']);
  });
  it('prøver igjen med ro når innholdet ikke lar seg hente', async () => {
    const r = rig('2027-01-01T07:00:00+01:00');
    r.state.fail = true;
    await r.open();
    await r.run(120_000);
    expect(r.log[0]).toBe('reserve 1');
    expect(r.state.loads).toBeLessThanOrEqual(5);
    r.state.fail = false;
    await r.run(31_000);
    expect(r.log).toContain('1');
  });
  it('beholder forrige oppslag hvis det neste feiler', async () => {
    const r = rig('2027-01-01T23:59:30+01:00');
    await r.open();
    r.state.fail = true;
    await r.run(60_000);
    expect(r.log.some((l) => l.startsWith('reserve') || l.startsWith('2'))).toBe(false);
  });
  it('tåler at klokka stilles tilbake', async () => {
    const r = rig('2027-01-03T07:00:00+01:00');
    await r.open();
    r.sleep(-2 * 86_400_000);
    r.player.tick();
    await flush();
    await r.run(30_000);
    expect(r.log).toEqual(['6', '1', '1/1']);
  });
});
