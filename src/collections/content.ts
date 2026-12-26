import * as generated from 'virtual:content';
import { cosmosMapSvg } from '../cosmos/map';
import { periodicTableSvg } from '../elements/periodicTable';
import type { CollectionKey, Manifest, TableElement } from './types';

export interface Collection {
  key: CollectionKey;
  /** Publiserte oppslag i den rekkefølgen de vises. */
  manifest: Manifest;
  /** Tegner samlingens kart som SVG, med ett sted markert. */
  drawMap(place: string): string;
}

const manifests = generated.manifests as Record<CollectionKey, Manifest>;
const table = generated.table as TableElement[];

export function collectionFor(key: string | null): Collection {
  if (key === 'cosmos') return { key, manifest: manifests.cosmos, drawMap: cosmosMapSvg };
  return { key: 'elements', manifest: manifests.elements, drawMap: (place) => periodicTableSvg(table, Number(place)) };
}
