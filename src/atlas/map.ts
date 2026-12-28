import type { Outlined, World } from '../collections/types';

/** Verdenskartet står til venstre. Resten av bredden brukes til å sammenligne landet med Norge. */
const WORLD_HEIGHT = 388;
const COMPARE = { left: 1010, right: 1860, top: 58, bottom: 338 };
const GAP = 110;
const LARGEST_RING = 100;

/** Bredden et navn trenger under omrisset sitt. */
const nameWidth = (name: string): number => name.length * 23;

/** Uten omriss, når innholdet ikke lot seg hente, tegnes bare verdenskartet. */
export function atlasMapSvg(world: World, name: string, { country, compare }: Outlined): string {
  const zoom = WORLD_HEIGHT / world.height;
  const land = `<path class="world" d="${world.land}"/>`;
  const frame = (label: string, content: string): string => `<svg viewBox="0 0 1872 402" role="img" aria-label="${label}">${content}</svg>`;
  const placed = (content: string): string => `<g transform="translate(0 ${402 - WORLD_HEIGHT}) scale(${zoom.toFixed(4)})">${content}</g>`;
  if (!country) return frame('Verdenskart.', placed(land));
  const other = compare || { name: 'Norge', country: world.norway };
  const height = COMPARE.bottom - COMPARE.top;
  const scale = Math.min(
    height / Math.max(country.height, other.country.height),
    (COMPARE.right - COMPARE.left - GAP) / (country.width + other.country.width),
  );
  const items = [
    { ...country, name, style: 'country' },
    { ...other.country, name: other.name, style: 'country-norway' },
  ].map((c) => ({ ...c, slot: Math.max(c.width * scale, nameWidth(c.name)) }));
  let x = (COMPARE.left + COMPARE.right - items.reduce((sum, c) => sum + c.slot, GAP)) / 2;
  const middle = (COMPARE.left + COMPARE.right) / 2;

  const spot = around(country.map, world.width / 12);
  const radius = Math.round(Math.max(24, spot.r * zoom + 12));
  const out = [
    placed(`${land}<g class="country-current"><path class="country" d="${country.map}"/></g>`),
    // Et stort land er lett å se uten ring, og ringen ville gått ut over kartet.
    radius > LARGEST_RING ? '' : `<circle class="country-ring" cx="${(spot.x * zoom).toFixed(1)}" cy="${(402 - WORLD_HEIGHT + spot.y * zoom).toFixed(1)}" r="${radius}"/>`,
    `<text class="stop-light" x="${middle}" y="34">I samme målestokk</text>`,
  ];
  for (const c of items) {
    const center = x + c.slot / 2;
    const left = center - (c.width * scale) / 2;
    const top = COMPARE.bottom - c.height * scale;
    out.push(
      `<path class="${c.style}" d="${c.shape}" transform="translate(${left.toFixed(1)} ${top.toFixed(1)}) scale(${scale.toFixed(5)})"/>`,
      `<text class="stop-name" x="${center.toFixed(1)}" y="388">${c.name}</text>`,
    );
    x += c.slot + GAP;
  }
  return frame(`Verdenskart med ${name} markert, og ${name} ved siden av ${other.name} i samme målestokk.`, out.join(''));
}

/**
 * Midten av landet på verdenskartet, og hvor langt det er ut til kanten. Ringen gjør små land synlige på avstand.
 * Deler langt unna hovedlandet, som Fransk Guyana, blir farget, men ringen strekker seg ikke etter dem.
 */
function around(path: string, reach: number): { x: number; y: number; r: number } {
  const parts = path.split('M').filter(Boolean).map((part) => {
    const numbers = (part.match(/-?[\d.]+/g) ?? []).map(Number);
    const range = (axis: 0 | 1): [number, number] => {
      const values = numbers.filter((_, i) => i % 2 === axis);
      return [Math.min(...values), Math.max(...values)];
    };
    const [left, right] = range(0);
    const [top, bottom] = range(1);
    return { left, right, top, bottom, size: (right - left) * (bottom - top) };
  });
  const main = parts.reduce((a, b) => (b.size > a.size ? b : a));
  const near = parts.filter((p) => Math.max(main.left - p.right, p.left - main.right, main.top - p.bottom, p.top - main.bottom) < reach);
  const left = Math.min(...near.map((p) => p.left)), right = Math.max(...near.map((p) => p.right));
  const top = Math.min(...near.map((p) => p.top)), bottom = Math.max(...near.map((p) => p.bottom));
  return { x: (left + right) / 2, y: (top + bottom) / 2, r: Math.max(right - left, bottom - top) / 2 };
}
