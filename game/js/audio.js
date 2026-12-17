// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx = null, muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', vol = 0.16) {
  if (muted) return;
  const a = ac(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.02);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  found(combo) { const base = 660 + Math.min(combo, 8) * 60; tone(base, 0, 0.14); tone(base * 1.5, 0.07, 0.2); },
  wrong() { tone(160, 0, 0.22, 'sawtooth', 0.1); tone(120, 0.05, 0.25, 'sawtooth', 0.09); },
  hint() { tone(990, 0, 0.12, 'triangle'); tone(1320, 0.1, 0.16, 'triangle'); },
  tick() { tone(1180, 0, 0.05, 'square', 0.045); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.32, 'triangle', 0.18)); },
  over() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.16)); },
  click() { tone(740, 0, 0.06, 'triangle', 0.08); },
};
