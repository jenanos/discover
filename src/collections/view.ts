import { nudgeAt, type Side } from '../core/placement';
import type { LoadedEntry } from './loader';
import type { Fact, Identity, Outlined } from './types';

const FADE = 280;
/** Faktateksten tones roligere enn resten. Må være lik varigheten til .fact.is-out i styles.css. */
const FACT_FADE = 500;
const SCENE_FADE = 900;

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Mangler #${id}`);
  return element;
}

export interface View {
  showItem(loaded: LoadedEntry, side: Side): void;
  showFact(fact: Fact): void;
  /** Flytter oppslaget som vises, til den andre siden. */
  showSide(loaded: LoadedEntry, side: Side): void;
  showFallback(identity: Identity, side: Side): void;
}

export function createView(drawMap: (entry: Identity & Outlined, side: Side) => string, animate: () => boolean): View {
  const root = document.documentElement;
  const scenes = byId('scenes');
  const panel = byId('panel');
  const fact = byId('fact');
  const timers: Record<string, number | undefined> = {};

  let changes = 0;

  /** Flytter alt én piksel ved nytt oppslag eller sidebytte, mens teksten er borte. Aldri ved faktabytte, for da synes hoppet. */
  function nudge(): void {
    const { x, y } = nudgeAt(changes++, parseFloat(getComputedStyle(root).fontSize));
    root.style.setProperty('--nudge-x', `${x}px`);
    root.style.setProperty('--nudge-y', `${y}px`);
  }

  /** Toner ut, bytter innhold og toner inn. Et nytt bytte avløser et som er i gang. */
  function swap(key: string, targets: HTMLElement[], change: () => void, fade = FADE): void {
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
    }, fade);
  }

  function setFact(f: Fact | undefined): void {
    byId('fact-title').textContent = f ? f.title : '';
    byId('fact-text').textContent = f ? f.text : '';
  }

  function setIdentity(e: Identity & Outlined, side: Side): void {
    // Plasseringen av kart og bildetekst følger samlingen, og på forsiden skifter den underveis.
    root.setAttribute('data-collection', e.collection);
    root.setAttribute('data-side', side);
    byId('name').textContent = e.name;
    byId('name').classList.toggle('is-long', e.name.length > 9);
    byId('name').classList.toggle('is-longer', e.name.length > 11);
    byId('symbol').textContent = e.symbol;
    byId('label').textContent = e.label;
    if (e.flag) byId('flag').setAttribute('src', e.flag);
    else byId('flag').removeAttribute('src');
    byId('map').innerHTML = drawMap(e, side);
  }

  function setScene(image: HTMLImageElement | null, background: string, side: Side): void {
    const old = Array.prototype.slice.call(scenes.children) as HTMLElement[];
    const scene = document.createElement('div');
    // Laget har sin egen plass og farge, så det gamle står i ro mens det nye tones inn.
    scene.className = `scene scene-${side}`;
    scene.style.color = background;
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
    old.forEach((o) => o.classList.add('is-out'));
    scene.classList.remove('is-out');
    timers['scene'] = window.setTimeout(remove, FADE + SCENE_FADE + 100);
  }

  function ready(): void {
    root.classList.add('is-ready');
  }

  return {
    showItem({ entry, image }, side) {
      // Et faktabytte som er i gang, må ikke skrive over det nye oppslaget.
      window.clearTimeout(timers['fact']);
      fact.classList.remove('is-out');
      root.setAttribute('data-item', entry.id);
      setScene(image, entry.background, side);
      const change = (): void => {
        root.style.setProperty('--accent', entry.accent);
        root.style.setProperty('--bg', entry.background);
        nudge();
        setIdentity(entry, side);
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
    showSide({ entry, image }, side) {
      setScene(image ? (image.cloneNode() as HTMLImageElement) : null, entry.background, side);
      swap('item', [panel, byId('foot')], () => {
        nudge();
        setIdentity(entry, side);
      });
    },
    showFact(f) {
      swap('fact', [fact], () => setFact(f), FACT_FADE);
    },
    showFallback(identity, side) {
      root.setAttribute('data-item', identity.id);
      setIdentity(identity, side);
      setFact(undefined);
      ready();
    },
  };
}
