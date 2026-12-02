// Canvas scene: lawn, beds, plots, plants, weather, particles, tool in hand.
import { W, H, COLS, LAYOUT as L, SEASONS, CROP, TOOLS } from './config.js';
import { drawPlant, drawGlow } from './plants.js';
import { drawTool, canTip } from './icons.js';
import { seasonIdx, weatherOf, stageOf } from './world.js';

const TAU = Math.PI * 2;
const PSCALE = { radish: 1.55, lettuce: 1.4, carrot: 1.5, strawberry: 1.5, tomato: 1.3, sunflower: 1.05, corn: 1.15, pumpkin: 1.25 };
const hash = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export function plotRect(i) {
  const col = i % COLS, row = Math.floor(i / COLS);
  return { x: L.bedX + L.padX + col * L.cellW, y: L.y0 + row * L.pitch + L.cellY, w: L.cellW, h: L.cellH };
}
export function plotAt(x, y) {
  for (let i = 0; i < COLS * 4; i++) { const r = plotRect(i); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i; }
  return -1;
}
function lawn(c, cw, ch, S, t) {
  const g = c.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, S.lawnA); g.addColorStop(1, S.lawnB);
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  c.globalAlpha = 0.16; c.fillStyle = S.id === 'winter' ? '#ffffff' : '#000000';
  for (let y = 0, k = 0; y < ch; y += 46, k++) if (k % 2) c.fillRect(0, y, cw, 46);
  c.globalAlpha = 1;
  const tuft = S.id === 'winter' ? 'rgba(120,150,170,.35)' : 'rgba(40,90,30,.25)';
  c.strokeStyle = tuft; c.lineWidth = 1.6; c.lineCap = 'round';
  for (let i = 0; i < 90; i++) { const x = hash(i) * cw, y = hash(i + 99) * ch; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 6); c.moveTo(x, y); c.lineTo(x + 3, y - 5); c.stroke(); }
}

function bed(c, row, S) {
  const x = L.bedX, y = L.y0 + row * L.pitch, w = L.bedW, h = L.bedH;
  c.fillStyle = 'rgba(30,20,5,.22)'; rr(c, x + 3, y + 8, w, h, 16); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#a9764a'); g.addColorStop(1, '#7a4c2a');
  c.fillStyle = g; rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = '#4d2f18'; c.lineWidth = 3; rr(c, x, y, w, h, 16); c.stroke();
  c.strokeStyle = 'rgba(255,230,190,.22)'; c.lineWidth = 2; rr(c, x + 3, y + 3, w - 6, h - 6, 13); c.stroke();
  c.fillStyle = '#5a361c'; [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, 3, 0, TAU); c.fill(); });
}

function weed(c, x, y, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2) * 0.05);
  [[-0.9, '#5d8f2f'], [-0.35, '#6fa83a'], [0.3, '#5d8f2f'], [0.85, '#6fa83a'], [0, '#7bb844']].forEach(([a, col]) => {
    c.save(); c.rotate(a); c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-5, -20, 0, -30); c.quadraticCurveTo(5, -20, 3, 0); c.fillStyle = col; c.fill(); c.strokeStyle = '#2f5d1a'; c.lineWidth = 1; c.stroke(); c.restore();
  });
  c.fillStyle = '#b9559a'; c.beginPath(); c.arc(0, -32, 3.5, 0, TAU); c.fill();
  c.restore();
}

function visitor(c, kind, t, k) {
  const x = Math.cos(t * 1.8 + k) * 30, y = -58 + Math.sin(t * 2.6 + k) * 12;
  c.save(); c.translate(x, y);
  const flap = Math.abs(Math.sin(t * 22 + k));
  if (kind === 'bee') {
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-2, -5, 4, 7 * flap + 1, -0.4, 0, TAU); c.ellipse(3, -5, 4, 7 * flap + 1, 0.4, 0, TAU); c.fill();
    c.fillStyle = '#f6c32a'; c.beginPath(); c.ellipse(0, 0, 8, 5.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#3a2a10'; c.fillRect(-2, -5, 2.5, 10); c.fillRect(3, -4.6, 2.2, 9); c.beginPath(); c.arc(-8, 0, 3, 0, TAU); c.fill();
  } else {
    c.fillStyle = '#e57ab0'; c.strokeStyle = '#8a2f66'; c.lineWidth = 1;
    [-1, 1].forEach(sd => { c.save(); c.scale(sd * (0.35 + 0.65 * flap), 1); c.beginPath(); c.ellipse(7, -3, 8, 6, -0.4, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffd5e8'; c.beginPath(); c.ellipse(6, 5, 5, 4, 0.5, 0, TAU); c.fill(); c.fillStyle = '#e57ab0'; c.restore(); });
    c.fillStyle = '#4a2a3a'; c.fillRect(-1, -6, 2, 12);
  }
  c.restore();
}

function plot(c, s, i, t) {
  const r = plotRect(i), p = s.plots[i], x = r.x + 3, y = r.y + 3, w = r.w - 6, h = r.h - 6, S = SEASONS[seasonIdx(s.day)];
  rr(c, x, y, w, h, 12);
  c.fillStyle = p.tilled ? mix('#b68253', '#55331d', p.moisture) : '#c9b48a'; c.fill();
  c.save(); c.clip();
  if (p.tilled) {
    c.strokeStyle = 'rgba(40,20,8,.25)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + 8, y + 24 + k * 28); c.quadraticCurveTo(x + w / 2, y + 20 + k * 28, x + w - 8, y + 24 + k * 28); c.stroke(); }
    c.strokeStyle = 'rgba(255,220,170,.18)'; c.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + 8, y + 27 + k * 28); c.quadraticCurveTo(x + w / 2, y + 23 + k * 28, x + w - 8, y + 27 + k * 28); c.stroke(); }
  } else {
    c.fillStyle = 'rgba(90,120,50,.5)'; for (let k = 0; k < 7; k++) { const px = x + 10 + hash(i * 9 + k) * (w - 20), py = y + 10 + hash(i * 5 + k + 40) * (h - 20); c.beginPath(); c.moveTo(px - 3, py); c.lineTo(px, py - 8); c.lineTo(px + 3, py); c.fill(); }
  }
  c.fillStyle = 'rgba(40,20,8,.25)'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(x + hash(i * 17 + k) * w, y + hash(i * 3 + k + 7) * h, 1.6 + hash(k + i) * 1.6, 0, TAU); c.fill(); }
  if (S.id === 'winter') { c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + hash(i + k * 2) * w, y + hash(i * 2 + k) * 14, 2 + hash(k) * 3, 0, TAU); c.fill(); } }
  if (p.fert > 0) { c.fillStyle = 'rgba(30,15,5,.28)'; c.fillRect(x, y, w, h); }
  c.restore();
  c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = 1.5; rr(c, x, y, w, h, 12); c.stroke();
  if (stageOf(p) === 3) { // gentle pulsing golden outline on ripe plots
    c.save(); c.shadowColor = 'rgba(255,214,90,.9)'; c.shadowBlur = 8 + 5 * Math.sin(t * 3 + i);
    c.strokeStyle = `rgba(255,214,90,${0.5 + 0.25 * Math.sin(t * 3 + i)})`; c.lineWidth = 2.5; rr(c, x + 1, y + 1, w - 2, h - 2, 12); c.stroke(); c.restore();
  }
  if (p.tilled) { // moisture gauge
    c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, x + 9, y + h - 15, 38, 7, 3.5); c.fill();
    if (p.moisture > 0.02) { c.fillStyle = p.moisture < 0.25 ? '#d9692b' : '#3b86c6'; rr(c, x + 9, y + h - 15, Math.max(5, 38 * p.moisture), 7, 3.5); c.fill(); }
  }
  if (p.fert > 0) { c.fillStyle = '#9be36a'; c.font = 'bold 15px system-ui'; c.textAlign = 'right'; c.fillText('+'.repeat(p.fert), x + w - 9, y + h - 10); }
  if (p.crop) {
    const st = stageOf(p);
    c.save(); c.translate(x + w / 2, y + h - 24);
    if (st === 3) drawGlow(c, t, i);
    drawPlant(c, p.crop, st, t, { withered: p.withered, scale: PSCALE[p.crop], phase: i });
    c.restore();
    if (p.visitor) { c.save(); c.translate(x + w / 2, y + h - 24); visitor(c, p.visitor, t, i); c.restore(); }
  }
  if (p.weed) weed(c, x + w - 26, y + h - 22, t);
}

function particles(c, S, t) {
  const n = 26;
  for (let k = 0; k < n; k++) {
    const sp = 18 + hash(k) * 26, x = (hash(k + 3) * (W + 120) + Math.sin(t * 0.6 + k) * 30 + (S.id === 'summer' ? 0 : t * 6)) % (W + 60), y = (hash(k + 50) * H + t * sp) % (H + 20);
    c.save(); c.translate(x, S.id === 'summer' ? (hash(k + 50) * H + Math.sin(t * 0.7 + k) * 20) : y);
    if (S.id === 'spring') { c.rotate(t + k); c.fillStyle = k % 2 ? '#ffd1e3' : '#fff0f5'; c.beginPath(); c.ellipse(0, 0, 5, 2.8, 0, 0, TAU); c.fill(); }
    else if (S.id === 'summer') { c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + k); c.fillStyle = '#fff2a8'; c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); }
    else if (S.id === 'autumn') { c.rotate(t * 1.3 + k); c.fillStyle = ['#d9692b', '#c8412a', '#e7a02e', '#b5651d'][k % 4]; c.beginPath(); c.ellipse(0, 0, 7, 3.6, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(90,30,0,.4)'; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke(); }
    else { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(0, 0, 2.2 + hash(k) * 2.2, 0, TAU); c.fill(); }
    c.restore();
  }
}

function weatherFx(c, cw, ch, w, t, S) {
  if (w === 'rain') {
    c.fillStyle = 'rgba(70,100,130,.22)'; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = 'rgba(210,230,255,.6)'; c.lineWidth = 1.5; c.lineCap = 'round';
    for (let k = 0; k < 110; k++) { const x = (hash(k) * (cw + 100) - t * 30) % (cw + 60), y = (hash(k + 9) * ch + t * 520) % (ch + 40) - 20; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 16); c.stroke(); }
  } else if (w === 'cloudy') {
    c.fillStyle = 'rgba(80,100,120,.10)'; c.fillRect(0, 0, cw, ch);
    c.fillStyle = 'rgba(40,60,80,.07)';
    for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse((hash(k) * cw + t * 14 * (1 + k * 0.2)) % (cw + 300) - 150, hash(k + 5) * ch, 190, 70, 0, 0, TAU); c.fill(); }
  } else {
    const g = c.createRadialGradient(cw, 0, 10, cw, 0, Math.max(cw, ch) * 0.9); g.addColorStop(0, 'rgba(255,236,150,.5)'); g.addColorStop(0.45, 'rgba(255,236,150,.12)'); g.addColorStop(1, 'rgba(255,236,150,0)');
    c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    c.fillStyle = 'rgba(255,243,170,.9)'; c.beginPath(); c.arc(cw - 6, 6, 34 + Math.sin(t * 1.5) * 1.5, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,240,160,.05)'; c.lineWidth = 22;
    for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(cw - 6, 6); c.lineTo(cw - 6 - 420 - k * 150 + Math.sin(t * 0.5 + k) * 20, 6 + 500 + k * 60); c.stroke(); }
  }
}

function tooltip(c, s, i) {
  const p = s.plots[i], r = plotRect(i), st = stageOf(p);
  let txt = !p.tilled ? 'Untilled ground' : p.crop ? (p.withered ? 'Withered ' + CROP[p.crop].name : `${CROP[p.crop].name}  ·  stage ${st + 1}/4  ·  water ${Math.round(p.moisture * 100)}%`) : `Tilled soil  ·  water ${Math.round(p.moisture * 100)}%`;
  if (p.weed) txt += '  ·  weedy';
  c.font = 'bold 14px system-ui, sans-serif'; const tw = c.measureText(txt).width + 22, x = Math.min(W - tw - 6, Math.max(6, r.x + r.w / 2 - tw / 2)), y = r.y - 14;
  c.fillStyle = 'rgba(31,63,38,.92)'; rr(c, x, y, tw, 26, 13); c.fill();
  c.fillStyle = '#fff3d2'; c.textAlign = 'left'; c.fillText(txt, x + 11, y + 18);
}

function drops(c, s) {
  c.fillStyle = 'rgba(120,190,255,.95)'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1;
  s.fx.drops.forEach(d => {
    c.save(); c.translate(d.x, d.y); c.rotate(Math.atan2(d.vy, d.vx) - Math.PI / 2);
    c.scale(1.5, 1.5); c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(6, 1, 0, 6); c.quadraticCurveTo(-6, 1, 0, -8); c.fill(); c.stroke(); c.restore();
  });
}

function hand(c, s, t) {
  const tool = s.tool, k = tool === 'water' ? 1.05 : 0.85;
  c.save();
  if (tool === 'water') { const tip = canTip(s.fx.tilt); c.translate(s.ptr.x - tip.x * k, s.ptr.y - 46 - tip.y * k); }
  else c.translate(s.ptr.x + 38, s.ptr.y - 34 + Math.sin(t * 3) * 1.5);
  c.scale(k, k);
  c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 8; c.shadowOffsetY = 5;
  drawTool(c, tool, s.fx.tilt);
  c.restore();
  if (tool === 'seed') { const cr = CROP[s.crop]; c.fillStyle = 'rgba(31,63,38,.9)'; c.font = 'bold 12px system-ui'; const tw = c.measureText(cr.name).width + 14; rr(c, s.ptr.x + 46, s.ptr.y - 6, tw, 20, 10); c.fill(); c.fillStyle = '#fff3d2'; c.textAlign = 'left'; c.fillText(cr.name, s.ptr.x + 53, s.ptr.y + 8); }
}

export function render(c, s, cw, ch, dpr) {
  const sc = Math.min(cw / W, ch / H), ox = (cw - W * sc) / 2, oy = (ch - H * sc) / 2, t = s.time, S = SEASONS[seasonIdx(s.day)];
  s.view = { sc, ox, oy };
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  lawn(c, cw, ch, S, t);
  c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
  for (let r = 0; r < 4; r++) bed(c, r, S);
  for (let i = 0; i < COLS * 4; i++) plot(c, s, i, t);
  if (s.hover >= 0 && s.mode === 'play') {
    const r = plotRect(s.hover), col = TOOLS.find(x => x.id === s.tool).color;
    c.strokeStyle = '#fff8e0'; c.lineWidth = 5; rr(c, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 13); c.stroke();
    c.strokeStyle = col; c.lineWidth = 3; rr(c, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 13); c.stroke();
  }
  particles(c, S, t);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  weatherFx(c, cw, ch, weatherOf(s), t, S);
  c.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
  if (s.mode === 'play' || s.freeze) {
    if (s.hover >= 0 && s.fx.pour <= 0 && !s.freeze) tooltip(c, s, s.hover);
    if (s.ptr.inside) { drops(c, s); hand(c, s, t); }
  }
}

// Advance the watering-can tilt and falling droplets.
export function stepFx(s, dt) {
  const f = s.fx;
  f.pour = Math.max(0, f.pour - dt);
  f.tilt += ((s.tool === 'water' && f.pour > 0 ? 1 : 0) - f.tilt) * Math.min(1, dt * 12);
  if (f.pour > 0 && s.tool === 'water') {
    f.acc += dt;
    while (f.acc > 0.025) { f.acc -= 0.025; f.drops.push({ x: s.ptr.x + (f.rng() - 0.5) * 10, y: s.ptr.y - 46, vx: -10 + f.rng() * 20, vy: 40 + f.rng() * 60, life: 0 }); }
  }
  f.drops = f.drops.filter(d => { d.life += dt; d.vy += 700 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.y < s.ptr.y + 4 && d.life < 1; });
}
