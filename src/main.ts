import '@fontsource/marcellus/latin-400.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import './styles.css';
import { START_DATE } from './config';
import { parseDay } from './core/calendar';
import { createPlayer } from './core/player';
import { parseSettings } from './core/settings';
import { manifest, table } from './elements/content';
import { loadEntry } from './elements/loader';
import { createView } from './elements/view';

const root = document.documentElement;
const ids = manifest.items.map((item) => item.id);
const settings = parseSettings(window.location.search, ids);
if (!settings.motion) root.classList.add('no-motion');

const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const view = createView(table, () => settings.motion && !(reduced && reduced.matches));

const player = createPlayer({
  ids,
  settings,
  startDay: parseDay(START_DATE),
  seed: 'elements',
  now: () => Date.now(),
  setTimer: (callback, ms) => window.setTimeout(callback, ms),
  clearTimer: (handle) => window.clearTimeout(handle),
  load: (id) => loadEntry(root.getAttribute('data-root') || './', manifest.items[ids.indexOf(id)]!),
  factCount: (loaded) => loaded.entry.facts.length,
  showItem: (loaded) => view.showItem(loaded),
  showFact: (loaded, index) => view.showFact(loaded.entry.facts[index]!),
  showFallback: (id) => {
    const element = table.filter((e) => String(e.number) === id)[0];
    if (element) view.showFallback(element);
  },
});

root.setAttribute('data-content-version', manifest.version);
player.tick();

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) player.tick();
});
window.addEventListener('pageshow', () => player.tick());
