// Tiny synthesized sound kit — no audio files, everything is WebAudio.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  found(combo = 1) {
    const base = 523 * Math.pow(1.059, Math.min(combo - 1, 7));
    tone(base, 0, 0.16, 'triangle', 0.2);
    tone(base * 1.5, 0.07, 0.2, 'triangle', 0.18);
    tone(base * 2, 0.14, 0.26, 'sine', 0.14);
  },
  wrong() {
    tone(196, 0, 0.18, 'sawtooth', 0.07);
    tone(147, 0.09, 0.22, 'sawtooth', 0.07);
  },
  hint() {
    tone(880, 0, 0.3, 'sine', 0.12);
    tone(1175, 0.12, 0.36, 'sine', 0.1);
  },
  tick() { tone(1046, 0, 0.07, 'square', 0.045); },
  clear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.18));
  },
  over() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.14));
  },
  click() { tone(660, 0, 0.06, 'triangle', 0.08); },
};
