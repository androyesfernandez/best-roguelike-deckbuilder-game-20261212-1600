// Synthesized WebAudio: paper rustle, ink splash, stamp thump, fold snap.
// No audio files, no network — everything is oscillators + filtered noise.
let ctx = null, muted = false;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, filterFreq, gain = 0.1, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filterFreq; f.Q.value = 0.8;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(t0);
}
export const sfx = {
  play() { noise(0.12, 2600, 0.09); tone(520, 0.1, 'triangle', 0.06, 780); },        // paper rustle
  fold() { noise(0.07, 3800, 0.12); tone(880, 0.07, 'square', 0.03, 440, 0.03); },   // fold snap
  hit() { noise(0.1, 900, 0.14); tone(160, 0.14, 'sawtooth', 0.08, 70); },            // ink splat
  block() { tone(300, 0.12, 'triangle', 0.1, 210); noise(0.06, 1500, 0.05); },
  splash() { noise(0.35, 600, 0.12); tone(220, 0.3, 'sine', 0.07, 90); },            // tide rising
  stamp() { tone(90, 0.22, 'sine', 0.22, 45); noise(0.08, 500, 0.1); },              // hanko thump
  coin() { tone(1320, 0.09, 'square', 0.04); tone(1760, 0.14, 'square', 0.04, null, 0.07); },
  hurt() { tone(240, 0.2, 'sawtooth', 0.1, 110); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, null, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.14)); },
  turn() { noise(0.09, 2000, 0.06); tone(440, 0.09, 'triangle', 0.05, 560); },
};
