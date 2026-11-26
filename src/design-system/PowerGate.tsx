import { useState, type ReactNode } from 'react';
import { engine, useEngineStore } from '@/audio/engine';

/**
 * Browsers only allow audio after a user gesture. Wrap any widget that uses audio in
 * <PowerGate>. Children render only after the shared engine is running, so inside them
 * `engine.ctx` / `engine.input` are always safe to use (e.g. in useEffect/useMemo).
 */
export function PowerGate({ children, label = 'Power on the studio', minHeight = 220 }: { children: ReactNode; label?: string; minHeight?: number }) {
  const started = useEngineStore((s) => s.started);
  const [busy, setBusy] = useState(false);
  if (started) return <>{children}</>;
  return (
    <div className="relative rounded-2xl border border-line bg-black/50 overflow-hidden flex items-center justify-center" style={{ minHeight }}>
      <div className="absolute inset-0 opacity-60" style={{ background: 'radial-gradient(400px 200px at 50% 50%, rgba(255,181,71,.12), transparent 70%)' }} />
      <button
        type="button"
        onClick={async () => {
          setBusy(true);
          await engine.start();
          setBusy(false);
        }}
        className="relative group flex flex-col items-center gap-3 focus-visible:outline-none"
      >
        <span className="relative w-20 h-20 rounded-full border-2 border-amber/70 flex items-center justify-center bg-panel shadow-[0_0_30px_rgba(255,181,71,.35)] group-hover:shadow-[0_0_50px_rgba(255,181,71,.6)] transition-shadow">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--color-amber)" strokeWidth="2.2" strokeLinecap="round" className={busy ? 'animate-pulse' : ''}>
            <path d="M12 3v8" />
            <path d="M6.3 6.8a8 8 0 1 0 11.4 0" />
          </svg>
        </span>
        <span className="font-display font-semibold tracking-wide text-amber glow-amber">{label}</span>
        <span className="text-xs text-dim">Click to enable audio · turn your volume down first</span>
      </button>
    </div>
  );
}

/** Play/Stop transport button */
export function PlayButton({ playing, onToggle, label }: { playing: boolean; onToggle: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? 'Stop' : 'Play'}
      className={`inline-flex items-center gap-2 rounded-full pl-2 pr-4 py-1.5 border font-semibold text-sm transition-all ${
        playing ? 'border-green text-green bg-green/10 shadow-[0_0_18px_rgba(93,255,158,.3)]' : 'border-line-2 text-text hover:border-amber hover:text-amber'
      }`}
    >
      <span className={`w-7 h-7 rounded-full flex items-center justify-center ${playing ? 'bg-green text-ink' : 'bg-amber text-ink'}`}>
        {playing ? (
          <svg width="12" height="12" viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" rx="1" fill="currentColor" /></svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg>
        )}
      </span>
      {label ?? (playing ? 'Stop' : 'Play')}
    </button>
  );
}
