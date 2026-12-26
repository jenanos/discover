import '@fontsource/marcellus/latin-400.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import './styles.css';
import { START_DATE } from './config';
import { parseDay } from './core/calendar';
import { sideAt } from './core/placement';
import { createPlayer } from './core/player';
import { parseSettings } from './core/settings';
import { contentFor, drawMap } from './collections/content';
import { loadEntry } from './collections/loader';
import { createView } from './collections/view';

const root = document.documentElement;
const { groups, items, version } = contentFor(root.getAttribute('data-page'));
const ids = items.map((item) => item.id);
const settings = parseSettings(window.location.search, ids);
if (!settings.motion) root.classList.add('no-motion');

const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const view = createView(drawMap, () => settings.motion && !(reduced && reduced.matches));

const side = (turn: number) => settings.side || sideAt(turn);

const player = createPlayer({
  groups,
  settings,
  startDay: parseDay(START_DATE),
  now: () => Date.now(),
  setTimer: (callback, ms) => window.setTimeout(callback, ms),
  clearTimer: (handle) => window.clearTimeout(handle),
  load: (id) => loadEntry(root.getAttribute('data-root') || './', items[ids.indexOf(id)]!),
  factCount: (loaded) => loaded.entry.facts.length,
  showItem: (loaded, turn) => view.showItem(loaded, side(turn)),
  showFact: (loaded, index) => view.showFact(loaded.entry.facts[index]!),
  showTurn: (loaded, turn) => view.showSide(loaded, side(turn)),
  showFallback: (id, turn) => view.showFallback(items[ids.indexOf(id)]!, side(turn)),
});

root.setAttribute('data-content-version', version);
player.tick();

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) player.tick();
});
window.addEventListener('pageshow', () => player.tick());
