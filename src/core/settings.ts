import type { Side } from './placement';
import type { Order } from './selection';

export const LIMITS = {
  /** Sekunder mellom faktatekster. */
  facts: { fallback: 30, min: 10, max: 3600 },
  /** Sekunder mellom oppslag. Største verdi, ett døgn, betyr ett oppslag per kalenderdag. */
  interval: { fallback: 3600, min: 60, max: 86_400 },
} as const;

export interface Settings {
  order: Order;
  /** Fast oppslag. Går foran dato, rekkefølge og intervall. */
  id: string | null;
  factsMs: number;
  /** null betyr ett oppslag per dag. */
  intervalMs: number | null;
  motion: boolean;
  /** Fast side for bildet. null betyr at det bytter side. */
  side: Side | null;
}

/** Positivt tall innenfor grensene, eller null når verdien ikke er et brukbart tall. */
function seconds(raw: string | null, min: number, max: number): number | null {
  if (raw === null || !/^\d+([.,]\d+)?$/.test(raw.trim())) return null;
  const value = Number(raw.trim().replace(',', '.'));
  if (!(value > 0)) return null;
  return Math.min(max, Math.max(min, value));
}

export function parseSettings(search: string, publishedIds: readonly string[]): Settings {
  const params = new URLSearchParams(search);
  const order = (params.get('order') || '').trim().toLowerCase();
  const id = (params.get('id') || '').trim().toLowerCase();
  const facts = seconds(params.get('facts'), LIMITS.facts.min, LIMITS.facts.max);
  const interval = seconds(params.get('interval'), LIMITS.interval.min, LIMITS.interval.max);
  const side = (params.get('side') || '').trim().toLowerCase();
  const every = interval === null ? LIMITS.interval.fallback : interval;
  return {
    order: order === 'shuffle' || order === 'random' ? order : 'sequential',
    id: publishedIds.indexOf(id) >= 0 ? id : null,
    factsMs: (facts === null ? LIMITS.facts.fallback : facts) * 1000,
    // Kalenderdager kan vare 23 eller 25 timer, så «per dag» styres av midnatt og ikke av en varighet.
    intervalMs: every >= LIMITS.interval.max ? null : every * 1000,
    motion: (params.get('motion') || '').trim().toLowerCase() !== 'off',
    side: side === 'left' || side === 'right' ? side : null,
  };
}
