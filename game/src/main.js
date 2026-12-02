// Boot, game loop and wiring.
import { createState, hasSave } from './state.js';
import { render, stepFx } from './render.js';
import { bindInput } from './input.js';
import { buildUI, refresh, overlays } from './ui.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
const q = new URLSearchParams(location.search);
const s = createState(+q.get('seed') || undefined);
let cw = 0, ch = 0, dpr = 1;

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  dpr = Math.min(2, window.devicePixelRatio || 1); cw = Math.max(100, r.width); ch = Math.max(100, r.height);
  canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
}
new ResizeObserver(resize).observe(canvas.parentElement);
window.addEventListener('resize', resize);
resize();

buildUI(s);
bindInput(s, canvas);
if (q.get('shot')) applyShot(s, q.get('shot'), +q.get('seed') || 1);
else if (hasSave() === false) s.mode = 'title';
overlays();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!s.freeze && s.mode !== 'paused') { s.time += dt; stepFx(s, dt); }
  render(ctx, s, cw, ch, dpr);
  if (s.dirty) { s.dirty = false; refresh(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__garden = s; // handy for debugging
