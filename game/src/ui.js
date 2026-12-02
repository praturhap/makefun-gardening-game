// DOM HUD: inventories, shop, calendar, toolbar, overlays and the actions they trigger.
import { CROPS, CROP, SEASONS, TOOLS, GOAL, YEAR_DAYS, DAYS_PER_SEASON, COMPOST_PRICE } from './config.js';
import { stageOf, seasonIdx, seasonDay, weatherOf, harvestValue, sell, sellAll, buySeed, buyCompost, endDay, useTool } from './world.js';
import { resetState, saveState, loadState, hasSave, clearSave } from './state.js';
import { toolIcon, cropIcon, weatherIcon } from './icons.js';
import * as audio from './audio.js';

const $ = id => document.getElementById(id);
const WNAME = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rainy' };
let S, cal = [], seedRows = {}, harvRows = {}, toolBtns = {}, lastCoins = -1, lastWeather = '', toastTimer = 0;

export function toast(msg, bad) {
  const t = $('toast'); if (!msg) return;
  t.textContent = msg; t.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, 2200);
}

// ---------- actions (shared with input.js) ----------
export const act = {
  tool(id) { if (S.mode !== 'play') return; S.tool = id; S.dirty = true; audio.play('click'); },
  crop(id) { if (S.mode !== 'play') return; S.crop = id; S.tool = 'seed'; S.dirty = true; audio.play('click'); },
  cycleCrop(d) { const i = CROPS.findIndex(c => c.id === S.crop); act.crop(CROPS[(i + d + CROPS.length) % CROPS.length].id); },
  use(i) {
    if (S.mode !== 'play' || i < 0) return;
    const r = useTool(S, i);
    audio.play(r.fx);
    if (r.fx === 'water') S.fx.pour = 0.7;
    if (r.msg) toast(r.msg, !r.ok);
    S.dirty = true;
  },
  buy(id) { const r = buySeed(S, id); audio.play(r.fx); if (!r.ok) toast(r.msg, true); S.dirty = true; },
  buyCompost() { const r = buyCompost(S); audio.play(r.fx); if (!r.ok) toast(r.msg, true); S.dirty = true; },
  sell(id) { sellCrops(() => sell(S, id)); },
  sellAll() { sellCrops(() => sellAll(S)); },
  endDay() {
    if (S.mode !== 'play') return;
    audio.play('day'); const log = endDay(S); saveState(S);
    S.mode = log.final ? 'over' : 'summary'; S.dirty = true; overlays();
  },
  closeSummary() { if (S.mode === 'summary') { S.mode = 'play'; S.dirty = true; overlays(); } },
  pause() { if (S.mode === 'play') S.mode = 'paused'; else if (S.mode === 'paused') S.mode = 'play'; S.dirty = true; overlays(); },
  mute() { audio.setMuted(!audio.isMuted()); S.dirty = true; audio.play('click'); },
  help() { S.prevMode = S.mode; S.mode = 'help'; overlays(); },
  start(cont) { if (cont) loadState(S); else { clearSave(); resetState(S); } S.mode = 'play'; S.dirty = true; overlays(); audio.play('click'); },
  restart() { clearSave(); resetState(S); S.mode = 'play'; S.dirty = true; overlays(); audio.play('click'); },
  closeHelp() { S.mode = S.prevMode === 'title' ? 'title' : 'play'; overlays(); },
};
function sellCrops(fn) {
  const before = S.festival, v = fn();
  if (!v) { toast('Nothing to sell', true); audio.play('error'); return; }
  audio.play('coin'); toast('Sold for ' + v + ' coins'); S.dirty = true;
  if (!before && S.festival) { toast('Harvest Festival goal reached!'); setTimeout(() => audio.play('festival'), 250); }
}

// ---------- build ----------
const coin = '<i class="coin"></i>';
export function buildUI(state) {
  S = state;
  CROPS.forEach(c => {
    const good = ['Spr', 'Sum', 'Aut', 'Win'].filter((_, i) => c.seasons[i] >= 1.1).join(' ');
    const r = document.createElement('div'); r.className = 'row seed';
    r.innerHTML = `<span class="ic"></span><span class="nm"><b>${c.name}</b><small>${c.need}d · ${good}</small></span><span class="cnt">0</span><button class="buy" title="Buy one seed">${coin}${c.cost}</button>`;
    r.querySelector('.ic').appendChild(cropIcon(c.id, 40));
    r.onclick = e => { if (e.target.closest('.buy')) act.buy(c.id); else act.crop(c.id); };
    $('seedList').appendChild(r); seedRows[c.id] = r;
    const h = document.createElement('div'); h.className = 'row harv';
    h.innerHTML = `<span class="ic"></span><span class="nm"><b>${c.name}</b><small>${coin}${c.sell} each</small></span><span class="cnt">0</span>`;
    h.querySelector('.ic').appendChild(cropIcon(c.id, 40));
    h.title = 'Click to sell'; h.onclick = () => act.sell(c.id);
    $('harvList').appendChild(h); harvRows[c.id] = h;
  });
  $('compostRow').innerHTML = `<span class="ic"></span><span class="nm"><b>Compost</b><small>${coin}${COMPOST_PRICE} · enriches soil</small></span><span class="cnt">0</span><button class="buy" title="Buy compost">${coin}${COMPOST_PRICE}</button>`;
  $('compostRow').querySelector('.ic').appendChild(toolIcon('compost', 36));
  $('compostRow').querySelector('.buy').onclick = act.buyCompost;
  TOOLS.forEach(t => {
    const b = document.createElement('button'); b.className = 'tool'; b.title = t.hint;
    b.innerHTML = `<span class="tic"></span><b>${t.name}</b><kbd>${t.key}</kbd>`;
    b.querySelector('.tic').appendChild(toolIcon(t.id, 46)); b.onclick = () => act.tool(t.id);
    if (t.id === 'harvest') { // count of crops ripe right now
      const bd = document.createElement('i'); bd.id = 'readyBadge'; bd.hidden = true;
      bd.style.cssText = 'position:absolute;top:2px;right:6px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#e0392e;color:#fff;font:800 13px/22px var(--font);font-style:normal;text-align:center;box-shadow:0 0 0 2px #fff8e6,0 2px 6px rgba(0,0,0,.3)';
      bd.title = 'Crops ready to harvest'; b.appendChild(bd);
    }
    $('tools').appendChild(b); toolBtns[t.id] = b;
  });
  SEASONS.forEach((se, si) => {
    const g = document.createElement('div'); g.className = 'season s-' + se.id; g.style.setProperty('--band', se.band);
    g.innerHTML = `<div class="sname"><span>${se.name}</span><small></small></div><div class="days"></div>`;
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const day = si * DAYS_PER_SEASON + d + 1, cell = document.createElement('div'); cell.className = 'day';
      cell.innerHTML = `<small>${day}</small><span></span>`; g.querySelector('.days').appendChild(cell); cal[day] = cell;
    }
    $('calendar').appendChild(g);
  });
  $('endDay').onclick = act.endDay; $('btnPause').onclick = act.pause; $('btnMute').onclick = act.mute; $('btnHelp').onclick = act.help;
  $('sellAll').onclick = act.sellAll; $('autoSell').onchange = e => { S.auto = e.target.checked; };
  $('wxIcon').appendChild(document.createElement('span'));
  refresh();
}

// ---------- refresh ----------
export function refresh() {
  const s = S, si = seasonIdx(s.day), se = SEASONS[si], w = weatherOf(s);
  $('coins').textContent = s.coins;
  if (lastCoins !== s.coins) { if (lastCoins >= 0) { $('coinChip').classList.remove('pop'); void $('coinChip').offsetWidth; $('coinChip').classList.add('pop'); } lastCoins = s.coins; }
  $('dayNum').textContent = 'Day ' + s.day; $('seasonName').textContent = se.name + ' · ' + seasonDay(s.day) + '/' + DAYS_PER_SEASON;
  document.documentElement.style.setProperty('--season', se.accent);
  if (lastWeather !== w) { $('wxIcon').replaceChildren(weatherIcon(w, 32)); lastWeather = w; }
  $('wxName').textContent = WNAME[w];
  const pct = Math.min(1, s.earned / GOAL);
  $('goalFill').style.width = (pct * 100) + '%'; $('goalNum').textContent = Math.min(s.earned, 9999) + ' / ' + GOAL;
  $('goal').classList.toggle('done', s.festival);
  $('goalLabel').textContent = s.festival ? 'Festival goal reached!' : 'Harvest Festival';
  CROPS.forEach(c => {
    seedRows[c.id].classList.toggle('sel', s.crop === c.id); seedRows[c.id].querySelector('.cnt').textContent = s.seeds[c.id];
    seedRows[c.id].classList.toggle('empty', !s.seeds[c.id]); seedRows[c.id].querySelector('.buy').disabled = s.coins < c.cost;
    harvRows[c.id].querySelector('.cnt').textContent = s.harvest[c.id]; harvRows[c.id].classList.toggle('empty', !s.harvest[c.id]);
  });
  $('compostRow').querySelector('.cnt').textContent = s.compost; $('compostRow').querySelector('.buy').disabled = s.coins < COMPOST_PRICE;
  const hv = harvestValue(s); $('sellAll').innerHTML = hv ? `Sell all <b>+${hv}</b>${coin}` : 'Sell all'; $('sellAll').disabled = !hv; $('autoSell').checked = !!s.auto;
  TOOLS.forEach(t => toolBtns[t.id].classList.toggle('on', s.tool === t.id));
  const ready = s.plots.filter(p => stageOf(p) === 3).length, bd = $('readyBadge');
  bd.textContent = ready; bd.hidden = ready === 0;
  toolBtns.harvest.title = ready + (ready === 1 ? ' crop' : ' crops') + ' ready to harvest';
  document.querySelector('#right h2').firstChild.textContent = ready ? 'Harvest basket · ' + ready + ' ready ' : 'Harvest basket ';
  document.querySelector('#left h2').firstChild.textContent = 'Seed pouch · ' + CROPS.reduce((n, c) => n + s.seeds[c.id], 0) + ' ';
  document.querySelectorAll('.panel h2').forEach(h => { h.style.fontSize = '12px'; h.style.letterSpacing = '.6px'; h.title = h.querySelector('small').textContent; h.querySelector('small').hidden = true; });
  document.querySelectorAll('#calendar .season').forEach((g, i) => { g.classList.toggle('cur', i === si); g.querySelector('small').textContent = i === si ? 'Day ' + seasonDay(s.day) : ''; });
  for (let d = 1; d <= YEAR_DAYS; d++) {
    const cell = cal[d], wx = s.weather[d - 1];
    cell.className = 'day' + (d < s.day ? ' past' : d === s.day ? ' today' : '') + ' ' + wx;
    if (cell.dataset.w !== wx) { cell.dataset.w = wx; cell.querySelector('span').replaceChildren(weatherIcon(wx, 20)); }
  }
  $('btnMute').textContent = audio.isMuted() ? 'Sound off' : 'Sound on';
  $('btnPause').textContent = s.mode === 'paused' ? 'Resume' : 'Pause';
  $('endDay').disabled = s.mode !== 'play';
}

// ---------- overlays ----------
const card = (cls, html) => `<div class="card ${cls}">${html}</div>`;
const tile = (n, l) => `<div class="tile"><b>${n}</b><span>${l}</span></div>`;
const HOW = `<ul class="how"><li><b>1–5</b> pick a tool: Seeds, Watering Can, Trowel, Harvest, Compost.</li>
<li>Till soil with the <b>Trowel</b>, plant a <b>seed</b>, then <b>water</b> it. Dry soil stalls growth.</li>
<li>Press <b>End Day</b> (or N): crops grow overnight, rain waters everything.</li>
<li>Each crop loves certain seasons. Frost withers tender crops in winter.</li>
<li><b>Harvest</b> ripe crops, sell them, and earn <b>${GOAL} coins</b> before the year ends.</li>
<li>Pull weeds with the trowel. Bees and butterflies give crops a boost. Q / E cycle seeds, P pauses, M mutes.</li></ul>`;

export function overlays() {
  const m = $('modal'), so = $('stageOverlay'), s = S;
  m.className = so.className = ''; m.innerHTML = so.innerHTML = '';
  if (s.mode === 'title' || s.mode === 'help') {
    const t = s.mode === 'title';
    m.className = 'show';
    m.innerHTML = card('title', `<div class="sun"></div><h1>Sunpatch Hollow</h1><p class="tag">A tiny garden, grown in code.</p>${HOW}<div class="btns">${t && hasSave() ? '<button class="big alt" id="oCont">Continue</button>' : ''}<button class="big" id="oGo">${t ? 'Start gardening' : 'Back to the garden'}</button></div>`);
    $('oGo').onclick = () => (t ? act.start(false) : act.closeHelp());
    if ($('oCont')) $('oCont').onclick = () => act.start(true);
  } else if (s.mode === 'paused') {
    so.className = 'show'; so.innerHTML = card('small', `<h2>Paused</h2><p>The garden waits for you.</p><div class="btns"><button class="big" id="oGo">Resume</button><button class="big alt" id="oRe">Restart year</button></div>`);
    $('oGo').onclick = act.pause; $('oRe').onclick = act.restart;
  } else if (s.mode === 'summary') {
    const l = s.summary, se = SEASONS[l.season];
    so.className = 'show'; so.innerHTML = card('summary', `<h2>Day ${l.day} complete</h2><p class="sub">${se.name} · ${WNAME[l.weather]}${l.newSeason ? ' · <b>A new season begins: ' + SEASONS[seasonIdx(s.day)].name + '!</b>' : ''}</p>
      <div class="tiles">${tile(l.planted, 'planted')}${tile(l.grown, 'grew a stage')}${tile(l.ready, 'now ripe')}${tile(l.harvested, 'harvested')}${tile((l.sold + (l.autoSold || 0)), 'coins earned')}</div>
      ${l.events.length ? '<ul class="ev">' + l.events.map(e => '<li>' + e + '</li>').join('') + '</ul>' : '<p class="sub">A quiet night in the garden.</p>'}
      <p class="sub">Tomorrow: <b>Day ${s.day} · ${WNAME[l.nextWeather]}</b></p><div class="btns"><button class="big" id="oGo">Good morning (Space)</button></div>`);
    $('oGo').onclick = act.closeSummary; $('oGo').focus();
  } else if (s.mode === 'over') {
    m.className = 'show';
    m.innerHTML = card('title over', `<div class="sun"></div><h1>${s.festival ? 'Harvest Festival!' : 'The year is done'}</h1><p class="tag">${s.festival ? 'Your garden fed the whole hollow.' : 'The goal was ' + GOAL + ' coins. The soil will remember.'}</p>
      <div class="tiles">${tile(s.earned, 'coins earned')}${tile(s.harvested, 'crops harvested')}${tile(s.planted, 'seeds planted')}${tile(s.earned + s.harvested * 2, 'score')}</div>
      <div class="btns"><button class="big" id="oGo">Play again</button></div>`);
    $('oGo').onclick = act.restart;
  }
  S.dirty = true;
}
