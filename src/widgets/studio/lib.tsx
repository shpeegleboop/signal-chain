import { useEffect, useState, type ReactNode } from 'react';

/** Live insight line used by all studio widgets */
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

/** Small uppercase label */
export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-[10px] uppercase tracking-[0.16em] text-dim font-semibold ${className}`}>{children}</div>;
}

/** A short decaying-noise impulse response for a "small room" reverb */
export function makeRoomImpulse(ctx: BaseAudioContext, seconds = 0.6, decay = 3.2): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const w = Math.random() * 2 - 1;
      lp = lp * 0.55 + w * 0.45; // a little darker than white noise
      // sparse early reflections in the first 25 ms
      const early = i < ctx.sampleRate * 0.025 && Math.random() < 0.004 ? (Math.random() * 2 - 1) * 2 : 0;
      d[i] = (lp + early) * Math.pow(1 - t, decay);
    }
  }
  return buf;
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Score/stat chip */
export function Chip({ children, color = 'var(--color-amber)' }: { children: ReactNode; color?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono" style={{ borderColor: `color-mix(in srgb, ${color} 50%, transparent)`, color }}>
      {children}
    </span>
  );
}

/**
 * Build audio nodes in an effect (StrictMode-safe: the simulated unmount disposes them and the
 * remount builds a fresh set). Returns null until built.
 */
export function useNodes<T>(build: () => T, dispose: (n: T) => void): T | null {
  const [nodes, setNodes] = useState<T | null>(null);
  useEffect(() => {
    const n = build();
    setNodes(n);
    return () => {
      dispose(n);
      setNodes(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return nodes;
}
