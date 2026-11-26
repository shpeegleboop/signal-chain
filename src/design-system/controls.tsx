import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type CSSProperties } from 'react';

/* ------------------------------------------------------------------ */
/* Value mapping helpers                                               */
/* ------------------------------------------------------------------ */
export type Scale = 'linear' | 'log';

const toNorm = (v: number, min: number, max: number, scale: Scale) =>
  scale === 'log' ? Math.log(v / min) / Math.log(max / min) : (v - min) / (max - min);
const fromNorm = (n: number, min: number, max: number, scale: Scale) =>
  scale === 'log' ? min * Math.pow(max / min, n) : min + n * (max - min);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const snap = (v: number, step?: number) => (step ? Math.round(v / step) * step : v);

/** Format helpers for readouts */
export const fmt = {
  hz: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 1 : 2)} kHz` : `${Math.round(v)} Hz`),
  db: (v: number, digits = 1) => (v <= -60 ? '-∞ dB' : `${v > 0 ? '+' : ''}${v.toFixed(digits)} dB`),
  ms: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${v < 10 ? v.toFixed(1) : Math.round(v)} ms`),
  pct: (v: number) => `${Math.round(v * 100)}%`,
  ratio: (v: number) => (v >= 20 ? '∞:1' : `${v.toFixed(v < 10 ? 1 : 0)}:1`),
  pan: (v: number) => (Math.abs(v) < 0.02 ? 'C' : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`),
  num: (v: number, d = 2) => v.toFixed(d),
};

/* ------------------------------------------------------------------ */
/* Drag behaviour shared by Knob & Fader                              */
/* ------------------------------------------------------------------ */
function useDragValue(opts: {
  value: number;
  min: number;
  max: number;
  step?: number;
  scale: Scale;
  onChange: (v: number) => void;
  pixels: number;
  defaultValue?: number;
}) {
  const { value, min, max, step, scale, onChange, pixels, defaultValue } = opts;
  const start = useRef<{ y: number; x: number; n: number } | null>(null);
  const norm = clamp(toNorm(value, min, max, scale), 0, 1);

  const set = useCallback(
    (n: number) => onChange(clamp(snap(fromNorm(clamp(n, 0, 1), min, max, scale), step), min, max)),
    [min, max, scale, step, onChange],
  );

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    start.current = { y: e.clientY, x: e.clientX, n: norm };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const fine = e.shiftKey ? 0.2 : 1;
    const dy = start.current.y - e.clientY;
    const dx = e.clientX - start.current.x;
    set(start.current.n + ((dy + dx * 0.5) / pixels) * fine);
  };
  const onPointerUp = () => {
    start.current = null;
  };
  const onWheel = (e: React.WheelEvent) => {
    set(norm - Math.sign(e.deltaY) * (e.shiftKey ? 0.005 : 0.025));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const d = e.shiftKey ? 0.01 : 0.05;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { set(norm + d); e.preventDefault(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { set(norm - d); e.preventDefault(); }
    if (e.key === 'Home') set(0);
    if (e.key === 'End') set(1);
  };
  const onDoubleClick = () => {
    if (defaultValue !== undefined) onChange(defaultValue);
  };
  return { norm, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onWheel, onKeyDown, onDoubleClick } };
}

/* ------------------------------------------------------------------ */
/* Knob                                                                */
/* ------------------------------------------------------------------ */
export interface KnobProps {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  scale?: Scale;
  label?: string;
  /** Readout formatter */
  format?: (v: number) => string;
  size?: number;
  color?: string;
  defaultValue?: number;
  /** Draw the value arc from the center (e.g. for pan / EQ gain) */
  bipolar?: boolean;
  disabled?: boolean;
}

export function Knob({
  value, onChange, min = 0, max = 1, step, scale = 'linear', label, format, size = 64,
  color = 'var(--color-amber)', defaultValue, bipolar, disabled,
}: KnobProps) {
  const { norm, handlers } = useDragValue({ value, min, max, step, scale, onChange, pixels: 180, defaultValue });
  const id = useId();
  const r = size / 2;
  const R = r - 6;
  const a0 = -135, a1 = 135;
  const ang = a0 + norm * (a1 - a0);
  const polar = (a: number, rad: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return [r + rad * Math.cos(t), r + rad * Math.sin(t)];
  };
  const arc = (from: number, to: number, rad: number) => {
    const [x0, y0] = polar(from, rad);
    const [x1, y1] = polar(to, rad);
    const large = Math.abs(to - from) > 180 ? 1 : 0;
    const sweep = to > from ? 1 : 0;
    return `M ${x0} ${y0} A ${rad} ${rad} 0 ${large} ${sweep} ${x1} ${y1}`;
  };
  const startA = bipolar ? 0 : a0;
  const [px, py] = polar(ang, R - 9);
  const [px2, py2] = polar(ang, R - 18);

  return (
    <div className={`flex flex-col items-center gap-1 select-none ${disabled ? 'opacity-40 pointer-events-none' : ''}`} style={{ width: Math.max(size, 64) }}>
      {label && <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold text-center leading-tight">{label}</div>}
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format ? format(value) : String(value)}
        className="relative cursor-ns-resize rounded-full outline-none focus-visible:ring-2 focus-visible:ring-amber/60 touch-none"
        style={{ width: size, height: size }}
        {...handlers}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <radialGradient id={`kg-${id}`} cx="40%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#3a4156" />
              <stop offset="55%" stopColor="#1b1f2c" />
              <stop offset="100%" stopColor="#0c0e14" />
            </radialGradient>
            <filter id={`kglow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.2" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <path d={arc(a0, a1, R)} stroke="#232838" strokeWidth={4} fill="none" strokeLinecap="round" />
          {Math.abs(ang - startA) > 0.5 && (
            <path d={arc(Math.min(startA, ang), Math.max(startA, ang), R)} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" filter={`url(#kglow-${id})`} />
          )}
          <circle cx={r} cy={r} r={R - 7} fill={`url(#kg-${id})`} stroke="#000" strokeOpacity={0.6} />
          <circle cx={r} cy={r} r={R - 7} fill="none" stroke="#fff" strokeOpacity={0.06} />
          <line x1={px2} y1={py2} x2={px} y2={py} stroke={color} strokeWidth={2.5} strokeLinecap="round" filter={`url(#kglow-${id})`} />
        </svg>
      </div>
      <div className="font-mono text-[11px] text-text/90 tabular-nums whitespace-nowrap">{format ? format(value) : value.toFixed(2)}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fader (vertical or horizontal)                                     */
/* ------------------------------------------------------------------ */
export interface FaderProps {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  scale?: Scale;
  label?: string;
  format?: (v: number) => string;
  length?: number;
  color?: string;
  defaultValue?: number;
  orientation?: 'vertical' | 'horizontal';
  /** Optional tick marks [{value,label}] */
  ticks?: { value: number; label: string }[];
}

export function Fader({
  value, onChange, min = 0, max = 1, step, scale = 'linear', label, format, length = 160,
  color = 'var(--color-amber)', defaultValue, orientation = 'vertical', ticks,
}: FaderProps) {
  const { norm, handlers } = useDragValue({ value, min, max, step, scale, onChange, pixels: length, defaultValue });
  const trackRef = useRef<HTMLDivElement>(null);
  const vertical = orientation === 'vertical';

  const jumpTo = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).dataset.cap) return;
    const rect = trackRef.current!.getBoundingClientRect();
    const n = vertical ? 1 - (e.clientY - rect.top) / rect.height : (e.clientX - rect.left) / rect.width;
    onChange(clamp(snap(fromNorm(clamp(n, 0, 1), min, max, scale), step), min, max));
  };

  return (
    <div className={`flex ${vertical ? 'flex-col' : 'flex-row'} items-center gap-2 select-none`}>
      {label && vertical && <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">{label}</div>}
      {label && !vertical && <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold w-16">{label}</div>}
      <div
        ref={trackRef}
        className="relative touch-none"
        style={vertical ? { height: length, width: 36 } : { width: length, height: 30 }}
        onPointerDown={jumpTo}
      >
        {/* slot */}
        <div
          className="absolute rounded-full bg-black/70 border border-line"
          style={vertical ? { left: 15, width: 6, top: 0, bottom: 0 } : { top: 12, height: 6, left: 0, right: 0 }}
        />
        {/* fill */}
        <div
          className="absolute rounded-full"
          style={{
            background: color,
            boxShadow: `0 0 10px ${color}`,
            opacity: 0.85,
            ...(vertical ? { left: 16, width: 4, bottom: 0, height: `${norm * 100}%` } : { top: 13, height: 4, left: 0, width: `${norm * 100}%` }),
          }}
        />
        {ticks?.map((t) => {
          const n = clamp(toNorm(t.value, min, max, scale), 0, 1);
          return vertical ? (
            <div key={t.label} className="absolute right-[-30px] font-mono text-[9px] text-faint" style={{ bottom: `calc(${n * 100}% - 6px)` }}>{t.label}</div>
          ) : (
            <div key={t.label} className="absolute top-[30px] font-mono text-[9px] text-faint -translate-x-1/2" style={{ left: `${n * 100}%` }}>{t.label}</div>
          );
        })}
        {/* cap */}
        <div
          data-cap="1"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={format ? format(value) : String(value)}
          className="absolute cursor-grab active:cursor-grabbing outline-none focus-visible:ring-2 focus-visible:ring-amber/60 rounded-[4px]"
          style={{
            background: 'linear-gradient(180deg,#4a5168,#20242f 45%,#14171f 55%,#30364a)',
            border: '1px solid #000',
            boxShadow: '0 4px 10px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.15)',
            ...(vertical
              ? { left: 2, width: 32, height: 18, bottom: `calc(${norm * 100}% - 9px)` }
              : { top: 5, height: 20, width: 14, left: `calc(${norm * 100}% - 7px)` }),
          }}
          {...handlers}
        >
          <div data-cap="1" className="absolute bg-white/80" style={vertical ? { left: 4, right: 4, top: 8, height: 1.5 } : { top: 3, bottom: 3, left: 6, width: 1.5 }} />
        </div>
      </div>
      <div className="font-mono text-[11px] text-text/90 tabular-nums whitespace-nowrap min-w-[56px] text-center">{format ? format(value) : value.toFixed(2)}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons, toggles, segmented, panels, readouts                      */
/* ------------------------------------------------------------------ */
type BtnVariant = 'primary' | 'ghost' | 'danger' | 'subtle';
export function Button({
  children, onClick, variant = 'ghost', active, disabled, className = '', title, size = 'md', type = 'button',
}: {
  children: ReactNode; onClick?: () => void; variant?: BtnVariant; active?: boolean; disabled?: boolean;
  className?: string; title?: string; size?: 'sm' | 'md' | 'lg'; type?: 'button' | 'submit';
}) {
  const sizes = { sm: 'px-2.5 py-1 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
  const base = 'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 select-none disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber/60';
  const variants: Record<BtnVariant, string> = {
    primary: 'bg-amber text-ink hover:bg-[#ffc56e] shadow-[0_0_20px_rgba(255,181,71,.35)] hover:shadow-[0_0_28px_rgba(255,181,71,.55)]',
    ghost: `border ${active ? 'border-amber text-amber bg-amber/10 shadow-[0_0_14px_rgba(255,181,71,.25)]' : 'border-line-2 text-text hover:border-amber/60 hover:text-amber'} bg-panel-2/60`,
    danger: 'bg-red/90 text-white hover:bg-red',
    subtle: `${active ? 'text-amber bg-amber/10' : 'text-dim hover:text-text hover:bg-white/5'}`,
  };
  return (
    <button type={type} title={title} disabled={disabled} onClick={onClick} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function Toggle({ on, onChange, label, color = 'var(--color-green)' }: { on: boolean; onChange: (v: boolean) => void; label?: string; color?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="inline-flex items-center gap-2 select-none group focus-visible:outline-none"
    >
      <span className="relative w-10 h-5 rounded-full border border-line-2 bg-black/60 transition-colors" style={on ? { borderColor: color } : undefined}>
        <span
          className="absolute top-0.5 w-3.5 h-3.5 rounded-full transition-all duration-200"
          style={{ left: on ? 22 : 3, background: on ? color : '#4b5266', boxShadow: on ? `0 0 10px ${color}` : 'none' }}
        />
      </span>
      {label && <span className="text-xs font-semibold uppercase tracking-wider text-dim group-hover:text-text">{label}</span>}
    </button>
  );
}

export function Segmented<T extends string>({
  options, value, onChange, size = 'md',
}: { options: { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; size?: 'sm' | 'md' }) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-black/40 p-0.5 gap-0.5 flex-wrap">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`${size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'} rounded-md font-semibold transition-all ${
            value === o.value ? 'bg-amber/15 text-amber shadow-[inset_0_0_0_1px_rgba(255,181,71,.5)]' : 'text-dim hover:text-text'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** LED indicator */
export function Led({ on, color = 'var(--color-green)', size = 8 }: { on: boolean; color?: string; size?: number }) {
  return (
    <span
      className="inline-block rounded-full transition-all duration-75"
      style={{ width: size, height: size, background: on ? color : '#2a2f3d', boxShadow: on ? `0 0 8px ${color}, 0 0 2px ${color}` : 'inset 0 1px 2px rgba(0,0,0,.8)' }}
    />
  );
}

/** Rack-style panel for grouping a widget's controls */
export function Panel({
  title, children, className = '', right, accent = 'var(--color-amber)', style,
}: { title?: ReactNode; children: ReactNode; className?: string; right?: ReactNode; accent?: string; style?: CSSProperties }) {
  return (
    <div className={`rack rounded-2xl relative ${className}`} style={style}>
      {(title || right) && (
        <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2 border-b border-line/70">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: accent, boxShadow: `0 0 8px ${accent}` }} />
            <div className="font-display font-semibold text-sm tracking-wide uppercase text-text/90">{title}</div>
          </div>
          {right}
        </div>
      )}
      <div className="p-4">{children}</div>
      {/* rack screws */}
      {['left-2 top-2', 'right-2 top-2', 'left-2 bottom-2', 'right-2 bottom-2'].map((p) => (
        <span key={p} className={`absolute ${p} w-1.5 h-1.5 rounded-full bg-[#2b3142] shadow-[inset_0_1px_1px_rgba(0,0,0,.8)] pointer-events-none`} />
      ))}
    </div>
  );
}

/** Glowing LCD-style numeric readout */
export function Readout({ label, value, color = 'var(--color-amber)', big }: { label?: string; value: ReactNode; color?: string; big?: boolean }) {
  return (
    <div className="rounded-lg bg-black/70 border border-line px-3 py-1.5 scanlines min-w-[84px]">
      {label && <div className="text-[9px] uppercase tracking-[0.16em] text-faint font-semibold">{label}</div>}
      <div className={`font-mono tabular-nums ${big ? 'text-2xl' : 'text-base'} leading-tight`} style={{ color, textShadow: `0 0 10px ${color}` }}>
        {value}
      </div>
    </div>
  );
}

/** Small labelled range slider (for when a knob/fader is overkill) */
export function Slider({
  value, onChange, min, max, step = 0.01, label, format, className = '',
}: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; label?: string; format?: (v: number) => string; className?: string }) {
  return (
    <label className={`flex items-center gap-3 ${className}`}>
      {label && <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold w-24 shrink-0">{label}</span>}
      <input type="range" className="sp-range flex-1" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} />
      <span className="font-mono text-[11px] w-20 text-right tabular-nums">{format ? format(value) : value}</span>
    </label>
  );
}

/** requestAnimationFrame loop hook. The callback receives dt in seconds. */
export function useRaf(cb: (dt: number) => void, active = true) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!active) return;
    let id = 0;
    let last = performance.now();
    const loop = (t: number) => {
      ref.current((t - last) / 1000);
      last = t;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
}

/** Simple state hook that forces a re-render at most every `ms` (for readouts driven by rAF). */
export function useThrottledState<T>(initial: T, ms = 80): [T, (v: T) => void] {
  const [v, setV] = useState(initial);
  const last = useRef(0);
  const set = useCallback(
    (nv: T) => {
      const now = performance.now();
      if (now - last.current >= ms) {
        last.current = now;
        setV(nv);
      }
    },
    [ms],
  );
  return [v, set];
}
