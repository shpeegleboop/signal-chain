import { WidgetHost } from '@/lessons/Steps';
import { useProgress } from '@/state/progress';

export function LoungePage() {
  const streak = useProgress((s) => s.earStreak);
  const stats = useProgress((s) => s.earStats);
  const total = Object.values(stats).reduce((a, s) => a + s.total, 0);
  const right = Object.values(stats).reduce((a, s) => a + s.right, 0);
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
      <div className="text-[11px] uppercase tracking-[0.24em] text-green/80 font-semibold">Floor 01</div>
      <h1 className="font-display text-4xl md:text-5xl font-bold mt-1">
        The Listening <span className="text-green glow-green">Lounge</span>
      </h1>
      <p className="text-dim mt-2 max-w-2xl">Five minutes a day. Golden ears are trained, not born. Use headphones or decent speakers at a moderate level.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {[
          { k: 'Streak', v: `${streak.days} day${streak.days === 1 ? '' : 's'}`, c: '#5dff9e' },
          { k: 'Best', v: `${streak.best}`, c: '#ffb547' },
          { k: 'Accuracy', v: total ? `${Math.round((right / total) * 100)}%` : '—', c: '#35e0ff' },
          { k: 'Answers', v: String(total), c: '#ff3d8b' },
        ].map((s) => (
          <div key={s.k} className="rounded-xl bg-black/60 border border-line px-5 py-2.5 scanlines min-w-[120px]">
            <div className="text-[9px] uppercase tracking-[0.2em] text-faint font-semibold">{s.k}</div>
            <div className="font-mono text-lg" style={{ color: s.c, textShadow: `0 0 10px ${s.c}` }}>{s.v}</div>
          </div>
        ))}
      </div>
      <div className="mt-10">
        <WidgetHost id="ear-trainer" />
      </div>
    </div>
  );
}
