import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import type { CollectionKey } from '../src/collections/types.ts';
import { buildContent, COLLECTIONS, type BuiltContent } from './content.ts';

/** Chromecasten skal lese skriptet før noe vises. Lista over oppslag vokser, resten skal ikke gjøre det. */
const MAX_SCRIPT = 200_000;
const VIRTUAL = 'virtual:content';
const DEFAULT = 'data-root="./" data-page="alle"';

const FRONT = {
  title: 'Discover: forsiden',
  description: 'Grunnstoffer, verdensrommet og land, med et nytt oppslag hvert tiende minutt. En illustrert faktabok for TV.',
};

/** Forsiden veksler mellom samlingene. De andre sidene er samme mal med bare sin egen, én mappe ned. */
const PAGES: Record<CollectionKey, { title: string; description: string }> = {
  elements: { title: 'Discover: Elements', description: 'Et nytt grunnstoff hvert tiende minutt. En illustrert faktabok for TV.' },
  cosmos: { title: 'Discover: Cosmos', description: 'Et nytt sted i verdensrommet hvert tiende minutt. En illustrert faktabok for TV.' },
  atlas: { title: 'Discover: Atlas', description: 'Et nytt land hvert tiende minutt. En illustrert faktabok for TV.' },
};

function pageFor(key: CollectionKey, html: string): string {
  const page = html.replace(DEFAULT, `data-root="../" data-page="${key}"`)
    .split(FRONT.title).join(PAGES[key].title)
    .split(FRONT.description).join(PAGES[key].description);
  if (!page.includes(`data-page="${key}"`) || !page.includes(PAGES[key].title) || !page.includes(PAGES[key].description)) {
    throw new Error('Inngangssiden har uventet form');
  }
  return page;
}

const collectionIn = (path: string | undefined): CollectionKey | undefined => COLLECTIONS.find((key) => path?.startsWith(`/${key}/`));

const TYPES: Record<string, string> = { json: 'application/json', webp: 'image/webp', txt: 'text/plain; charset=utf-8' };

/** Kontrollerer innholdet, legger det ved bygget og lager inngangssidene /, /elements/, /cosmos/ og /atlas/. */
export function discover(contentDir: string): Plugin {
  const dir = resolve(contentDir);
  let content: BuiltContent;
  return {
    name: 'discover',
    buildStart() {
      content = buildContent(dir);
    },
    resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : null),
    load: (id) => id === `\0${VIRTUAL}`
      ? `export const manifests = ${JSON.stringify(content.manifests)};\nexport const table = ${JSON.stringify(content.table)};\nexport const world = ${JSON.stringify(content.world)};` : null,

    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('all', (_event, path) => {
        if (!path.startsWith(dir)) return;
        try {
          content = buildContent(dir);
          const module = server.moduleGraph.getModuleById(`\0${VIRTUAL}`);
          if (module) server.moduleGraph.invalidateModule(module);
          server.ws.send({ type: 'full-reload' });
        } catch (error) {
          server.config.logger.error(String(error));
        }
      });
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0]!;
        const file = content.files.get(path.slice(1));
        if (file) {
          res.setHeader('Content-Type', TYPES[path.split('.').pop()!] ?? 'application/octet-stream');
          res.end(file);
          return;
        }
        const key = collectionIn(path);
        if (key && path === `/${key}/`) req.url = req.url!.replace(`/${key}/`, '/');
        next();
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const key = collectionIn(ctx.originalUrl);
        if (ctx.server) return key ? pageFor(key, html) : html;
        // Vanlig skript med defer i stedet for modul, så også nettlesere uten moduler kan kjøre det.
        return html.replace(/<script type="module"[^>]*src=/, '<script defer src=').replace(/(<link rel="stylesheet") crossorigin/, '$1');
      },
    },
    renderChunk(code, chunk) {
      // Ett lukket skript uten import og eksport kan kjøres som vanlig skript.
      if (code.length > MAX_SCRIPT) throw new Error(`Skriptet er ${Math.round(code.length / 1000)} kB, grensen er ${MAX_SCRIPT / 1000} kB. Innhold skal ligge i oppslagets egen fil.`);
      if (chunk.imports.length || chunk.exports.length || chunk.dynamicImports.length) throw new Error('Bygget skal bestå av ett enkelt skript');
      return { code: `(function(){"use strict";\n${code}})();\n`, map: null };
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        for (const [fileName, source] of content.files) this.emitFile({ type: 'asset', fileName, source });
        const page = bundle['index.html'];
        if (page?.type !== 'asset') throw new Error('Fant ikke index.html i bygget');
        const html = String(page.source);
        const nested = html.replace(/(src|href)="\.\//g, '$1="../');
        if (nested === html || /type="module"/.test(html)) throw new Error('Inngangssiden har uventet form');
        for (const key of COLLECTIONS) this.emitFile({ type: 'asset', fileName: `${key}/index.html`, source: pageFor(key, nested) });
      },
    },
  };
}
