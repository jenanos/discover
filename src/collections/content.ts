import * as generated from 'virtual:content';
import { atlasMapSvg } from '../atlas/map';
import type { Side } from '../core/placement';
import type { Group } from '../core/selection';
import { cosmosMapSvg } from '../cosmos/map';
import { periodicTableSvg } from '../elements/periodicTable';
import type { CollectionKey, Identity, Manifest, ManifestItem, Outlined, TableElement, World } from './types';

const manifests = generated.manifests as Record<CollectionKey, Manifest>;
const table = generated.table as TableElement[];
const world = generated.world as World;

export interface Page {
  /** Samlingene siden viser, i den rekkefølgen de bytter på. */
  groups: Group[];
  /** Alle publiserte oppslag på siden. */
  items: ManifestItem[];
  version: string;
}

/** Forsiden viser alle samlingene. De andre sidene viser sin egen. */
export function contentFor(page: string | null): Page {
  const all: CollectionKey[] = ['elements', 'cosmos', 'atlas'];
  const own = all.filter((key) => key === page);
  const keys = own.length ? own : all;
  return {
    groups: keys.map((key) => ({ key, ids: manifests[key].items.map((item) => item.id) })),
    items: keys.reduce<ManifestItem[]>((list, key) => list.concat(manifests[key].items), []),
    version: keys.map((key) => manifests[key].version).join('-'),
  };
}

/** Tegner kartet til samlingen oppslaget hører til, med stedet markert. */
export function drawMap(entry: Identity & Outlined, side: Side): string {
  switch (entry.collection) {
    case 'cosmos': return cosmosMapSvg(entry.place, side === 'right');
    case 'atlas': return atlasMapSvg(world, entry.name, entry);
    default: return periodicTableSvg(table, Number(entry.place));
  }
}
