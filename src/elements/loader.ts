import type { ElementEntry, ManifestItem } from './types';

export interface LoadedEntry {
  entry: ElementEntry;
  /** null når bildet ikke lot seg laste. Resten av visningen skal fungere likevel. */
  image: HTMLImageElement | null;
}

const DATA_TIMEOUT = 15_000;
const IMAGE_TIMEOUT = 20_000;

function timeout(ms: number): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('Tidsavbrudd')), ms));
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  const image = new Image();
  const ready = new Promise<HTMLImageElement | null>((resolve) => {
    image.onload = () => {
      // decode() mangler i eldre nettlesere. Da er onload godt nok.
      if (typeof image.decode === 'function') image.decode().then(() => resolve(image), () => resolve(image));
      else resolve(image);
    };
    image.onerror = () => resolve(null);
  });
  image.alt = '';
  image.src = url;
  return Promise.race([ready, timeout(IMAGE_TIMEOUT)]).catch(() => null);
}

export function loadEntry(root: string, item: ManifestItem): Promise<LoadedEntry> {
  const data = fetch(root + item.data).then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json() as Promise<ElementEntry>;
  });
  return Promise.all([Promise.race([data, timeout(DATA_TIMEOUT)]), loadImage(root + item.image)]).then(
    ([entry, image]) => ({ entry, image }),
  );
}
