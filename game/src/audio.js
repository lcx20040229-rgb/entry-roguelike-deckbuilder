// audio.js — every sound is synthesized with WebAudio: card snaps, ember
// hits, a low furnace hum. No audio files, no network.
let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    startFurnaceHum();
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ensureAudio()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  if (!ensureAudio()) return;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start();
}

function startFurnaceHum() {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine'; osc.frequency.value = 55;
  gain.gain.value = 0.018;
  osc.connect(gain); gain.connect(master);
  osc.start();
}

export const sfx = {
  cardPlay() { noiseBurst(0.09, 0.5, 2600); tone(660, 0.08, 'triangle', 0.25, 990); },
  hit() { noiseBurst(0.16, 0.8, 900); tone(150, 0.16, 'square', 0.3, 70); },
  block() { tone(320, 0.14, 'triangle', 0.35, 210); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.3, 110); },
  draw() { noiseBurst(0.06, 0.25, 3400); },
  coin() { tone(1180, 0.1, 'sine', 0.3); setTimeout(() => tone(1560, 0.14, 'sine', 0.3), 70); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.35), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36, 'triangle', 0.35), i * 170)); },
  turn() { tone(440, 0.1, 'sine', 0.22, 554); },
};
