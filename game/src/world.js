// Plots, moisture, tools and the overnight growth simulation.
import { CROP, COLS, ROWS, DAYS_PER_SEASON, YEAR_DAYS, GOAL, POUR, EVAP, SEASONS, COMPOST_PRICE, CROPS } from './config.js';

export const seasonIdx = day => Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
export const seasonDay = day => ((day - 1) % DAYS_PER_SEASON) + 1;
export const weatherOf = s => s.weather[s.day - 1] || 'sunny';

export function rollWeather(rng) {
  return Array.from({ length: YEAR_DAYS }, (_, d) => {
    const [a, b] = SEASONS[seasonIdx(d + 1)].odds, r = rng();
    return r < a ? 'sunny' : r < b ? 'cloudy' : 'rain';
  });
}
export function applyRain(s) {
  if (weatherOf(s) === 'rain') s.plots.forEach(p => { p.moisture = 1; });
}

// 0 seed, 1 sprout, 2 growing, 3 ready; -1 withered; null when empty
export function stageOf(p) {
  if (!p.crop) return null;
  if (p.withered) return -1;
  const r = p.progress / CROP[p.crop].need;
  return r >= 1 ? 3 : r >= 0.5 ? 2 : r >= 0.2 ? 1 : 0;
}

const no = msg => ({ ok: false, msg, fx: 'error' });
const clearPlot = p => { p.crop = null; p.progress = 0; p.withered = false; p.dry = 0; p.visitor = null; };

export function neighbours(i) {
  const r = Math.floor(i / COLS), c = i % COLS, out = [];
  if (c > 0) out.push(i - 1); if (c < COLS - 1) out.push(i + 1);
  if (r > 0) out.push(i - COLS); if (r < ROWS - 1) out.push(i + COLS);
  return out;
}

export function checkFestival(s) {
  if (!s.festival && s.earned >= GOAL) { s.festival = true; return true; }
  return false;
}

export function useTool(s, i) {
  const p = s.plots[i], t = s.tool;
  if (t === 'seed') {
    if (!p.tilled) return no('Till the soil first (Trowel, key 3)');
    if (p.weed) return no('Pull the weed first');
    if (p.crop) return no('Something is already growing here');
    const id = s.crop;
    if (!s.seeds[id]) return no('Out of ' + CROP[id].name + ' seeds. Buy more in the pouch');
    s.seeds[id]--; Object.assign(p, { crop: id, progress: 0, withered: false, dry: 0 });
    s.today.planted++; s.planted++;
    return { ok: true, fx: 'plant', msg: CROP[id].seasons[seasonIdx(s.day)] < 0.6 ? 'Planted, but it will grow slowly this season' : '' };
  }
  if (t === 'water') {
    if (!p.tilled) return no('Till the soil first');
    p.moisture = Math.min(1, p.moisture + POUR);
    return { ok: true, fx: 'water' };
  }
  if (t === 'till') {
    if (p.weed) { p.weed = false; s.compost++; return { ok: true, fx: 'till', msg: 'Weed pulled: +1 compost' }; }
    if (p.withered) { clearPlot(p); s.compost++; return { ok: true, fx: 'till', msg: 'Cleared: +1 compost' }; }
    if (p.crop) return no('Crop is growing, leave it be');
    if (p.tilled) return no('Already tilled');
    p.tilled = true; p.moisture = Math.max(p.moisture, 0.2);
    return { ok: true, fx: 'till' };
  }
  if (t === 'harvest') {
    if (p.withered) { clearPlot(p); return { ok: true, fx: 'till', msg: 'Cleared a withered plant' }; }
    if (!p.crop) return no('Nothing planted here');
    const c = CROP[p.crop];
    if (stageOf(p) < 3) return no(c.name + ' is not ripe yet');
    s.harvest[c.id] += c.yield; s.harvested += c.yield; s.today.harvested += c.yield;
    if (c.regrow) p.progress = c.need * c.regrow; else clearPlot(p);
    return { ok: true, fx: 'harvest', msg: '+' + c.yield + ' ' + c.name };
  }
  if (t === 'compost') {
    if (!p.tilled) return no('Till the soil first');
    if (p.fert >= 3) return no('Already enriched');
    if (!s.compost) return no('No compost. Pull weeds or buy some');
    s.compost--; p.fert = 3;
    return { ok: true, fx: 'till', msg: 'Soil enriched' };
  }
  return no('');
}

export function buySeed(s, id) {
  const c = CROP[id];
  if (s.coins < c.cost) return no('Not enough coins');
  s.coins -= c.cost; s.seeds[id]++; return { ok: true, fx: 'coin' };
}
export function buyCompost(s) {
  if (s.coins < COMPOST_PRICE) return no('Not enough coins');
  s.coins -= COMPOST_PRICE; s.compost++; return { ok: true, fx: 'coin' };
}
export const harvestValue = s => CROPS.reduce((n, c) => n + s.harvest[c.id] * c.sell, 0);
export function sell(s, id) {
  const n = s.harvest[id], v = n * CROP[id].sell;
  if (!n) return 0;
  s.harvest[id] = 0; s.coins += v; s.earned += v; s.today.sold += v;
  checkFestival(s);
  return v;
}
export const sellAll = s => CROPS.reduce((n, c) => n + sell(s, c.id), 0);

// Advance one day: crops grow overnight, soil dries, events happen. Returns the day summary.
export function endDay(s) {
  const rng = s.rng, si = seasonIdx(s.day), w = weatherOf(s);
  const log = { day: s.day, season: si, weather: w, grown: 0, ready: 0, withered: 0, events: [], sold: 0, planted: s.today.planted, harvested: s.today.harvested, final: false, newSeason: false };
  if (s.auto) { log.autoSold = sellAll(s); }
  log.sold = s.today.sold;
  const weedy = new Set();
  s.plots.forEach((p, i) => { p.visitor = null; if (p.weed) { weedy.add(i); neighbours(i).forEach(n => weedy.add(n)); } });
  s.plots.forEach((p, i) => {
    const c = p.crop && CROP[p.crop];
    if (c && !p.withered) {
      const before = stageOf(p), f = c.seasons[si];
      if (f === 0 && rng() < 0.4) { p.withered = true; log.withered++; log.events.push('Frost withered a ' + c.name.toLowerCase()); }
      else {
        p.dry = p.moisture < 0.2 ? p.dry + 1 : 0;
        if (p.dry >= 3) { p.withered = true; log.withered++; log.events.push('A thirsty ' + c.name.toLowerCase() + ' wilted'); }
        else {
          const wet = p.moisture >= 0.5 ? 1 : p.moisture >= 0.2 ? 0.6 : 0;
          p.progress = Math.min(c.need, p.progress + f * wet * (weedy.has(i) ? 0.7 : 1) * (p.fert > 0 ? 1.5 : 1));
          if (stageOf(p) > before) log.grown++;
          if (stageOf(p) === 3 && before !== 3) log.ready++;
        }
      }
    }
    if (p.fert > 0) p.fert--;
    if (p.tilled) p.moisture = Math.max(0, p.moisture - EVAP[w] * (c ? c.thirst : 0.8));
  });
  // friendly visitor
  const growing = s.plots.map((p, i) => (p.crop && !p.withered && stageOf(p) < 3 ? i : -1)).filter(i => i >= 0);
  if (growing.length && rng() < 0.45) {
    const i = growing[Math.floor(rng() * growing.length)], p = s.plots[i];
    p.progress = Math.min(CROP[p.crop].need, p.progress + 0.6);
    p.visitor = rng() < 0.5 ? 'bee' : 'butterfly';
    log.events.push('A ' + p.visitor + ' visited your ' + CROP[p.crop].name.toLowerCase() + ' and helped it grow');
  }
  // weeds
  const bare = s.plots.map((p, i) => (p.tilled && !p.weed ? i : -1)).filter(i => i >= 0);
  if (bare.length && rng() < 0.5) {
    s.plots[bare[Math.floor(rng() * bare.length)]].weed = true;
    log.events.push('A weed sprouted. Clear it with the trowel');
  }
  s.today = { sold: 0, harvested: 0, planted: 0 };
  if (s.day >= YEAR_DAYS) { log.final = true; s.finished = true; }
  else {
    s.day++;
    log.newSeason = seasonIdx(s.day) !== si;
    log.nextWeather = weatherOf(s);
    applyRain(s);
  }
  s.summary = log;
  return log;
}
