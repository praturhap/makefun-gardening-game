// Deterministic showcase states for ?shot=<start|play|harvest|season>&seed=N (used for screenshots).
import { CROP } from './config.js';
import { resetState } from './state.js';
import { plotRect } from './render.js';
import { stepFx } from './render.js';

const PROG = [0.08, 0.35, 0.75, 1];
function put(s, i, id, stage, m = 0.7) {
  Object.assign(s.plots[i], { tilled: true, crop: id, progress: CROP[id].need * PROG[stage], moisture: m, dry: 0 });
}
function layout(s, rows, rng) {
  rows.forEach((row, r) => row.forEach((cell, c) => {
    const i = r * 6 + c, m = 0.35 + rng() * 0.6;
    if (cell === '.') return;
    if (cell === '_') { s.plots[i].tilled = true; s.plots[i].moisture = m; return; }
    const [id, st] = cell.split(':'); put(s, i, id, +st, m);
  }));
}
function hold(s, i, tool, pouring) {
  const r = plotRect(i); s.tool = tool; s.hover = i; s.ptr = { x: r.x + r.w / 2 + 6, y: r.y + r.h * 0.72, inside: true };
  if (pouring) { s.fx.pour = 5; s.fx.tilt = 1; for (let k = 0; k < 14; k++) stepFx(s, 0.03); }
}

export function applyShot(s, name, seed) {
  resetState(s, seed);
  const rng = s.rng;
  s.mode = 'play'; s.freeze = true;
  const set = (o) => Object.assign(s, o);
  if (name === 'start') {
    set({ day: 1, coins: 24, time: 1.4, crop: 'carrot', seeds: { ...s.seeds, radish: 1, lettuce: 1, carrot: 1, strawberry: 1 } });
    layout(s, [
      ['radish:1', 'lettuce:0', 'carrot:1', 'radish:2', 'lettuce:1', 'radish:0'],
      ['lettuce:2', 'strawberry:0', 'carrot:0', '_', '_', 'carrot:1'],
      ['radish:1', '_', '_', '_', 'lettuce:0', '.'],
      ['_', 'radish:0', '_', '.', '.', '.'],
    ], rng);
    s.weather[0] = 'sunny'; hold(s, 9, 'water', true);
  } else if (name === 'harvest') {
    set({ day: 17, coins: 388, earned: 462, harvested: 58, planted: 61, time: 2.1, tool: 'harvest', compost: 4,
      seeds: { radish: 5, lettuce: 4, carrot: 3, strawberry: 2, tomato: 1, sunflower: 2, corn: 3, pumpkin: 4 },
      harvest: { radish: 6, lettuce: 4, carrot: 5, strawberry: 9, tomato: 7, sunflower: 2, corn: 6, pumpkin: 3 } });
    layout(s, [
      ['pumpkin:3', 'corn:3', 'pumpkin:3', 'sunflower:3', 'corn:3', 'pumpkin:2'],
      ['carrot:3', 'lettuce:3', 'corn:3', 'pumpkin:3', 'radish:3', 'strawberry:3'],
      ['corn:2', 'pumpkin:3', 'tomato:3', 'carrot:3', 'lettuce:3', 'sunflower:3'],
      ['radish:3', 'carrot:2', 'strawberry:3', 'corn:3', 'pumpkin:2', 'lettuce:3'],
    ], rng);
    s.plots[9].visitor = 'butterfly'; s.plots[20].weed = true; s.plots[2].fert = 2;
    s.weather[16] = 'cloudy'; hold(s, 10, 'harvest', false);
  } else if (name === 'season') {
    set({ day: 25, coins: 301, earned: 534, harvested: 71, planted: 74, festival: true, time: 3.3, crop: 'lettuce', tool: 'seed',
      seeds: { radish: 6, lettuce: 5, carrot: 1, strawberry: 0, tomato: 0, sunflower: 1, corn: 0, pumpkin: 2 },
      harvest: { radish: 4, lettuce: 5, carrot: 2, strawberry: 3, tomato: 1, sunflower: 0, corn: 2, pumpkin: 5 } });
    layout(s, [
      ['radish:3', 'lettuce:3', 'radish:2', 'lettuce:3', 'radish:3', 'lettuce:2'],
      ['lettuce:2', 'radish:3', 'lettuce:3', 'radish:1', 'lettuce:3', 'radish:3'],
      ['radish:2', 'lettuce:1', 'radish:3', 'lettuce:2', 'radish:1', 'lettuce:3'],
      ['lettuce:3', 'radish:0', 'lettuce:1', 'radish:2', '_', 'lettuce:0'],
    ], rng);
    [[1, 4, 'carrot', 2], [2, 5, 'tomato', 3], [3, 4, 'corn', 2]].forEach(([r, c, id, st]) => { put(s, r * 6 + c, id, st); s.plots[r * 6 + c].withered = true; });
    s.weather[24] = 'sunny'; hold(s, 15, 'water', true);
  } else { // play
    set({ day: 9, coins: 214, earned: 318, harvested: 41, planted: 52, time: 2.6, compost: 3,
      seeds: { radish: 4, lettuce: 3, carrot: 5, strawberry: 2, tomato: 3, sunflower: 1, corn: 2, pumpkin: 3 },
      harvest: { radish: 3, lettuce: 2, carrot: 4, strawberry: 6, tomato: 5, sunflower: 1, corn: 3, pumpkin: 1 } });
    layout(s, [
      ['tomato:3', 'tomato:2', 'sunflower:3', 'corn:2', 'strawberry:3', 'sunflower:1'],
      ['corn:3', 'tomato:1', 'pumpkin:2', 'strawberry:2', 'tomato:3', 'carrot:2'],
      ['sunflower:2', 'strawberry:3', 'corn:1', 'pumpkin:1', 'lettuce:3', 'radish:3'],
      ['pumpkin:3', 'carrot:3', 'tomato:2', 'sunflower:2', 'radish:0', 'corn:2'],
    ], rng);
    s.plots[1].visitor = 'bee'; s.plots[17].weed = true; s.plots[3].fert = 3;
    s.weather[8] = 'sunny'; hold(s, 8, 'water', true);
  }
  s.weather[s.day - 1] = s.weather[s.day - 1];
  s.dirty = true;
}
