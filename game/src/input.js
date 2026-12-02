// Mouse and keyboard handling.
import { TOOLS } from './config.js';
import { plotAt } from './render.js';
import { act } from './ui.js';
import * as audio from './audio.js';

export function bindInput(s, canvas) {
  const toWorld = e => {
    const r = canvas.getBoundingClientRect(), v = s.view;
    return { x: (e.clientX - r.left - v.ox) / v.sc, y: (e.clientY - r.top - v.oy) / v.sc };
  };
  canvas.addEventListener('pointermove', e => { const p = toWorld(e); s.ptr.x = p.x; s.ptr.y = p.y; s.ptr.inside = true; s.hover = plotAt(p.x, p.y); });
  canvas.addEventListener('pointerleave', () => { s.ptr.inside = false; s.hover = -1; });
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const p = toWorld(e); s.ptr.x = p.x; s.ptr.y = p.y; s.ptr.inside = true; s.hover = plotAt(p.x, p.y);
    act.use(s.hover);
  });
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (s.mode === 'summary' && (k === ' ' || k === 'enter')) { e.preventDefault(); act.closeSummary(); return; }
    if (s.mode === 'help' && (k === 'escape' || k === 'enter')) { act.closeHelp(); return; }
    if (k === 'm') act.mute();
    else if (k === 'p' || (k === 'escape' && (s.mode === 'play' || s.mode === 'paused'))) act.pause();
    else if (s.mode !== 'play') return;
    else if (k >= '1' && k <= '5') act.tool(TOOLS[+k - 1].id);
    else if (k === 'q') act.cycleCrop(-1);
    else if (k === 'e') act.cycleCrop(1);
    else if (k === 'n') act.endDay();
    else if (k === 'h' || k === '?') act.help();
  });
  window.addEventListener('pointerdown', () => audio.setMuted(audio.isMuted()), { once: true });
}
