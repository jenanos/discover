/** Leser og kontrollerer innholdet i content/. Brukes av både bygget og `npm run validate`. */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { ElementEntry, Manifest, TableElement } from '../src/elements/types.ts';

export interface SourceEntry {
  id: string;
  number: number;
  status: 'published' | 'draft';
  accent: string;
  background: string;
  properties: { label: string; value: string; sources: string[] }[];
  image: { file: string; caption: string; credit: string };
  facts: { id: string; title: string; text: string; sources: string[]; note?: string }[];
}

interface Credit {
  subject: string; title: string; creator: string; display: string; license: string;
  licenseUrl?: string; sourceUrl?: string; sourceUrl2?: string; changes: string;
}

interface Source { title: string; publisher: string; url: string; year?: number; checked: string }

export interface RawContent {
  table: TableElement[];
  entries: { file: string; entry: SourceEntry }[];
  sources: Record<string, Source>;
  credits: Record<string, Credit>;
  /** Størrelse på bildefila i byte, eller null når den mangler. */
  imageSize(file: string): number | null;
}

export const RULES = { facts: 8, minWords: 20, maxWords: 45, maxTextLength: 265, maxTitleLength: 44, maxCaption: 90, maxImageBytes: 300_000 };

const read = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));

export function readContent(dir: string): RawContent {
  const folder = join(dir, 'elements');
  return {
    table: read(join(dir, 'periodic-table.json')) as TableElement[],
    sources: read(join(dir, 'sources.json')) as Record<string, Source>,
    credits: read(join(dir, 'credits.json')) as Record<string, Credit>,
    entries: readdirSync(folder).filter((f) => f.endsWith('.json')).sort()
      .map((file) => ({ file, entry: read(join(folder, file)) as SourceEntry })),
    imageSize: (file) => {
      const path = join(dir, 'images', file);
      return existsSync(path) ? statSync(path).size : null;
    },
  };
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function validate(c: RawContent): string[] {
  const errors: string[] = [];
  const unique = (values: (string | number)[], what: string): void => {
    values.forEach((v, i) => { if (values.indexOf(v) !== i) errors.push(`${what}: «${v}» finnes mer enn én gang`); });
  };

  if (c.table.length !== 118) errors.push(`periodic-table.json: ventet 118 ruter, fant ${c.table.length}`);
  c.table.forEach((e, i) => { if (e.number !== i + 1) errors.push(`periodic-table.json: rute ${i + 1} har atomnummer ${e.number}`); });
  unique(c.table.map((e) => e.symbol), 'periodic-table.json, symbol');
  unique(c.table.map((e) => e.name), 'periodic-table.json, navn');
  unique(c.table.map((e) => (e.series ? `${e.series} ${e.number}` : `periode ${e.period}, gruppe ${e.group}`)), 'periodic-table.json, plassering');

  for (const [key, s] of Object.entries(c.sources)) {
    if (!/^https:\/\//.test(s.url) || !s.title || !s.publisher || !s.checked) errors.push(`sources.json: ${key} er ufullstendig`);
  }
  for (const [key, k] of Object.entries(c.credits)) {
    if (!k.creator || !k.license || !k.display || !k.changes) errors.push(`credits.json: ${key} er ufullstendig`);
    if (k.license.startsWith('CC') && !(k.licenseUrl && k.sourceUrl)) errors.push(`credits.json: ${key} mangler lenke til lisens eller kilde`);
  }

  for (const { file, entry: e } of c.entries) {
    const fail = (message: string): void => { errors.push(`${file}: ${message}`); };
    if (e.status !== 'published' && e.status !== 'draft') fail('status må være «published» eller «draft»');
    if (e.id !== String(e.number)) fail('id skal være atomnummeret som tekst');
    if (!file.startsWith(`${String(e.number).padStart(3, '0')}-`)) fail('filnavnet skal begynne med atomnummeret i tre siffer');
    if (!c.table.some((t) => t.number === e.number)) fail('finnes ikke i periodesystemet');
    if (e.status === 'draft') continue;

    const hex = /^#[0-9a-f]{6}$/i;
    if (!hex.test(e.accent) || !hex.test(e.background)) fail('accent og background må være på formen #rrggbb');
    else if ((luminance(e.accent) + 0.05) / (luminance(e.background) + 0.05) < 7) fail('aksentfargen har for lav kontrast mot bakgrunnen');

    const cite = (keys: string[], where: string): void => {
      if (!keys?.length) fail(`${where} mangler kilde`);
      for (const k of keys ?? []) if (!Object.hasOwn(c.sources, k)) fail(`${where} viser til ukjent kilde «${k}»`);
    };
    if (e.properties.length < 3 || e.properties.length > 5) fail('skal ha 3–5 egenskaper');
    for (const p of e.properties) cite(p.sources, `egenskapen «${p.label}»`);

    const size = c.imageSize(e.image.file);
    if (size === null) fail(`bildet ${e.image.file} mangler i content/images`);
    else if (size > RULES.maxImageBytes) fail(`bildet er ${Math.round(size / 1000)} kB, grensen er ${RULES.maxImageBytes / 1000} kB`);
    if (!Object.hasOwn(c.credits, e.image.credit)) fail(`ukjent kreditering «${e.image.credit}»`);
    if (!e.image.caption || e.image.caption.length > RULES.maxCaption) fail(`bildeteksten må ha 1–${RULES.maxCaption} tegn`);

    if (e.facts.length < RULES.facts) fail(`har ${e.facts.length} faktatekster, trenger minst ${RULES.facts}`);
    for (const f of e.facts) {
      const words = f.text.split(/\s+/).length;
      if (words < RULES.minWords || words > RULES.maxWords) fail(`«${f.title}» har ${words} ord, skal ha ${RULES.minWords}–${RULES.maxWords}`);
      if (f.text.length > RULES.maxTextLength) fail(`«${f.title}» har ${f.text.length} tegn, grensen er ${RULES.maxTextLength}`);
      if (f.title.length > RULES.maxTitleLength) fail(`tittelen «${f.title}» er for lang`);
      cite(f.sources, `«${f.title}»`);
    }
    const visible = [...e.facts.flatMap((f) => [f.title, f.text]), ...e.properties.flatMap((p) => [p.label, p.value]), e.image.caption];
    for (const t of visible) {
      if (/\d\.\d/.test(t)) fail(`bruk desimalkomma: «${t}»`);
      if (/ {2}|^\s|\s$/.test(t)) fail(`overflødig mellomrom: «${t}»`);
    }
  }
  unique(c.entries.map((e) => e.entry.id), 'oppslag, id');
  unique(c.entries.flatMap((e) => e.entry.facts.map((f) => f.id)), 'faktatekst, id');
  unique(c.entries.flatMap((e) => e.entry.facts.map((f) => f.title)), 'faktatekst, tittel');
  if (!c.entries.some((e) => e.entry.status === 'published')) errors.push('ingen publiserte oppslag');
  return errors;
}

/** Binder de to siste ordene sammen, så et kort ord ikke blir stående alene på siste linje. */
const tie = (text: string): string => text.replace(/ (\S{1,13})$/, '\u00a0$1');

export interface BuiltContent {
  manifest: Manifest;
  table: TableElement[];
  /** Filer som skal følge med nettstedet. Nøkkelen er adressen relativt til roten. */
  files: Map<string, Buffer>;
}

const digest = (data: string | Buffer): string => createHash('sha256').update(data).digest('hex').slice(0, 10);

export function buildContent(dir: string): BuiltContent {
  const content = readContent(dir);
  const errors = validate(content);
  if (errors.length) throw new Error(`Innholdet har ${errors.length} feil:\n- ${errors.join('\n- ')}`);

  const files = new Map<string, Buffer>();
  const items = content.entries.filter((e) => e.entry.status === 'published')
    .sort((a, b) => a.entry.number - b.entry.number)
    .map(({ file, entry: e }) => {
      const element = content.table.find((t) => t.number === e.number)!;
      const slim: ElementEntry = {
        id: e.id, number: e.number, symbol: element.symbol, name: element.name, accent: e.accent, background: e.background,
        properties: e.properties.map(({ label, value }) => ({ label, value })),
        image: { caption: tie(e.image.caption), credit: content.credits[e.image.credit]!.display },
        facts: e.facts.map(({ title, text }) => ({ title: tie(title), text: tie(text) })),
      };
      const json = Buffer.from(JSON.stringify(slim));
      const picture = readFileSync(join(dir, 'images', e.image.file));
      const name = file.replace(/\.json$/, '');
      const data = `assets/${name}-${digest(json)}.json`;
      const image = `assets/${name}-${digest(picture)}.webp`;
      files.set(data, json);
      files.set(image, picture);
      return { id: e.id, data, image };
    });

  const credits = Object.values(content.credits).map((k) =>
    [k.subject, `  Tittel: ${k.title}`, `  Opphav: ${k.creator}`, `  Lisens: ${k.license}${k.licenseUrl ? ` (${k.licenseUrl})` : ''}`,
      ...(k.sourceUrl ? [`  Kilde: ${[k.sourceUrl, k.sourceUrl2].filter(Boolean).join(' og ')}`] : []), `  Endringer: ${k.changes}`].join('\n'));
  const fonts = 'Fonter: Marcellus (Astigmatic) og Source Sans 3 (Adobe). Begge har lisensen SIL Open Font License 1.1 (https://openfontlicense.org).';
  files.set('kreditering.txt', Buffer.from(`Kreditering for Discover\n\n${credits.join('\n\n')}\n\n${fonts}\n`));

  // SIL Open Font License krever at lisensteksten følger fontfilene.
  for (const font of ['marcellus', 'source-sans-3']) {
    files.set(`lisenser/${font}.txt`, readFileSync(join(dir, '..', 'node_modules', '@fontsource', font, 'LICENSE')));
  }

  return { manifest: { version: digest(JSON.stringify(items)), items }, table: content.table, files };
}
