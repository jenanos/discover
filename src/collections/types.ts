export type CollectionKey = 'elements' | 'cosmos' | 'atlas';

export interface Fact {
  title: string;
  text: string;
}

/** Det som trengs for å presentere et oppslag før innholdet er hentet, eller når det ikke lar seg hente. */
export interface Identity {
  id: string;
  collection: CollectionKey;
  name: string;
  /** Kjemisk symbol, eller tom streng. */
  symbol: string;
  label: string;
  /** Hvor oppslaget hører hjemme på samlingens kart. */
  place: string;
}

/** Oppslaget slik det sendes til nettleseren. Kilder blir igjen i content/. */
export interface Entry extends Identity {
  accent: string;
  background: string;
  properties: { label: string; value: string }[];
  image: { caption: string; credit: string };
  facts: Fact[];
}

export interface ManifestItem extends Identity {
  data: string;
  image: string;
}

export interface Manifest {
  version: string;
  items: ManifestItem[];
}

export interface TableElement {
  number: number;
  symbol: string;
  name: string;
  period: number;
  /** null for lantanoider og aktinoider, som har egne rader. */
  group: number | null;
  series?: 'lantanoid' | 'aktinoid';
}

/** Verdenskartet og omrissene i Atlas, laget av tools/images/verden.py. */
export interface World {
  width: number;
  height: number;
  /** Alt land, som én SVG-sti. */
  land: string;
  countries: Record<string, Country>;
}

export interface Country {
  /** Landet på verdenskartet. */
  map: string;
  /** Omrisset i kilometer, i flatetro projeksjon. Alle land har dermed samme målestokk. */
  shape: string;
  width: number;
  height: number;
}
