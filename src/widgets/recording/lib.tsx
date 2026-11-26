/**
 * Shared helpers for the "recording" wing widgets.
 * Pure-JS synthesis (Karplus-Strong plucks, drum one-shots) so we never fight over Tone.Offline's
 * global context with other widgets rendering at the same time.
 */
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { engine } from '@/audio/engine';
import { getDemoSong, type DemoSong } from '@/audio/demoSong';
import { useProgress } from '@/state/progress';
import { Led } from '@/design-system';

export const RSR = 44100;

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */
export function useDemoSong(): DemoSong | null {
  const [s, setS] = useState<DemoSong | null>(null);
  useEffect(() => {
    let alive = true;
    getDemoSong().then((d) => alive && setS(d));
    return () => {
      alive = false;
    };
  }, []);
  return s;
}

const cache = new Map<string, Promise<unknown>>();
/** Run an expensive synthesis once per key (deferred a tick so a loading state can paint). */
export function cachedAsync<T>(key: string, fn: () => T): Promise<T> {
  if (!cache.has(key)) cache.set(key, new Promise<T>((res) => setTimeout(() => res(fn()), 30)));
  return cache.get(key) as Promise<T>;
}

export function useCached<T>(key: string, fn: () => T): T | null {
  const [v, setV] = useState<T | null>(null);
  useEffect(() => {
    let alive = true;
    cachedAsync(key, fn).then((r) => alive && setV(r));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return v;
}

/** Disconnect / stop / dispose everything found in an object graph's values. */
export function disposeAll(obj: unknown) {
  if (!obj || typeof obj !== 'object') return;
  for (const v of Object.values(obj as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    if (Array.isArray(v)) {
      v.forEach((x) => disposeAll({ x }));
      continue;
    }
    if (v instanceof AudioScheduledSourceNode) safeStop(v);
    else if (v instanceof AudioNode) {
      try {
        v.disconnect();
      } catch {
        /* noop */
      }
    } else if (typeof (v as { dispose?: unknown }).dispose === 'function') (v as { dispose: () => void }).dispose();
  }
}

/**
 * StrictMode-safe audio graph: built in an effect, disposed on cleanup (disposeAll on the returned object).
 * Returns null until built (or while `build` returns null).
 */
export function useGraph<T extends object>(build: () => T | null, deps: unknown[]): T | null {
  const [g, setG] = useState<T | null>(null);
  useEffect(() => {
    const t = build();
    setG(t);
    return () => {
      disposeAll(t);
      setG(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return g;
}

/** Persisted high score for a widget (0..100) */
export function useBest(key: string): [number, (v: number) => void] {
  const best = useProgress((s) => (s.widgetData[key] as number | undefined) ?? 0);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const submit = useCallback(
    (v: number) => {
      const cur = (useProgress.getState().widgetData[key] as number | undefined) ?? 0;
      if (v > cur) setWidgetData(key, Math.round(v));
    },
    [key, setWidgetData],
  );
  return [best, submit];
}

/* ------------------------------------------------------------------ */
/* UI bits                                                             */
/* ------------------------------------------------------------------ */
const TONE_COLORS = { info: '#35e0ff', good: '#5dff9e', warn: '#ffb547', bad: '#ff4d5e' } as const;
export type InsightTone = keyof typeof TONE_COLORS;

export function Insight({ tone = 'info', children }: { tone?: InsightTone; children: ReactNode }) {
  const c = TONE_COLORS[tone];
  return (
    <div
      className="flex gap-3 items-start rounded-xl border px-4 py-3 text-sm leading-relaxed transition-colors"
      style={{ borderColor: c + '55', background: `linear-gradient(90deg, ${c}14, transparent 70%)` }}
    >
      <span className="mt-1.5 shrink-0">
        <Led on color={c} />
      </span>
      <div className="text-text/90">{children}</div>
    </div>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="h-48 rounded-xl bg-black/40 border border-line flex items-center justify-center gap-3 text-sm text-dim">
      <span className="w-3 h-3 rounded-full bg-amber animate-pulse shadow-[0_0_12px_rgba(255,181,71,.7)]" />
      {label}
    </div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">{children}</div>;
}

export function ScoreBadge({ score, best }: { score: number | null; best: number }) {
  return (
    <div className="flex items-center gap-2 font-mono text-xs">
      {score !== null && (
        <span className="px-2 py-0.5 rounded-md border border-green/50 text-green bg-green/10 shadow-[0_0_10px_rgba(93,255,158,.25)]">
          {Math.round(score)} pts
        </span>
      )}
      <span className="text-faint">best {best}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Audio helpers                                                       */
/* ------------------------------------------------------------------ */
export const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const hzToMidi = (f: number) => 69 + 12 * Math.log2(f / 440);
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const midiName = (m: number) => `${NOTE_NAMES[((Math.round(m) % 12) + 12) % 12]}${Math.floor(Math.round(m) / 12) - 1}`;

/** Seeded PRNG */
export function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Make an AudioBuffer from channel arrays */
export function toBuffer(chans: Float32Array[], sr = RSR): AudioBuffer {
  const b = engine.ctx.createBuffer(chans.length, chans[0].length, sr);
  chans.forEach((c, i) => b.copyToChannel(c as Float32Array<ArrayBuffer>, i));
  return b;
}

/**
 * Karplus-Strong plucked string, mixed into `out` starting at sample `start`.
 * bright 0..1 (pick attack brightness), decay = seconds to ~-60 dB, damp 0..1 extra loop damping (palm mute).
 */
export function pluck(
  out: Float32Array,
  start: number,
  freq: number,
  o: { len: number; amp?: number; bright?: number; decay?: number; damp?: number; seed?: number; sr?: number },
) {
  const sr = o.sr ?? RSR;
  const amp = o.amp ?? 0.3;
  const bright = o.bright ?? 0.6;
  const decay = o.decay ?? 2.5;
  const damp = o.damp ?? 0;
  const r = rng(o.seed ?? Math.floor(freq * 1000));
  const len = Math.min(o.len, out.length - start);
  if (len <= 0) return;
  const N = sr / freq - 0.5 - damp * 0.8; // compensate the averaging filter's half-sample delay
  const y = new Float32Array(len);
  const g = Math.pow(10, (-3 * (N / sr)) / decay);
  const excLen = Math.max(2, Math.floor(N));
  let lpEx = 0;
  const exCoef = 0.15 + bright * 0.85;
  let lpLoop = 0;
  const loopCoef = 1 - damp * 0.75;
  for (let n = 0; n < len; n++) {
    let x = 0;
    if (n < excLen) {
      lpEx += exCoef * (r() * 2 - 1 - lpEx);
      x = lpEx;
    }
    const idx = n - N;
    let fb = 0;
    if (idx >= 1) {
      const i0 = Math.floor(idx);
      const fr = idx - i0;
      const a = y[i0] * (1 - fr) + y[i0 + 1 < n ? i0 + 1 : i0] * fr;
      const b = y[i0 - 1];
      fb = g * 0.5 * (a + b);
      lpLoop += loopCoef * (fb - lpLoop);
      fb = lpLoop;
    }
    y[n] = x + fb;
  }
  // release fade (string muted by next strum)
  const fade = Math.min(len, Math.floor(sr * 0.012));
  for (let i = 0; i < fade; i++) y[len - 1 - i] *= i / fade;
  for (let n = 0; n < len; n++) out[start + n] += y[n] * amp;
}

/** Normalize array to a peak value */
export function normalize(a: Float32Array, peak = 0.7) {
  let m = 0;
  for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i]));
  if (m > 0) {
    const k = peak / m;
    for (let i = 0; i < a.length; i++) a[i] *= k;
  }
  return a;
}

/** Simple feedback-free exponential noise impulse response for a ConvolverNode (room / reverb). */
export function makeImpulse(seconds: number, decay = 3, predelay = 0.005, seed = 3): AudioBuffer {
  const sr = engine.ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const r = rng(seed);
  const L = new Float32Array(len), R = new Float32Array(len);
  const pd = Math.floor(predelay * sr);
  for (let i = pd; i < len; i++) {
    const t = (i - pd) / len;
    const e = Math.pow(1 - t, decay);
    L[i] = (r() * 2 - 1) * e;
    R[i] = (r() * 2 - 1) * e;
  }
  const b = engine.ctx.createBuffer(2, len, sr);
  b.copyToChannel(L, 0);
  b.copyToChannel(R, 1);
  return b;
}

/** Play an AudioBuffer once into a destination. Returns the source. */
export function playOnce(buf: AudioBuffer, dest: AudioNode, when = engine.now, offset = 0, duration?: number, gain = 1) {
  const src = engine.ctx.createBufferSource();
  src.buffer = buf;
  if (gain !== 1) {
    const g = engine.ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(dest);
    src.onended = () => g.disconnect();
  } else src.connect(dest);
  src.start(when, offset, duration);
  return src;
}

export function safeStop(src: AudioScheduledSourceNode | null | undefined) {
  if (!src) return;
  try {
    src.stop();
  } catch {
    /* already stopped */
  }
  try {
    src.disconnect();
  } catch {
    /* noop */
  }
}

/** Short metronome tick buffer */
export function makeClick(accent: boolean): AudioBuffer {
  const sr = engine.ctx.sampleRate;
  const len = Math.floor(sr * 0.05);
  const a = new Float32Array(len);
  const f = accent ? 1760 : 1100;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    a[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 90) * 0.5;
  }
  const b = engine.ctx.createBuffer(1, len, sr);
  b.copyToChannel(a, 0);
  return b;
}

/** tanh-ish soft-clip curve for a WaveShaperNode */
export function driveCurve(k = 8, asym = 0.12, n = 4096): Float32Array<ArrayBuffer> {
  const c = new Float32Array(n);
  const norm = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const xx = x + asym * x * x; // even harmonics, tube-ish
    c[i] = Math.tanh(k * xx) / norm;
  }
  return c;
}

/** A-minor progression voicings used by the guitar synths */
export const POWER_MIDI = [
  [45, 52, 57], // A5
  [41, 48, 53], // F5
  [48, 55, 60], // C5
  [43, 50, 55], // G5
];
/** Open-ish acoustic voicings, low → high string order */
export const OPEN_CHORDS = {
  Am: [40, 45, 52, 57, 60, 64],
  F: [41, 48, 53, 57, 60, 65],
  C: [40, 48, 52, 55, 60, 64],
  G: [43, 47, 50, 55, 59, 67],
};

/**
 * Electric "DI" guitar take: palm-muted power-chord chugs, 8 bars at 96 BPM, mono, clean (no amp).
 * Length matches the demo song so it loops in sync with the demo stems.
 */
export function renderDiGuitar(seed: number, bars = 8, bpm = 96): Float32Array {
  const sr = RSR;
  const beat = 60 / bpm;
  const total = Math.round(bars * 4 * beat * sr);
  const out = new Float32Array(total);
  const r = rng(seed);
  const pattern: [number, number, boolean][] = [
    // [eighth index, length in eighths, accent/open]
    [0, 1, true], [1, 1, false], [2, 1, false], [3, 1, true], [4, 1, false], [5, 1, false], [6, 1, true], [7, 1, false],
  ];
  for (let bar = 0; bar < bars; bar++) {
    const chord = POWER_MIDI[bar % 4];
    pattern.forEach(([e, l, acc]) => {
      const t = bar * 4 * beat + e * (beat / 2) + (r() - 0.5) * 0.01;
      const st = Math.max(0, Math.round(t * sr));
      const len = Math.round(l * (beat / 2) * sr);
      chord.forEach((m, si) => {
        pluck(out, st + si * Math.round(sr * 0.002), midiToHz(m) * (1 + (r() - 0.5) * 0.003), {
          len,
          amp: (acc ? 0.34 : 0.22) * (si === 0 ? 1 : 0.8),
          bright: acc ? 0.75 : 0.5,
          decay: acc ? 1.6 : 0.5,
          damp: acc ? 0.1 : 0.45,
          seed: seed * 100 + bar * 10 + e + si,
        });
      });
    });
  }
  return normalize(out, 0.6);
}

/** Offline JS "amp + cab": drive (tanh), high-pass and a 2-pole low-pass. Returns a new array. */
export function ampify(di: Float32Array, drive = 12, lpHz = 4500, hpHz = 90, sr = RSR): Float32Array {
  const out = new Float32Array(di.length);
  const aHp = Math.exp((-2 * Math.PI * hpHz) / sr);
  const aLp = 1 - Math.exp((-2 * Math.PI * lpHz) / sr);
  let hpX = 0, hpY = 0, l1 = 0, l2 = 0;
  const norm = Math.tanh(drive * 0.5);
  for (let i = 0; i < di.length; i++) {
    const s = Math.tanh(drive * di[i] + 0.1 * drive * di[i] * di[i]) / norm;
    hpY = aHp * (hpY + s - hpX);
    hpX = s;
    l1 += aLp * (hpY - l1);
    l2 += aLp * (l1 - l2);
    out[i] = l2;
  }
  return normalize(out, 0.5);
}

/** Plays several buffers in perfect sync (looped). Each has its own persistent output GainNode. */
export class SyncLoop {
  readonly outs: GainNode[];
  private srcs: AudioBufferSourceNode[] = [];
  private t0 = 0;
  playing = false;
  constructor(public buffers: AudioBuffer[], public loop = true) {
    this.outs = buffers.map(() => engine.ctx.createGain());
  }
  get duration() {
    return Math.max(...this.buffers.map((b) => b.duration));
  }
  start(offset = 0) {
    this.stop();
    const when = engine.now + 0.04;
    this.srcs = this.buffers.map((b, i) => {
      const s = engine.ctx.createBufferSource();
      s.buffer = b;
      s.loop = this.loop;
      s.connect(this.outs[i]);
      s.start(when, offset % b.duration);
      return s;
    });
    this.t0 = when - offset;
    this.playing = true;
  }
  stop() {
    this.srcs.forEach(safeStop);
    this.srcs = [];
    this.playing = false;
  }
  get position() {
    if (!this.playing) return 0;
    const t = Math.max(0, engine.now - this.t0);
    return this.loop ? t % this.duration : Math.min(t, this.duration);
  }
  dispose() {
    this.stop();
    this.outs.forEach((o) => o.disconnect());
  }
}

/** Stereo correlation (-1..+1) and side/mid energy ratio from two time-domain frames. */
export function stereoStats(L: Float32Array, R: Float32Array) {
  let lr = 0, ll = 0, rr = 0, m = 0, s = 0;
  for (let i = 0; i < L.length; i++) {
    lr += L[i] * R[i];
    ll += L[i] * L[i];
    rr += R[i] * R[i];
    const mi = (L[i] + R[i]) / 2, si = (L[i] - R[i]) / 2;
    m += mi * mi;
    s += si * si;
  }
  const corr = ll > 1e-9 && rr > 1e-9 ? lr / Math.sqrt(ll * rr) : 1;
  const width = m + s > 1e-9 ? s / (m + s) : 0;
  return { corr, width, energy: ll + rr };
}

/* ------------------------------------------------------------------ */
/* Vocal-ish synth (saw → formant band-passes), for comping & pitch    */
/* ------------------------------------------------------------------ */
export interface VoxNote {
  /** start (s) */ t: number;
  /** duration (s) */ dur: number;
  midi: number;
  /** pitch error in cents */ cents?: number;
  vel?: number;
}

export const CTRL_RATE = 200; // pitch-curve control points per second

/** A natural-ish sung pitch contour in MIDI units: scoops into notes, delayed vibrato, glides between notes. */
export function buildPitchCurve(
  notes: VoxNote[],
  total: number,
  o: { vibDepth?: number; vibRate?: number; scoop?: number; seed?: number } = {},
): { pitch: Float32Array; idx: Int16Array } {
  const n = Math.ceil(total * CTRL_RATE);
  const pitch = new Float32Array(n);
  const idx = new Int16Array(n);
  const vibDepth = (o.vibDepth ?? 28) / 100;
  const vibRate = o.vibRate ?? 5.4;
  const scoop = o.scoop ?? 0.45;
  const ph = rng(o.seed ?? 5)() * 6.28;
  const p = notes.map((x) => x.midi + (x.cents ?? 0) / 100);
  for (let k = 0; k < n; k++) {
    const t = k / CTRL_RATE;
    let i = notes.findIndex((x) => t >= x.t && t < x.t + x.dur);
    let v: number;
    if (i >= 0) {
      const a = notes[i];
      const local = t - a.t;
      const sc = -scoop * Math.exp(-local / 0.055);
      const vibAmt = Math.min(1, Math.max(0, (local - 0.22) / 0.3));
      v = p[i] + sc + vibDepth * vibAmt * Math.sin(2 * Math.PI * vibRate * t + ph);
    } else {
      // between notes: glide toward the next one
      const next = notes.findIndex((x) => x.t > t);
      const prev = next === -1 ? notes.length - 1 : next - 1;
      if (prev < 0) {
        v = p[0];
        i = 0;
      } else if (next === -1) {
        v = p[prev];
        i = prev;
      } else {
        const a = notes[prev], b = notes[next];
        const span = Math.max(0.001, b.t - (a.t + a.dur));
        const f = Math.min(1, (t - (a.t + a.dur)) / span);
        v = p[prev] + (p[next] - p[prev]) * f * f * (3 - 2 * f);
        i = f < 0.5 ? prev : next;
      }
    }
    pitch[k] = v;
    idx[k] = i;
  }
  return { pitch, idx };
}

/**
 * Schedule a vocal-ish voice on any context. `pitch` is a MIDI curve at CTRL_RATE starting at t0.
 * Returns the oscillators so live callers can stop them early.
 */
export function scheduleVox(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  notes: VoxNote[],
  pitch: Float32Array,
  o: { level?: number; vowel?: 'ah' | 'oo' } = {},
) {
  const hz = new Float32Array(pitch.length);
  for (let i = 0; i < pitch.length; i++) hz[i] = midiToHz(pitch[i]);
  const total = pitch.length / CTRL_RATE;
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.detune.value = 7;
  osc.frequency.setValueCurveAtTime(hz, t0, total);
  osc2.frequency.setValueCurveAtTime(hz, t0, total);
  const env = ctx.createGain();
  env.gain.value = 0;
  const mix = ctx.createGain();
  mix.gain.value = 0.5;
  osc.connect(mix);
  osc2.connect(mix);
  const F = o.vowel === 'oo' ? [[350, 6, 1], [800, 8, 0.35], [2600, 10, 0.12]] : [[800, 6, 1], [1150, 8, 0.6], [2900, 10, 0.35]];
  const out = ctx.createGain();
  out.gain.value = (o.level ?? 1) * 2.2;
  F.forEach(([f, q, g]) => {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = q;
    const gg = ctx.createGain();
    gg.gain.value = g;
    mix.connect(bp).connect(gg).connect(env);
  });
  env.connect(out).connect(dest);
  notes.forEach((nt) => {
    const v = nt.vel ?? 0.9;
    const s = t0 + nt.t, e = t0 + nt.t + nt.dur;
    env.gain.setTargetAtTime(v, s, 0.025);
    env.gain.setTargetAtTime(0, e - 0.02, 0.05);
  });
  osc.start(t0);
  osc2.start(t0);
  osc.stop(t0 + total + 0.3);
  osc2.stop(t0 + total + 0.3);
  return { osc, osc2, env, out, mix };
}

export function useCachedAsync<T>(key: string, fn: () => Promise<T>): T | null {
  const [v, setV] = useState<T | null>(null);
  useEffect(() => {
    let alive = true;
    if (!cache.has(key)) cache.set(key, fn());
    (cache.get(key) as Promise<T>).then((r) => alive && setV(r));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return v;
}
