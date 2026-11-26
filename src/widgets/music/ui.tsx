import { useId, type ReactNode } from 'react';
import type { GuitarVoicing } from './theory';

/** Styled native select (compact, neon) */
export function Select<T extends string>({
  label, value, options, onChange, className = '',
}: { label?: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      {label && <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">{label}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="bg-black/60 border border-line-2 rounded-lg px-2.5 py-1.5 text-sm text-text font-medium focus:outline-none focus:border-amber/70 hover:border-amber/50 cursor-pointer max-w-full"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-panel">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** One-line live insight / status text */
export function Insight({ children, color = 'var(--color-cyan)' }: { children: ReactNode; color?: string }) {
  return (
    <div className="mt-3 rounded-lg border px-3 py-2 text-sm leading-relaxed" style={{ borderColor: `color-mix(in srgb, ${color} 35%, transparent)`, background: `color-mix(in srgb, ${color} 6%, transparent)` }}>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] mr-2" style={{ color }}>
        insight
      </span>
      <span className="text-text/90">{children}</span>
    </div>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">{children}</div>
);

/* ------------------------------------------------------------------ */
/* Chord diagram (vertical box, low E on the left)                    */
/* ------------------------------------------------------------------ */
export function ChordDiagram({ v, name, size = 1, color = '#ffb547', active }: { v: GuitarVoicing; name?: string; size?: number; color?: string; active?: boolean }) {
  const W = 78 * size, H = 96 * size;
  const left = 12 * size, top = 22 * size, gw = 54 * size, gh = 62 * size;
  const sx = gw / 5, fy = gh / 4;
  const fretted = v.frets.filter((f): f is number => f !== null && f > 0);
  const maxF = fretted.length ? Math.max(...fretted) : 0;
  const base = maxF <= 4 ? 1 : v.baseFret;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block" aria-label={name ? `${name} chord diagram` : 'chord diagram'}>
      {name && (
        <text x={W / 2} y={11 * size} textAnchor="middle" fontSize={11 * size} fontWeight={700} fill={active ? color : '#ece8e1'} style={active ? { filter: `drop-shadow(0 0 4px ${color})` } : undefined}>
          {name}
        </text>
      )}
      {base === 1 ? (
        <rect x={left} y={top - 2.5 * size} width={gw} height={3 * size} fill="#ece8e1" rx={1} />
      ) : (
        <text x={left - 3 * size} y={top + fy * 0.65} textAnchor="end" fontSize={8 * size} fill="#9096a6" fontFamily="JetBrains Mono, monospace">
          {base}
        </text>
      )}
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={`f${i}`} x1={left} x2={left + gw} y1={top + i * fy} y2={top + i * fy} stroke="#343b50" strokeWidth={1} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={`s${i}`} x1={left + i * sx} x2={left + i * sx} y1={top} y2={top + gh} stroke="#5d6375" strokeWidth={1 + (5 - i) * 0.12} />
      ))}
      {v.frets.map((f, i) => {
        const x = left + i * sx;
        if (f === null)
          return (
            <text key={i} x={x} y={top - 6 * size} textAnchor="middle" fontSize={8 * size} fill="#ff4d5e">
              ×
            </text>
          );
        if (f === 0) return <circle key={i} cx={x} cy={top - 8 * size} r={2.6 * size} fill="none" stroke="#5dff9e" strokeWidth={1.2} />;
        const row = f - base;
        if (row < 0 || row > 3) return null;
        return <circle key={i} cx={x} cy={top + row * fy + fy / 2} r={4.2 * size} fill={color} style={{ filter: `drop-shadow(0 0 3px ${color})` }} />;
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Guitar neck (SVG, real fret spacing, high e on top)                */
/* ------------------------------------------------------------------ */
export interface NeckMark {
  color: string;
  label: string;
  dim?: boolean;
  ring?: boolean;
}
export function Neck({
  tuning, frets = 15, marks, onFret, leftHanded, range, height = 190, flash, minWidth = 640,
}: {
  tuning: number[];
  frets?: number;
  /** key `${string}-${fret}`, string 0 = low E */
  marks: Record<string, NeckMark>;
  onFret?: (string: number, fret: number) => void;
  leftHanded?: boolean;
  /** highlight a fret window [from, to] */
  range?: [number, number] | null;
  height?: number;
  flash?: string | null;
  minWidth?: number;
}) {
  const gid = useId().replace(/:/g, '');
  const W = 860;
  const openW = 34;
  const nutX = openW + 8;
  const neckW = W - nutX - 14;
  const top = 22, bottom = height - 26;
  const strings = tuning.length;
  const sGap = (bottom - top) / (strings - 1);
  const span = 1 - Math.pow(2, -frets / 12);
  const fx = (n: number) => nutX + ((1 - Math.pow(2, -n / 12)) / span) * neckW;
  const cellX = (n: number) => (n === 0 ? openW / 2 + 2 : (fx(n - 1) + fx(n)) / 2);
  // string 0 (low E) at the bottom, like looking at tab
  const sy = (s: number) => bottom - s * sGap;
  const X = (x: number) => (leftHanded ? W - x : x);
  const inlays = [3, 5, 7, 9, 15, 17, 19, 21].filter((f) => f <= frets);
  const midY = (top + bottom) / 2;
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-black/70">
      <svg viewBox={`0 0 ${W} ${height}`} className="block w-full select-none" style={{ minWidth }}>
        <defs>
          <linearGradient id={`wood-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a1a12" />
            <stop offset="0.5" stopColor="#1d120c" />
            <stop offset="1" stopColor="#2a1a12" />
          </linearGradient>
          <filter id={`glow-${gid}`} x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* fretboard wood */}
        <rect x={Math.min(X(nutX), X(fx(frets)))} y={top - 12} width={Math.abs(X(fx(frets)) - X(nutX))} height={bottom - top + 24} fill={`url(#wood-${gid})`} rx={3} />
        {range && (
          <rect
            x={Math.min(X(range[0] === 0 ? nutX - 2 : fx(range[0] - 1)), X(fx(range[1])))}
            y={top - 12}
            width={Math.abs(X(fx(range[1])) - X(range[0] === 0 ? nutX - 2 : fx(range[0] - 1)))}
            height={bottom - top + 24}
            fill="rgba(255,181,71,0.08)"
            stroke="rgba(255,181,71,0.45)"
            strokeDasharray="4 4"
          />
        )}
        {/* inlays */}
        {inlays.map((f) => (
          <circle key={f} cx={X(cellX(f))} cy={midY} r={5} fill="#d8cdb8" opacity={0.28} />
        ))}
        {frets >= 12 && (
          <>
            <circle cx={X(cellX(12))} cy={midY - sGap * 1.5} r={5} fill="#d8cdb8" opacity={0.28} />
            <circle cx={X(cellX(12))} cy={midY + sGap * 1.5} r={5} fill="#d8cdb8" opacity={0.28} />
          </>
        )}
        {/* frets */}
        {Array.from({ length: frets }, (_, i) => i + 1).map((n) => (
          <line key={n} x1={X(fx(n))} x2={X(fx(n))} y1={top - 12} y2={bottom + 12} stroke="#8a8f9c" strokeWidth={2} opacity={0.75} />
        ))}
        {/* nut */}
        <rect x={X(nutX) - (leftHanded ? 5 : 0)} y={top - 12} width={5} height={bottom - top + 24} fill="#ece2cc" />
        {/* strings */}
        {tuning.map((_, s) => (
          <line key={s} x1={X(4)} x2={X(fx(frets) + 6)} y1={sy(s)} y2={sy(s)} stroke={s < 3 ? '#c9a46a' : '#c7ccd6'} strokeWidth={2.4 - s * 0.32} opacity={0.85} />
        ))}
        {/* fret numbers */}
        {Array.from({ length: frets }, (_, i) => i + 1).map((n) => (
          <text key={n} x={X(cellX(n))} y={height - 7} textAnchor="middle" fontSize={10} fill={inlays.includes(n) || n === 12 ? '#ffb547' : '#5d6375'} fontFamily="JetBrains Mono, monospace">
            {n}
          </text>
        ))}
        {/* click targets + marks */}
        {tuning.map((_, s) =>
          Array.from({ length: frets + 1 }, (_, f) => {
            const k = `${s}-${f}`;
            const m = marks[k];
            const cx = X(cellX(f));
            const cy = sy(s);
            const isFlash = flash === k;
            return (
              <g key={k} onClick={() => onFret?.(s, f)} style={{ cursor: onFret ? 'pointer' : 'default' }}>
                <rect x={cx - 16} y={cy - sGap / 2} width={32} height={sGap} fill="transparent" />
                {m && (
                  <g opacity={m.dim ? 0.28 : 1} filter={m.dim ? undefined : `url(#glow-${gid})`}>
                    <circle cx={cx} cy={cy} r={isFlash ? 12 : 10} fill={m.ring ? '#06070b' : m.color} stroke={m.color} strokeWidth={m.ring ? 2 : 0} />
                    <text x={cx} y={cy + 3.6} textAnchor="middle" fontSize={m.label.length > 2 ? 8 : 10} fontWeight={700} fill={m.ring ? m.color : '#06070b'} fontFamily="Inter, sans-serif">
                      {m.label}
                    </text>
                  </g>
                )}
                {isFlash && <circle cx={cx} cy={cy} r={16} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} />}
              </g>
            );
          }),
        )}
      </svg>
    </div>
  );
}
