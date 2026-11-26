import { Link, useParams } from 'react-router-dom';
import { MODULES, moduleById, ROOMS } from '@/content';
import { useProgress } from '@/state/progress';

const LEVEL_COLOR = { beginner: '#5dff9e', intermediate: '#ffb547', advanced: '#ff3d8b' } as const;

export function ModulePage() {
  const { moduleId = '' } = useParams();
  const m = moduleById(moduleId);
  const completed = useProgress((s) => s.completed);
  if (!m) return <div className="p-20 text-center text-dim">Module not found.</div>;
  const room = ROOMS.find((r) => r.id === m.room);
  const idx = MODULES.indexOf(m);
  const prev = MODULES[idx - 1];
  const next = MODULES[idx + 1];
  const done = m.lessons.filter((l) => completed[l.id]).length;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-12">
      <Link to="/" className="text-xs text-dim hover:text-amber">← The Studio Building</Link>
      <div className="mt-6 relative rounded-3xl border border-line bg-panel/70 overflow-hidden p-8 md:p-10">
        <div className="absolute -top-32 -right-20 w-96 h-96 rounded-full blur-3xl opacity-20" style={{ background: m.color }} />
        <div className="relative">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono font-semibold px-2 py-0.5 rounded" style={{ color: m.color, background: m.color + '1a' }}>{m.code}</span>
            <span className="uppercase tracking-[0.2em] text-faint">{room?.name}</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mt-3 flex items-center gap-4">
            <span>{m.icon}</span>
            <span style={{ textShadow: `0 0 30px ${m.color}55` }}>{m.title}</span>
          </h1>
          <p className="text-dim text-lg mt-3 max-w-2xl">{m.tagline}</p>
          <div className="mt-6 flex items-center gap-4">
            <div className="h-1.5 w-60 rounded-full bg-panel-3 overflow-hidden">
              <div className="h-full" style={{ width: `${m.lessons.length ? (done / m.lessons.length) * 100 : 0}%`, background: m.color, boxShadow: `0 0 10px ${m.color}` }} />
            </div>
            <span className="font-mono text-xs text-dim">{done}/{m.lessons.length} lessons</span>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {m.lessons.length === 0 && <div className="rounded-xl border border-dashed border-line-2 p-10 text-center text-dim">Lessons for this wing are being built.</div>}
        {m.lessons.map((l, i) => {
          const isDone = !!completed[l.id];
          return (
            <Link
              key={l.id}
              to={`/lesson/${l.id}`}
              className="group flex items-center gap-5 rounded-2xl border border-line bg-black/40 px-5 py-4 hover:bg-black/60 transition-all hover:-translate-y-0.5"
              style={{ ['--c' as string]: m.color }}
            >
              <span
                className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm border ${isDone ? 'text-ink' : ''}`}
                style={isDone ? { background: m.color, borderColor: m.color, boxShadow: `0 0 14px ${m.color}` } : { borderColor: m.color + '66', color: m.color }}
              >
                {isDone ? '✓' : String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-display font-semibold text-lg group-hover:text-[color:var(--c)] transition-colors">{l.title}</div>
                <div className="text-sm text-dim mt-0.5">{l.summary}</div>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1 shrink-0">
                <span className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: LEVEL_COLOR[l.level] }}>{l.level}</span>
                <span className="font-mono text-xs text-faint">{l.minutes} min · {l.xp} XP</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 flex justify-between text-sm">
        {prev ? <Link className="text-dim hover:text-amber" to={`/module/${prev.id}`}>← {prev.code} {prev.title}</Link> : <span />}
        {next ? <Link className="text-dim hover:text-amber" to={`/module/${next.id}`}>{next.code} {next.title} →</Link> : <span />}
      </div>
    </div>
  );
}
