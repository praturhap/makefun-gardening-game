// Game state creation, reset and (guarded) localStorage persistence.
import { CROPS, COLS, ROWS, START_COINS, SAVE_KEY } from './config.js';
import { rollWeather, applyRain } from './world.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.get = () => a;
  f.set = v => { a = v >>> 0; };
  return f;
}

export const newPlot = () => ({ tilled: false, crop: null, progress: 0, moisture: 0.25, weed: false, withered: false, fert: 0, dry: 0, visitor: null });
const counts = (v = 0) => Object.fromEntries(CROPS.map(c => [c.id, v]));

export function freshState(seed) {
  const rng = makeRng(seed);
  const s = {
    seed, rng, day: 1, coins: START_COINS, earned: 0, harvested: 0, planted: 0,
    seeds: { ...counts(), radish: 3, lettuce: 2, carrot: 2 }, harvest: counts(), compost: 2, auto: false,
    tool: 'seed', crop: 'radish', plots: Array.from({ length: COLS * ROWS }, newPlot), weather: [],
    festival: false, finished: false, today: { sold: 0, harvested: 0, planted: 0 }, summary: null,
    time: 0, freeze: false, fx: { drops: [], pour: 0, tilt: 0, acc: 0, rng: makeRng(7) },
    ptr: { x: 0, y: 0, inside: false }, hover: -1, view: { sc: 1, ox: 0, oy: 0 }, dirty: true, mode: 'title',
  };
  s.weather = rollWeather(rng);
  s.weather[0] = 'sunny';
  applyRain(s);
  return s;
}

export function createState(seed = (Date.now() & 0xffffff)) { return freshState(seed); }

// Reset in place so every module keeps its reference.
export function resetState(s, seed = (Date.now() & 0xffffff)) {
  const mode = s.mode;
  Object.assign(s, freshState(seed));
  s.mode = mode;
}

const KEYS = ['seed', 'day', 'coins', 'earned', 'harvested', 'planted', 'seeds', 'harvest', 'compost', 'auto', 'tool', 'crop', 'plots', 'weather', 'festival', 'today'];

export function saveState(s) {
  try {
    const o = {}; KEYS.forEach(k => { o[k] = s[k]; }); o.rng = s.rng.get();
    localStorage.setItem(SAVE_KEY, JSON.stringify(o));
  } catch (e) { /* storage unavailable: ignore */ }
}
export function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
export function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
export function loadState(s) {
  try {
    const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!o || !Array.isArray(o.plots) || o.plots.length !== COLS * ROWS) return false;
    Object.assign(s, freshState(o.seed));
    KEYS.forEach(k => { if (o[k] !== undefined) s[k] = o[k]; });
    s.rng.set(o.rng);
    s.dirty = true;
    return true;
  } catch (e) { return false; }
}
