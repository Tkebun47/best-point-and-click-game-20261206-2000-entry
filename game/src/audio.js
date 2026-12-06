// Every sound is synthesised with WebAudio — no audio files, no network.
// The context is created on the first user gesture (browser autoplay rules);
// until then every call is a silent no-op, which also keeps screenshots quiet.
import { G } from './config.js';

let ctx = null;
let master = null;
let ambienceStarted = false;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = G.muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startAmbience();
}

export function setMuted(muted) {
  G.muted = muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

function tone(freq, dur, { type = 'sine', vol = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { vol = 0.15, from = 400, to = 400, delay = 0, q = 0.8 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// Soft rain-and-wind bed: looped filtered noise, breathing slowly.
function startAmbience() {
  if (!ctx || ambienceStarted) return;
  ambienceStarted = true;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.92 + white * 0.08; // brown-ish rumble
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const gain = ctx.createGain();
  gain.gain.value = 0.055;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  click() { tone(660, 0.07, { type: 'triangle', vol: 0.12 }); },
  step() { noise(0.05, { vol: 0.03, from: 300, to: 180 }); },
  pickup() { tone(523, 0.12, { type: 'triangle', vol: 0.16 }); tone(784, 0.16, { type: 'triangle', vol: 0.16, delay: 0.07 }); },
  pour() { noise(0.7, { vol: 0.1, from: 900, to: 500, q: 2 }); },
  matchStrike() { noise(0.22, { vol: 0.2, from: 2600, to: 900, q: 1.4 }); },
  flame() { noise(0.9, { vol: 0.16, from: 300, to: 1400, q: 0.7 }); tone(196, 0.8, { type: 'sine', vol: 0.06, slideTo: 262 }); },
  keyJingle() { [1568, 2093, 1760].forEach((f, i) => tone(f, 0.14, { type: 'triangle', vol: 0.1, delay: i * 0.06 })); },
  unlock() { tone(220, 0.1, { type: 'square', vol: 0.05 }); tone(440, 0.18, { type: 'triangle', vol: 0.14, delay: 0.09 }); },
  doorCreak() { tone(140, 0.6, { type: 'sawtooth', vol: 0.035, slideTo: 210 }); },
  gullSquawk() { tone(1180, 0.22, { type: 'sawtooth', vol: 0.06, slideTo: 720 }); tone(1240, 0.18, { type: 'sawtooth', vol: 0.05, slideTo: 800, delay: 0.26 }); },
  gullHappy() { tone(880, 0.14, { type: 'triangle', vol: 0.1, slideTo: 1175 }); tone(1175, 0.2, { type: 'triangle', vol: 0.1, delay: 0.13 }); },
  crank() { for (let i = 0; i < 6; i += 1) noise(0.05, { vol: 0.12, from: 700, to: 400, delay: i * 0.13, q: 3 }); },
  prismFit() { tone(1047, 0.3, { type: 'sine', vol: 0.14 }); tone(1568, 0.42, { type: 'sine', vol: 0.1, delay: 0.08 }); },
  denied() { tone(233, 0.16, { type: 'triangle', vol: 0.1 }); tone(220, 0.2, { type: 'triangle', vol: 0.1, delay: 0.13 }); },
  meow() { tone(620, 0.28, { type: 'triangle', vol: 0.1, slideTo: 880 }); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.55, { type: 'triangle', vol: 0.16, delay: i * 0.14 })); },
};
