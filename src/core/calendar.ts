/** Kalenderdager i Europe/Oslo, uavhengig av enhetens tidssone og av døgnlengden ved sommertid. */

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** Døgnnummer for en dato (dager siden 1970-01-01). Måned er 1–12. */
export function dayNumberOf(year: number, month: number, day: number): number {
  return Math.round(Date.UTC(year, month - 1, day) / DAY);
}

/** Leser «ÅÅÅÅ-MM-DD» som døgnnummer. */
export function parseDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return dayNumberOf(y ?? 1970, m ?? 1, d ?? 1);
}

/** EUs sommertidsregel. Reserve for nettlesere uten tidssonedata. */
export function osloOffsetByRule(ms: number): number {
  const year = new Date(ms).getUTCFullYear();
  const lastSunday = (month: number): number => {
    const last = new Date(Date.UTC(year, month + 1, 0, 1));
    return last.getTime() - last.getUTCDay() * DAY;
  };
  return ms >= lastSunday(2) && ms < lastSunday(9) ? 2 * HOUR : HOUR;
}

function createOffsetReader(): (ms: number) => number {
  try {
    const format = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Oslo',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false,
    });
    const read = (ms: number): number => {
      const p: Record<string, number> = {};
      for (const part of format.formatToParts(new Date(ms))) p[part.type] = Number(part.value);
      // Noen nettlesere skriver midnatt som 24.
      const local = Date.UTC(p['year']!, p['month']! - 1, p['day'], p['hour']! % 24, p['minute'], p['second']);
      return local - Math.floor(ms / 1000) * 1000;
    };
    const probe = read(Date.UTC(2027, 6, 1));
    return probe === 2 * HOUR ? read : osloOffsetByRule;
  } catch {
    return osloOffsetByRule;
  }
}

const osloOffset = createOffsetReader();

/** Døgnnummeret for kalenderdatoen i Oslo på dette tidspunktet. */
export function osloDay(ms: number): number {
  return Math.floor((ms + osloOffset(ms)) / DAY);
}

/** Tidspunktet da et gitt døgn begynner i Oslo. */
export function osloMidnight(day: number): number {
  const utc = day * DAY;
  const guess = utc - osloOffset(utc);
  return utc - osloOffset(guess);
}
