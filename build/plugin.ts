import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { buildContent, type BuiltContent } from './content.ts';

const VIRTUAL = 'virtual:elements';
const TYPES: Record<string, string> = { json: 'application/json', webp: 'image/webp', txt: 'text/plain; charset=utf-8' };

/** Kontrollerer innholdet, legger det ved bygget og lager inngangssidene / og /elements/. */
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
      ? `export const manifest = ${JSON.stringify(content.manifest)};\nexport const table = ${JSON.stringify(content.table)};` : null,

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
        if (path === '/elements/') req.url = req.url!.replace('/elements/', '/');
        next();
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (ctx.server) return ctx.originalUrl?.startsWith('/elements/') ? html.replace('data-root="./"', 'data-root="../"') : html;
        // Vanlig skript med defer i stedet for modul, så også nettlesere uten moduler kan kjøre det.
        return html.replace(/<script type="module"[^>]*src=/, '<script defer src=').replace(/(<link rel="stylesheet") crossorigin/, '$1');
      },
    },
    renderChunk(code, chunk) {
      // Ett lukket skript uten import og eksport kan kjøres som vanlig skript.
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
        const nested = html.replace('data-root="./"', 'data-root="../"').replace(/(src|href)="\.\//g, '$1="../');
        if (nested === html || /type="module"/.test(html)) throw new Error('Inngangssiden har uventet form');
        this.emitFile({ type: 'asset', fileName: 'elements/index.html', source: nested });
      },
    },
  };
}
