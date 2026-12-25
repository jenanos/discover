import { describe, expect, it } from 'vitest';
import { osloDay, osloMidnight, osloOffsetByRule, parseDay } from '../../src/core/calendar.ts';

const at = (iso: string): number => Date.parse(iso);
const HOUR = 3_600_000;

describe('kalenderdag i Oslo', () => {
  it('skifter dag ved midnatt i Oslo, ikke i UTC', () => {
    expect(osloDay(at('2026-12-31T22:59:59Z'))).toBe(parseDay('2026-12-31'));
    expect(osloDay(at('2026-12-31T23:00:00Z'))).toBe(parseDay('2027-01-01'));
    expect(osloDay(at('2027-07-01T21:59:59Z'))).toBe(parseDay('2027-07-01'));
    expect(osloDay(at('2027-07-01T22:00:00Z'))).toBe(parseDay('2027-07-02'));
  });

  it('håndterer døgnet på 23 timer når sommertiden starter', () => {
    const day = parseDay('2027-03-28');
    expect(osloMidnight(day)).toBe(at('2027-03-27T23:00:00Z'));
    expect(osloMidnight(day + 1) - osloMidnight(day)).toBe(23 * HOUR);
    expect(osloDay(osloMidnight(day + 1) - 1)).toBe(day);
  });

  it('håndterer døgnet på 25 timer når sommertiden slutter', () => {
    const day = parseDay('2027-10-31');
    expect(osloMidnight(day)).toBe(at('2027-10-30T22:00:00Z'));
    expect(osloMidnight(day + 1) - osloMidnight(day)).toBe(25 * HOUR);
    expect(osloDay(osloMidnight(day + 1) - 1)).toBe(day);
  });

  it('teller hver kalenderdag nøyaktig én gang gjennom fire år', () => {
    for (let day = parseDay('2026-12-01'); day < parseDay('2030-12-31'); day++) {
      expect(osloDay(osloMidnight(day))).toBe(day);
      expect(osloDay(osloMidnight(day) - 1)).toBe(day - 1);
    }
  });

  it('reserveregelen gir samme svar som tidssonedataene', () => {
    const iso = (ms: number): number => {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Oslo', hourCycle: 'h23', hour: 'numeric' }).formatToParts(ms).map((x) => [x.type, x.value]));
      return Number(p['hour']);
    };
    for (let ms = at('2026-01-01T00:30:00Z'); ms < at('2029-01-01T00:00:00Z'); ms += 5 * HOUR) {
      expect(new Date(ms + osloOffsetByRule(ms)).getUTCHours()).toBe(iso(ms));
    }
  });
});
