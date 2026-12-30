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

/** Omrisset og flagget følger med oppslaget i Atlas, så siden bare henter landet den viser. */
export interface Outlined {
  country?: Country;
  /** Landet det sammenlignes med. Uten denne er det Norge. */
  compare?: { name: string; country: Country };
  /** Flagget som data-adresse. Da kommer det alltid samtidig med teksten. */
  flag?: string;
}

/** Oppslaget slik det sendes til nettleseren. Kilder blir igjen i content/. */
export interface Entry extends Identity, Outlined {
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

/** Verdenskartet i Atlas, laget av tools/images/verden.py. */
export interface World {
  width: number;
  height: number;
  /** Alt land, som én SVG-sti. */
  land: string;
  /** Norge er alltid med, fordi de andre landene sammenlignes med det. */
  norway: Country;
}

export interface Country {
  /** Landet på verdenskartet. */
  map: string;
  /** Omrisset i kilometer, i flatetro projeksjon. Alle land har dermed samme målestokk. */
  shape: string;
  width: number;
  height: number;
}
