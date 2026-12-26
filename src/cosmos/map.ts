/**
 * Reisen fra sola og utover. Planetene står i riktig rekkefølge, men verken avstand eller størrelse
 * er i målestokk. Tallet under hvert navn er hvor lenge lyset er underveis fra sola.
 */
export interface Station {
  place: string;
  name: string;
  /** Lysets reisetid. Regnet ut fra middelavstandene i NASAs planettabell. */
  light: string;
  x: number;
  r: number;
  color: string;
}

const STEP = 190;
const LINE = 158;
const SUN = -70;

export const STATIONS: readonly Station[] = [
  { place: 'merkur', name: 'Merkur', light: '3 min', x: 0, r: 10, color: '#a39a92' },
  { place: 'venus', name: 'Venus', light: '6 min', x: 1, r: 17, color: '#dfb673' },
  { place: 'jorda', name: 'Jorda', light: '8 min', x: 2, r: 18, color: '#5b93cf' },
  { place: 'mars', name: 'Mars', light: '13 min', x: 3, r: 13, color: '#cf6d45' },
  { place: 'jupiter', name: 'Jupiter', light: '43 min', x: 4, r: 46, color: '#c9a27c' },
  { place: 'saturn', name: 'Saturn', light: '80 min', x: 5, r: 36, color: '#d8c08a' },
  { place: 'uranus', name: 'Uranus', light: '2 t 40 min', x: 6, r: 26, color: '#a5d6dc' },
  { place: 'neptun', name: 'Neptun', light: '4 timer', x: 7, r: 25, color: '#5f82dc' },
].map((s) => ({ ...s, x: 160 + s.x * STEP }));

const EARTH_X = 160 + 2 * STEP;
const MOON = { x: EARTH_X + 40, y: LINE - 46, r: 8 };
const ANDROMEDA_X = 1712;

/** Stedene et oppslag kan høre til. */
export const PLACES: readonly string[] = [...STATIONS.map((s) => s.place), 'månen', 'andromeda'];

function label(x: number, y: number, name: string, current: boolean): string {
  if (!current) return `<text class="stop-name" x="${x}" y="${y}">${name}</text>`;
  const width = name.length * 25 + 40;
  return (
    `<g class="stop-current"><rect x="${x - width / 2}" y="${y - 43}" width="${width}" height="58" rx="7"/>` +
    `<text x="${x}" y="${y}">${name}</text></g>`
  );
}

const halo = (x: number, y: number, r: number): string => `<circle class="stop-halo" cx="${x}" cy="${y}" r="${r + 13}"/>`;

/** Del av en sirkel med sentrum i sola, så banene brer seg utover som ringer i vann. */
function orbit(x: number): string {
  const radius = x - SUN;
  const half = Math.min(112, radius * 0.7);
  const dx = Math.sqrt(radius * radius - half * half);
  const px = (SUN + dx).toFixed(1);
  return `<path class="orbit" d="M${px} ${LINE - half}A${radius} ${radius} 0 0 1 ${px} ${LINE + half}"/>`;
}

/** Med sola til høyre går reisen mot venstre. Da er det plass til sola ytterst på begge sider av skjermen. */
export function cosmosMapSvg(place: string, sunRight = false): string {
  const at = (x: number): number => (sunRight ? 1824 - x : x);
  const flip = (paths: string[]): string => (sunRight ? `<g transform="translate(1824 0) scale(-1 1)">${paths.join('')}</g>` : paths.join(''));
  const out: string[] = [
    '<defs><radialGradient id="sol"><stop offset="0" stop-color="#fff3c9"/><stop offset=".62" stop-color="#ffcb5e"/>' +
      '<stop offset=".72" stop-color="#f39a2d" stop-opacity=".5"/><stop offset="1" stop-color="#f39a2d" stop-opacity="0"/></radialGradient>' +
      `<radialGradient id="kule" cx="${sunRight ? .68 : .32}" cy=".36" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/>` +
      '<stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>' +
      '<radialGradient id="galakse"><stop offset="0" stop-color="#fff4dc"/><stop offset=".25" stop-color="#d9c3b4" stop-opacity=".75"/>' +
      '<stop offset="1" stop-color="#8f8fc4" stop-opacity="0"/></radialGradient></defs>',
    `<circle cx="${at(SUN)}" cy="${LINE}" r="168" fill="url(#sol)"/>`,
    flip([...STATIONS.map((s) => orbit(s.x)), `<path class="orbit route" d="M${STATIONS[STATIONS.length - 1]!.x + 60} ${LINE}H${ANDROMEDA_X - 95}"/>`]),
  ];
  for (const station of STATIONS) {
    const s = { ...station, x: at(station.x) };
    const current = s.place === place;
    if (current) out.push(halo(s.x, LINE, s.place === 'saturn' ? s.r + 14 : s.r));
    // Den bakre delen av Saturns ringer tegnes før kula og den fremre etter.
    const ring = (sweep: number): string =>
      `<path d="M${s.x - 62} ${LINE + 9}A63 17 -8 0 ${sweep} ${s.x + 62} ${LINE - 9}" fill="none" stroke="#b9a274" stroke-width="7"/>`;
    if (s.place === 'saturn') out.push(ring(1));
    out.push(`<circle cx="${s.x}" cy="${LINE}" r="${s.r}" fill="${s.color}"/><circle cx="${s.x}" cy="${LINE}" r="${s.r}" fill="url(#kule)"/>`);
    if (s.place === 'saturn') out.push(ring(0));
    out.push(label(s.x, 326, s.name, current), `<text class="stop-light" x="${s.x}" y="390">${s.light}</text>`);
  }
  const moonX = at(MOON.x);
  const farX = at(ANDROMEDA_X);
  const moon = place === 'månen';
  if (moon) out.push(halo(moonX, MOON.y, MOON.r));
  out.push(`<circle cx="${moonX}" cy="${MOON.y}" r="${MOON.r}" fill="#cfccc4"/>`, label(at(MOON.x + 10), 60, 'Månen', moon));
  const far = place === 'andromeda';
  if (far) out.push(halo(farX, LINE, 62));
  out.push(
    `<ellipse cx="${farX}" cy="${LINE}" rx="84" ry="27" fill="url(#galakse)" transform="rotate(-28 ${farX} ${LINE})"/>`,
    `<text class="stop-light" x="${at(1520)}" y="36">Tallene viser hvor lenge sollyset er underveis</text>`,
    label(farX, 326, 'Andromeda', far),
    `<text class="stop-light" x="${farX}" y="390">2,5 mill. år</text>`,
  );
  const stop = [...STATIONS.map((s) => [s.place, s.name]), ['månen', 'Månen'], ['andromeda', 'Andromeda']].filter((s) => s[0] === place)[0];
  const text = `Kart fra sola og utover${stop ? `. ${stop[1]} er markert.` : ''}`;
  return `<svg viewBox="-24 0 1872 402" role="img" aria-label="${text}">${out.join('')}</svg>`;
}
