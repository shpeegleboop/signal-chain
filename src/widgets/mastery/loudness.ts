/**
 * ITU-R BS.1770-4 / EBU R128 loudness measurement (mastery wing).
 *
 *  - K-weighting: stage 1 high-shelf (+4 dB above ~1.7 kHz, models the head) and stage 2
 *    "RLB" high-pass (~38 Hz). Coefficients are derived for ANY sample rate from the analog
 *    prototype parameters that reproduce the 48 kHz reference coefficients in the standard.
 *  - Momentary loudness: 400 ms window. Short-term: 3 s window. Integrated: 400 ms blocks with
 *    75 % overlap, absolute gate −70 LUFS, relative gate −10 LU.
 *  - Loudness Range (EBU Tech 3342): short-term values, −70 abs / −20 LU rel gate, 10th–95th percentile.
 *  - True peak: 4× oversampling with a 48-tap windowed-sinc polyphase interpolator.
 */

export interface Biquad {
  b: [number, number, number];
  /** a[0] is always 1 */
  a: [number, number, number];
}

/** K-weighting filter pair for sample rate `fs` (stage 1 shelf, stage 2 high-pass). */
export function kWeightingCoeffs(fs: number): [Biquad, Biquad] {
  // Stage 1: high shelf
  let f0 = 1681.974450955533;
  const G = 3.999843853973347;
  let Q = 0.7071752369554196;
  let K = Math.tan((Math.PI * f0) / fs);
  const Vh = Math.pow(10, G / 20);
  const Vb = Math.pow(Vh, 0.4996667741545416);
  let a0 = 1 + K / Q + K * K;
  const shelf: Biquad = {
    b: [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0],
    a: [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0],
  };
  // Stage 2: RLB high-pass
  f0 = 38.13547087602444;
  Q = 0.5003270373238773;
  K = Math.tan((Math.PI * f0) / fs);
  a0 = 1 + K / Q + K * K;
  const hp: Biquad = {
    b: [1, -2, 1],
    a: [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0],
  };
  return [shelf, hp];
}

function runBiquad(x: Float32Array, q: Biquad, out: Float32Array) {
  const [b0, b1, b2] = q.b;
  const [, a1, a2] = q.a;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const xi = x[i];
    const y = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = xi; y2 = y1; y1 = y;
    out[i] = y;
  }
  return out;
}

/** K-weight one channel (returns a new array). */
export function kWeight(x: Float32Array, fs: number): Float32Array {
  const [s1, s2] = kWeightingCoeffs(fs);
  const tmp = new Float32Array(x.length);
  runBiquad(x, s1, tmp);
  runBiquad(tmp, s2, tmp);
  return tmp;
}

/** mean-square (already channel-weighted & summed) → LUFS */
export const msToLufs = (ms: number) => (ms > 0 ? -0.691 + 10 * Math.log10(ms) : -Infinity);
export const linToDb = (v: number) => (v > 0 ? 20 * Math.log10(v) : -Infinity);

function channelWeights(n: number): number[] {
  if (n === 6) return [1, 1, 1, 0, 1.41, 1.41]; // L R C LFE Ls Rs
  return Array.from({ length: n }, () => 1);
}

/* ------------------------------------------------------------------ */
/* True peak (4× oversampling)                                         */
/* ------------------------------------------------------------------ */
const TP_TAPS = 48;
const TP_FACTOR = 4;
let tpPhases: Float64Array[] | null = null;
function getPhases() {
  if (tpPhases) return tpPhases;
  const h = new Float64Array(TP_TAPS);
  const c = (TP_TAPS - 1) / 2;
  for (let i = 0; i < TP_TAPS; i++) {
    const t = (i - c) / TP_FACTOR;
    const sinc = t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t);
    const w = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / (TP_TAPS - 1)) + 0.08 * Math.cos((4 * Math.PI * i) / (TP_TAPS - 1));
    h[i] = sinc * w;
  }
  const per = TP_TAPS / TP_FACTOR;
  tpPhases = Array.from({ length: TP_FACTOR }, (_, p) => {
    const ph = new Float64Array(per);
    let sum = 0;
    for (let k = 0; k < per; k++) { ph[k] = h[k * TP_FACTOR + p]; sum += ph[k]; }
    for (let k = 0; k < per; k++) ph[k] /= sum; // unity DC gain per phase
    return ph;
  });
  return tpPhases;
}

/** Max absolute value of the 4× oversampled signal (linear). */
export function truePeakLinear(x: Float32Array, samplePeak?: number): number {
  const phases = getPhases();
  const per = TP_TAPS / TP_FACTOR;
  let sp = samplePeak ?? 0;
  if (samplePeak === undefined) for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > sp) sp = a; }
  let tp = sp;
  // Inter-sample overs only happen where the neighbouring samples are already large: skip the quiet bits.
  const thr = sp * 0.4;
  const mid = Math.floor(per / 2);
  for (let n = per - 1; n < x.length; n++) {
    if (Math.abs(x[n - mid]) < thr && Math.abs(x[n - mid + 1]) < thr) continue;
    for (let p = 0; p < TP_FACTOR; p++) {
      const ph = phases[p];
      let y = 0;
      for (let k = 0; k < per; k++) y += x[n - k] * ph[k];
      const a = Math.abs(y);
      if (a > tp) tp = a;
    }
  }
  return tp;
}

/* ------------------------------------------------------------------ */
/* Offline analysis                                                     */
/* ------------------------------------------------------------------ */
export interface LoudnessStats {
  /** Integrated (programme) loudness, LUFS */
  integrated: number;
  maxMomentary: number;
  maxShortTerm: number;
  /** Loudness range, LU */
  lra: number;
  /** dBFS */
  samplePeak: number;
  /** dBTP */
  truePeak: number;
  /** dBFS RMS (unweighted, averaged over channels) */
  rms: number;
  /** sample peak − RMS, dB */
  crest: number;
  /** peak-to-loudness ratio: true peak − integrated, dB */
  plr: number;
  duration: number;
  /** seconds per history point */
  hop: number;
  /** history (one value per hop; partial windows at the start) */
  shortTerm: number[];
  momentary: number[];
}

/** Full BS.1770 / R128 analysis of an AudioBuffer. Synchronous: a 3-minute song takes ~0.5–1.5 s. */
export function analyzeLoudness(buf: AudioBuffer): LoudnessStats {
  const fs = buf.sampleRate;
  const nCh = buf.numberOfChannels;
  const weights = channelWeights(nCh);
  const hopN = Math.max(1, Math.round(0.1 * fs));
  const nHops = Math.floor(buf.length / hopN);
  const E = new Float64Array(nHops); // weighted sum of squares per 100 ms hop
  let samplePeak = 0, tp = 0, msRaw = 0;
  for (let c = 0; c < nCh; c++) {
    const raw = buf.getChannelData(c);
    let sp = 0, ss = 0;
    for (let i = 0; i < raw.length; i++) { const v = raw[i]; const a = v < 0 ? -v : v; if (a > sp) sp = a; ss += v * v; }
    samplePeak = Math.max(samplePeak, sp);
    msRaw += ss / Math.max(1, raw.length) / nCh;
    tp = Math.max(tp, truePeakLinear(raw, sp));
    if (weights[c] === 0) continue;
    const k = kWeight(raw, fs);
    for (let h = 0; h < nHops; h++) {
      let s = 0;
      const o = h * hopN;
      for (let j = 0; j < hopN; j++) { const v = k[o + j]; s += v * v; }
      E[h] += weights[c] * s;
    }
  }
  const windowMs = (end: number, hops: number) => {
    const start = Math.max(0, end - hops + 1);
    let s = 0;
    for (let i = start; i <= end; i++) s += E[i];
    return s / ((end - start + 1) * hopN);
  };
  const momentary: number[] = [];
  const shortTerm: number[] = [];
  const blocks: number[] = []; // gating blocks (full 400 ms only), mean-square
  const stBlocks: number[] = [];
  for (let h = 0; h < nHops; h++) {
    const m = windowMs(h, 4);
    const s = windowMs(h, 30);
    momentary.push(msToLufs(m));
    shortTerm.push(msToLufs(s));
    if (h >= 3) blocks.push(m);
    if (h >= 29) stBlocks.push(s);
  }
  // Integrated with gating
  const absGated = blocks.filter((m) => msToLufs(m) > -70);
  let integrated = -Infinity;
  if (absGated.length) {
    const rel = msToLufs(absGated.reduce((a, b) => a + b, 0) / absGated.length) - 10;
    const relGated = absGated.filter((m) => msToLufs(m) > rel);
    if (relGated.length) integrated = msToLufs(relGated.reduce((a, b) => a + b, 0) / relGated.length);
  }
  // LRA
  let lra = 0;
  const stAbs = (stBlocks.length ? stBlocks : shortTerm.length ? [windowMs(nHops - 1, 30)] : []).filter((m) => msToLufs(m) > -70);
  if (stAbs.length) {
    const rel = msToLufs(stAbs.reduce((a, b) => a + b, 0) / stAbs.length) - 20;
    const vals = stAbs.map(msToLufs).filter((l) => l > rel).sort((a, b) => a - b);
    if (vals.length > 1) {
      const pct = (p: number) => vals[Math.min(vals.length - 1, Math.max(0, Math.round((p / 100) * (vals.length - 1))))];
      lra = pct(95) - pct(10);
    }
  }
  const maxOf = (arr: number[], from: number) => arr.slice(from).reduce((a, b) => (b > a ? b : a), -Infinity);
  const spDb = linToDb(samplePeak);
  const tpDb = linToDb(tp);
  const rmsDb = msRaw > 0 ? 10 * Math.log10(msRaw) : -Infinity;
  return {
    integrated,
    maxMomentary: maxOf(momentary, Math.min(3, momentary.length)),
    maxShortTerm: maxOf(shortTerm, Math.min(29, Math.max(0, shortTerm.length - 1))),
    lra,
    samplePeak: spDb,
    truePeak: tpDb,
    rms: rmsDb,
    crest: spDb - rmsDb,
    plr: tpDb - integrated,
    duration: buf.duration,
    hop: hopN / fs,
    shortTerm,
    momentary,
  };
}

/* ------------------------------------------------------------------ */
/* Streaming normalization (approximate, policies change!)            */
/* ------------------------------------------------------------------ */
export interface Platform {
  id: string;
  name: string;
  target: number;
  /** 'peak' = may turn quiet tracks up, but only as far as the true peak allows (≈ −1 dBTP); 'no' = turn-down only */
  turnsUp: 'peak' | 'no';
  color: string;
  note: string;
}

export const PLATFORMS: Platform[] = [
  { id: 'spotify', name: 'Spotify', target: -14, turnsUp: 'peak', color: '#5dff9e', note: 'Default "Normal" setting. "Loud" ≈ −11, "Quiet" ≈ −19 (premium).' },
  { id: 'apple', name: 'Apple Music', target: -16, turnsUp: 'peak', color: '#ff3d8b', note: 'Sound Check, on by default in recent versions.' },
  { id: 'youtube', name: 'YouTube', target: -14, turnsUp: 'no', color: '#ff4d5e', note: 'Turns loud uploads down; does not turn quiet ones up.' },
  { id: 'amazon', name: 'Amazon Music', target: -14, turnsUp: 'no', color: '#35e0ff', note: 'Approximate reference.' },
  { id: 'tidal', name: 'Tidal', target: -14, turnsUp: 'no', color: '#ffb547', note: 'Approximate reference.' },
];

/** Playback gain (dB) a platform would apply to a track with these stats. */
export function normalizationGain(p: Pick<Platform, 'target' | 'turnsUp'>, s: Pick<LoudnessStats, 'integrated' | 'truePeak'>): number {
  if (!isFinite(s.integrated)) return 0;
  const g = p.target - s.integrated;
  if (g <= 0) return g;
  if (p.turnsUp === 'no') return 0;
  return Math.max(0, Math.min(g, -1 - s.truePeak));
}

export function verdict(p: Platform, s: LoudnessStats): string {
  const g = normalizationGain(p, s);
  const want = p.target - s.integrated;
  if (!isFinite(s.integrated)) return 'No measurable programme (silence?)';
  if (Math.abs(want) < 0.5) return 'Right on its reference: little or no change.';
  if (g < 0) return `Will turn this down ${(-g).toFixed(1)} dB.`;
  if (p.turnsUp === 'no') return `Quieter than ≈${p.target} LUFS by ${want.toFixed(1)} dB; plays as-is (no turn-up).`;
  if (g < want - 0.05) return `Wants +${want.toFixed(1)} dB but peaks allow only +${g.toFixed(1)} dB.`;
  return `May turn this up ${g.toFixed(1)} dB.`;
}

/* ------------------------------------------------------------------ */
/* Realtime meter                                                       */
/* ------------------------------------------------------------------ */
/**
 * Live momentary / short-term meter. Connect any (stereo) signal to `input`; call `update()`
 * regularly (rAF or ~10 Hz). Uses native IIRFilterNodes with the exact K-weighting coefficients.
 * Not connected to any output: it's a pure measurement tap.
 */
export class LiveLoudness {
  readonly input: GainNode;
  private f1: IIRFilterNode;
  private f2: IIRFilterNode;
  private split: ChannelSplitterNode;
  private an: AnalyserNode[];
  private buf: Float32Array<ArrayBuffer>;
  private hist: { t: number; e: number; n: number }[] = [];
  private lastT = -1;
  momentary = -Infinity;
  shortTerm = -Infinity;
  maxMomentary = -Infinity;

  constructor(private ctx: BaseAudioContext) {
    const [s1, s2] = kWeightingCoeffs(ctx.sampleRate);
    this.input = ctx.createGain();
    this.f1 = ctx.createIIRFilter(s1.b, s1.a);
    this.f2 = ctx.createIIRFilter(s2.b, s2.a);
    this.split = ctx.createChannelSplitter(2);
    this.an = [0, 1].map(() => {
      const a = ctx.createAnalyser();
      a.fftSize = 32768;
      return a;
    });
    this.input.connect(this.f1).connect(this.f2).connect(this.split);
    this.an.forEach((a, i) => this.split.connect(a, i));
    this.buf = new Float32Array(32768);
  }

  update() {
    const now = this.ctx.currentTime;
    const fs = this.ctx.sampleRate;
    const L = this.buf.length;
    const mN = Math.min(L, Math.round(0.4 * fs));
    const dtN = this.lastT < 0 ? Math.round(0.1 * fs) : Math.min(L, Math.max(0, Math.round((now - this.lastT) * fs)));
    if (dtN === 0) return { momentary: this.momentary, shortTerm: this.shortTerm };
    let mSum = 0, dSum = 0;
    for (const a of this.an) {
      a.getFloatTimeDomainData(this.buf);
      for (let i = L - mN; i < L; i++) { const v = this.buf[i]; mSum += v * v; }
      for (let i = L - dtN; i < L; i++) { const v = this.buf[i]; dSum += v * v; }
    }
    this.lastT = now;
    this.hist.push({ t: now, e: dSum, n: dtN });
    while (this.hist.length && this.hist[0].t < now - 3) this.hist.shift();
    let e = 0, n = 0;
    for (const h of this.hist) { e += h.e; n += h.n; }
    this.momentary = msToLufs(mSum / mN);
    this.shortTerm = msToLufs(n ? e / n : 0);
    if (this.momentary > this.maxMomentary) this.maxMomentary = this.momentary;
    return { momentary: this.momentary, shortTerm: this.shortTerm };
  }

  reset() {
    this.hist = [];
    this.lastT = -1;
    this.momentary = this.shortTerm = this.maxMomentary = -Infinity;
  }

  dispose() {
    [this.input, this.f1, this.f2, this.split, ...this.an].forEach((n) => n.disconnect());
  }
}

/** Format a LUFS / dB value for readouts */
export const fmtLu = (v: number, d = 1) => (isFinite(v) ? v.toFixed(d) : '−∞');
