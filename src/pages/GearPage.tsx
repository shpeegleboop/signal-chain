import { useEffect, useMemo, useRef, useState } from 'react';
import { GEAR } from '@/content/gear';
import type { GearCard } from '@/content/types';

type Kind = GearCard['kind'];

const KIND_META: Record<Kind, { label: string; one: string; color: string; glyph: string }> = {
  legend: { label: 'Legends', one: 'Legend', color: '#ffe45c', glyph: '★' },
  microphone: { label: 'Microphones', one: 'Microphone', color: '#ffb547', glyph: '🎙️' },
  interface: { label: 'Interfaces', one: 'Audio interface', color: '#35e0ff', glyph: '🎛️' },
  headphones: { label: 'Headphones', one: 'Headphones', color: '#9b6bff', glyph: '🎧' },
  monitors: { label: 'Monitors', one: 'Studio monitors', color: '#5dff9e', glyph: '🔊' },
  processor: { label: 'Processors', one: 'Processor', color: '#ff3d8b', glyph: '🎚️' },
  instrument: { label: 'Instruments & Amps', one: 'Instrument / amp', color: '#fb923c', glyph: '🎸' },
  software: { label: 'Software', one: 'Software', color: '#3b82f6', glyph: '💾' },
  accessory: { label: 'Accessories', one: 'Accessory', color: '#a3e635', glyph: '🔌' },
};

const KIND_ORDER: Kind[] = ['legend', 'microphone', 'interface', 'headphones', 'monitors', 'processor', 'instrument', 'software', 'accessory'];

const TIER_NOTE: Record<NonNullable<GearCard['priceTier']>, string> = {
  $: 'under ~$150',
  $$: '~$150–500',
  $$$: '~$500–1,500',
  $$$$: '$1,500+ / vintage',
};

/** Legend cards keep their "real" category glyph when we can guess it from tags */
function glyphFor(g: GearCard) {
  if (g.kind !== 'legend') return KIND_META[g.kind].glyph;
  const t = g.tags ?? [];
  if (t.includes('condenser') || t.includes('dynamic')) return '🎙️';
  if (t.includes('amp') || t.includes('pedal') || t.includes('amp-sim')) return '🎸';
  if (t.includes('monitors')) return '🔊';
  if (t.includes('drums') && t.includes('beats')) return '🥁';
  if (t.includes('tape')) return '📼';
  return '🎚️';
}

function TiltCard({ g, onOpen, index }: { g: GearCard; onOpen: () => void; index: number }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, on: false });
  const meta = KIND_META[g.kind];
  const c = meta.color;
  const legend = g.kind === 'legend';

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setTilt({ rx: (0.5 - y) * 14, ry: (x - 0.5) * 16, mx: x * 100, my: y * 100, on: true });
  };
  const reset = () => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, on: false });

  return (
    <div style={{ perspective: 900, animationDelay: `${Math.min(index, 16) * 25}ms` }} className="rise-in">
      <button
        ref={ref}
        type="button"
        onClick={onOpen}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="group relative block w-full h-full text-left rounded-2xl p-[1.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber/70"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${tilt.on ? 'translateZ(0) scale(1.02)' : ''}`,
          transition: tilt.on ? 'transform 60ms linear, box-shadow 200ms' : 'transform 400ms cubic-bezier(.2,.8,.2,1), box-shadow 300ms',
          background: legend
            ? `conic-gradient(from ${tilt.mx * 3.6}deg at 50% 50%, #ffe45c, #ff3d8b, #9b6bff, #35e0ff, #5dff9e, #ffe45c)`
            : `linear-gradient(160deg, ${c}cc, ${c}22 45%, ${c}88)`,
          boxShadow: tilt.on ? `0 0 0 1px ${c}55, 0 0 34px ${c}55, 0 24px 40px -18px rgba(0,0,0,.9)` : `0 0 16px ${c}1f, 0 16px 30px -20px rgba(0,0,0,.9)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div className="relative rounded-[15px] bg-panel h-full overflow-hidden flex flex-col">
          {/* top art */}
          <div
            className="relative h-28 flex items-center justify-center overflow-hidden"
            style={{ background: `radial-gradient(120px 80px at 50% 60%, ${c}33, transparent 70%), linear-gradient(180deg, #0b0d13, #10131b)` }}
          >
            <div className="absolute inset-0 opacity-40" style={{ background: `repeating-linear-gradient(90deg, ${c}10 0 1px, transparent 1px 14px)` }} />
            <span className="relative text-5xl transition-transform duration-300 group-hover:scale-110" style={{ filter: `drop-shadow(0 0 14px ${c})` }}>
              {glyphFor(g)}
            </span>
            <span
              className="absolute left-3 top-3 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border"
              style={{ color: c, borderColor: c + '66', background: '#06070bcc' }}
            >
              {g.era ?? '—'}
            </span>
            {g.priceTier && (
              <span className="absolute right-3 top-3 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border border-line-2 bg-black/70 text-green" title={TIER_NOTE[g.priceTier]}>
                {g.priceTier}
              </span>
            )}
            {legend && (
              <span className="absolute left-1/2 -translate-x-1/2 bottom-2 text-[9px] uppercase tracking-[0.3em] font-bold text-yellow glow-amber">Legend</span>
            )}
          </div>
          {/* body */}
          <div className="p-4 flex-1 flex flex-col">
            <div className="text-[9px] uppercase tracking-[0.2em] font-semibold" style={{ color: c }}>{meta.one}</div>
            <div className="font-display font-semibold text-[17px] leading-snug mt-1">{g.name}</div>
            <p className="text-xs text-dim mt-2 leading-relaxed line-clamp-3">{g.blurb}</p>
            <div className="mt-auto pt-3 flex flex-wrap gap-1">
              {(g.tags ?? []).slice(0, 3).map((t) => (
                <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-faint font-mono">#{t}</span>
              ))}
            </div>
          </div>
          {/* holographic sheen */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.on ? (legend ? 0.55 : 0.25) : legend ? 0.18 : 0,
              mixBlendMode: 'screen',
              background: legend
                ? `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,.35), transparent 40%), linear-gradient(${115 + tilt.ry * 3}deg, transparent 20%, rgba(255,61,139,.25) 35%, rgba(53,224,255,.25) 50%, rgba(255,228,92,.25) 65%, transparent 80%)`
                : `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, ${c}55, transparent 45%)`,
            }}
          />
        </div>
      </button>
    </div>
  );
}

function GearModal({ g, onClose }: { g: GearCard; onClose: () => void }) {
  const meta = KIND_META[g.kind];
  const c = meta.color;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={g.name}>
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-panel border rise-in"
        style={{ borderColor: c + '88', boxShadow: `0 0 60px ${c}40, 0 30px 60px -20px #000` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative px-5 sm:px-7 pt-6 pb-5 border-b border-line overflow-hidden" style={{ background: `radial-gradient(500px 160px at 15% 0%, ${c}26, transparent 70%)` }}>
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 w-8 h-8 rounded-full border border-line-2 text-dim hover:text-text hover:border-amber flex items-center justify-center">✕</button>
          <div className="flex items-center gap-4 pr-8">
            <span className="text-5xl shrink-0" style={{ filter: `drop-shadow(0 0 14px ${c})` }}>{glyphFor(g)}</span>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.22em] font-semibold" style={{ color: c }}>{meta.label}</div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight mt-0.5">{g.name}</h2>
              <div className="flex flex-wrap gap-2 mt-2 font-mono text-[11px]">
                {g.era && <span className="px-2 py-0.5 rounded border" style={{ color: c, borderColor: c + '66' }}>{g.era}</span>}
                {g.priceTier && <span className="px-2 py-0.5 rounded border border-line-2 text-green">{g.priceTier} · {TIER_NOTE[g.priceTier]}</span>}
              </div>
            </div>
          </div>
        </div>
        <div className="px-5 sm:px-7 py-6 space-y-5">
          <p className="text-[15px] leading-relaxed text-text/90">{g.blurb}</p>
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-amber/90 font-semibold mb-1.5">Why it matters</div>
            <p className="text-sm leading-relaxed text-dim">{g.why}</p>
          </div>
          {g.todayAlternative && (
            <div className="rounded-xl border border-green/40 bg-green/[0.06] p-4 shadow-[0_0_24px_rgba(93,255,158,.08)]">
              <div className="text-[10px] uppercase tracking-[0.2em] text-green font-bold mb-1.5">⚡ Use this today</div>
              <p className="text-sm leading-relaxed text-text/90">{g.todayAlternative}</p>
            </div>
          )}
          {g.tags && g.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {g.tags.map((t) => (
                <span key={t} className="text-[11px] px-2 py-0.5 rounded-full border border-line-2 text-dim font-mono">#{t}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function GearPage() {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const [tag, setTag] = useState<string | null>(null);
  const [open, setOpen] = useState<GearCard | null>(null);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    GEAR.forEach((g) => g.tags?.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 14).map(([t]) => t);
  }, []);

  const kindCounts = useMemo(() => {
    const m: Partial<Record<Kind, number>> = {};
    GEAR.forEach((g) => (m[g.kind] = (m[g.kind] ?? 0) + 1));
    return m;
  }, []);

  const ql = q.trim().toLowerCase();
  const list = GEAR.filter(
    (g) =>
      (kind === 'all' || g.kind === kind) &&
      (!tag || g.tags?.includes(tag)) &&
      (!ql || [g.name, g.blurb, g.why, g.todayAlternative ?? '', ...(g.tags ?? [])].join(' ').toLowerCase().includes(ql)),
  );

  const legends = GEAR.filter((g) => g.kind === 'legend').length;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
      <div className="text-[11px] uppercase tracking-[0.24em] text-amber/80 font-semibold">Collection</div>
      <h1 className="font-display text-4xl md:text-5xl font-bold mt-1">
        The Gear <span className="text-amber glow-amber">Locker</span>
      </h1>
      <p className="text-dim mt-2 max-w-2xl">
        {GEAR.length} cards: {legends} legends that shaped recorded music, plus the affordable gear you can actually buy (or download free) today. Every card has a "use this today" alternative.
      </p>

      <div className="mt-6 flex flex-col gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search gear, eras, uses…"
          className="bg-panel-2 border border-line-2 rounded-xl px-4 py-2.5 w-full sm:w-96 focus:outline-none focus:border-amber"
        />
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setKind('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${kind === 'all' ? 'border-amber text-amber bg-amber/10' : 'border-line-2 text-dim hover:text-text'}`}
          >
            All · {GEAR.length}
          </button>
          {KIND_ORDER.filter((k) => kindCounts[k]).map((k) => {
            const m = KIND_META[k];
            const on = kind === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setKind(on ? 'all' : k)}
                className="px-3 py-1 rounded-full text-xs font-semibold border transition-all"
                style={on ? { borderColor: m.color, color: m.color, background: m.color + '1a', boxShadow: `0 0 12px ${m.color}44` } : { borderColor: 'var(--color-line-2)', color: 'var(--color-dim)' }}
              >
                {m.glyph} {m.label} · {kindCounts[k]}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] uppercase tracking-[0.18em] text-faint font-semibold mr-1">Tags</span>
          {topTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(tag === t ? null : t)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-mono border ${tag === t ? 'border-cyan text-cyan bg-cyan/10' : 'border-line text-faint hover:text-text'}`}
            >
              #{t}
            </button>
          ))}
          {(tag || kind !== 'all' || q) && (
            <button type="button" onClick={() => { setTag(null); setKind('all'); setQ(''); }} className="text-[11px] text-pink hover:underline ml-1">
              clear filters
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 text-xs text-faint font-mono">{list.length} card{list.length === 1 ? '' : 's'} shown</div>

      {list.length ? (
        <div className="mt-4 grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((g, i) => (
            <TiltCard key={g.id} g={g} index={i} onOpen={() => setOpen(g)} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line-2 p-10 text-center">
          <div className="text-4xl mb-2">🔍</div>
          <div className="font-display text-lg">Nothing in the locker matches that.</div>
          <div className="text-sm text-dim mt-1">Try another search, or clear the filters.</div>
        </div>
      )}

      {open && <GearModal g={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
