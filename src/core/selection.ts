/** Deterministisk valg av oppslag. Ingen lagret tilstand: samme posisjon gir alltid samme svar. */

export type Order = 'sequential' | 'shuffle' | 'random';

export function modulo(a: number, n: number): number {
  return ((a % n) + n) % n;
}

/** FNV-1a med ekstra blanding til slutt. Gir et heltall på 32 biter. */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function rawRound(ids: readonly string[], seed: string, round: number): string[] {
  const list = ids.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = hash(`${seed}|${round}|${i}`) % (i + 1);
    const tmp = list[i]!;
    list[i] = list[j]!;
    list[j] = tmp;
  }
  return list;
}

/** Én blandet runde. Første oppslag er aldri det samme som det siste i runden før. */
export function shuffledRound(ids: readonly string[], seed: string, round: number): string[] {
  // Med to oppslag må rekkefølgen være fast for at samme oppslag ikke skal komme to ganger på rad.
  if (ids.length < 3) return ids.slice();
  const list = rawRound(ids, seed, round);
  const previous = rawRound(ids, seed, round - 1);
  // Byttet rører bare plass 0 og 1, så det siste i en runde er alltid det samme som i rawRound.
  if (list[0] === previous[previous.length - 1]) {
    const tmp = list[0]!;
    list[0] = list[1]!;
    list[1] = tmp;
  }
  return list;
}

/**
 * Velger oppslag.
 * @param day  dager siden startdatoen (kan være negativ)
 * @param step antall bytter siden dagens oppslag, 0 med ett oppslag per dag
 */
export function pick(ids: readonly string[], order: Order, seed: string, day: number, step = 0): string {
  const n = ids.length;
  if (n === 0) throw new Error('Ingen publiserte oppslag');
  if (order === 'random') {
    let index = hash(`${seed}|random|${day}`) % n;
    // Senere bytter samme dag hopper alltid til et annet oppslag, ellers ville skjermen sett låst ut.
    for (let s = 1; s <= step && n > 1; s++) index = (index + 1 + (hash(`${seed}|random|${day}|${s}`) % (n - 1))) % n;
    return ids[index]!;
  }
  const position = day + step;
  if (order === 'shuffle') return shuffledRound(ids, seed, Math.floor(position / n))[modulo(position, n)]!;
  return ids[modulo(position, n)]!;
}
