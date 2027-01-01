/** Every sound is made on the spot, so there is nothing to download. */
let ctx: AudioContext | null = null, out: GainNode, noise: AudioBuffer, muted = false;
type Loop = 'brush' | 'wash' | 'rinse' | 'dry' | 'trim' | 'cream';
let running: { kind: Loop; gain: GainNode; stop: () => void } | null = null;

/** Browsers only allow sound after a tap, so call this from one. */
export function wake() {
  try {
    if (!ctx) {
      ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = muted ? 0 : 0.6; out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
  } catch { ctx = null; }
}
export function mute(on: boolean) { muted = on; if (ctx) out.gain.setTargetAtTime(on ? 0 : 0.6, ctx.currentTime, 0.02); }

function env(at: number, attack: number, length: number, peak: number) {
  const g = ctx!.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  g.connect(out); return g;
}
function tone(type: OscillatorType, from: number, to: number, at: number, length: number, peak: number, attack = 0.01, filter?: number) {
  const o = ctx!.createOscillator(), g = env(at, attack, length, peak); o.type = type;
  o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + length);
  if (filter) { const f = ctx!.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filter; f.Q.value = 1.3; o.connect(f).connect(g); } else o.connect(g);
  o.start(at); o.stop(at + length);
}
function hiss(at: number, length: number, peak: number, pitch: number) {
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = pitch; f.Q.value = 0.8;
  s.connect(f).connect(env(at, 0.008, length, peak)); s.start(at, Math.random()); s.stop(at + length);
}

/** `size` is the dog's scale: small dogs yap, big dogs woof. */
export function bark(size: number) {
  if (!ctx) return; const p = 230 / size ** 1.5;
  for (const d of [0, 0.3]) { const t = ctx.currentTime + d; tone('sawtooth', p * 1.9, p * 0.9, t, 0.17, 0.75, 0.012, p * 3.4); tone('square', p * 1.2, p * 0.6, t, 0.15, 0.25, 0.01, p * 2); hiss(t, 0.11, 0.3, p * 5); }
}
export function growl(size: number) {
  if (!ctx) return; const t = ctx.currentTime, p = 62 / size;
  for (let i = 0; i < 22; i++) tone('sawtooth', p * (1 + Math.random() * 0.2), p * 0.85, t + i * 0.045, 0.06, 0.5, 0.008, 330);
}
export function howl(size: number) {
  if (!ctx) return; const t = ctx.currentTime + 0.35, p = 330 / size ** 0.8;
  for (const [type, k, peak] of [['triangle', 1, 0.5], ['sine', 2, 0.16], ['sawtooth', 1, 0.05]] as const) { tone(type, p * 0.62 * k, p * k, t, 0.55, peak, 0.12); tone(type, p * 1.06 * k, p * 0.94 * k, t + 0.4, 1.3, peak, 0.2); tone(type, p * 0.95 * k, p * 0.6 * k, t + 1.45, 0.6, peak * 0.8, 0.1); }
}
export function yawn(size: number) { if (ctx) { const t = ctx.currentTime + 0.35, p = 620 / size; tone('triangle', p, p * 1.5, t, 0.5, 0.12, 0.2); tone('triangle', p * 1.5, p * 0.5, t + 0.4, 0.7, 0.14, 0.1); hiss(t, 1.1, 0.05, 1100); } }
export function sneeze(size: number) { if (ctx) { const t = ctx.currentTime + 0.56; hiss(t, 0.24, 0.8, 2100 / size ** 0.5); tone('sawtooth', 420 / size, 180 / size, t, 0.13, 0.2, 0.01, 900); } }
export function sniff() { if (ctx) for (let i = 0; i < 5; i++) hiss(ctx.currentTime + 0.15 + i * 0.24, 0.1, 0.16, 2700); }
export function tap(times: number, gap: number, start = 0) { if (ctx) for (let i = 0; i < times; i++) hiss(ctx.currentTime + start + i * gap, 0.035, 0.28, 420); }
export function snap(size: number) { bark(size); if (ctx) hiss(ctx.currentTime + 0.1, 0.05, 0.9, 2600); }
export function chime(steps = [523, 659, 784]) { if (ctx) steps.forEach((f, i) => tone('sine', f, f, ctx!.currentTime + i * 0.09, 0.45, 0.28)); }
export function bell() { chime([1568, 2093]); }
export function clip() { if (ctx) { hiss(ctx.currentTime, 0.03, 0.8, 4200); hiss(ctx.currentTime + 0.05, 0.03, 0.6, 3000); } }
export function munch() { if (ctx) for (let i = 0; i < 5; i++) hiss(ctx.currentTime + i * 0.28, 0.09, 0.4, 900 + Math.random() * 500); }

/** The steady sound of a tool at work, or null for silence. */
export function working(kind: Loop | null) {
  if (!ctx || running?.kind === kind || (!running && !kind)) return;
  if (running) { const r = running; r.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(r.stop, 300); running = null; }
  if (!kind) return;
  const [pitch, q, level, hum] = { brush: [3200, 0.7, 0.12, 0], wash: [1900, 2.5, 0.12, 0], rinse: [1500, 0.4, 0.3, 0], dry: [700, 0.6, 0.32, 180], trim: [2600, 2, 0.06, 118], cream: [1100, 1.5, 0.08, 0] }[kind];
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gain = ctx.createGain(); s.buffer = noise; s.loop = true;
  f.type = 'bandpass'; f.frequency.value = pitch; f.Q.value = q; gain.gain.value = 0; gain.gain.setTargetAtTime(level, ctx.currentTime, 0.06); s.connect(f).connect(gain).connect(out); s.start();
  const o = hum ? ctx.createOscillator() : null; if (o) { o.type = 'sawtooth'; o.frequency.value = hum; const g = ctx.createGain(); g.gain.value = 0.25; o.connect(g).connect(gain); o.start(); }
  running = { kind, gain, stop: () => { s.stop(); o?.stop(); gain.disconnect(); } };
}
