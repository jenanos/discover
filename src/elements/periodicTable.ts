import type { TableElement } from '../collections/types';

const CELL_W = 100;
const CELL_H = 58;
const SERIES_GAP = 22;
const PAD = 4;

export interface Position {
  x: number;
  y: number;
}

/** Plassering i rutenettet. Lantanoider og aktinoider står under gruppe 3–17 i egne rader. */
export function positionOf(e: TableElement): Position {
  if (e.series) {
    const first = e.series === 'lantanoid' ? 57 : 89;
    return { x: (2 + e.number - first) * CELL_W, y: 7 * CELL_H + SERIES_GAP + (e.series === 'lantanoid' ? 0 : CELL_H) };
  }
  return { x: ((e.group || 1) - 1) * CELL_W, y: (e.period - 1) * CELL_H };
}

function cell(p: Position, label: string, className: string): string {
  return (
    `<g class="${className}"><rect x="${p.x + PAD}" y="${p.y + PAD}" width="${CELL_W - 2 * PAD}" height="${CELL_H - 2 * PAD}" rx="5"/>` +
    `<text x="${p.x + CELL_W / 2}" y="${p.y + CELL_H / 2 + 12}">${label}</text></g>`
  );
}

/** Hele periodesystemet som SVG, med dagens stoff og gruppen det hører til markert. */
export function periodicTableSvg(table: readonly TableElement[], current: number): string {
  const active = table.filter((e) => e.number === current)[0];
  const cells = table.map((e) => {
    const sameGroup = active && active.group !== null && active.group === e.group;
    return cell(positionOf(e), e.symbol, sameGroup ? 'cell cell-group' : 'cell');
  });
  cells.push(cell({ x: 2 * CELL_W, y: 5 * CELL_H }, '57–71', 'cell cell-range'));
  cells.push(cell({ x: 2 * CELL_W, y: 6 * CELL_H }, '89–103', 'cell cell-range'));
  if (active) {
    const p = positionOf(active);
    const cx = p.x + CELL_W / 2;
    const cy = p.y + CELL_H / 2;
    // Tegnes sist og litt større, så ruta er synlig fra sofaen.
    cells.push(`<g transform="translate(${cx} ${cy}) scale(1.3) translate(${-cx} ${-cy})">${cell(p, active.symbol, 'cell cell-current')}</g>`);
  }
  const height = 9 * CELL_H + SERIES_GAP;
  const label = active ? `Periodesystemet. ${active.symbol} er markert.` : 'Periodesystemet';
  return `<svg viewBox="-24 -14 ${18 * CELL_W + 48} ${height + 28}" role="img" aria-label="${label}">${cells.join('')}</svg>`;
}
