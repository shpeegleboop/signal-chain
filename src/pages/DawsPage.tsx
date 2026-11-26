import { useMemo, useState } from 'react';
import { Button, Segmented } from '@/design-system';
import { useProgress } from '@/state/progress';
import { DAW_NAMES, type DawId } from '@/content/types';
import { DAW_LIST, OTHER_DAWS, hasFreeWayIn, PLATFORM_LABEL, ROSETTA, type DawProfile, type Platform } from '@/content/daws';
import DawQuiz from '@/widgets/mastery/DawQuiz';

type PlatformFilter = 'all' | 'windows' | 'mac' | 'linux' | 'mobile';
type BudgetFilter = 'any' | 'free' | 'under100' | 'under300';

const matchesPlatform = (d: { platforms: Platform[] }, f: PlatformFilter) =>
  f === 'all' ? true : f === 'mobile' ? d.platforms.some((p) => p === 'web' || p === 'ios' || p === 'android') : d.platforms.includes(f);

const matchesBudget = (d: DawProfile, f: BudgetFilter) =>
  f === 'any' ? true : f === 'free' ? hasFreeWayIn(d) : f === 'under100' ? d.entryPrice <= 100 : d.entryPrice <= 300;

function Bar({ value, color, max = 5, label }: { value: number; color: string; max?: number; label?: string }) {
  return (
    <div className="flex items-center gap-2 min-w-[110px]">
      <div className="flex-1 h-2 rounded-full bg-black/70 border border-line overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${(value / max) * 100}%`, background: color, boxShadow: `0 0 10px ${color}` }} />
      </div>
      <span className="font-mono text-[11px] text-dim w-7 text-right tabular-nums">{label ?? value.toFixed(1).replace('.0', '')}</span>
    </div>
  );
}

function PlatformChips({ platforms }: { platforms: Platform[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {platforms.map((p) => (
        <span key={p} className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-line-2 text-dim whitespace-nowrap">{PLATFORM_LABEL[p]}</span>
      ))}
    </div>
  );
}

const curveLabel = (v: number) => (v <= 1.5 ? 'Very low' : v <= 2.5 ? 'Low' : v <= 3 ? 'Medium' : v <= 3.5 ? 'Med-high' : 'High');

function DawCard({ d, open, onToggle }: { d: DawProfile; open: boolean; onToggle: () => void }) {
  const myDaw = useProgress((s) => s.daw);
  const setDaw = useProgress((s) => s.setDaw);
  const mine = myDaw === d.id;
  return (
    <section
      id={`daw-${d.id}`}
      className="relative rounded-2xl border bg-panel/80 overflow-hidden transition-all duration-300"
      style={{ borderColor: open || mine ? d.color + 'aa' : '#262c3c', boxShadow: open ? `0 0 40px ${d.color}26` : 'none' }}
    >
      <div className="absolute inset-y-0 left-0 w-1" style={{ background: d.color, boxShadow: `0 0 16px ${d.color}` }} />
      <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-[0.10] pointer-events-none" style={{ background: d.color }} />
      <button type="button" onClick={onToggle} className="relative w-full text-left px-5 md:px-6 py-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display text-xl font-bold" style={{ color: d.color, textShadow: `0 0 16px ${d.color}55` }}>{d.name}</h3>
            {mine && <span className="text-[10px] uppercase tracking-[0.18em] font-bold px-2 py-0.5 rounded-full bg-pink/15 text-pink">★ My DAW</span>}
          </div>
          <div className="text-xs text-faint">{d.maker}</div>
          <div className="text-sm text-dim mt-1">{d.tagline}</div>
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 items-center text-[10px] uppercase tracking-[0.12em] text-faint font-semibold w-full sm:w-64">
          <span>Guitar/vox</span><Bar value={d.ratings.recording} color={d.color} />
          <span>MIDI/beats</span><Bar value={d.ratings.midi} color={d.color} />
          <span>Difficulty</span><Bar value={d.ratings.learningCurve} color="#9096a6" />
        </div>
        <span className={`text-dim transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden>▾</span>
      </button>

      {open && (
        <div className="relative px-5 md:px-6 pb-6 rise-in">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <PlatformChips platforms={d.platforms} />
            <div className="flex-1" />
            <Button size="sm" variant={mine ? 'ghost' : 'primary'} active={mine} onClick={() => setDaw(d.id)}>{mine ? '★ This is my DAW' : 'Make this my DAW'}</Button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-line bg-black/40 p-4">
              <div className="text-[10px] uppercase tracking-[0.2em] font-bold mb-1" style={{ color: d.color }}>Price (approx.)</div>
              <p className="text-sm text-text/90">{d.priceModel}</p>
              {d.freeOption && <p className="text-xs text-green mt-2">Free way in: {d.freeOption}</p>}
              <p className="text-[10px] text-faint font-mono mt-2">last verified {d.lastVerified}</p>
            </div>
            <div className="rounded-xl border border-line bg-black/40 p-4">
              <div className="text-[10px] uppercase tracking-[0.2em] font-bold mb-1" style={{ color: d.color }}>Best for</div>
              <div className="flex flex-wrap gap-1.5">
                {d.bestFor.map((b) => (
                  <span key={b} className="text-xs px-2 py-0.5 rounded-full" style={{ background: d.color + '18', color: d.color }}>{b}</span>
                ))}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] font-bold mt-3 mb-1 text-dim">Learning curve</div>
              <p className="text-sm text-text/90">{d.learningCurve}</p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 mt-5">
            <div>
              <h4 className="font-display font-semibold mb-2">Signature features</h4>
              <ul className="space-y-1.5 text-sm text-text/90">
                {d.signature.map((s) => <li key={s} className="flex gap-2"><span style={{ color: d.color }}>◆</span><span>{s}</span></li>)}
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-2">Quirks & gotchas</h4>
              <ul className="space-y-1.5 text-sm text-text/90">
                {d.quirks.map((s) => <li key={s} className="flex gap-2"><span className="text-amber">!</span><span>{s}</span></li>)}
              </ul>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="font-display font-semibold mb-2">Audio device setup</h4>
            <ol className="space-y-2">
              {d.setup.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-text/90">
                  <span className="shrink-0 w-6 h-6 rounded-full border font-mono text-xs flex items-center justify-center" style={{ borderColor: d.color + '88', color: d.color }}>{i + 1}</span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-3 flex-wrap mb-2">
              <h4 className="font-display font-semibold">Shortcuts{d.platforms.includes('windows') ? ' (Windows defaults)' : ''}</h4>
              <span className="text-[11px] text-faint"><span className="text-green">✓</span> well-known · <span className="text-amber">?</span> check in your version</span>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {d.shortcuts.map((s) => (
                <div key={s.keys + s.action} className="flex items-center gap-3 rounded-lg bg-black/40 border border-line px-3 py-1.5">
                  <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-line-2 bg-panel-2 whitespace-nowrap" style={{ color: d.color }}>{s.keys}</kbd>
                  <span className="text-xs text-text/90 flex-1">{s.action}</span>
                  <span className={`text-xs ${s.verified ? 'text-green' : 'text-amber'}`} title={s.verified ? 'Long-standing default' : 'Unverified: check your version\'s shortcut list'}>{s.verified ? '✓' : '?'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 mt-5">
            <div>
              <h4 className="font-display font-semibold mb-2">Learn it</h4>
              <ul className="space-y-1.5 text-sm">
                {d.resources.map((r) => (
                  <li key={r.name}>
                    {r.url ? (
                      <a href={r.url} target="_blank" rel="noreferrer" className="font-semibold hover:underline" style={{ color: d.color }}>{r.name} ↗</a>
                    ) : (
                      <span className="font-semibold" style={{ color: d.color }}>{r.name}</span>
                    )}
                    <span className="text-dim"> · {r.note}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-cyan/30 bg-cyan/5 p-4">
              <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-cyan mb-1">💬 Forum reputation</div>
              <p className="text-sm text-text/90">{d.reputation}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function DawsPage() {
  const myDaw = useProgress((s) => s.daw);
  const setDaw = useProgress((s) => s.setDaw);
  const [platform, setPlatform] = useState<PlatformFilter>('all');
  const [budget, setBudget] = useState<BudgetFilter>('any');
  const [open, setOpen] = useState<DawId | null>(null);

  const list = useMemo(() => DAW_LIST.filter((d) => matchesPlatform(d, platform) && matchesBudget(d, budget)), [platform, budget]);
  const others = OTHER_DAWS.filter((o) => matchesPlatform(o, platform));

  const jump = (id: DawId) => {
    setOpen(id);
    setTimeout(() => document.getElementById(`daw-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 overflow-x-hidden">
      {/* hero */}
      <div className="relative">
        <div className="absolute -top-24 left-1/3 w-96 h-96 rounded-full blur-3xl opacity-[0.12] pointer-events-none bg-pink" />
        <div className="text-[11px] uppercase tracking-[0.24em] text-pink/80 font-semibold">Floor 05 · The Control Room</div>
        <h1 className="font-display text-4xl md:text-6xl font-bold mt-1 leading-tight">
          The DAW <span className="text-pink glow-pink">Guide</span>
        </h1>
        <p className="text-dim mt-3 max-w-2xl text-base md:text-lg">
          Ten DAWs, one truth: <span className="text-text font-semibold">they all share the same core tools.</span> Learn the concepts once, map them to the app you pick, and go deep.
          Forum wisdom says it best: the best DAW is the one you actually finish songs in.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <div className="rounded-xl bg-black/60 border border-line px-5 py-2.5 scanlines">
            <div className="text-[9px] uppercase tracking-[0.2em] text-faint font-semibold">My DAW</div>
            <div className="font-mono text-lg text-pink" style={{ textShadow: '0 0 10px #ff3d8b' }}>{DAW_NAMES[myDaw]}</div>
          </div>
          <div className="rounded-xl bg-black/60 border border-line px-5 py-2.5 max-w-md text-sm text-dim flex items-center">
            Your DAW choice (here, or the "My DAW" selector in the header) personalizes every lesson: DAW steps open on your DAW first.
          </div>
        </div>
      </div>

      {/* quiz */}
      <div className="mt-10">
        <DawQuiz />
      </div>

      {/* filters */}
      <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.24em] text-amber/80 font-semibold">Compare</div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">The matrix</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Platform</span>
            <Segmented size="sm" value={platform} onChange={setPlatform} options={[{ value: 'all', label: 'All' }, { value: 'windows', label: 'Windows' }, { value: 'mac', label: 'Mac' }, { value: 'linux', label: 'Linux' }, { value: 'mobile', label: 'Phone/Web' }]} />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Budget</span>
            <Segmented size="sm" value={budget} onChange={setBudget} options={[{ value: 'any', label: 'Any' }, { value: 'free', label: 'Free way in' }, { value: 'under100', label: '≤ $100' }, { value: 'under300', label: '≤ $300' }]} />
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-panel/70 overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr className="text-[10px] uppercase tracking-[0.14em] text-amber/90">
              {['DAW', 'Platforms', 'Entry price', 'Guitar / vocals', 'MIDI / beats', 'Difficulty', ''].map((h) => (
                <th key={h} className="text-left px-4 py-3 border-b border-line font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id} className="border-b border-line/50 hover:bg-white/[0.02]">
                <td className="px-4 py-2.5">
                  <button type="button" onClick={() => jump(d.id)} className="font-display font-semibold hover:underline text-left" style={{ color: d.color, textShadow: `0 0 10px ${d.color}44` }}>
                    {d.name}{d.id === myDaw && ' ★'}
                  </button>
                </td>
                <td className="px-4 py-2.5"><PlatformChips platforms={d.platforms} /></td>
                <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap">{d.entryPrice === 0 ? <span className="text-green">Free</span> : `≈$${d.entryPrice}`}{d.entryPrice > 0 && d.freeOption && <span className="text-faint"> · free tier/trial</span>}</td>
                <td className="px-4 py-2.5"><Bar value={d.ratings.recording} color={d.color} /></td>
                <td className="px-4 py-2.5"><Bar value={d.ratings.midi} color={d.color} /></td>
                <td className="px-4 py-2.5"><Bar value={d.ratings.learningCurve} color="#9096a6" label={curveLabel(d.ratings.learningCurve)} /></td>
                <td className="px-4 py-2.5">
                  <Button size="sm" variant="subtle" active={d.id === myDaw} onClick={() => setDaw(d.id)}>{d.id === myDaw ? '★ Mine' : 'Pick'}</Button>
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-dim">Nothing matches. Try a different budget: there's always a free trial or a free DAW below.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-faint mt-2">Ratings are our summary of forum consensus and features, not gospel. Prices are approximate list prices in USD, last verified {DAW_LIST[0].lastVerified}; sales are frequent.</p>

      {/* profiles */}
      <div className="mt-14">
        <div className="text-[11px] uppercase tracking-[0.24em] text-cyan/80 font-semibold">Deep dives</div>
        <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">DAW profiles</h2>
        <div className="space-y-3">
          {list.map((d) => (
            <DawCard key={d.id} d={d} open={open === d.id} onToggle={() => setOpen(open === d.id ? null : d.id)} />
          ))}
        </div>
      </div>

      {/* others */}
      <div className="mt-14">
        <div className="text-[11px] uppercase tracking-[0.24em] text-violet/80 font-semibold">Also worth knowing</div>
        <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">Other DAWs & tools</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <div key={o.name} className="rounded-xl border border-line bg-black/40 p-4 hover:border-violet/60 transition-colors">
              <div className="font-display font-semibold text-violet">{o.name}</div>
              <div className="text-xs font-mono text-faint mt-0.5 mb-2">{o.price}</div>
              <PlatformChips platforms={o.platforms} />
              <p className="text-sm text-dim mt-2">{o.blurb}</p>
              {o.note && <p className="text-xs text-amber mt-2">⚠ {o.note}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* rosetta */}
      <div className="mt-14">
        <div className="text-[11px] uppercase tracking-[0.24em] text-green/80 font-semibold">Translate anything</div>
        <h2 className="font-display text-2xl md:text-3xl font-bold">The Rosetta Stone</h2>
        <p className="text-dim text-sm mt-1 mb-4 max-w-2xl">Same concept, different name. A tutorial for another DAW is still useful: look up the name here. Your DAW's column is highlighted.</p>
        <div className="rounded-2xl border border-line bg-panel/70 overflow-x-auto max-w-full">
          <table className="text-xs min-w-[1100px] w-full">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-panel text-left px-3 py-3 border-b border-line text-[10px] uppercase tracking-[0.14em] text-amber/90">Concept</th>
                {DAW_LIST.map((d) => (
                  <th key={d.id} className="text-left px-3 py-3 border-b border-line font-display text-[12px] whitespace-nowrap" style={{ color: d.color, background: d.id === myDaw ? d.color + '14' : undefined }}>
                    {d.name.replace(' Studio Pro 8', ' Studio Pro').replace(' Live 12', ' Live')}{d.id === myDaw && ' ★'}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROSETTA.map((r) => (
                <tr key={r.id} className="border-b border-line/40 hover:bg-white/[0.02]">
                  <td className="sticky left-0 z-10 bg-panel px-3 py-2 font-semibold text-text whitespace-nowrap">{r.concept}</td>
                  {DAW_LIST.map((d) => (
                    <td key={d.id} className="px-3 py-2 text-dim" style={d.id === myDaw ? { background: d.color + '0f', color: '#ece8e1' } : undefined}>{r.names[d.id]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
