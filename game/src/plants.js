// Vector art for every crop at every growth stage (0 seed, 1 sprout, 2 growing, 3 ready) + wither/glow.
const TAU = Math.PI * 2, UP = -Math.PI / 2;
const hash = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

function leaf(c, x, y, len, wid, ang, col, vein = 'rgba(0,0,0,.18)') {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -wid, len, 0); c.quadraticCurveTo(len * 0.5, wid, 0, 0);
  c.fillStyle = col; c.fill();
  c.strokeStyle = vein; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.85, 0); c.stroke(); c.restore();
}
function ball(c, x, y, r, col, hi = 'rgba(255,255,255,.55)', ry = r) {
  const g = c.createRadialGradient(x - r * 0.35, y - ry * 0.4, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, hi); g.addColorStop(0.35, col); g.addColorStop(1, col);
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(60,20,10,.28)'; c.lineWidth = 1.2; c.stroke();
}
function stem(c, x0, y0, x1, y1, w, col, bend = 0) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1); c.stroke();
}
function fan(c, n, len, wid, spread, col, col2, y = 0) {
  for (let i = 0; i < n; i++) { const a = UP + (i / (n - 1) - 0.5) * spread; leaf(c, 0, y, len * (1 - Math.abs(i / (n - 1) - 0.5) * 0.35), wid, a, i % 2 ? col : col2); }
}
function sparkle(c, x, y, r, a) {
  c.save(); c.translate(x, y); c.globalAlpha = a; c.fillStyle = '#fff6c2';
  c.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r; c.lineTo(Math.cos(i * Math.PI / 4 + UP) * rr, Math.sin(i * Math.PI / 4 + UP) * rr); } c.closePath(); c.fill(); c.restore();
}

const GREEN = '#4fa03e', GREEN2 = '#3b8a35', DEEP = '#2f6f2f', LIGHT = '#8fd05a';
const SPROUT = { radish: '#5fae45', lettuce: '#9ad25f', carrot: '#5fae45', strawberry: '#4a9a42', tomato: '#4fa03e', sunflower: '#4fa03e', corn: '#6fbd45', pumpkin: '#3f9440' };

function seedling(c, id) {
  stem(c, 0, 0, 0, -9, 2.5, '#6fb04a');
  leaf(c, 0, -8, 9, 4, UP - 0.9, SPROUT[id]); leaf(c, 0, -8, 9, 4, UP + 0.9, SPROUT[id]);
}

const ART = {
  radish(c, st) {
    if (st === 2) { fan(c, 5, 26, 7, 1.7, GREEN, GREEN2, -4); ball(c, 0, -3, 7, '#d6405a'); }
    else { fan(c, 7, 38, 9, 2, GREEN, DEEP, -10); stem(c, 0, 4, 0, 10, 3, '#f3e6e0'); ball(c, 0, -5, 13, '#d9304f', 'rgba(255,200,200,.8)', 12); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-4, -9, 3, 5, 0.6, 0, TAU); c.fill(); }
  },
  lettuce(c, st) {
    if (st === 2) { fan(c, 7, 24, 8, 2.6, '#8fcf58', '#74bb48', -2); ball(c, 0, -8, 9, '#b5e07a', 'rgba(255,255,220,.7)'); }
    else {
      fan(c, 9, 42, 14, 3, '#79c04c', '#62ac43', -2);
      fan(c, 7, 34, 13, 2.3, '#9ad25f', '#86c653', -4);
      ball(c, 0, -17, 17, '#bfe887', 'rgba(255,255,230,.85)', 15);
      c.strokeStyle = 'rgba(70,130,50,.35)'; c.lineWidth = 1.5;
      [-8, 0, 8].forEach(x => { c.beginPath(); c.moveTo(x, -5); c.quadraticCurveTo(x * 1.5, -17, x * 0.8, -28); c.stroke(); });
    }
  },
  carrot(c, st) {
    const frond = (x, h, a) => {
      stem(c, 0, 0, x, -h, 2, '#4a9a42', a);
      for (let k = 1; k <= 4; k++) { const f = k / 4.4, px = x * f, py = -h * f; leaf(c, px, py, 11 - k, 3, UP - 0.9, GREEN); leaf(c, px, py, 11 - k, 3, UP + 0.9, GREEN2); }
      leaf(c, x, -h, 8, 2.6, UP, LIGHT);
    };
    const h = st === 2 ? 30 : 46;
    [-16, -8, 0, 8, 16].forEach((x, i) => frond(x * (st === 2 ? 0.7 : 1), h - Math.abs(x) * 0.5 + (i % 2) * 4, x * 0.3));
    if (st === 3) { c.beginPath(); c.ellipse(0, -1, 13, 7, 0, Math.PI, TAU); c.fillStyle = '#f08a24'; c.fill(); c.strokeStyle = '#b9560f'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(160,70,10,.5)'; [-5, 3].forEach(x => { c.beginPath(); c.moveTo(x - 3, -4); c.lineTo(x + 3, -4); c.stroke(); }); }
    else { c.fillStyle = '#f08a24'; c.beginPath(); c.ellipse(0, 0, 5, 3, 0, Math.PI, TAU); c.fill(); }
  },
  tomato(c, st) {
    const H = st === 2 ? 56 : 78;
    stem(c, 18, 2, 16, -H - 4, 4, '#b98558'); c.strokeStyle = '#8a5a33'; c.lineWidth = 1; c.strokeRect(16, -H - 4, 0.1, H + 6);
    stem(c, 0, 0, 6, -H, 3, '#4a9a42', -6);
    const n = st === 2 ? 4 : 6;
    for (let i = 0; i < n; i++) { const y = -10 - i * (H / n), x = 2 + i * 0.6, sd = i % 2 ? 1 : -1; leaf(c, x, y, 25 - i, 8, sd > 0 ? -0.35 : Math.PI + 0.35, i % 2 ? GREEN : GREEN2); leaf(c, x, y - 4, 16, 6, sd > 0 ? -0.9 : Math.PI + 0.9, LIGHT); }
    const fr = st === 2 ? [[-10, -26, 6], [14, -38, 5]] : [[-14, -22, 9], [15, -34, 9], [-12, -50, 8.5], [10, -60, 8]];
    fr.forEach(([x, y, r]) => { stem(c, x * 0.3, y - r - 6, x, y - r + 1, 1.5, '#3b8a35'); ball(c, x, y, r, st === 2 ? '#79bf4c' : '#e0392e', st === 2 ? 'rgba(255,255,200,.7)' : 'rgba(255,210,200,.85)', r * 0.9); if (st === 3) { leaf(c, x, y - r * 0.8, 6, 2, UP - 1.2, DEEP); leaf(c, x, y - r * 0.8, 6, 2, UP + 1.2, DEEP); } });
  },
  pumpkin(c, st) {
    stem(c, -10, 0, -44, -8, 3, '#4a9a42', 0); stem(c, 10, 0, 44, -10, 3, '#4a9a42', 0);
    const big = (x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r, r * 0.8, 0, 0, TAU); c.fillStyle = '#3f9440'; c.fill(); c.strokeStyle = '#2b6f2f'; c.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k * 0.55) * r * 0.9, Math.sin(k * 0.55) * r * 0.7); c.stroke(); } c.restore(); };
    if (st === 2) { big(-30, -20, 16, -0.2); big(30, -22, 17, 0.2); big(0, -34, 15, 0); ball(c, 0, -8, 9, '#8dc656', 'rgba(255,255,200,.7)', 7); c.fillStyle = '#ffd23f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(24 + Math.cos(i * 1.05) * 6, -44 + Math.sin(i * 1.05) * 6, 4, 2.2, i * 1.05, 0, TAU); c.fill(); } }
    else {
      big(-38, -16, 20, -0.25); big(40, -18, 21, 0.25);
      const g = c.createRadialGradient(-8, -26, 4, 0, -20, 36); g.addColorStop(0, '#ffb14d'); g.addColorStop(0.6, '#f0801f'); g.addColorStop(1, '#c85a12');
      [[-14, 14], [14, 14], [0, 18]].forEach(([x, r], i) => { c.beginPath(); c.ellipse(x * 1.1, -18, r + 6, 20, 0, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = '#b14e0e'; c.lineWidth = 1.4; c.stroke(); });
      c.strokeStyle = 'rgba(150,60,5,.35)'; c.lineWidth = 1.5; [-9, 9].forEach(x => { c.beginPath(); c.moveTo(x, -36); c.quadraticCurveTo(x * 1.8, -18, x, -1); c.stroke(); });
      stem(c, 0, -37, 3, -48, 6, '#5a7f2b', 3); big(-3, -40, 10, -0.8);
    }
  },
  sunflower(c, st) {
    const H = st === 2 ? 56 : 92, sway = st === 3 ? 4 : 0;
    stem(c, 0, 2, sway, -H, st === 2 ? 5 : 7, '#4a9a42', 2);
    const n = st === 2 ? 2 : 3;
    for (let i = 0; i < n; i++) { const y = -14 - i * (H / (n + 0.6)); leaf(c, 0, y, 28 - i * 3, 10, i % 2 ? -0.25 : Math.PI + 0.25, GREEN); }
    if (st === 2) { ball(c, sway, -H - 6, 10, '#5fae45', 'rgba(255,255,200,.5)'); for (let i = 0; i < 8; i++) leaf(c, sway, -H - 6, 11, 3, i * TAU / 8, '#f6c93a'); ball(c, sway, -H - 6, 6, '#6b8f2c', 'rgba(255,255,200,.4)'); return; }
    c.save(); c.translate(sway, -H - 8);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) leaf(c, 0, 0, 30 - r * 5, 6.5 - r, i * TAU / 16 + r * 0.2, r ? '#ffd23f' : '#f2a91e', 'rgba(150,80,0,.25)');
    ball(c, 0, 0, 14, '#5a3a1e', 'rgba(150,100,50,.8)');
    c.fillStyle = 'rgba(30,15,5,.55)'; for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 3 + (i % 5) * 2; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.2, 0, TAU); c.fill(); }
    c.restore();
  },
  strawberry(c, st) {
    const tri = (x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); [-0.7, 0, 0.7].forEach((d, i) => leaf(c, 0, 0, 22 * s, 9 * s, UP + d, i === 1 ? GREEN : GREEN2, 'rgba(0,0,0,.25)')); stem(c, 0, 0, 0, 5, 2, '#5aa045'); c.restore(); };
    tri(-18, -8, 1, -0.5); tri(18, -8, 1, 0.5); tri(0, -14, 1.1, 0);
    if (st === 2) { c.fillStyle = '#fffaf0'; [[-8, -34], [12, -30]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x + Math.cos(i * 1.26) * 4, y + Math.sin(i * 1.26) * 4, 3, 2, i * 1.26, 0, TAU); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); c.fillStyle = '#fffaf0'; }); }
    else {
      [[-24, 6, 8], [-8, 10, 9], [12, 8, 8.5], [27, 4, 7.5]].forEach(([x, y, r]) => {
        c.beginPath(); c.moveTo(x - r, y - r); c.quadraticCurveTo(x - r * 1.1, y + r * 1.2, x, y + r * 1.5); c.quadraticCurveTo(x + r * 1.1, y + r * 1.2, x + r, y - r); c.quadraticCurveTo(x, y - r * 1.4, x - r, y - r);
        const g = c.createRadialGradient(x - 3, y - 2, 1, x, y, r * 1.5); g.addColorStop(0, '#ff7a86'); g.addColorStop(1, '#d6203a'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8f1428'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#ffe58a'; [[-3, -1], [3, 1], [0, 5], [-4, 4], [4, 6]].forEach(([dx, dy]) => c.fillRect(x + dx, y + dy, 1.4, 1.8));
        leaf(c, x, y - r, 6, 2.4, UP - 0.7, DEEP); leaf(c, x, y - r, 6, 2.4, UP + 0.7, DEEP);
      });
      c.fillStyle = '#fffaf0'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(2 + Math.cos(i * 1.26) * 4, -34 + Math.sin(i * 1.26) * 4, 3, 2, i * 1.26, 0, TAU); c.fill(); }
    }
  },
  corn(c, st) {
    const H = st === 2 ? 52 : 86;
    stem(c, 0, 2, 0, -H, st === 2 ? 5 : 7, '#6fae3c', 1);
    const blades = st === 2 ? 5 : 8;
    for (let i = 0; i < blades; i++) {
      const y = -8 - i * (H * 0.85 / blades), sd = i % 2 ? 1 : -1, L = (st === 2 ? 30 : 42) - i * 2;
      c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(sd * L * 0.5, y - 16, sd * L * 0.95, y - 6, sd * L, y + 14 + i); c.bezierCurveTo(sd * L * 0.7, y - 2, sd * L * 0.3, y - 2, 0, y + 3);
      c.fillStyle = i % 2 ? '#6fbd45' : '#58a63a'; c.fill(); c.strokeStyle = 'rgba(40,90,30,.45)'; c.lineWidth = 1; c.stroke();
    }
    if (st === 3) {
      [[-1, -52], [1, -40]].forEach(([sd, y]) => {
        c.save(); c.translate(sd * 8, y); c.rotate(sd * 0.25);
        c.beginPath(); c.ellipse(0, 0, 7, 17, 0, 0, TAU); c.fillStyle = '#f2c230'; c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = -3; k <= 3; k++) for (let j = -2; j <= 2; j++) c.fillRect(k * 2 - 1, j * 6 - 1, 1.5, 3);
        leaf(c, 0, 14, 20, 6, UP - 0.5, '#76b84a'); leaf(c, 0, 14, 20, 6, UP + 0.5, '#5aa03a'); leaf(c, 0, 14, 18, 5, UP, '#8bcb5c');
        c.restore();
      });
      c.strokeStyle = '#e8c860'; c.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, -H); c.quadraticCurveTo(i * 4, -H - 10, i * 7, -H - 6 - Math.abs(i)); c.stroke(); }
    } else { leaf(c, 0, -H, 16, 4, UP, '#8bcb5c'); }
  },
};

function mound(c, id) {
  c.fillStyle = 'rgba(70,40,20,.35)'; c.beginPath(); c.ellipse(0, 2, 16, 5, 0, 0, TAU); c.fill();
  c.fillStyle = '#8a5a33'; c.beginPath(); c.ellipse(0, -1, 11, 5, 0, Math.PI, TAU); c.fill();
  c.fillStyle = CROP_SEED[id]; c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 1; c.beginPath(); c.ellipse(5, -3, 3.2, 1.8, -0.5, 0, TAU); c.fill(); c.stroke();
}
const CROP_SEED = { radish: '#efe2bd', lettuce: '#d6c98c', carrot: '#e8a35a', strawberry: '#d8c070', tomato: '#f3d98a', sunflower: '#e8e0d0', corn: '#f0c83c', pumpkin: '#efe2c0' };

function withered(c, id) {
  c.strokeStyle = '#8a6a3c'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(2, -22, 16, -30); c.stroke();
  leaf(c, 3, -14, 16, 4, UP + 1.9, '#a38449'); leaf(c, 8, -24, 14, 4, UP - 1.7, '#8f7138'); leaf(c, 14, -29, 12, 3.5, 0.9, '#a38449');
  c.fillStyle = 'rgba(70,40,20,.5)'; c.beginPath(); c.ellipse(0, 2, 14, 4, 0, 0, TAU); c.fill();
}

export function drawGlow(c, t, k = 0) {
  const a = 0.32 + 0.12 * Math.sin(t * 3 + k);
  const g = c.createRadialGradient(0, -34, 4, 0, -34, 66); g.addColorStop(0, `rgba(255,226,120,${a + 0.2})`); g.addColorStop(1, 'rgba(255,226,120,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, -34, 66, 0, TAU); c.fill();
  for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + hash(k + i) * 3) % 1; sparkle(c, (hash(k * 3 + i) - 0.5) * 70, -20 - hash(k * 5 + i) * 60 - ph * 8, 4 + hash(i + k) * 3, Math.sin(ph * Math.PI)); }
}

// Draw at the plant's base centre (0,0). o: {withered, scale, sway(rad)}
export function drawPlant(c, id, stage, t = 0, o = {}) {
  c.save(); c.scale(o.scale || 1, o.scale || 1);
  if (o.withered) { withered(c, id); c.restore(); return; }
  if (stage === 0) { mound(c, id); c.restore(); return; }
  c.rotate(Math.sin(t * 1.5 + (o.phase || 0)) * 0.018 * stage);
  if (stage === 1) seedling(c, id); else ART[id](c, stage);
  c.restore();
}
