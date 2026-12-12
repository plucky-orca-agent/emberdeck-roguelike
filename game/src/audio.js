// Synthesized WebAudio effects — no audio files, everything is oscillators.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  unlock() { ensureContext(); },
  play() { tone(520, 0.12, 'triangle', 0.1, 760); },
  hit() { tone(180, 0.14, 'sawtooth', 0.13, 70); tone(90, 0.18, 'square', 0.07, 45); },
  block() { tone(300, 0.12, 'triangle', 0.1, 210); },
  hurt() { tone(240, 0.2, 'sawtooth', 0.12, 110); },
  heal() { tone(523, 0.16, 'sine', 0.1); tone(784, 0.22, 'sine', 0.1, null, 0.1); },
  coin() { tone(988, 0.09, 'square', 0.06); tone(1319, 0.16, 'square', 0.06, null, 0.07); },
  power() { tone(392, 0.25, 'triangle', 0.11, 587); tone(784, 0.3, 'sine', 0.08, null, 0.12); },
  death() { tone(320, 0.4, 'sawtooth', 0.1, 55); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.12, null, i * 0.14)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, null, i * 0.18)); },
  click() { tone(660, 0.06, 'triangle', 0.07); },
  error() { tone(160, 0.16, 'square', 0.08, 120); },
};
