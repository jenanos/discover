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

const divisor = (a: number, b: number): number => (b === 0 ? a : divisor(b, a % b));

/**
 * Hvor mange oppslag lenger ut hver ny dag starter, så den som ser på noen timer hver morgen, får noe
 * nytt. Hver samling skal flytte seg minst 30 % av en runde, regnet begge veier: 37 hakk i en samling på
 * 40 er det samme som tre tilbake. Tallet må være uten felles faktor med antallet i hver samling og med
 * antall samlinger, ellers ville noen oppslag aldri blitt det første om morgenen. Små samlinger når ikke
 * alltid 30 %, og da brukes det beste som finnes.
 */
export function strideOf(groups: readonly Group[]): number {
  const sizes = groups.map((g) => g.ids.length);
  const counts = sizes.concat(groups.length);
  let best = 1;
  let longest = -1;
  for (let stride = 37; stride < 1000 && longest < 0.3; stride++) {
    if (counts.some((n) => divisor(stride, n) !== 1)) continue;
    const moved = Math.min(...sizes.map((n) => {
      const ahead = modulo(stride / groups.length, n);
      return Math.min(ahead, n - ahead) / n;
    }));
    if (moved > longest) {
      best = stride;
      longest = moved;
    }
  }
  return best;
}

/** Oppslagene i én samling. Nøkkelen gir samlingen sin egen blanding. */
export interface Group {
  key: string;
  ids: readonly string[];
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
 * @param day  plassen til dagens første oppslag (kan være negativ)
 * @param step antall bytter siden dagens første oppslag, 0 med ett oppslag per dag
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

/**
 * Velger oppslag når siden viser flere samlinger. De bytter på annenhver gang, og hver av dem følger
 * sin egen rekkefølge. Derfor spiller det ingen rolle om samlingene har ulikt antall oppslag.
 */
export function pickFrom(groups: readonly Group[], order: Order, day: number, step = 0): string {
  const n = groups.length;
  if (n === 1) return pick(groups[0]!.ids, order, groups[0]!.key, day, step);
  const position = day + step;
  const group = groups[modulo(position, n)];
  if (!group) throw new Error('Ingen samlinger');
  return pick(group.ids, order, group.key, Math.floor(position / n));
}
