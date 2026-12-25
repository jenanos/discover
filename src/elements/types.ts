export interface TableElement {
  number: number;
  symbol: string;
  name: string;
  period: number;
  /** null for lantanoider og aktinoider, som har egne rader. */
  group: number | null;
  series?: 'lantanoid' | 'aktinoid';
}

export interface Fact {
  title: string;
  text: string;
}

/** Oppslaget slik det sendes til nettleseren. Kilder blir igjen i content/. */
export interface ElementEntry {
  id: string;
  number: number;
  symbol: string;
  name: string;
  accent: string;
  background: string;
  properties: { label: string; value: string }[];
  image: { caption: string; credit: string };
  facts: Fact[];
}

export interface ManifestItem {
  id: string;
  data: string;
  image: string;
}

export interface Manifest {
  version: string;
  items: ManifestItem[];
}
