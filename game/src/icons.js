// Small vector icons (tools, weather) drawn in code; reused for cursor, toolbar and HUD.
import { drawPlant } from './plants.js';

export function mk(w, h, fn) {
  const d = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas');
  c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.width = w + 'px'; c.style.height = h + 'px';
  const x = c.getContext('2d'); x.scale(d, d); x.translate(w / 2, h / 2); fn(x); return c;
}
export const toolIcon = (id, size) => mk(size, size, c => { c.scale(size / 100, size / 100); drawTool(c, id, 0); });
export const cropIcon = (id, size, stage = 3) => mk(size, size, c => {
  c.translate(0, size * 0.42); const k = size / 100; c.scale(k, k); drawPlant(c, id, stage, 0, {});
});

// Spout rose position (local box coords) after tilting; used to spawn water drops.
export function canTip(tilt) {
  const a = -tilt * 0.6, x = -47, y = -15;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
}

function path(c, fill, stroke, lw) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
}

export function drawTool(c, id, tilt) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (id === 'water') {
    c.rotate(-tilt * 0.6);
    c.strokeStyle = '#1d5e50'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(22, -14); c.bezierCurveTo(58, -26, 58, 20, 24, 16); c.stroke();   // rear handle
    c.beginPath(); c.moveTo(-6, -22); c.bezierCurveTo(-4, -50, 28, -50, 26, -22); c.stroke(); // top handle
    c.strokeStyle = '#2c8d77'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(-20, 16); c.lineTo(-42, -10); c.stroke();                         // spout
    c.save(); c.translate(-47, -15); c.rotate(-0.85);
    c.beginPath(); c.ellipse(0, 0, 5, 12, 0, 0, 7); path(c, '#f0c75a', '#b98a2a', 2);          // rose
    c.fillStyle = '#7b5a16'; [-6, 0, 6].forEach(y => { c.beginPath(); c.arc(0, y, 1.3, 0, 7); c.fill(); });
    c.restore();
    const g = c.createLinearGradient(-26, 0, 30, 0); g.addColorStop(0, '#3aa58b'); g.addColorStop(0.6, '#2c8d77'); g.addColorStop(1, '#1f6f5c');
    c.beginPath(); c.moveTo(-24, -20); c.lineTo(28, -20); c.lineTo(32, 26); c.quadraticCurveTo(32, 34, 24, 34); c.lineTo(-18, 34); c.quadraticCurveTo(-26, 34, -26, 26); c.closePath();
    path(c, g, '#17493f', 2.5);
    c.beginPath(); c.ellipse(2, -20, 26, 6, 0, 0, 7); path(c, '#1f6f5c', '#17493f', 2);
    c.beginPath(); c.ellipse(2, -20, 18, 3.4, 0, 0, 7); path(c, '#0f3a31');
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-15, -8); c.lineTo(-13, 24); c.stroke();
    c.fillStyle = '#f6e7b4'; c.fillRect(-22, 4, 52, 6);
  } else if (id === 'till') {
    c.rotate(0.6);
    c.beginPath(); c.roundRect(-5, -2, 10, 54, 5); path(c, '#b07a45', '#6b4528', 2.5);        // handle
    c.beginPath(); c.roundRect(-8, 44, 16, 9, 4); path(c, '#8a5a33', '#5a3a20', 2);
    c.beginPath(); c.moveTo(-5, 0); c.lineTo(-17, -12); c.quadraticCurveTo(-18, -38, 0, -50); c.quadraticCurveTo(18, -38, 17, -12); c.lineTo(5, 0); c.closePath();
    const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, '#dfe6e8'); g.addColorStop(1, '#8da2ab');
    path(c, g, '#4f6169', 2.5);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -14); c.lineTo(-8, -36); c.stroke();
  } else if (id === 'harvest') {
    c.rotate(0.35);
    c.beginPath(); c.roundRect(-6, 4, 12, 46, 6); path(c, '#c4864a', '#6b4528', 2.5);
    c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(-4, -22, -34, -34); c.quadraticCurveTo(-52, -26, -44, -6); c.quadraticCurveTo(-30, -18, -4, -10); c.closePath();
    const g = c.createLinearGradient(-50, -34, 0, 0); g.addColorStop(0, '#f1f5f6'); g.addColorStop(1, '#97aab3');
    path(c, g, '#4f6169', 2.5);
    c.fillStyle = '#d9692b'; c.beginPath(); c.arc(0, 4, 4, 0, 7); c.fill();
  } else if (id === 'compost') {
    c.beginPath(); c.moveTo(-28, -30); c.quadraticCurveTo(-36, 4, -30, 36); c.quadraticCurveTo(0, 44, 30, 36); c.quadraticCurveTo(36, 4, 28, -30); c.closePath();
    const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#9a6a3f'); g.addColorStop(1, '#6b4528');
    path(c, g, '#4a2e18', 2.5);
    c.beginPath(); c.moveTo(-28, -30); c.lineTo(-20, -42); c.lineTo(-10, -30); c.lineTo(0, -42); c.lineTo(10, -30); c.lineTo(20, -42); c.lineTo(28, -30); c.closePath(); path(c, '#b98558', '#4a2e18', 2);
    c.fillStyle = '#6fbd45'; c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-26, 18, -18, -6); c.quadraticCurveTo(10, -4, 0, 22); c.fill();
    c.strokeStyle = '#2f5d34'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 24); c.lineTo(-12, 2); c.stroke();
    c.fillStyle = '#f6e7b4'; [[18, -8], [22, 14], [10, 26]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); });
  } else { // seed packet
    c.rotate(-0.12);
    c.beginPath(); c.roundRect(-28, -42, 56, 84, 5); path(c, '#fff3d2', '#9b7a3c', 2.5);
    c.beginPath(); c.moveTo(-28, -42); c.lineTo(-20, -34); c.lineTo(-12, -42); c.lineTo(-4, -34); c.lineTo(4, -42); c.lineTo(12, -34); c.lineTo(20, -42); c.lineTo(28, -42); c.lineTo(28, -30); c.lineTo(-28, -30); c.closePath(); path(c, '#c8623f', '#8e3f26', 2);
    c.fillStyle = '#6fbd45'; c.strokeStyle = '#2f5d34'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, 6, 17, 0, 7); path(c, '#dff0b8', '#2f5d34', 2);
    c.beginPath(); c.moveTo(0, 18); c.lineTo(0, 2); c.stroke();
    c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(-16, 0, -12, -10); c.quadraticCurveTo(-2, -8, 0, 6); c.fill();
    c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(14, -4, 11, -12); c.quadraticCurveTo(2, -10, 0, 2); c.fill();
    c.fillStyle = '#8e3f26'; c.fillRect(-14, 29, 28, 3);
  }
  c.restore();
}

export function drawWeather(c, kind, s = 1) {
  c.save(); c.scale(s, s); c.lineCap = 'round';
  const cloud = (col, dx = 0, dy = 0) => {
    c.fillStyle = col; c.beginPath(); c.arc(-7 + dx, 2 + dy, 6, 0, 7); c.arc(0 + dx, -2 + dy, 8, 0, 7); c.arc(8 + dx, 2 + dy, 6, 0, 7); c.rect(-7 + dx, 2 + dy, 15, 6); c.fill();
  };
  if (kind === 'sunny') {
    c.strokeStyle = '#f2b632'; c.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.stroke(); }
    c.fillStyle = '#ffd05a'; c.strokeStyle = '#e29a14'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.stroke();
  } else if (kind === 'cloudy') {
    c.fillStyle = '#ffd05a'; c.beginPath(); c.arc(6, -6, 6, 0, 7); c.fill();
    cloud('#b9c6cd', -1, 2); cloud('#e9eff2', -1, 0.5);
  } else {
    cloud('#8fa3ae', 0, -3);
    c.strokeStyle = '#3b86c6'; c.lineWidth = 2.2;
    [-7, 0, 7].forEach((x, i) => { c.beginPath(); c.moveTo(x - 1, 7 + i % 2); c.lineTo(x - 3, 12 + i % 2); c.stroke(); });
  }
  c.restore();
}
export const weatherIcon = (kind, size) => mk(size, size, c => drawWeather(c, kind, size / 30));
