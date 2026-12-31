/** Lager bildelista i KREDITERING.md av content/credits. Kjøres med `npm run kreditering`. */
import { readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { COLLECTIONS, readContent, type RawContent } from './content.ts';

const FILE = 'KREDITERING.md';
const START = '## Bilder\n';
const END = 'NASA og ESA har ikke godkjent';
/** Flere filer enn dette skrives som ett mønster. */
const MANY = 5;

const pathOf = (file: string): string => posix.join('content/images', file);

function fileList(files: string[]): string {
  if (files.length <= MANY) return files.map((f) => `\`${pathOf(f)}\``).join(', ');
  let same = files[0]!;
  while (!files.every((f) => f.startsWith(same))) same = same.slice(0, -1);
  return `${files.length} filer, \`${pathOf(same)}*.webp\``;
}

/** Bytter ut bildelista og lar resten av fila stå. */
export function withCredits(markdown: string, content: RawContent): string {
  const [start, end] = [markdown.indexOf(START), markdown.indexOf(END)];
  if (start < 0 || end < start) throw new Error(`${FILE} har uventet form`);
  const used: Record<string, string[]> = {};
  for (const key of COLLECTIONS) for (const { entry } of content.entries[key]) {
    if (entry.status === 'published') (used[entry.image.credit] ??= []).push(entry.image.file);
  }
  // Flaggene velges etter id og står ikke i oppslaget.
  for (const { entry } of content.entries.atlas) if (entry.status === 'published') {
    const own = `atlas-flagg-${entry.id}`;
    (used[content.credits[own] ? own : 'atlas-flagg'] ??= []).push(`../flagg/${entry.id}.webp`);
  }
  const blocks = Object.entries(content.credits).filter(([key]) => used[key]).map(([key, k]) => [
    `### ${k.subject}`, '',
    `- Fil: ${fileList(used[key]!)}`,
    `- Tittel: ${k.title}`,
    `- Opphav: ${k.creator}`,
    `- Lisens: ${k.licenseUrl ? `[${k.license}](${k.licenseUrl})` : k.license}`,
    ...(k.sourceUrl ? [`- Kilde: ${[k.sourceUrl, k.sourceUrl2].filter(Boolean).map((u) => `<${u}>`).join(', ')}`] : []),
    `- Endringer: ${k.changes}`, '', '',
  ].join('\n'));
  return `${markdown.slice(0, start)}${START}\n${blocks.join('')}${markdown.slice(end)}`;
}

if (process.argv[1]?.endsWith('credits.ts')) {
  writeFileSync(FILE, withCredits(readFileSync(FILE, 'utf8'), readContent('content')));
  console.log(`${FILE} er oppdatert.`);
}
