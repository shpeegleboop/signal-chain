/** Sound sources for the ear trainer: guitar-ish Karplus-Strong plucks, clicks, reverb IRs, stem sums. */

export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** Karplus-Strong plucked string with fractional delay, rendered into a Float32Array. */
export function ksPluck(sr: number, freq: number, dur: number, opts: { t60?: number; bright?: number; damp?: number } = {}): Float32Array {
  const t60 = opts.t60 ?? 3;
  const bright = opts.bright ?? 0.55;
  const L = Math.max(1, Math.ceil(dur * sr));
  const y = new Float32Array(L);
  const p = Math.max(2, sr / freq - 0.5);
  const Ni = Math.ceil(p) + 1;
  // excitation: filtered noise with a pick-position comb (pluck ~1/5 of the string)
  const exc = new Float32Array(Ni);
  let lp = 0;
  for (let i = 0; i < Ni; i++) {
    lp += bright * (Math.random() * 2 - 1 - lp);
    exc[i] = lp;
  }
  const pick = Math.max(1, Math.round(p * 0.2));
  const excC = new Float32Array(Ni);
  for (let i = 0; i < Ni; i++) excC[i] = exc[i] - (i >= pick ? exc[i - pick] : 0);
  const d = Math.pow(0.001, 1 / (t60 * freq));
  let prevA = 0;
  for (let n = 0; n < L; n++) {
    let out = 0;
    const pos = n - p;
    if (pos >= 0) {
      const i = Math.floor(pos);
      const f = pos - i;
      const a = y[i] + ((i + 1 < n ? y[i + 1] : y[i]) - y[i]) * f;
      out = d * 0.5 * (a + prevA);
      prevA = a;
    }
    y[n] = (n < Ni ? excC[n] * 0.6 : 0) + out;
  }
  // gentle end fade (and optional palm-mute style damping)
  const damp = opts.damp;
  if (damp && damp < dur) {
    const s = Math.floor(damp * sr);
    for (let n = s; n < L; n++) y[n] *= Math.exp(-(n - s) / (0.03 * sr));
  }
  const fade = Math.min(L, Math.floor(0.05 * sr));
  for (let i = 0; i < fade; i++) y[L - 1 - i] *= i / fade;
  return y;
}

export interface NoteEvent {
  midi: number;
  t: number;
  dur?: number;
  gain?: number;
  /** -1..1 */
  pan?: number;
  damp?: number;
}

/** Render a set of plucked notes into a stereo AudioBuffer, peak-normalized to `peak`. */
export function renderNotes(ctx: BaseAudioContext, notes: NoteEvent[], total: number, peak = 0.5): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.ceil(total * sr);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  for (const n of notes) {
    const dur = Math.min(n.dur ?? 2, total - n.t);
    if (dur <= 0) continue;
    const s = ksPluck(sr, midiToFreq(n.midi), dur, { damp: n.damp, bright: 0.45 + Math.random() * 0.15 });
    const g = n.gain ?? 1;
    const pan = n.pan ?? 0;
    const gl = Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2 * g;
    const gr = Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2 * g;
    const o = Math.floor(n.t * sr);
    for (let i = 0; i < s.length && o + i < len; i++) {
      L[o + i] += s[i] * gl;
      R[o + i] += s[i] * gr;
    }
  }
  normalize(buf, peak);
  return buf;
}

export function normalize(buf: AudioBuffer, peak: number) {
  let m = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i]);
      if (a > m) m = a;
    }
  }
  if (m <= 0) return;
  const k = peak / m;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] *= k;
  }
}

/** Short metronome blip. */
export function clickBuffer(ctx: BaseAudioContext, accent = false): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(0.04 * sr);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const f = accent ? 1760 : 1320;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    d[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 120) * 0.5;
  }
  return buf;
}

const irCache = new Map<string, AudioBuffer>();
/** Synthetic room impulse response: decorrelated stereo noise with an exponential RT60 decay and HF damping. */
export function makeIR(ctx: BaseAudioContext, rt60: number, preDelay = 0.01): AudioBuffer {
  const key = `${ctx.sampleRate}:${rt60}:${preDelay}`;
  const hit = irCache.get(key);
  if (hit) return hit;
  const sr = ctx.sampleRate;
  const len = Math.floor((rt60 * 1.15 + preDelay + 0.05) * sr);
  const buf = ctx.createBuffer(2, len, sr);
  const pd = Math.floor(preDelay * sr);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = pd; i < len; i++) {
      const t = (i - pd) / sr;
      const env = Math.exp((-6.9 * t) / rt60) * Math.min(1, t / 0.004);
      const a = 1 - 0.85 * Math.min(1, t / (rt60 * 1.15)); // darker as it decays
      lp += a * (Math.random() * 2 - 1 - lp);
      d[i] = lp * env;
    }
  }
  irCache.set(key, buf);
  return buf;
}

/** Sum stem buffers (first `seconds`) into one stereo buffer, peak-normalized. */
export function sumBuffers(ctx: BaseAudioContext, bufs: AudioBuffer[], seconds: number, peak = 0.6): AudioBuffer {
  const sr = bufs[0]?.sampleRate ?? ctx.sampleRate;
  const len = Math.min(Math.floor(seconds * sr), ...bufs.map((b) => b.length));
  const out = ctx.createBuffer(2, len, sr);
  for (const b of bufs) {
    for (let c = 0; c < 2; c++) {
      const src = b.getChannelData(Math.min(c, b.numberOfChannels - 1));
      const dst = out.getChannelData(c);
      for (let i = 0; i < len; i++) dst[i] += src[i];
    }
  }
  normalize(out, peak);
  return out;
}

export function rms(buf: AudioBuffer): number {
  let s = 0, n = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) s += d[i] * d[i];
    n += d.length;
  }
  return Math.sqrt(s / Math.max(1, n));
}

export interface CompSettings {
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
  knee: number;
}

export function applyComp(c: DynamicsCompressorNode, s: CompSettings) {
  c.threshold.value = s.threshold;
  c.ratio.value = s.ratio;
  c.attack.value = s.attack;
  c.release.value = s.release;
  c.knee.value = s.knee;
}

/** Offline-render a buffer through a compressor and return the gain that matches its RMS to the dry signal. */
export async function measureMakeup(buf: AudioBuffer, s: CompSettings): Promise<number> {
  const off = new OfflineAudioContext(2, buf.length, buf.sampleRate);
  const src = off.createBufferSource();
  src.buffer = buf;
  const c = off.createDynamicsCompressor();
  applyComp(c, s);
  src.connect(c).connect(off.destination);
  src.start();
  const out = await off.startRendering();
  const w = rms(out);
  return w > 0 ? rms(buf) / w : 1;
}
