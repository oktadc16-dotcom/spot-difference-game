// Tiny WebAudio chimes, synthesized so the game ships no audio files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  found() { tone(880, 0, 0.16); tone(1318, 0.09, 0.22); },
  miss() { tone(180, 0, 0.18, 'triangle', 0.1); },
  hint() { tone(1046, 0, 0.14); tone(1568, 0.1, 0.18); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle')); },
  click() { tone(660, 0, 0.07, 'triangle', 0.06); },
};
