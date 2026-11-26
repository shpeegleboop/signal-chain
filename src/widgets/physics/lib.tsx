import { useEffect, useRef, type ReactNode } from 'react';
import { engine } from '@/audio/engine';

/** Shared helpers for the physics wing widgets. */

export const SPEED_OF_SOUND = 343; // m/s at ~20 °C

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** Nearest equal-tempered note (A4 = 440) + cents offset. */
export function freqToNote(f: number) {
  const midi = 69 + 12 * Math.log2(f / 440);
  const n = Math.round(midi);
  const cents = Math.round((midi - n) * 100);
  const name = NOTE_NAMES[((n % 12) + 12) % 12];
  const octave = Math.floor(n / 12) - 1;
  return { midi: n, name, octave, label: `${name}${octave}`, cents, exact: 440 * Math.pow(2, (n - 69) / 12) };
}

export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export function fmtLength(m: number) {
  if (m >= 1) return `${m.toFixed(2)} m`;
  if (m >= 0.01) return `${(m * 100).toFixed(1)} cm`;
  return `${(m * 1000).toFixed(1)} mm`;
}

/** Disconnect any number of nodes, ignoring errors. */
export function safeDisconnect(...nodes: (AudioNode | null | undefined)[]) {
  nodes.forEach((n) => {
    try {
      n?.disconnect();
    } catch {
      /* noop */
    }
  });
}

export function safeStop(...nodes: (AudioScheduledSourceNode | null | undefined)[]) {
  nodes.forEach((n) => {
    try {
      n?.stop();
    } catch {
      /* noop */
    }
  });
}

/** Register a global-stop handler for the lifetime of the component. */
export function useStopAll(fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => engine.onStopAll(() => ref.current()), []);
}

/** HiDPI canvas sized in CSS pixels. */
export function useCanvas2d(width: number, height: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(1, width * dpr);
    c.height = Math.max(1, height * dpr);
    c.style.width = `${width}px`;
    c.style.height = `${height}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [width, height]);
  return ref;
}

/** Live 1–2 line insight text under a widget. */
export function Insight({ children, tone = 'amber' }: { children: ReactNode; tone?: 'amber' | 'green' | 'red' | 'cyan' | 'violet' }) {
  const colors = { amber: '#ffb547', green: '#5dff9e', red: '#ff4d5e', cyan: '#35e0ff', violet: '#9b6bff' } as const;
  const c = colors[tone];
  return (
    <div
      className="mt-4 rounded-xl border px-4 py-2.5 text-sm leading-relaxed flex gap-2.5 items-start"
      style={{ borderColor: c + '55', background: `linear-gradient(90deg, ${c}14, transparent 70%)` }}
    >
      <span className="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c, boxShadow: `0 0 8px ${c}` }} />
      <div className="text-text/90">{children}</div>
    </div>
  );
}

/** Small uppercase label */
export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-[10px] uppercase tracking-[0.14em] text-dim font-semibold ${className}`}>{children}</div>;
}

/** Score / challenge badge */
export function Badge({ children, color = '#5dff9e' }: { children: ReactNode; color?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold"
      style={{ borderColor: color + '88', color, background: color + '14', boxShadow: `0 0 12px ${color}33` }}
    >
      {children}
    </span>
  );
}

/** Karplus-Strong plucked string rendered straight into a Float32Array (adds into `out`). */
export function addPluck(out: Float32Array, sr: number, startSec: number, freq: number, amp: number, decaySec = 2.5, brightness = 0.5, seed = 1) {
  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const N = Math.max(2, Math.round(sr / freq));
  const buf = new Float32Array(N);
  for (let i = 0; i < N; i++) buf[i] = rand() * 2 - 1;
  // pre-filter excitation for warmth
  for (let k = 0; k < 2; k++) for (let i = 1; i < N; i++) buf[i] = buf[i] * brightness + buf[i - 1] * (1 - brightness);
  const start = Math.floor(startSec * sr);
  const len = Math.min(out.length - start, Math.floor(decaySec * sr));
  // per-period loss so the note decays ~60 dB over decaySec
  const loss = Math.pow(0.001, 1 / (decaySec * freq));
  let idx = 0;
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const cur = buf[idx];
    const next = buf[(idx + 1) % N];
    const v = 0.5 * (cur + next) * loss;
    buf[idx] = v;
    idx = (idx + 1) % N;
    const y = cur * amp;
    out[start + i] += y * 0.7 + prev * 0.3;
    prev = y;
  }
}

/** A clean, dynamic "guitar-ish" fingerpicked loop (mono AudioBuffer). Peaks vary with picking velocity. */
export function makeGuitarLoop(ctx: BaseAudioContext, seconds = 8, seed = 3): AudioBuffer {
  const sr = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.floor(sr * seconds), sr);
  const d = buf.getChannelData(0);
  // E minor-ish arpeggio pattern + strums, 90 BPM eighths
  const E2 = 82.41, B2 = 123.47, E3 = 164.81, G3 = 196.0, B3 = 246.94, E4 = 329.63, D3 = 146.83, A2 = 110, C3 = 130.81;
  const bars = [
    [E2, B2, E3, G3, B3, G3, E3, B2],
    [C3, G3, C3 * 2, E4, G3, E3, C3, G3],
    [D3, A2 * 2, D3 * 2, 369.99, A2 * 2, D3, A2, D3],
    [E2, B2, E3, G3, B3, E4, B3, G3],
  ];
  const eighth = 60 / 90 / 2;
  let t = 0;
  let k = 0;
  for (let bar = 0; bar < 4 && t < seconds; bar++) {
    for (let i = 0; i < 8; i++) {
      const accent = i === 0 ? 0.95 : i === 4 ? 0.7 : 0.35 + ((k * 37) % 10) / 40;
      addPluck(d, sr, t, bars[bar][i], accent * 0.55, 2.2, 0.55, k + seed);
      k++;
      t += eighth;
    }
    if (bar === 3) {
      // big strum at the end of the phrase: the peak you must leave headroom for
      [E2, B2, E3, G3, B3, E4].forEach((f, j) => addPluck(d, sr, t - eighth * 2 + j * 0.012, f, 0.5, 1.6, 0.7, 99 + j));
    }
  }
  // normalize to a predictable peak (-3 dBFS)
  let peak = 0;
  for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
  const g = peak > 0 ? 0.707 / peak : 1;
  for (let i = 0; i < d.length; i++) d[i] *= g;
  return buf;
}

/** Draw a soft neon polyline on a canvas */
export function neonStroke(g: CanvasRenderingContext2D, color: string, width = 2, blur = 10) {
  g.lineWidth = width;
  g.strokeStyle = color;
  g.shadowColor = color;
  g.shadowBlur = blur;
  g.stroke();
  g.shadowBlur = 0;
}
