import { osloDay, osloMidnight } from './calendar';
import { pickFrom, type Group } from './selection';
import type { Settings } from './settings';

export interface ScheduleOptions {
  /** Samlingene siden viser. Med flere enn én bytter de på annenhver gang. */
  groups: readonly Group[];
  settings: Settings;
  /** Døgnnummeret for første dag i sekvensen. */
  startDay: number;
}

export interface Slot {
  id: string;
  /** Når neste oppslag skal inn. Infinity for et fast oppslag. */
  until: number;
}

/** Hva skal stå på skjermen nå, og hvor lenge? */
export function slotAt(now: number, openedAt: number, o: ScheduleOptions): Slot {
  const { groups, settings, startDay } = o;
  if (settings.id !== null) return { id: settings.id, until: Infinity };
  const today = osloDay(now);
  const midnight = osloMidnight(today + 1);
  const day = today - startDay;
  if (settings.intervalMs === null) return { id: pickFrom(groups, settings.order, day), until: midnight };
  // Dagssekvensen regnes fra åpning, eller fra midnatt hvis siden har stått på siden i går.
  const anchor = Math.max(openedAt, osloMidnight(today));
  const step = Math.max(0, Math.floor((now - anchor) / settings.intervalMs));
  return {
    id: pickFrom(groups, settings.order, day, step),
    until: Math.min(midnight, anchor + (step + 1) * settings.intervalMs),
  };
}
