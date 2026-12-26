/**
 * Lager oppslagsfiler av en kort arbeidsfil, så faktatekstene kan skrives uten all JSON-en rundt.
 * node tools/innhold/lag.ts <arbeidsfil.json>          Se tools/innhold/README.md for formen.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { SourceEntry } from '../../build/content.ts';
import type { CollectionKey } from '../../src/collections/types.ts';

interface Short extends Omit<SourceEntry, 'properties' | 'image' | 'facts' | 'status'> {
  status?: SourceEntry['status'];
  properties: [label: string, value: string, sources: string[]][];
  image: [file: string, caption: string, credit: string];
  facts: [title: string, text: string, sources: string[], note?: string][];
  /** Starten på id-ene til faktaene når navnet er brukt i en annen samling, som titan og månen Titan. */
  factId?: string;
}
interface Batch { collection: CollectionKey; sources?: Record<string, { url: string }>; credits?: Record<string, object>; entries: Short[] }

const batch = JSON.parse(readFileSync(process.argv[2] ?? '', 'utf8')) as Batch;
const { collection, entries } = batch;
const write = (path: string, data: unknown): void => writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);

for (const kind of ['sources', 'credits'] as const) {
  const path = `content/${kind}/${collection}.json`;
  const all = JSON.parse(readFileSync(path, 'utf8')) as Record<string, object>;
  Object.assign(all, batch[kind]);
  write(path, kind === 'sources' ? Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1))) : all);
}

for (const { id, number, order, name, label, place, status = 'published', accent, background, properties, image, facts, factId } of entries) {
  const slug = name && number ? name.toLowerCase().replace(/[æå]/g, 'a').replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, '-') : id;
  const file = number ? `${String(number).padStart(3, '0')}-${slug}` : `${String(order).padStart(2, '0')}-${id}`;
  const entry: SourceEntry = {
    id, ...(number ? { number } : { order, name, label, place }), status, accent, background,
    properties: properties.map(([l, value, sources]) => ({ label: l, value, sources })),
    image: { file: image[0], caption: image[1], credit: image[2] },
    facts: facts.map(([title, text, sources, note], i) => ({ id: `${factId ?? slug}-${i + 1}`, title, text, sources, ...(note ? { note } : {}) })),
  };
  const path = `content/${collection}/${file}.json`;
  console.log(existsSync(path) ? 'erstattet' : 'laget', path);
  write(path, entry);
}
