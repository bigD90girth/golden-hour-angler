// WebAudio synth: every sound is generated, no audio files. Lazily created
// on the first user gesture so browsers never block it.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.1, lowpass = 1200, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.05, 2400); tone(620, 0.3, 'sine', 0.04, 180); },
  splash() { noiseBurst(0.28, 0.14, 900); tone(220, 0.18, 'sine', 0.06, 90); },
  plip() { tone(880, 0.09, 'sine', 0.05, 520); },
  bite() { tone(1180, 0.12, 'triangle', 0.14); tone(1560, 0.16, 'triangle', 0.14, null, 0.1); },
  hook() { tone(340, 0.2, 'sawtooth', 0.07, 720); noiseBurst(0.2, 0.1, 1400); },
  reelTick() { tone(1900, 0.03, 'square', 0.018); },
  strain() { tone(140, 0.25, 'sawtooth', 0.05, 110); },
  snap() { noiseBurst(0.12, 0.2, 3800); tone(900, 0.3, 'sine', 0.1, 140); },
  land() { noiseBurst(0.4, 0.16, 800); tone(392, 0.22, 'triangle', 0.12); tone(587, 0.3, 'triangle', 0.12, null, 0.12); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, null, i * 0.11)); },
  coin() { tone(1320, 0.09, 'square', 0.05); tone(1760, 0.16, 'square', 0.05, null, 0.07); },
  buy() { tone(784, 0.12, 'triangle', 0.11); tone(1175, 0.2, 'triangle', 0.11, null, 0.09); },
  denied() { tone(196, 0.2, 'square', 0.06); },
  quest() { [659, 880, 1109].forEach((f, i) => tone(f, 0.26, 'sine', 0.11, null, i * 0.09)); },
  dial() { tone(1047, 0.06, 'sine', 0.06); },
  night() { tone(440, 0.6, 'sine', 0.05, 330); },
};
