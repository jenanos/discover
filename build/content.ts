/** Leser og kontrollerer innholdet i content/. Brukes av både bygget og `npm run validate`. */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { CollectionKey, Country, Entry, Manifest, Outlined, TableElement, World } from '../src/collections/types.ts';
import { PLACES } from '../src/cosmos/map.ts';
import { aroundTheWorld, centreOf } from './order.ts';

export const COLLECTIONS: readonly CollectionKey[] = ['elements', 'cosmos', 'atlas'];

export interface SourceEntry {
  id: string;
  /** Elements: atomnummeret. Navn og symbol hentes fra periodesystemet. */
  number?: number;
  /** Cosmos og Atlas: plassen i rekkefølgen (i Atlas bare et løpenummer, se order.ts), navnet, linja under navnet og stedet på kartet. */
  order?: number;
  name?: string;
  label?: string;
  place?: string;
  /** Atlas: stedet landet sammenlignes med. Uten denne er det Norge. */
  compare?: { place: string; name: string };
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
  world: Omit<World, 'norway'>;
  /** Omrissene i Atlas, ett per fil i content/land. */
  countries: Record<string, Country>;
  entries: Record<CollectionKey, { file: string; entry: SourceEntry }[]>;
  sources: Record<string, Source>;
  credits: Record<string, Credit>;
  /** Nøkler som finnes i mer enn én fil i sources/ eller credits/. */
  duplicates: string[];
  /** Størrelse på bildefila i byte, eller null når den mangler. */
  imageSize(file: string): number | null;
  /** Størrelsen på flagget til et land i Atlas, eller null når det mangler. */
  flagSize(id: string): number | null;
}

export const RULES = { facts: 8, factsSuperheavy: 5, factsAtlas: 20, minWords: 20, maxWords: 45, maxTextLength: 265, maxTitleLength: 44, maxCaption: 90, maxImageBytes: 300_000, maxFlagBytes: 30_000 };

const read = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const jsonIn = (dir: string): string[] => readdirSync(dir).filter((f) => f.endsWith('.json')).sort();

/** Slår sammen alle filene i en mappe. Oppdelingen er bare for at flere skal kunne jobbe samtidig. */
function merged<T>(dir: string, duplicates: string[]): Record<string, T> {
  const all: Record<string, T> = {};
  for (const file of jsonIn(dir)) for (const [key, value] of Object.entries(read(join(dir, file)) as Record<string, T>)) {
    if (Object.hasOwn(all, key)) duplicates.push(key);
    all[key] = value;
  }
  return all;
}

const flagPath = (dir: string, id: string): string => join(dir, 'flagg', `${id}.webp`);

export function readContent(dir: string): RawContent {
  const entriesIn = (key: CollectionKey): { file: string; entry: SourceEntry }[] =>
    jsonIn(join(dir, key))
      .map((file) => ({ file, entry: read(join(dir, key, file)) as SourceEntry }));
  const duplicates: string[] = [];
  const sizeOf = (path: string): number | null => (existsSync(path) ? statSync(path).size : null);
  return {
    table: read(join(dir, 'periodic-table.json')) as TableElement[],
    world: read(join(dir, 'world.json')) as RawContent['world'],
    countries: Object.fromEntries(jsonIn(join(dir, 'land')).map((f) => [f.replace(/\.json$/, ''), read(join(dir, 'land', f)) as Country])),
    sources: merged<Source>(join(dir, 'sources'), duplicates),
    credits: merged<Credit>(join(dir, 'credits'), duplicates),
    duplicates,
    entries: { elements: entriesIn('elements'), cosmos: entriesIn('cosmos'), atlas: entriesIn('atlas') },
    imageSize: (file) => sizeOf(join(dir, 'images', file)),
    flagSize: (id) => sizeOf(flagPath(dir, id)),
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

  for (const key of c.duplicates) errors.push(`sources/ eller credits/: «${key}» finnes i mer enn én fil`);
  for (const [key, s] of Object.entries(c.sources)) {
    if (!/^https:\/\//.test(s.url) || !s.title || !s.publisher || !s.checked) errors.push(`sources/: ${key} er ufullstendig`);
  }
  for (const [key, k] of Object.entries(c.credits)) {
    if (!k.creator || !k.license || !k.display || !k.changes) errors.push(`credits/: ${key} er ufullstendig`);
    if (k.license.startsWith('CC') && !(k.licenseUrl && k.sourceUrl)) errors.push(`credits/: ${key} mangler lenke til lisens eller kilde`);
  }

  const all = COLLECTIONS.flatMap((key) => c.entries[key].map((e) => ({ key, ...e })));
  for (const { key, file, entry: e } of all) {
    const fail = (message: string): void => { errors.push(`${key}/${file}: ${message}`); };
    if (e.status !== 'published' && e.status !== 'draft') fail('status må være «published» eller «draft»');
    if (key === 'elements') {
      if (e.id !== String(e.number)) fail('id skal være atomnummeret som tekst');
      if (!file.startsWith(`${String(e.number).padStart(3, '0')}-`)) fail('filnavnet skal begynne med atomnummeret i tre siffer');
      if (!c.table.some((t) => t.number === e.number)) fail('finnes ikke i periodesystemet');
    } else {
      if (!/^[a-z0-9-]+$/.test(e.id)) fail('id skal bare ha små bokstaver a–z, tall og bindestrek');
      if (!Number.isInteger(e.order) || file !== `${String(e.order).padStart(2, '0')}-${e.id}.json`) fail('filnavnet skal være order i to siffer, bindestrek og id');
      if (!e.name || !e.label) fail('mangler name eller label');
      if (key === 'cosmos' && !PLACES.includes(e.place ?? '')) fail(`place må være ett av stedene på kartet: ${PLACES.join(', ')}`);
      if (key === 'atlas' && !Object.hasOwn(c.countries, e.place ?? '')) fail(`place må være en fil i content/land, men «${e.place}» finnes ikke`);
      if (e.compare && !Object.hasOwn(c.countries, e.compare.place)) fail(`compare må være en fil i content/land, men «${e.compare.place}» finnes ikke`);
      if (key === 'atlas' && (e.compare?.place ?? 'norge') === e.place) fail('et land kan ikke sammenlignes med seg selv, så legg til compare');
    }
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
    if (key === 'atlas') {
      const flag = c.flagSize(e.id);
      if (flag === null) fail(`flagget ${e.id}.webp mangler i content/flagg, se tools/images/flagg.mjs`);
      else if (flag > RULES.maxFlagBytes) fail(`flagget er ${Math.round(flag / 1000)} kB, grensen er ${RULES.maxFlagBytes / 1000} kB`);
    }
    if (!Object.hasOwn(c.credits, e.image.credit)) fail(`ukjent kreditering «${e.image.credit}»`);
    if (!e.image.caption || e.image.caption.length > RULES.maxCaption) fail(`bildeteksten må ha 1–${RULES.maxCaption} tegn`);

    // Grunnstoffene fra 104 finnes bare i laboratorier, noen få atomer om gangen. Heller få fakta enn fyll.
    // Et land står i ti minutter med ny tekst hvert halve minutt, så 20 fakta gir ingen gjentakelser.
    const least = key === 'atlas' ? RULES.factsAtlas : (e.number ?? 0) >= 104 ? RULES.factsSuperheavy : RULES.facts;
    if (e.facts.length < least) fail(`har ${e.facts.length} faktatekster, trenger minst ${least}`);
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
  // Forsiden finner oppslag fra alle samlingene med ?id=, så id må være unik på tvers.
  unique(all.map((e) => e.entry.id), 'oppslag, id');
  unique(all.map((e) => `${e.key} ${e.entry.number ?? e.entry.order}`), 'oppslag, plass i rekkefølgen');
  unique(all.flatMap((e) => e.entry.facts.map((f) => f.id)), 'faktatekst, id');
  unique(all.flatMap((e) => e.entry.facts.map((f) => f.title)), 'faktatekst, tittel');
  for (const key of COLLECTIONS) if (!c.entries[key].some((e) => e.entry.status === 'published')) errors.push(`${key}: ingen publiserte oppslag`);
  return errors;
}

/** Holder tall som 12 756 samlet, og binder de to siste ordene sammen så et kort ord ikke blir stående alene på siste linje. */
const tie = (text: string): string => text.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/ (\S{1,13})$/, '\u00a0$1');

export interface BuiltContent {
  manifests: Record<CollectionKey, Manifest>;
  table: TableElement[];
  world: World;
  /** Filer som skal følge med nettstedet. Nøkkelen er adressen relativt til roten. */
  files: Map<string, Buffer>;
}

const digest = (data: string | Buffer): string => createHash('sha256').update(data).digest('hex').slice(0, 10);

export function buildContent(dir: string): BuiltContent {
  const content = readContent(dir);
  const errors = validate(content);
  if (errors.length) throw new Error(`Innholdet har ${errors.length} feil:\n- ${errors.join('\n- ')}`);

  /** Omrisset sendes med landet, for alle omrissene i skriptet ville blitt over 1 MB. */
  const outlineOf = (e: SourceEntry): Outlined => {
    const country = content.countries[e.place ?? ''];
    if (!country) return {};
    return e.compare ? { country, compare: { name: e.compare.name, country: content.countries[e.compare.place]! } } : { country };
  };
  const files = new Map<string, Buffer>();
  const manifestOf = (key: CollectionKey): Manifest => {
    const numbered = content.entries[key].filter((e) => e.entry.status === 'published')
      .sort((a, b) => (a.entry.number ?? a.entry.order ?? 0) - (b.entry.number ?? b.entry.order ?? 0));
    // Landene er nummerert region for region. På skjermen skal de hoppe rundt i verden.
    const items = (key === 'atlas' ? aroundTheWorld(numbered, (e) => centreOf(content.countries[e.entry.place!]!)) : numbered)
      .map(({ file, entry: e }) => {
        const element = content.table.find((t) => t.number === e.number);
        const identity = element
          ? { id: e.id, collection: key, name: element.name.charAt(0).toUpperCase() + element.name.slice(1), symbol: element.symbol, label: `Atomnummer ${element.number}`, place: e.id }
          : { id: e.id, collection: key, name: e.name!, symbol: '', label: e.label!, place: e.place! };
        const slim: Entry = {
          ...identity, accent: e.accent, background: e.background,
          properties: e.properties.map(({ label, value }) => ({ label, value })),
          image: { caption: tie(e.image.caption), credit: content.credits[e.image.credit]!.display },
          facts: e.facts.map(({ title, text }) => ({ title: tie(title), text: tie(text) })),
          ...(key === 'atlas' ? { ...outlineOf(e), flag: `data:image/webp;base64,${readFileSync(flagPath(dir, e.id), 'base64')}` } : {}),
        };
        const json = Buffer.from(JSON.stringify(slim));
        const picture = readFileSync(join(dir, 'images', e.image.file));
        const name = file.replace(/\.json$/, '');
        const data = `assets/${name}-${digest(json)}.json`;
        const image = `assets/${name}-${digest(picture)}.webp`;
        files.set(data, json);
        files.set(image, picture);
        return { ...identity, data, image };
      });
    return { version: digest(JSON.stringify(items)), items };
  };
  const manifests = { elements: manifestOf('elements'), cosmos: manifestOf('cosmos'), atlas: manifestOf('atlas') };

  const credits = Object.values(content.credits).map((k) =>
    [k.subject, `  Tittel: ${k.title}`, `  Opphav: ${k.creator}`, `  Lisens: ${k.license}${k.licenseUrl ? ` (${k.licenseUrl})` : ''}`,
      ...(k.sourceUrl ? [`  Kilde: ${[k.sourceUrl, k.sourceUrl2].filter(Boolean).join(' og ')}`] : []), `  Endringer: ${k.changes}`].join('\n'));
  const fonts = 'Fonter: Marcellus (Astigmatic) og Source Sans 3 (Adobe). Begge har lisensen SIL Open Font License 1.1 (https://openfontlicense.org).';
  files.set('kreditering.txt', Buffer.from(`Kreditering for Discover\n\n${credits.join('\n\n')}\n\n${fonts}\n`));

  // SIL Open Font License krever at lisensteksten følger fontfilene.
  for (const font of ['marcellus', 'source-sans-3']) {
    files.set(`lisenser/${font}.txt`, readFileSync(join(dir, '..', 'node_modules', '@fontsource', font, 'LICENSE')));
  }

  // Det samme gjelder MIT-lisensen til flagg som bygger på flag-icons.
  files.set('lisenser/flag-icons.txt', readFileSync(join(dir, '..', 'tools', 'images', 'flagg', 'LICENSE-flag-icons.txt')));

  return { manifests, table: content.table, world: { ...content.world, norway: content.countries['norge']! }, files };
}
