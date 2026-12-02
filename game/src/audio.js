// WebAudio-synthesised sound effects. Every call is a safe no-op when audio is unavailable.
let ctx = null, master = null, muted = false;

function ac() {
  if (muted) return null;
  try {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ctx = new A(); master = ctx.createGain(); master.gain.value = 0.45; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch (e) { ctx = null; return null; }
}
function tone(f, d, type = 'sine', v = 0.2, at = 0, to = 0) {
  const a = ac(); if (!a) return;
  try {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  } catch (e) { /* ignore */ }
}
function noise(d, v, freq) {
  const a = ac(); if (!a) return;
  try {
    const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = v;
    src.connect(f); f.connect(g); g.connect(master); src.start();
  } catch (e) { /* ignore */ }
}
const SFX = {
  plant: () => { tone(330, 0.09, 'triangle', 0.25); tone(494, 0.14, 'triangle', 0.2, 0.07); },
  water: () => { noise(0.55, 0.35, 3200); tone(700, 0.3, 'sine', 0.05, 0, 400); },
  till: () => { noise(0.14, 0.5, 600); tone(110, 0.12, 'sine', 0.2, 0, 60); },
  harvest: () => { tone(523, 0.08, 'square', 0.1); tone(659, 0.08, 'square', 0.1, 0.07); tone(784, 0.18, 'square', 0.1, 0.14); },
  coin: () => { tone(988, 0.07, 'square', 0.09); tone(1319, 0.25, 'square', 0.09, 0.07); },
  day: () => [392, 494, 587, 784].forEach((f, i) => tone(f, 0.25, 'sine', 0.18, i * 0.1)),
  error: () => tone(170, 0.16, 'sawtooth', 0.1, 0, 110),
  click: () => tone(620, 0.04, 'triangle', 0.12),
  festival: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.2, i * 0.11)),
};
export const play = name => { try { (SFX[name] || SFX.click)(); } catch (e) { /* ignore */ } };
export const setMuted = m => { muted = m; };
export const isMuted = () => muted;
