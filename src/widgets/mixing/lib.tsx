/**
 * Shared helpers for the "mixing" wing (Mix Room). Only mixing widgets import this file.
 *
 *  - useDemoSong / useMultitrack: load the 8-stem demo song and run it through a Multitrack
 *  - SongBar: transport position bar (8 bars, verse/chorus sections, click to seek)
 *  - compCurve: static compressor transfer curve (threshold / ratio / soft knee)
 *  - makeIR: procedurally generated impulse responses (room, hall, plate, spring, gated, cathedral)
 *  - makeSatCurve: WaveShaper curves (tape, tube, transistor, clipper)
 *  - biquad response helpers, stereo tap + correlation, RMS helpers
 *  - Insight / Label / StemPicker / SongLoading / MiniStrip UI bits
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { getDemoSong, DEMO_BPM, DEMO_BARS, DEMO_STEM_INFO, type DemoSong, type DemoStemId } from '@/audio/demoSong';
import { Multitrack, type Channel } from '@/audio/multitrack';
import { Fader, Knob, LevelMeter, Led, PlayButton, Segmented, fmt, useRaf } from '@/design-system';

export { dbToGain };
export const BEAT_SEC = 60 / DEMO_BPM;
export const BAR_SEC = BEAT_SEC * 4;
export const SONG_BARS = DEMO_BARS;
export const SONG_BPM = DEMO_BPM;
export const STEM_IDS: DemoStemId[] = ['kick', 'snare', 'hats', 'bass', 'gtrL', 'gtrR', 'keys', 'vox'];
export const STEM_INFO = DEMO_STEM_INFO;
export type { DemoStemId, DemoSong };

/** Song sections (bars, 0-based, end exclusive). Second pass of the progression = "chorus". */
export const SECTIONS = [
  { from: 0, to: 4, label: 'Verse', color: '#35e0ff' },
  { from: 4, to: 8, label: 'Chorus', color: '#ff3d8b' },
];

/** Vocal phrases of the demo melody (seconds). One phrase per bar, rests between some notes. */
export const VOX_PHRASES: { start: number; end: number; bar: number }[] = [
  [0, 0.5, 4], [1, 0.5, 4], [2, 0, 4], [3, 0, 4], [4, 0.5, 4], [5, 0, 4], [6, 0, 4], [7, 0, 4],
].map(([bar, b0, b1]) => ({ bar, start: bar * BAR_SEC + b0 * BEAT_SEC, end: bar * BAR_SEC + b1 * BEAT_SEC }));

/* ------------------------------------------------------------------ */
/* Demo song + multitrack hooks                                        */
/* ------------------------------------------------------------------ */
export function useDemoSong(): DemoSong | null {
  const [song, setSong] = useState<DemoSong | null>(null);
  useEffect(() => {
    let alive = true;
    getDemoSong().then((s) => alive && setSong(s));
    return () => {
      alive = false;
    };
  }, []);
  return song;
}

/** Make a Channel's panner use a proper equal-power mono pan law (stems are dual-mono). */
export function monoizePanner(ch: Channel) {
  try {
    ch.panner.channelCount = 1;
    ch.panner.channelCountMode = 'explicit';
  } catch {
    /* some browsers may refuse; fall back to stereo balance */
  }
}

export interface MultitrackRig {
  mt: Multitrack | null;
  playing: boolean;
  play: (offset?: number) => void;
  stop: () => void;
  toggle: () => void;
  /** channel by stem id */
  chan: (id: DemoStemId) => Channel | undefined;
}

/**
 * Creates a Multitrack for the given stems once the song is loaded, disposes it on unmount.
 * Bus path: channels → mt.bus → mt.busAnalyser → engine.input. To process the mix bus:
 *   mt.busAnalyser.disconnect(); mt.busAnalyser.connect(myIn); myOut.connect(engine.input)
 */
export function useMultitrack(song: DemoSong | null, ids: DemoStemId[] = STEM_IDS, opts: { monoPan?: boolean } = {}): MultitrackRig {
  const key = ids.join(',');
  const monoPan = opts.monoPan !== false;
  const [mt, setMt] = useState<Multitrack | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!song) return;
    const m = new Multitrack(key.split(',').map((id) => song.byId[id as DemoStemId]));
    if (monoPan) m.channels.forEach(monoizePanner);
    setMt(m);
    return () => {
      m.dispose();
      setMt(null);
      setPlaying(false);
    };
  }, [song, key, monoPan]);
  useEffect(() => {
    const off = engine.onStopAll(() => setPlaying(false));
    return () => {
      off();
    };
  }, []);
  const play = useCallback(
    (offset = 0) => {
      if (!mt) return;
      mt.start(offset);
      setPlaying(true);
    },
    [mt],
  );
  const stop = useCallback(() => {
    mt?.stop();
    setPlaying(false);
  }, [mt]);
  const toggle = useCallback(() => (playing ? stop() : play(0)), [playing, play, stop]);
  const chan = useCallback((id: DemoStemId) => mt?.channels.find((c) => c.stem.id === id), [mt]);
  return { mt, playing, play, stop, toggle, chan };
}

/** Disconnect safely (ignores "not connected" errors). */
export function safeDisconnect(...nodes: (AudioNode | null | undefined)[]) {
  nodes.forEach((n) => {
    try {
      n?.disconnect();
    } catch {
      /* noop */
    }
  });
}

/** Ramp an AudioParam smoothly (no zipper/clicks). */
export function ramp(p: AudioParam, v: number, tc = 0.02) {
  p.setTargetAtTime(v, engine.now, tc);
}

/* ------------------------------------------------------------------ */
/* UI bits                                                             */
/* ------------------------------------------------------------------ */
export function Insight({ children, color = 'var(--color-cyan)', icon = '◆' }: { children: ReactNode; color?: string; icon?: string }) {
  return (
    <div
      className="mt-4 rounded-xl border px-4 py-3 text-sm leading-relaxed flex gap-3 items-start"
      style={{ borderColor: `color-mix(in srgb, ${color} 35%, transparent)`, background: `color-mix(in srgb, ${color} 6%, transparent)` }}
      aria-live="polite"
    >
      <span className="shrink-0 mt-0.5 text-xs" style={{ color, textShadow: `0 0 8px ${color}` }}>{icon}</span>
      <div className="text-text/90">{children}</div>
    </div>
  );
}

export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-[10px] uppercase tracking-[0.16em] text-dim font-semibold ${className}`}>{children}</div>;
}

export function SongLoading({ label = 'Rendering the demo song stems…', height = 220 }: { label?: string; height?: number }) {
  return (
    <div className="rounded-xl border border-line bg-black/50 flex flex-col items-center justify-center gap-3" style={{ minHeight: height }}>
      <div className="flex gap-1.5 items-end h-8">
        {STEM_IDS.map((id, i) => (
          <span
            key={id}
            className="w-2 rounded-sm animate-pulse"
            style={{ height: `${30 + ((i * 37) % 70)}%`, background: STEM_INFO[id].color, boxShadow: `0 0 10px ${STEM_INFO[id].color}`, animationDelay: `${i * 90}ms` }}
          />
        ))}
      </div>
      <div className="text-xs text-dim font-mono">{label}</div>
    </div>
  );
}

/** Pick a demo stem (optionally including the full mix). */
export function StemPicker<T extends string = DemoStemId>({
  value, onChange, options, size = 'sm',
}: { value: T; onChange: (v: T) => void; options: T[]; size?: 'sm' | 'md' }) {
  return (
    <Segmented<T>
      size={size}
      value={value}
      onChange={onChange}
      options={options.map((o) => ({
        value: o,
        label: (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: o in STEM_INFO ? STEM_INFO[o as DemoStemId].color : '#ffb547' }} />
            {o in STEM_INFO ? STEM_INFO[o as DemoStemId].name : o === 'mix' ? 'Full mix' : o}
          </span>
        ),
      }))}
    />
  );
}

/**
 * Song position bar: 8 bars with verse/chorus sections. Click to seek (starts playback there).
 * Updates via rAF straight to the DOM (no re-renders).
 */
export function SongBar({
  mt, onSeek, height = 26, showSections = true, children,
}: { mt: Multitrack | null; onSeek?: (sec: number) => void; height?: number; showSections?: boolean; children?: ReactNode }) {
  const head = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const txt = useRef<HTMLSpanElement>(null);
  useRaf(() => {
    if (!mt) return;
    const pos = mt.position;
    const f = mt.playing ? pos / mt.duration : 0;
    if (head.current) head.current.style.left = `${f * 100}%`;
    if (fill.current) fill.current.style.width = `${f * 100}%`;
    if (txt.current) {
      const bar = Math.floor(pos / BAR_SEC) + 1;
      const beat = Math.floor((pos % BAR_SEC) / BEAT_SEC) + 1;
      txt.current.textContent = mt.playing ? `${bar}.${beat}` : '–.–';
    }
  });
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div
        className={`relative flex-1 min-w-0 rounded-lg overflow-hidden bg-black/70 border border-line ${onSeek ? 'cursor-pointer' : ''}`}
        style={{ height }}
        onClick={(e) => {
          if (!onSeek || !mt) return;
          const r = e.currentTarget.getBoundingClientRect();
          onSeek(((e.clientX - r.left) / r.width) * mt.duration);
        }}
      >
        {showSections &&
          SECTIONS.map((s) => (
            <div
              key={s.label}
              className="absolute top-0 bottom-0"
              style={{ left: `${(s.from / SONG_BARS) * 100}%`, width: `${((s.to - s.from) / SONG_BARS) * 100}%`, background: `${s.color}10` }}
            >
              <span className="absolute left-1.5 top-0.5 text-[8px] uppercase tracking-[0.18em] font-bold" style={{ color: `${s.color}aa` }}>{s.label}</span>
            </div>
          ))}
        {Array.from({ length: SONG_BARS }, (_, i) => (
          <div key={i} className="absolute top-0 bottom-0 border-l border-white/10" style={{ left: `${(i / SONG_BARS) * 100}%` }}>
            <span className="absolute left-1 bottom-0.5 font-mono text-[8px] text-faint">{i + 1}</span>
          </div>
        ))}
        {children}
        <div ref={fill} className="absolute left-0 top-0 bottom-0 bg-amber/10" style={{ width: 0 }} />
        <div ref={head} className="absolute top-0 bottom-0 w-[2px] bg-amber" style={{ left: 0, boxShadow: '0 0 10px #ffb547' }} />
      </div>
      <span ref={txt} className="font-mono text-xs text-amber w-10 text-right tabular-nums">–.–</span>
    </div>
  );
}

/** Play button + song bar in one row. */
export function Transport({ rig, right }: { rig: MultitrackRig; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <PlayButton playing={rig.playing} onToggle={rig.toggle} />
      <div className="flex-1 min-w-[180px]">
        <SongBar mt={rig.mt} onSeek={(s) => rig.play(s)} />
      </div>
      {right}
    </div>
  );
}

/**
 * A compact, controlled channel strip: name, meter, fader, pan, mute/solo.
 * Parent owns the state (so challenges can randomize it) and applies it to the Channel.
 */
export interface StripState {
  db: number;
  pan: number;
  mute: boolean;
  solo: boolean;
}
export function MiniStrip({
  name, color, analyser, state, onChange, faderLength = 150, compact,
}: {
  name: string;
  color: string;
  analyser: AnalyserNode | null;
  state: StripState;
  onChange: (patch: Partial<StripState>) => void;
  faderLength?: number;
  compact?: boolean;
}) {
  return (
    <div
      className="flex flex-col items-center gap-2 rounded-xl border bg-panel-2/60 px-1.5 py-2 min-w-0"
      style={{ borderColor: `${color}55`, boxShadow: `inset 0 2px 0 ${color}` }}
    >
      <div className="text-[10px] font-semibold uppercase tracking-wider truncate max-w-full" style={{ color, textShadow: `0 0 8px ${color}88` }} title={name}>
        {name}
      </div>
      <Knob value={state.pan} min={-1} max={1} onChange={(v) => onChange({ pan: Math.abs(v) < 0.04 ? 0 : v })} format={fmt.pan} size={compact ? 36 : 42} color={color} bipolar defaultValue={0} />
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => onChange({ mute: !state.mute })}
          className={`w-6 h-5 rounded text-[9px] font-bold border transition-all ${state.mute ? 'bg-red/80 border-red text-white shadow-[0_0_10px_rgba(255,77,94,.6)]' : 'border-line-2 text-dim hover:text-text'}`}
        >
          M
        </button>
        <button
          type="button"
          onClick={() => onChange({ solo: !state.solo })}
          className={`w-6 h-5 rounded text-[9px] font-bold border transition-all ${state.solo ? 'bg-yellow/90 border-yellow text-ink shadow-[0_0_10px_rgba(255,228,92,.6)]' : 'border-line-2 text-dim hover:text-text'}`}
        >
          S
        </button>
      </div>
      <div className="flex items-end gap-0.5">
        <LevelMeter analyser={analyser} height={faderLength} width={8} showScale={false} />
        <div className="-mr-2">
          <Fader value={state.db} min={-48} max={6} step={0.5} onChange={(v) => onChange({ db: v })} length={faderLength} color={color} defaultValue={0} format={(v) => (v <= -48 ? '-∞' : `${v > 0 ? '+' : ''}${v.toFixed(1)}`)} />
        </div>
      </div>
      <Led on={!state.mute} color={color} size={6} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DSP helpers                                                         */
/* ------------------------------------------------------------------ */

/** Static compressor curve (dB in → dB out), standard soft-knee formula. knee = width in dB. */
export function compCurve(x: number, threshold: number, ratio: number, knee = 0) {
  const d = x - threshold;
  if (2 * d < -knee) return x;
  if (knee > 0 && 2 * Math.abs(d) <= knee) return x + ((1 / ratio - 1) * (d + knee / 2) ** 2) / (2 * knee);
  return threshold + d / ratio;
}

/** Log-spaced frequency array for getFrequencyResponse. */
export function logFreqs(n = 256, lo = 20, hi = 20000) {
  const f = new Float32Array(n);
  for (let i = 0; i < n; i++) f[i] = lo * Math.pow(hi / lo, i / (n - 1));
  return f;
}

/** Summed magnitude response in dB of a chain of biquads at the given frequencies. */
export function chainResponseDb(filters: BiquadFilterNode[], freqs: Float32Array) {
  const total = new Float32Array(freqs.length);
  const mag = new Float32Array(freqs.length);
  const ph = new Float32Array(freqs.length);
  filters.forEach((f) => {
    f.getFrequencyResponse(freqs, mag, ph);
    for (let i = 0; i < freqs.length; i++) total[i] += 20 * Math.log10(Math.max(1e-6, mag[i]));
  });
  return total;
}

/** Turns a sampled response into a (freq) => dB function for <Spectrum curve>. */
export function curveFn(freqs: Float32Array, db: Float32Array) {
  const lo = Math.log(freqs[0]);
  const span = Math.log(freqs[freqs.length - 1]) - lo;
  return (f: number) => {
    const p = ((Math.log(Math.max(freqs[0], f)) - lo) / span) * (freqs.length - 1);
    const i = Math.max(0, Math.min(freqs.length - 2, Math.floor(p)));
    const t = Math.min(1, Math.max(0, p - i));
    return db[i] * (1 - t) + db[i + 1] * t;
  };
}

/** RMS level (dBFS) of an analyser's current time-domain window. */
export function analyserRmsDb(an: AnalyserNode, buf: Float32Array) {
  an.getFloatTimeDomainData(buf);
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  const r = Math.sqrt(s / buf.length);
  return r > 0 ? 20 * Math.log10(r) : -100;
}
export function analyserPeakDb(an: AnalyserNode, buf: Float32Array) {
  an.getFloatTimeDomainData(buf);
  let p = 0;
  for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i]));
  return p > 0 ? 20 * Math.log10(p) : -100;
}

/** Splits a stereo node into L/R analysers (for goniometers & correlation). */
export function makeStereoTap(src: AudioNode, fftSize = 2048) {
  const ctx = engine.ctx;
  const split = ctx.createChannelSplitter(2);
  const l = ctx.createAnalyser();
  const r = ctx.createAnalyser();
  l.fftSize = fftSize;
  r.fftSize = fftSize;
  src.connect(split);
  split.connect(l, 0);
  split.connect(r, 1);
  return {
    l,
    r,
    bufL: new Float32Array(fftSize),
    bufR: new Float32Array(fftSize),
    dispose: () => {
      try {
        src.disconnect(split);
      } catch {
        /* noop */
      }
      safeDisconnect(split, l, r);
    },
  };
}

/** Pearson correlation of two equal-length blocks: +1 mono, 0 uncorrelated, −1 out of phase. */
export function correlation(l: Float32Array, r: Float32Array) {
  let lr = 0, ll = 0, rr = 0;
  for (let i = 0; i < l.length; i++) {
    lr += l[i] * r[i];
    ll += l[i] * l[i];
    rr += r[i] * r[i];
  }
  const d = Math.sqrt(ll * rr);
  return d < 1e-9 ? 1 : lr / d;
}

/* ------------------------------------------------------------------ */
/* Procedural impulse responses                                        */
/* ------------------------------------------------------------------ */
export type IrType = 'room' | 'hall' | 'plate' | 'spring' | 'gated' | 'cathedral';
export const IR_INFO: Record<IrType, { name: string; decay: number; color: string; blurb: string }> = {
  room: { name: 'Room', decay: 0.7, color: '#34d399', blurb: 'Small, dense early reflections. Glue and natural ambience without obvious "verb".' },
  hall: { name: 'Hall', decay: 2.4, color: '#3b82f6', blurb: 'Big, smooth, slow-building tail with a gap before it. Strings, ballads, depth.' },
  plate: { name: 'Plate', decay: 1.8, color: '#facc15', blurb: 'A vibrating steel sheet: instant, dense, bright, no early reflections. The classic vocal & snare verb.' },
  spring: { name: 'Spring', decay: 1.6, color: '#fb923c', blurb: 'Springs in a guitar amp: boingy, metallic, drippy. Surf, dub, vintage guitar.' },
  gated: { name: 'Gated', decay: 0.35, color: '#f472b6', blurb: 'A big burst chopped off abruptly. The 1980s Phil Collins snare.' },
  cathedral: { name: 'Cathedral', decay: 5.5, color: '#8b5cf6', blurb: 'Huge stone space, long dark tail. Ambient pads, swells, special effects only.' },
};

/**
 * Generate a stereo IR. `decay` = RT60 in seconds (time to fall 60 dB).
 * `damping` = cutoff (Hz) the tail darkens toward (frequency-dependent decay, like air & soft walls).
 */
export function makeIR(ctx: BaseAudioContext, type: IrType, decay = IR_INFO[type].decay, damping = 6000): AudioBuffer {
  const sr = ctx.sampleRate;
  const gated = type === 'gated';
  const len = Math.max(0.1, gated ? Math.min(decay, 1) + 0.03 : Math.min(9, decay * 1.15 + 0.05));
  const n = Math.floor(sr * len);
  const buf = ctx.createBuffer(2, n, sr);
  let seed = type.length * 7919 + 13;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  const k = 6.91 / Math.max(0.05, decay); // exp(-k t) reaches -60 dB at t = decay
  const brightStart = type === 'plate' ? 16000 : type === 'spring' ? 5000 : type === 'cathedral' ? 7000 : 12000;
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let env: number;
      if (gated) {
        env = t < len - 0.03 ? 0.9 - 0.25 * (t / len) : Math.max(0, 1 - (t - (len - 0.03)) / 0.03) * 0.65;
      } else {
        env = Math.exp(-k * t);
        // slow build for big spaces
        const build = type === 'hall' ? 0.06 : type === 'cathedral' ? 0.18 : type === 'room' ? 0.004 : 0.001;
        env *= 1 - Math.exp(-t / build);
      }
      // frequency-dependent decay: cutoff falls from brightStart toward damping over the tail
      const frac = gated ? 0 : Math.min(1, t / decay);
      const fc = brightStart * Math.pow(Math.max(200, damping) / brightStart, frac);
      const a = 1 - Math.exp((-2 * Math.PI * fc) / sr);
      lp += a * (rand() - lp);
      let s = lp * env;
      if (type === 'spring') {
        // metallic dispersive "drip": decaying chirps
        const ph = 2 * Math.PI * (1800 * t - 900 * t * t + (c ? 0.3 : 0));
        s = s * 0.55 + Math.sin(ph * (1 + 0.15 * Math.sin(2 * Math.PI * 7 * t))) * env * 0.35 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 23 * t));
      }
      d[i] = s;
    }
    // early reflections for rooms & halls
    if (type === 'room' || type === 'hall' || type === 'cathedral') {
      const taps = type === 'room' ? 14 : 10;
      const spread = type === 'room' ? 0.035 : type === 'hall' ? 0.09 : 0.14;
      for (let j = 0; j < taps; j++) {
        const tt = 0.004 + Math.abs(rand()) * spread;
        const idx = Math.floor(tt * sr);
        if (idx < n) d[idx] += (rand() > 0 ? 1 : -1) * (0.7 - (0.5 * tt) / spread) * (type === 'room' ? 1 : 0.6);
      }
    }
  }
  // normalize to a sensible energy
  let e = 0;
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) e += d[i] * d[i];
  }
  const norm = 1 / Math.sqrt(e / 2 + 1e-9) * 0.9;
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] *= norm;
  }
  return buf;
}

/* ------------------------------------------------------------------ */
/* Saturation curves                                                   */
/* ------------------------------------------------------------------ */
export type SatMode = 'tape' | 'tube' | 'transistor' | 'clipper';
export const SAT_INFO: Record<SatMode, { name: string; color: string; blurb: string }> = {
  tape: { name: 'Tape', color: '#fb923c', blurb: 'Soft, symmetric compression of peaks: mostly odd harmonics, gently. Rounds transients, "glues".' },
  tube: { name: 'Tube', color: '#ffb547', blurb: 'Asymmetric curve: adds even harmonics (2nd, 4th) that read as warm, thick and musical.' },
  transistor: { name: 'Transistor', color: '#35e0ff', blurb: 'Harder knee, more upper odd harmonics: grit, edge, bite. Think fuzz box / console pushed.' },
  clipper: { name: 'Hard clip', color: '#ff4d5e', blurb: 'Flat-tops anything over the ceiling. Loud and aggressive; lots of high harmonics, easy to overdo.' },
};

/** WaveShaper curve. drive 0..1. Output normalized so a full-scale input maps to ≈ ±1. */
export function makeSatCurve(mode: SatMode, drive: number, n = 4096): Float32Array {
  const curve = new Float32Array(n);
  const k = 1 + drive * 24;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    let y: number;
    switch (mode) {
      case 'tape':
        y = Math.tanh(k * x * 0.6) / Math.tanh(k * 0.6);
        break;
      case 'tube': {
        const b = 0.25 * drive + 0.05;
        const f = (v: number) => Math.tanh(k * 0.5 * (v + b));
        y = (f(x) - f(0)) / Math.max(1e-6, (f(1) - f(-1)) / 2);
        break;
      }
      case 'transistor': {
        const v = k * x * 0.7;
        y = v / Math.pow(1 + Math.pow(Math.abs(v), 2.5), 1 / 2.5);
        const m = (k * 0.7) / Math.pow(1 + Math.pow(k * 0.7, 2.5), 1 / 2.5);
        y /= m;
        break;
      }
      default: {
        const ceil = 1 / (1 + drive * 7);
        y = Math.max(-ceil, Math.min(ceil, x)) / ceil;
      }
    }
    curve[i] = Math.max(-1.2, Math.min(1.2, y));
  }
  return curve;
}

/** dB value formatter for compact readouts */
export const fdb = (v: number, d = 1) => `${v > 0 ? '+' : ''}${v.toFixed(d)} dB`;
