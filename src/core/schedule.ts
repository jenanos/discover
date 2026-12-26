import { osloDay, osloMidnight } from './calendar';
import { pickFrom, strideOf, type Group } from './selection';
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
  /** Teller som øker for hvert nytt oppslag, og minst hver time. Styrer hvilken side bildet står på. */
  turn: number;
  /** Når neste oppslag eller sidebytte kommer. */
  until: number;
}

const HOUR = 3_600_000;

/** Hva skal stå på skjermen nå, og hvor lenge? */
export function slotAt(now: number, openedAt: number, o: ScheduleOptions): Slot {
  const { groups, settings, startDay } = o;
  const today = osloDay(now);
  const midnight = osloMidnight(today + 1);
  const day = today - startDay;
  // Dagssekvensen regnes fra åpning, eller fra midnatt hvis siden har stått på siden i går.
  const anchor = Math.max(openedAt, osloMidnight(today));
  const start = settings.intervalMs === null ? day : day * strideOf(groups);
  const every = settings.id !== null || settings.intervalMs === null ? Infinity : settings.intervalMs;
  const steps = (ms: number): number => Math.max(0, Math.floor((now - anchor) / ms));
  const step = steps(every);
  // Oppslag som står lenger enn en time, bytter side underveis.
  const beat = Math.min(every, HOUR);
  return {
    id: settings.id !== null ? settings.id : pickFrom(groups, settings.order, start, step),
    turn: Math.abs(day) + steps(beat),
    until: Math.min(midnight, anchor + (step + 1) * every, anchor + (steps(beat) + 1) * beat),
  };
}
