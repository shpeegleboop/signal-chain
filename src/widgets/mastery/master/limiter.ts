/**
 * A simple mastering-style limiter usable both live (AudioContext) and offline (OfflineAudioContext):
 *   drive gain → fast DynamicsCompressor (ratio 20, ~2 ms attack) → soft-clip WaveShaper (4× oversampled) → ceiling gain
 * The compressor does the "limiting", the soft clipper catches the overshoots a non-lookahead
 * compressor lets through, so the output never exceeds the ceiling (sample-peak wise).
 */
export interface LimiterChain {
  input: GainNode;
  output: GainNode;
  comp: DynamicsCompressorNode;
  setDrive: (db: number) => void;
  dispose: () => void;
}

let curveCache: Float32Array<ArrayBuffer> | null = null;
/** Curve over input ±1 representing ±2 (we pre-scale by 0.5): linear to 0.6, smooth knee into 1.0. */
export function softClipCurve(): Float32Array<ArrayBuffer> {
  if (curveCache) return curveCache;
  const n = 8192;
  const c = new Float32Array(n);
  const t = 0.6;
  for (let i = 0; i < n; i++) {
    const a = ((i / (n - 1)) * 2 - 1) * 2;
    const m = Math.abs(a);
    const y = m <= t ? m : t + (1 - t) * Math.tanh((m - t) / (1 - t));
    c[i] = Math.sign(a) * y;
  }
  curveCache = c;
  return c;
}

export function buildLimiter(ctx: BaseAudioContext, driveDb = 0, ceilingDb = -1): LimiterChain {
  const live = ctx instanceof AudioContext;
  const input = ctx.createGain();
  input.gain.value = Math.pow(10, driveDb / 20);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -3;
  comp.knee.value = 1;
  comp.ratio.value = 20;
  comp.attack.value = 0.002;
  comp.release.value = 0.06;
  const pre = ctx.createGain();
  pre.gain.value = 0.5;
  const shaper = ctx.createWaveShaper();
  shaper.curve = softClipCurve();
  shaper.oversample = '4x';
  const output = ctx.createGain();
  output.gain.value = Math.pow(10, ceilingDb / 20);
  input.connect(comp).connect(pre).connect(shaper).connect(output);
  return {
    input,
    output,
    comp,
    setDrive: (db) => {
      const g = Math.pow(10, db / 20);
      if (live) input.gain.setTargetAtTime(g, ctx.currentTime, 0.03);
      else input.gain.value = g;
    },
    dispose: () => [input, comp, pre, shaper, output].forEach((n) => n.disconnect()),
  };
}

/** Offline-render `buf` through the limiter at `driveDb`. */
export async function renderLimited(buf: AudioBuffer, driveDb: number, ceilingDb = -1): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(buf.numberOfChannels, buf.length, buf.sampleRate);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lim = buildLimiter(ctx, driveDb, ceilingDb);
  src.connect(lim.input);
  lim.output.connect(ctx.destination);
  src.start(0);
  return ctx.startRendering();
}

/** Min/max envelope per column, for waveform drawing. */
export function peaksOf(buf: AudioBuffer, cols: number): { min: Float32Array; max: Float32Array } {
  const min = new Float32Array(cols), max = new Float32Array(cols);
  const chans = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
  const step = Math.max(1, Math.floor(buf.length / cols));
  for (let i = 0; i < cols; i++) {
    let lo = 0, hi = 0;
    const end = Math.min(buf.length, (i + 1) * step);
    for (const ch of chans) for (let j = i * step; j < end; j++) { const v = ch[j]; if (v < lo) lo = v; if (v > hi) hi = v; }
    min[i] = lo; max[i] = hi;
  }
  return { min, max };
}
