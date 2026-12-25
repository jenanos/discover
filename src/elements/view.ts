import type { LoadedEntry } from './loader';
import { periodicTableSvg } from './periodicTable';
import type { Fact, TableElement } from './types';

const FADE = 280;
const SCENE_FADE = 900;

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Mangler #${id}`);
  return element;
}

export interface ElementsView {
  showItem(loaded: LoadedEntry): void;
  showFact(fact: Fact): void;
  showFallback(element: TableElement): void;
}

export function createView(table: readonly TableElement[], animate: () => boolean): ElementsView {
  const root = document.documentElement;
  const scenes = byId('scenes');
  const panel = byId('panel');
  const fact = byId('fact');
  const timers: Record<string, number | undefined> = {};

  /** Toner ut, bytter innhold og toner inn. Et nytt bytte avløser et som er i gang. */
  function swap(key: string, targets: HTMLElement[], change: () => void): void {
    window.clearTimeout(timers[key]);
    if (!animate()) {
      change();
      targets.forEach((t) => t.classList.remove('is-out'));
      return;
    }
    targets.forEach((t) => t.classList.add('is-out'));
    timers[key] = window.setTimeout(() => {
      change();
      targets.forEach((t) => t.classList.remove('is-out'));
    }, FADE);
  }

  function setFact(f: Fact | undefined): void {
    byId('fact-title').textContent = f ? f.title : '';
    byId('fact-text').textContent = f ? f.text : '';
  }

  function setIdentity(e: { name: string; symbol: string; number: number }): void {
    byId('name').textContent = e.name.charAt(0).toUpperCase() + e.name.slice(1);
    byId('symbol').textContent = e.symbol;
    byId('number').textContent = `Atomnummer ${e.number}`;
    byId('table').innerHTML = periodicTableSvg(table, e.number);
  }

  function setScene(image: HTMLImageElement | null): void {
    const old = Array.prototype.slice.call(scenes.children) as HTMLElement[];
    const scene = document.createElement('div');
    scene.className = 'scene';
    if (image) scene.appendChild(image);
    const remove = (): void => old.forEach((o) => o.parentNode && o.parentNode.removeChild(o));
    window.clearTimeout(timers['scene']);
    if (!animate() || old.length === 0) {
      scenes.appendChild(scene);
      remove();
      return;
    }
    scene.classList.add('is-out');
    scenes.appendChild(scene);
    void scene.offsetWidth; // tving fram startverdien, så overtoningen faktisk vises
    scene.classList.remove('is-out');
    timers['scene'] = window.setTimeout(remove, SCENE_FADE + 100);
  }

  function ready(): void {
    root.classList.add('is-ready');
  }

  return {
    showItem({ entry, image }) {
      // Et faktabytte som er i gang, må ikke skrive over det nye oppslaget.
      window.clearTimeout(timers['fact']);
      fact.classList.remove('is-out');
      root.setAttribute('data-item', entry.id);
      setScene(image);
      const change = (): void => {
        root.style.setProperty('--accent', entry.accent);
        root.style.setProperty('--bg', entry.background);
        setIdentity(entry);
        const list = byId('properties');
        list.innerHTML = '';
        entry.properties.forEach((p) => {
          const row = document.createElement('div');
          const term = document.createElement('dt');
          const value = document.createElement('dd');
          term.textContent = p.label;
          value.textContent = p.value;
          row.appendChild(term);
          row.appendChild(value);
          list.appendChild(row);
        });
        byId('caption-text').textContent = image ? entry.image.caption : '';
        byId('caption-credit').textContent = image ? entry.image.credit : '';
        setFact(entry.facts[0]);
      };
      if (root.classList.contains('is-ready')) swap('item', [panel, byId('foot')], change);
      else change();
      ready();
    },
    showFact(f) {
      swap('fact', [fact], () => setFact(f));
    },
    showFallback(element) {
      root.setAttribute('data-item', String(element.number));
      setIdentity(element);
      setFact(undefined);
      ready();
    },
  };
}
