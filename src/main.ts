import '@fontsource/marcellus/latin-400.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import './styles.css';
import { START_DATE } from './config';
import { parseDay } from './core/calendar';
import { createPlayer } from './core/player';
import { parseSettings } from './core/settings';
import { collectionFor } from './collections/content';
import { loadEntry } from './collections/loader';
import { createView } from './collections/view';

const root = document.documentElement;
const { key, manifest, drawMap } = collectionFor(root.getAttribute('data-collection'));
const ids = manifest.items.map((item) => item.id);
const settings = parseSettings(window.location.search, ids);
if (!settings.motion) root.classList.add('no-motion');

const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const view = createView(drawMap, () => settings.motion && !(reduced && reduced.matches));

const player = createPlayer({
  ids,
  settings,
  startDay: parseDay(START_DATE),
  seed: key,
  now: () => Date.now(),
  setTimer: (callback, ms) => window.setTimeout(callback, ms),
  clearTimer: (handle) => window.clearTimeout(handle),
  load: (id) => loadEntry(root.getAttribute('data-root') || './', manifest.items[ids.indexOf(id)]!),
  factCount: (loaded) => loaded.entry.facts.length,
  showItem: (loaded) => view.showItem(loaded),
  showFact: (loaded, index) => view.showFact(loaded.entry.facts[index]!),
  showFallback: (id) => {
    view.showFallback(manifest.items[ids.indexOf(id)]!);
  },
});

root.setAttribute('data-content-version', manifest.version);
player.tick();

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) player.tick();
});
window.addEventListener('pageshow', () => player.tick());
