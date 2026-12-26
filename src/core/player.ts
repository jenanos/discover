import { slotAt, type ScheduleOptions } from './schedule';

export interface PlayerOptions<T> extends ScheduleOptions {
  now(): number;
  setTimer(callback: () => void, ms: number): number;
  clearTimer(handle: number): void;
  /** Henter alt som trengs for å vise oppslaget. */
  load(id: string): Promise<T>;
  factCount(item: T): number;
  showItem(item: T, turn: number): void;
  showFact(item: T, index: number): void;
  /** Oppslaget blir stående, men skal bytte side. */
  showTurn(item: T, turn: number): void;
  /** Kalles når ingenting er vist ennå og innholdet ikke lar seg hente. */
  showFallback(id: string, turn: number): void;
}

const RETRY = 30_000;
const LONGEST_SLEEP = 3_600_000;
const SHORTEST_SLEEP = 250;

/**
 * Holder skjermen i takt med klokka. Alt regnes ut fra klokkeslett, og det finnes aldri mer enn
 * én aktiv tidtaker. Derfor er det trygt å kalle tick() når som helst, for eksempel ved oppvåkning.
 */
export function createPlayer<T>(o: PlayerOptions<T>): { tick(): void; stop(): void } {
  let openedAt = o.now();
  let lastNow = openedAt;
  let timer: number | null = null;
  let stopped = false;
  let current: { id: string; item: T; shownAt: number; fact: number; turn: number } | null = null;
  let loading: string | null = null;
  let retryAt = 0;

  function begin(id: string): void {
    loading = id;
    o.load(id).then(
      (item) => {
        if (stopped || loading !== id) return;
        loading = null;
        retryAt = 0;
        const now = o.now();
        // Døgnet eller intervallet kan ha skiftet mens vi ventet.
        const slot = slotAt(now, openedAt, o);
        if (slot.id === id) {
          current = { id, item, shownAt: now, fact: 0, turn: slot.turn };
          o.showItem(item, slot.turn);
        }
        tick();
      },
      () => {
        if (stopped || loading !== id) return;
        loading = null;
        retryAt = o.now() + RETRY;
        if (current === null) o.showFallback(id, slotAt(o.now(), openedAt, o).turn);
        tick();
      },
    );
  }

  function tick(): void {
    if (stopped) return;
    if (timer !== null) o.clearTimer(timer);
    timer = null;
    const now = o.now();
    if (now < lastNow - 1000 || retryAt > now + RETRY) {
      // Klokka er stilt tilbake, for eksempel ved tidssynkronisering rett etter oppstart.
      openedAt = now;
      retryAt = 0;
      if (current !== null) current.shownAt = now - current.fact * o.settings.factsMs;
    }
    lastNow = now;

    const slot = slotAt(now, openedAt, o);
    let wake = slot.until;
    if (current === null || current.id !== slot.id) {
      if (loading !== slot.id) {
        if (now >= retryAt) begin(slot.id);
        else wake = Math.min(wake, retryAt);
      }
    } else {
      loading = null;
      if (current.turn !== slot.turn) {
        current.turn = slot.turn;
        o.showTurn(current.item, slot.turn);
      }
    }
    if (current !== null) {
      const count = o.factCount(current.item);
      const turn = Math.max(0, Math.floor((now - current.shownAt) / o.settings.factsMs));
      const index = count > 0 ? turn % count : 0;
      // Et nytt oppslag er på vei inn: la teksten stå i ro til byttet.
      if (index !== current.fact && loading === null) {
        current.fact = index;
        o.showFact(current.item, index);
      }
      if (count > 1) wake = Math.min(wake, current.shownAt + (turn + 1) * o.settings.factsMs);
    }
    timer = o.setTimer(tick, Math.min(LONGEST_SLEEP, Math.max(SHORTEST_SLEEP, wake - now)));
  }

  return {
    tick,
    stop() {
      stopped = true;
      if (timer !== null) o.clearTimer(timer);
    },
  };
}
