/**
 * Reisekartet i Cosmos. Det har tre nivåer, og stedet avgjør hvilket som vises: solsystemet, Melkeveien
 * og universet. Rekkefølgen er riktig på alle tre, men verken avstand eller størrelse er i målestokk.
 */
export interface Station {
  place: string;
  name: string;
  /** Solsystemet: hvor lenge sollyset er underveis. Ellers avstanden fra oss. */
  light: string;
  x: number;
  r: number;
  color: string;
}

const WIDTH = 1824;
const LINE = 158;
const SUN = -70;

/** Regnet ut fra middelavstandene i NASAs planettabell. */
export const STATIONS: readonly Station[] = [
  { place: 'merkur', name: 'Merkur', light: '3 min', x: 0, r: 10, color: '#a39a92' },
  { place: 'venus', name: 'Venus', light: '6 min', x: 1, r: 17, color: '#dfb673' },
  { place: 'jorda', name: 'Jorda', light: '8 min', x: 2, r: 18, color: '#5b93cf' },
  { place: 'mars', name: 'Mars', light: '13 min', x: 3, r: 13, color: '#cf6d45' },
  { place: 'jupiter', name: 'Jupiter', light: '43 min', x: 4, r: 46, color: '#c9a27c' },
  { place: 'saturn', name: 'Saturn', light: '80 min', x: 5, r: 36, color: '#d8c08a' },
  { place: 'uranus', name: 'Uranus', light: '2 t 40 min', x: 6, r: 26, color: '#a5d6dc' },
  { place: 'neptun', name: 'Neptun', light: '4 timer', x: 7, r: 25, color: '#5f82dc' },
].map((s) => ({ ...s, x: 160 + s.x * 190 }));

const xOf = (place: string): number => STATIONS.filter((s) => s.place === place)[0]!.x;

/** Dvergplanetene bak Neptun deler den ytterste plassen. Pluto står der når ingen av dem er valgt. */
export const DWARFS: readonly Station[] = [
  { place: 'pluto', name: 'Pluto', light: '5 t 30 min', x: 1712, r: 9, color: '#d3b08c' },
  { place: 'haumea', name: 'Haumea', light: '6 timer', x: 1712, r: 9, color: '#d6d6d6' },
  { place: 'makemake', name: 'Makemake', light: '6 t 20 min', x: 1712, r: 9, color: '#c98f6d' },
  { place: 'eris', name: 'Eris', light: '9 timer', x: 1712, r: 9, color: '#e4e6ee' },
];

/** Små kloder med navnet over seg. Bare månen vår vises når den ikke er valgt. */
const SMALL = [
  { place: 'månen', name: 'Månen', x: xOf('jorda') + 40, color: '#cfccc4' },
  { place: 'ceres', name: 'Ceres', x: 814, color: '#a9a39a' },
  { place: 'io', name: 'Io', x: xOf('jupiter') + 62, color: '#e6cf5a' },
  { place: 'europa', name: 'Europa', x: xOf('jupiter') + 62, color: '#d9cdbd' },
  { place: 'ganymedes', name: 'Ganymedes', x: xOf('jupiter') + 62, color: '#a99f92' },
  { place: 'callisto', name: 'Callisto', x: xOf('jupiter') + 62, color: '#8f8273' },
  { place: 'titan', name: 'Titan', x: xOf('saturn') + 60, color: '#e0a94a' },
  { place: 'enceladus', name: 'Enceladus', x: xOf('saturn') + 60, color: '#eef3f7' },
  { place: 'triton', name: 'Triton', x: xOf('neptun') + 46, color: '#d8c4bd' },
];

/** Legemer som krysser planetbanene. `from` og `to` er nærmest og fjernest fra sola, `at` er der de tegnes. */
const CROSSING = [
  { place: 'bennu', name: 'Bennu', from: 505, to: 665, half: 46, at: 585, tail: false },
  { place: '67p', name: '67P', from: 590, to: 985, half: 48, at: 788, tail: true },
  { place: 'halley', name: 'Halley', from: 255, to: 1602, half: 72, at: 1395, tail: true },
];

const row = (list: readonly (readonly [place: string, name: string, light: string, r: number, color: string])[], x: (i: number) => number): Station[] =>
  list.map(([place, name, light, r, color], i) => ({ place, name, light, r, color, x: x(i) }));

/** Annethvert navn står over og under linja, så alle får plass. */
export const GALAXY: readonly Station[] = row([
  ['', 'Sola', 'her er vi', 15, '#ffcb5e'],
  ['proxima', 'Proxima', '4,2 lysår', 9, '#ff8a5c'],
  ['sirius', 'Sirius', '8,6 lysår', 19, '#cfe0ff'],
  ['trappist', 'TRAPPIST-1', '40 lysår', 8, '#ff7048'],
  ['polaris', 'Polaris', '430 lysår', 22, '#fff0c9'],
  ['betelgeuse', 'Betelgeuse', '600 lysår', 31, '#ff8d3f'],
  ['orion', 'Oriontåka', '1500 lysår', 40, '#e07aa8'],
  ['ring', 'Ringtåka', '2000 lysår', 28, '#6cc3d6'],
  ['krabbe', 'Krabbetåka', '6500 lysår', 34, '#a7d08a'],
  ['ørn', 'Ørnetåka', '7000 lysår', 40, '#d8a45f'],
  ['sentrum', 'Sentrum', '27 000 lysår', 36, '#ffb45c'],
], (i) => 48 + i * 168);
const CLOUDS = ['orion', 'ring', 'krabbe', 'ørn', 'sentrum'];

const FAR_X = [130, 500, 872, 1168, 1606];
export const UNIVERSE: readonly Station[] = row([
  ['melkeveien', 'Melkeveien', 'her er vi', 84, '#c9c3e6'],
  ['magellan', 'Magellanske sky', '160 000 lysår', 46, '#e3b9cb'],
  ['andromeda', 'Andromeda', '2,5 mill. lysår', 92, '#d9c3b4'],
  ['m87', 'M87', '55 mill. lysår', 60, '#f0d2a0'],
  ['bakgrunn', 'Bakgrunnsstråling', '13,8 mrd. år', 104, '#e8a35f'],
], (i) => FAR_X[i]!);

const named = (list: readonly { place: string; name: string }[]): [string, string][] => list.filter((s) => s.place).map((s) => [s.place, s.name]);
const NAMES: readonly [string, string][] = [['sola', 'Sola'] as [string, string]].concat(named(STATIONS), named(DWARFS), named(SMALL), named(CROSSING), named(GALAXY), named(UNIVERSE));

/** Stedene et oppslag kan høre til. */
export const PLACES: readonly string[] = NAMES.map((n) => n[0]);

function label(x: number, y: number, name: string, current: boolean): string {
  if (!current) return `<text class="stop-name" x="${x}" y="${y}">${name}</text>`;
  const width = name.length * 25 + 40;
  return (
    `<g class="stop-current"><rect x="${x - width / 2}" y="${y - 43}" width="${width}" height="58" rx="7"/>` +
    `<text x="${x}" y="${y}">${name}</text></g>`
  );
}

const light = (x: number, y: number, text: string): string => `<text class="stop-light" x="${x}" y="${y}">${text}</text>`;
const halo = (x: number, y: number, r: number): string => `<circle class="stop-halo" cx="${x}" cy="${y}" r="${r + 13}"/>`;
const dot = (x: number, y: number, r: number, fill: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ball = (x: number, y: number, r: number, color: string): string => dot(x, y, r, color) + dot(x, y, r, 'url(#kule)');
/** Lys som toner ut mot kanten. Hver farge trenger sin egen fargeovergang. */
const glow = (id: string, color: string, solid = 0): string =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="#fff"/><stop offset="${0.12 + solid}" stop-color="${color}"/>` +
  `<stop offset="${0.4 + solid}" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

/** Del av en sirkel med sentrum i sola, så banene brer seg utover som ringer i vann. */
function orbit(x: number, kind = 'orbit'): string {
  const radius = x - SUN;
  const half = Math.min(112, radius * 0.7);
  const dx = Math.sqrt(radius * radius - half * half);
  const px = (SUN + dx).toFixed(1);
  return `<path class="${kind}" d="M${px} ${LINE - half}A${radius} ${radius} 0 0 1 ${px} ${LINE + half}"/>`;
}

type Place = (x: number) => number;

function solarSystem(place: string, at: Place, flip: (paths: string) => string, sunRight: boolean): string {
  const crossing = CROSSING.filter((c) => c.place === place)[0];
  const outer = DWARFS.filter((d) => d.place === place)[0] ?? DWARFS[0]!;
  const out: string[] = [
    '<defs><radialGradient id="sol"><stop offset="0" stop-color="#fff3c9"/><stop offset=".62" stop-color="#ffcb5e"/>' +
      '<stop offset=".72" stop-color="#f39a2d" stop-opacity=".5"/><stop offset="1" stop-color="#f39a2d" stop-opacity="0"/></radialGradient></defs>',
    dot(at(SUN), LINE, 168, 'url(#sol)'),
    flip(
      STATIONS.map((s) => orbit(s.x)).join('') + orbit(814, 'orbit belt') +
      (crossing ? `<ellipse class="crossing" cx="${(crossing.from + crossing.to) / 2}" cy="${LINE}" rx="${(crossing.to - crossing.from) / 2}" ry="${crossing.half}"/>` : '') +
      `<path class="orbit route" d="M${xOf('neptun') + 60} ${LINE}H${outer.x - 40}M${outer.x + 40} ${LINE}H${WIDTH + 20}"/>`,
    ),
  ];
  if (place === 'sola') out.push(halo(at(SUN), LINE, 118));
  out.push(label(at(56), 60, 'Sola', place === 'sola'));
  for (const station of STATIONS.concat(outer)) {
    const s = { ...station, x: at(station.x) };
    const current = s.place === place;
    if (current) out.push(halo(s.x, LINE, s.place === 'saturn' ? s.r + 14 : s.r));
    // Den bakre delen av Saturns ringer tegnes før kula og den fremre etter.
    const ring = (sweep: number): string =>
      `<path d="M${s.x - 62} ${LINE + 9}A63 17 -8 0 ${sweep} ${s.x + 62} ${LINE - 9}" fill="none" stroke="#b9a274" stroke-width="7"/>`;
    if (s.place === 'saturn') out.push(ring(1));
    out.push(ball(s.x, LINE, s.r, s.color));
    if (s.place === 'saturn') out.push(ring(0));
    out.push(label(s.x, 326, s.name, current), light(s.x, 390, s.light));
  }
  for (const s of SMALL) {
    const current = s.place === place;
    // Månen viker for legemer som krysser jordbanen, for navnene står på samme sted.
    if (!current && (s.place !== 'månen' || crossing)) continue;
    const y = s.place === 'ceres' ? LINE : 112;
    if (current) out.push(halo(at(s.x), y, 8));
    out.push(dot(at(s.x), y, 8, s.color), label(at(s.x + (s.place === 'månen' ? 10 : 0)), 60, s.name, current));
  }
  if (crossing) {
    const { from, to, half, tail } = crossing;
    const x = at(crossing.at);
    const y = Math.round(LINE - half * Math.sqrt(1 - Math.pow((crossing.at - (from + to) / 2) / ((to - from) / 2), 2)));
    // Halen peker alltid bort fra sola.
    const away = sunRight ? -1 : 1;
    if (tail) out.push(`<path class="tail" d="M${x} ${y - 7}L${x + away * 74} ${y - 3}L${x} ${y + 7}Z"/>`);
    out.push(halo(x, y, 8), dot(x, y, 8, '#dfe6ea'), label(x, 60, crossing.name, true));
  }
  // Den lange setningen får bare plass når ingenting er merket øverst til høyre.
  if (!crossing && !SMALL.some((s) => s.place === place && s.x > 950)) out.push(light(at(1500), 36, 'Tallene viser hvor lenge sollyset er underveis'));
  return out.join('');
}

function galaxy(place: string, at: Place): string {
  const y = 196;
  const out: string[] = [
    `<defs>${GALAXY.map((s, i) => glow(`g${i}`, s.color, CLOUDS.indexOf(s.place) < 0 ? 0.3 : 0)).join('')}</defs>`,
    `<path class="orbit route" d="M${at(GALAXY[0]!.x)} ${y}H${at(GALAXY[GALAXY.length - 1]!.x)}"/>`,
  ];
  GALAXY.forEach((s, i) => {
    const x = at(s.x);
    const current = s.place === place;
    const over = i % 2 === 1;
    if (current) out.push(halo(x, y, Math.max(s.r, 14)));
    out.push(dot(x, y, s.r * 1.25, `url(#g${i})`));
    if (s.place === 'ring') out.push(dot(x, y, 11, '#163a44'));
    if (s.place === 'sentrum') out.push(dot(x, y, 12, '#050403'));
    out.push(label(x, over ? 60 : 326, s.name, current), light(x, over ? 112 : 390, s.light));
  });
  return out.join('');
}

function universe(place: string, at: Place): string {
  const y = 150;
  const tilt = [0, 0, -28, 0, 0];
  const flat = [0.3, 0.7, 0.32, 0.85, 0.52];
  const out: string[] = [
    `<defs>${UNIVERSE.map((s, i) => glow(`u${i}`, s.color)).join('')}</defs>`,
    `<path class="orbit route" d="M${at(UNIVERSE[0]!.x)} ${y}H${at(UNIVERSE[UNIVERSE.length - 1]!.x)}"/>`,
  ];
  UNIVERSE.forEach((s, i) => {
    const x = at(s.x);
    const current = s.place === place;
    if (current) out.push(halo(x, y, s.r * 0.8));
    if (s.place === 'bakgrunn') {
      // Det eldste lyset kommer fra alle kanter og vises som himmelkartet det er målt som.
      out.push(`<ellipse cx="${x}" cy="${y}" rx="78" ry="40" fill="#4a78a8"/>`);
      [[-46, -6, 15], [-22, 14, 11], [-14, -18, 13], [12, 4, 16], [30, -16, 10], [46, 10, 14], [-52, 12, 7], [22, 24, 8]].forEach((p) => out.push(dot(x + p[0]!, y + p[1]!, p[2]!, s.color)));
    } else out.push(`<ellipse cx="${x}" cy="${y}" rx="${s.r}" ry="${s.r * flat[i]!}" fill="url(#u${i})" transform="rotate(${tilt[i]} ${x} ${y})"/>`);
    out.push(label(x, 326, s.name, current), light(x, 390, s.light));
  });
  return out.join('');
}

/** Med sola til høyre går reisen mot venstre. Da er det plass til sola ytterst på begge sider av skjermen. */
export function cosmosMapSvg(place: string, sunRight = false): string {
  const at: Place = (x) => (sunRight ? WIDTH - x : x);
  const flip = (paths: string): string => (sunRight ? `<g transform="translate(${WIDTH} 0) scale(-1 1)">${paths}</g>` : paths);
  const among = (list: readonly Station[]): boolean => list.some((s) => s.place === place);
  const [title, body] = among(GALAXY) ? ['Kart over steder i Melkeveien', galaxy(place, at)]
    : among(UNIVERSE) ? ['Kart fra Melkeveien og ut i universet', universe(place, at)]
      : ['Kart fra sola og utover', solarSystem(place, at, flip, sunRight)];
  const stop = NAMES.filter((n) => n[0] === place)[0];
  return (
    `<svg viewBox="-24 0 1872 402" role="img" aria-label="${title}${stop ? `. ${stop[1]} er markert.` : ''}">` +
    `<defs><radialGradient id="kule" cx="${sunRight ? .68 : .32}" cy=".36" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/>` +
    '<stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient></defs>' +
    `${body}</svg>`
  );
}
