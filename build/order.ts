/** Rekkefølgen i Atlas. Visningen skal hoppe rundt i verden, ikke gå fra nabo til nabo. */
import type { Country } from '../src/collections/types.ts';

/** Verdenskartet i content/land er 1000 bredt, så én enhet er rundt 40 km. Kartet henger sammen i øst og vest. */
const WORLD_WIDTH = 1000;
/** Land som ligger lenger fra hverandre enn dette, rundt 10 000 km, regnes ikke som nære i det hele tatt. */
const FAR = 250;
/** Så mange land bakover og framover i rekka teller med. Det nærmeste teller mest. */
const WINDOW = 4;

interface Point { x: number; y: number }

/** Midten av den største delen av landet, så Frankrike ligger i Europa og ikke midt i Atlanterhavet. */
export function centreOf(country: Country): Point {
  let best = { size: -1, x: 0, y: 0 };
  for (const ring of country.map.split('M').filter(Boolean)) {
    const points = ring.replace('Z', '').split('L').map((p) => p.split(' ').map(Number) as [number, number]);
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const size = (right - left) * (bottom - top);
    if (size > best.size) best = { size, x: (left + right) / 2, y: (top + bottom) / 2 };
  }
  return best;
}

/** Avstanden på verdenskartet, målt den korteste veien rundt. */
export function distance(a: Point, b: Point): number {
  const across = Math.abs(a.x - b.x);
  return Math.hypot(Math.min(across, WORLD_WIDTH - across), a.y - b.y);
}

/**
 * Stokker land så de som følger etter hverandre, ligger langt fra hverandre. Det første landet blir stående
 * først, og rekka går i ring. Ingenting er tilfeldig: samme land inn gir alltid samme rekke ut.
 */
export function aroundTheWorld<T>(items: readonly T[], pointOf: (item: T) => Point): T[] {
  const n = items.length;
  const points = items.map(pointOf);
  const near = points.map((a) => points.map((b) => Math.max(0, 1 - distance(a, b) / FAR) ** 2));
  const window = Math.min(WINDOW, Math.floor((n - 1) / 2));
  const row = items.map((_, i) => i);

  /** Hvor nære landet på plass i er de andre rundt seg. */
  const cost = (i: number): number => {
    let sum = 0;
    for (let d = 1; d <= window; d++) sum += (near[row[i]!]![row[(i + d) % n]!]! + near[row[i]!]![row[(i - d + n) % n]!]!) / d ** 2;
    return sum;
  };
  const swap = (i: number, j: number): void => { [row[i], row[j]] = [row[j]!, row[i]!]; };

  // Bytter to og to land så lenge det hjelper. Parene mellom i og j regnes likt før og etter, så de gjør ingen forskjell.
  for (let better = true; better;) {
    better = false;
    for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) {
      const before = cost(i) + cost(j);
      swap(i, j);
      if (cost(i) + cost(j) < before - 1e-9) better = true;
      else swap(i, j);
    }
  }
  return row.map((i) => items[i]!);
}
