import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { useRaf } from './controls';

/* ------------------------------------------------------------------ */
/* Frequency → band color (the app-wide visual language)             */
/* ------------------------------------------------------------------ */
export const BANDS = [
  { id: 'sub', name: 'Sub', lo: 20, hi: 60, color: '#8b5cf6' },
  { id: 'bass', name: 'Bass', lo: 60, hi: 250, color: '#3b82f6' },
  { id: 'lowmid', name: 'Low Mids', lo: 250, hi: 500, color: '#22d3ee' },
  { id: 'mid', name: 'Mids', lo: 500, hi: 2000, color: '#34d399' },
  { id: 'presence', name: 'Presence', lo: 2000, hi: 5000, color: '#facc15' },
  { id: 'brilliance', name: 'Brilliance', lo: 5000, hi: 10000, color: '#fb923c' },
  { id: 'air', name: 'Air', lo: 10000, hi: 20000, color: '#f472b6' },
] as const;

export function bandFor(freq: number) {
  return BANDS.find((b) => freq >= b.lo && freq < b.hi) ?? (freq < 20 ? BANDS[0] : BANDS[BANDS.length - 1]);
}
export const bandColor = (freq: number) => bandFor(freq).color;

/** Map frequency ↔ x on a log axis from 20 Hz to 20 kHz */
export const freqToX = (f: number, w: number, lo = 20, hi = 20000) => (Math.log(f / lo) / Math.log(hi / lo)) * w;
export const xToFreq = (x: number, w: number, lo = 20, hi = 20000) => lo * Math.pow(hi / lo, x / w);

/** Sets up a HiDPI canvas and returns its 2D context sized in CSS pixels */
function useCanvas(width: number, height: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = width * dpr;
    c.height = height * dpr;
    c.style.width = `${width}px`;
    c.style.height = `${height}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [width, height]);
  return ref;
}

/** Measures a container's width so canvases can be responsive */
export function useWidth<T extends HTMLElement>(fallback = 600) {
  // Callback ref (with a .current mirror) so elements that mount AFTER the first render
  // (e.g. behind a loading state) are still measured.
  const [el, setEl] = useState<T | null>(null);
  const ref = useMemo(() => {
    const fn = ((node: T | null) => {
      fn.current = node;
      setEl(node);
    }) as ((node: T | null) => void) & { current: T | null };
    fn.current = null;
    return fn;
  }, []);
  const wRef = useRef(fallback);
  const [, force] = useStateForce();
  useEffect(() => {
    if (!el) return;
    const initial = Math.floor(el.getBoundingClientRect().width);
    if (initial > 0 && initial !== wRef.current) {
      wRef.current = initial;
      force();
    }
    const ro = new ResizeObserver(([e]) => {
      const w = Math.floor(e.contentRect.width);
      if (w > 0 && w !== wRef.current) {
        wRef.current = w;
        force();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [el, force]);
  return [ref, wRef.current] as const;
}
function useStateForce() {
  return useReducer((x: number) => x + 1, 0);
}

/* ------------------------------------------------------------------ */
/* Oscilloscope                                                        */
/* ------------------------------------------------------------------ */
export function Scope({
  analyser, height = 140, color = '#35e0ff', gain = 1, active = true, label,
}: { analyser: AnalyserNode | null; height?: number; color?: string; gain?: number; active?: boolean; label?: ReactNode }) {
  const [wrap, width] = useWidth<HTMLDivElement>();
  const ref = useCanvas(width, height);
  const data = useRef<Float32Array | null>(null);
  useRaf(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, height);
    drawGrid(g, width, height);
    if (!analyser) return;
    if (!data.current || data.current.length !== analyser.fftSize) data.current = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(data.current);
    const d = data.current;
    // trigger on rising zero crossing for a stable picture
    let start = 0;
    for (let i = 1; i < d.length / 2; i++) if (d[i - 1] < 0 && d[i] >= 0) { start = i; break; }
    const n = Math.min(d.length - start, Math.floor(d.length / 2));
    g.lineWidth = 2;
    g.strokeStyle = color;
    g.shadowColor = color;
    g.shadowBlur = 12;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * width;
      const y = height / 2 - d[start + i] * gain * (height / 2 - 6);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    g.shadowBlur = 0;
  }, active);
  return (
    <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line scanlines">
      <canvas ref={ref} className="block" />
      {label && <div className="absolute left-3 top-2 text-[10px] uppercase tracking-[0.16em] text-faint font-semibold">{label}</div>}
    </div>
  );
}

function drawGrid(g: CanvasRenderingContext2D, w: number, h: number) {
  g.strokeStyle = 'rgba(255,255,255,0.05)';
  g.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const x = (i / 8) * w;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
  }
  for (let i = 1; i < 4; i++) {
    const y = (i / 4) * h;
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,0.1)';
  g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
}

/* ------------------------------------------------------------------ */
/* Spectrum analyzer (log frequency axis, band-colored)               */
/* ------------------------------------------------------------------ */
export interface SpectrumProps {
  analyser: AnalyserNode | null;
  height?: number;
  minDb?: number;
  maxDb?: number;
  active?: boolean;
  /** Optional overlay curve: returns dB for a frequency (e.g. an EQ curve) */
  curve?: (freq: number) => number;
  curveRange?: number; // ±dB shown for the curve
  /** Draw extra things on top (e.g. EQ band handles) */
  overlay?: (g: CanvasRenderingContext2D, w: number, h: number) => void;
  showBands?: boolean;
  smoothing?: number;
}

export function Spectrum({
  analyser, height = 180, minDb = -100, maxDb = -10, active = true, curve, curveRange = 18, overlay, showBands = true, smoothing = 0.8,
}: SpectrumProps) {
  const [wrap, width] = useWidth<HTMLDivElement>();
  const ref = useCanvas(width, height);
  const data = useRef<Float32Array | null>(null);
  useEffect(() => {
    if (analyser) analyser.smoothingTimeConstant = smoothing;
  }, [analyser, smoothing]);

  useRaf(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, height);
    // band backdrop
    if (showBands) {
      BANDS.forEach((b) => {
        const x0 = freqToX(b.lo, width), x1 = freqToX(b.hi, width);
        g.fillStyle = b.color + '0d';
        g.fillRect(x0, 0, x1 - x0, height);
        g.fillStyle = b.color + '88';
        g.font = '600 9px Inter, sans-serif';
        g.fillText(b.name.toUpperCase(), x0 + 4, height - 6);
      });
    }
    // freq grid
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    [50, 100, 200, 500, 1000, 2000, 5000, 10000].forEach((f) => {
      const x = freqToX(f, width);
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, height); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.font = '9px "JetBrains Mono", monospace';
      g.fillText(f >= 1000 ? `${f / 1000}k` : `${f}`, x + 3, 11);
    });
    if (analyser) {
      if (!data.current || data.current.length !== analyser.frequencyBinCount) data.current = new Float32Array(analyser.frequencyBinCount);
      analyser.getFloatFrequencyData(data.current);
      const d = data.current;
      const sr = analyser.context.sampleRate;
      const grad = g.createLinearGradient(0, 0, width, 0);
      BANDS.forEach((b) => {
        grad.addColorStop(Math.min(1, Math.max(0, freqToX(Math.sqrt(b.lo * b.hi), width) / width)), b.color);
      });
      g.beginPath();
      g.moveTo(0, height);
      const cols = Math.floor(width / 2);
      for (let i = 0; i <= cols; i++) {
        const x = (i / cols) * width;
        const f = xToFreq(x, width);
        const bin = Math.min(d.length - 1, Math.round((f / (sr / 2)) * d.length));
        // take max of neighbouring bins at high freqs
        let v = d[bin];
        const span = Math.max(1, Math.round(bin * 0.03));
        for (let k = 1; k < span && bin + k < d.length; k++) v = Math.max(v, d[bin + k]);
        const y = height - ((Math.max(minDb, Math.min(maxDb, v)) - minDb) / (maxDb - minDb)) * height;
        g.lineTo(x, y);
      }
      g.lineTo(width, height);
      g.closePath();
      g.globalAlpha = 0.35;
      g.fillStyle = grad;
      g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = grad;
      g.lineWidth = 1.6;
      g.shadowColor = '#ffffff';
      g.shadowBlur = 4;
      g.stroke();
      g.shadowBlur = 0;
    }
    if (curve) {
      g.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const db = curve(xToFreq(x, width));
        const y = height / 2 - (db / curveRange) * (height / 2 - 10);
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = '#ffb547';
      g.lineWidth = 2.5;
      g.shadowColor = '#ffb547';
      g.shadowBlur = 10;
      g.stroke();
      g.shadowBlur = 0;
      g.strokeStyle = 'rgba(255,181,71,0.25)';
      g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(0, height / 2); g.lineTo(width, height / 2); g.stroke();
      g.setLineDash([]);
    }
    overlay?.(g, width, height);
  }, active);

  return (
    <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line">
      <canvas ref={ref} className="block" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Level meter (peak + RMS with peak-hold, dBFS scale)               */
/* ------------------------------------------------------------------ */
export function LevelMeter({
  analyser, height = 160, width = 14, active = true, showScale = true, onLevel,
}: { analyser: AnalyserNode | null; height?: number; width?: number; active?: boolean; showScale?: boolean; onLevel?: (peakDb: number, rmsDb: number) => void }) {
  const ref = useCanvas(width + (showScale ? 26 : 0), height);
  const data = useRef<Float32Array | null>(null);
  const hold = useRef({ db: -60, t: 0 });
  const disp = useRef({ peak: -60, rms: -60 });
  useRaf((dt) => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    const W = width + (showScale ? 26 : 0);
    g.clearRect(0, 0, W, height);
    let peak = 0, sum = 0;
    if (analyser) {
      if (!data.current || data.current.length !== analyser.fftSize) data.current = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(data.current);
      for (const s of data.current) { const a = Math.abs(s); if (a > peak) peak = a; sum += s * s; }
    }
    const rms = Math.sqrt(sum / (data.current?.length || 1));
    const pDb = peak > 0 ? 20 * Math.log10(peak) : -60;
    const rDb = rms > 0 ? 20 * Math.log10(rms) : -60;
    // ballistics: instant attack, ~20 dB/s fall
    disp.current.peak = pDb > disp.current.peak ? pDb : Math.max(pDb, disp.current.peak - 24 * dt);
    disp.current.rms = rDb > disp.current.rms ? disp.current.rms + (rDb - disp.current.rms) * Math.min(1, dt * 12) : Math.max(rDb, disp.current.rms - 18 * dt);
    if (pDb >= hold.current.db || performance.now() - hold.current.t > 1500) hold.current = { db: pDb, t: performance.now() };
    onLevel?.(pDb, rDb);
    const toY = (db: number) => height - ((Math.max(-60, Math.min(3, db)) + 60) / 63) * height;
    // background
    g.fillStyle = '#05060a';
    g.fillRect(0, 0, width, height);
    const grad = g.createLinearGradient(0, height, 0, 0);
    grad.addColorStop(0, '#1fd17a');
    grad.addColorStop((60 - 18) / 63, '#5dff9e');
    grad.addColorStop((60 - 6) / 63, '#ffe45c');
    grad.addColorStop(60 / 63, '#ff4d5e');
    grad.addColorStop(1, '#ff4d5e');
    // peak bar (dim) + rms bar (bright)
    g.globalAlpha = 0.4;
    g.fillStyle = grad;
    g.fillRect(1, toY(disp.current.peak), width - 2, height - toY(disp.current.peak));
    g.globalAlpha = 1;
    g.fillRect(3, toY(disp.current.rms), width - 6, height - toY(disp.current.rms));
    // segments
    g.fillStyle = '#05060a';
    for (let y = 0; y < height; y += 4) g.fillRect(0, y, width, 1);
    // hold line
    g.fillStyle = hold.current.db > -0.1 ? '#ff4d5e' : '#fff';
    g.fillRect(1, toY(hold.current.db) - 1, width - 2, 2);
    if (showScale) {
      g.fillStyle = 'rgba(255,255,255,0.4)';
      g.font = '9px "JetBrains Mono", monospace';
      [0, -6, -12, -18, -24, -36, -48].forEach((db) => {
        g.fillText(String(db), width + 4, toY(db) + 3);
      });
    }
  }, active);
  return <canvas ref={ref} className="block" />;
}

/* ------------------------------------------------------------------ */
/* Static waveform of an AudioBuffer (with optional playhead)        */
/* ------------------------------------------------------------------ */
export function WaveformView({
  buffer, height = 90, color = '#35e0ff', playhead, onSeek, regions,
}: {
  buffer: AudioBuffer | null; height?: number; color?: string;
  /** 0..1 */ playhead?: () => number;
  onSeek?: (frac: number) => void;
  regions?: { from: number; to: number; color: string; label?: string }[];
}) {
  const [wrap, width] = useWidth<HTMLDivElement>();
  const ref = useCanvas(width, height);
  const peaks = useRef<{ min: Float32Array; max: Float32Array } | null>(null);
  useEffect(() => {
    if (!buffer) return;
    const cols = width;
    const min = new Float32Array(cols), max = new Float32Array(cols);
    const ch = buffer.getChannelData(0);
    const step = Math.max(1, Math.floor(ch.length / cols));
    for (let i = 0; i < cols; i++) {
      let lo = 1, hi = -1;
      for (let j = i * step; j < Math.min(ch.length, (i + 1) * step); j++) { const v = ch[j]; if (v < lo) lo = v; if (v > hi) hi = v; }
      min[i] = lo; max[i] = hi;
    }
    peaks.current = { min, max };
  }, [buffer, width]);
  useRaf(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, height);
    regions?.forEach((r) => {
      g.fillStyle = r.color + '22';
      g.fillRect(r.from * width, 0, (r.to - r.from) * width, height);
      if (r.label) { g.fillStyle = r.color; g.font = '600 9px Inter'; g.fillText(r.label.toUpperCase(), r.from * width + 4, 11); }
    });
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.beginPath(); g.moveTo(0, height / 2); g.lineTo(width, height / 2); g.stroke();
    const p = peaks.current;
    if (p) {
      g.fillStyle = color;
      g.shadowColor = color;
      g.shadowBlur = 6;
      for (let i = 0; i < p.min.length; i++) {
        const y0 = height / 2 - p.max[i] * (height / 2 - 2);
        const y1 = height / 2 - p.min[i] * (height / 2 - 2);
        g.fillRect(i, y0, 1, Math.max(1, y1 - y0));
      }
      g.shadowBlur = 0;
    }
    if (playhead) {
      const x = playhead() * width;
      g.fillStyle = '#ffb547';
      g.shadowColor = '#ffb547';
      g.shadowBlur = 8;
      g.fillRect(x - 1, 0, 2, height);
      g.shadowBlur = 0;
    }
  });
  return (
    <div
      ref={wrap}
      className={`relative rounded-xl overflow-hidden bg-black/80 border border-line ${onSeek ? 'cursor-pointer' : ''}`}
      onClick={(e) => {
        if (!onSeek) return;
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        onSeek((e.clientX - r.left) / r.width);
      }}
    >
      <canvas ref={ref} className="block" />
    </div>
  );
}
