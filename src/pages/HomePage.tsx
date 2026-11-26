import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { MODULES, ROOMS } from '@/content';
import type { Module, RoomId } from '@/content/types';
import { useProgress, levelFor } from '@/state/progress';
import { useRaf, useWidth } from '@/design-system';

/** Procedural animated waveform for the hero: no audio needed */
function HeroWave() {
  const [wrap, width] = useWidth<HTMLDivElement>(1200);
  const ref = useRef<HTMLCanvasElement>(null);
  const t = useRef(0);
  const H = 220;
  useRaf((dt) => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== width * dpr) {
      c.width = width * dpr;
      c.height = H * dpr;
      c.style.width = `${width}px`;
      c.style.height = `${H}px`;
    }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, H);
    t.current += dt;
    const layers = [
      { color: '#9b6bff', amp: 34, f: 1.3, speed: 0.6, w: 1.5, a: 0.5 },
      { color: '#35e0ff', amp: 26, f: 2.7, speed: -0.9, w: 1.5, a: 0.6 },
      { color: '#ff3d8b', amp: 18, f: 5.1, speed: 1.4, w: 1.2, a: 0.55 },
      { color: '#ffb547', amp: 44, f: 1.9, speed: 0.8, w: 2.6, a: 1 },
    ];
    layers.forEach((L) => {
      g.beginPath();
      for (let x = 0; x <= width; x += 3) {
        const u = x / width;
        const env = Math.sin(Math.PI * u) ** 1.5;
        const y =
          H / 2 +
          env * L.amp * (Math.sin(u * Math.PI * 2 * L.f * 3 + t.current * L.speed * 2) + 0.35 * Math.sin(u * Math.PI * 2 * L.f * 7.3 - t.current * L.speed * 3));
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = L.color;
      g.globalAlpha = L.a;
      g.lineWidth = L.w;
      g.shadowColor = L.color;
      g.shadowBlur = 16;
      g.stroke();
    });
    g.globalAlpha = 1;
    g.shadowBlur = 0;
  });
  return (
    <div ref={wrap} className="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none opacity-80">
      <canvas ref={ref} className="block" />
    </div>
  );
}

function ProgressRing({ value, color, size = 38 }: { value: number; color: string; size?: number }) {
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#232838" strokeWidth={3} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={3} fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - value)} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 4px ${color})`, transition: 'stroke-dashoffset .6s' }} />
    </svg>
  );
}

function ModuleCard({ m }: { m: Module }) {
  const completed = useProgress((s) => s.completed);
  const done = m.lessons.filter((l) => completed[l.id]).length;
  const total = m.lessons.length;
  const minutes = m.lessons.reduce((a, l) => a + l.minutes, 0);
  return (
    <Link
      to={`/module/${m.id}`}
      className="group relative flex gap-3 items-start rounded-xl border border-line bg-black/40 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-black/60"
      style={{ ['--c' as string]: m.color }}
    >
      <span className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" style={{ boxShadow: `0 0 0 1px ${m.color}88, 0 0 30px ${m.color}33` }} />
      <div className="relative">
        <ProgressRing value={total ? done / total : 0} color={m.color} />
        <span className="absolute inset-0 flex items-center justify-center text-base">{m.icon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ color: m.color, background: m.color + '18' }}>{m.code}</span>
          <span className="text-[10px] text-faint font-mono">{total ? `${done}/${total} · ${minutes} min` : 'coming soon'}</span>
        </div>
        <div className="font-display font-semibold text-[15px] mt-1 leading-snug group-hover:text-[color:var(--c)] transition-colors">{m.title}</div>
        <div className="text-xs text-dim mt-1 leading-relaxed">{m.tagline}</div>
      </div>
    </Link>
  );
}

function Floor({ roomIds }: { roomIds: RoomId[] }) {
  const rooms = roomIds.map((id) => ROOMS.find((r) => r.id === id)!);
  return (
    <div className={`grid gap-4 ${rooms.length > 1 ? 'lg:grid-cols-2' : ''}`}>
      {rooms.map((room) => {
        const mods = MODULES.filter((m) => m.room === room.id);
        return (
          <section key={room.id} className="relative rounded-2xl border border-line bg-panel/70 overflow-hidden rise-in">
            <div className="absolute inset-y-0 left-0 w-1" style={{ background: room.color, boxShadow: `0 0 18px ${room.color}` }} />
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-[0.12] pointer-events-none" style={{ background: room.color }} />
            <div className="px-5 md:px-6 pt-4 pb-3 flex items-end justify-between gap-4 border-b border-line/70">
              <div>
                <div className="font-mono text-[10px] text-faint tracking-[0.2em]">FLOOR {String(room.floor).padStart(2, '0')}</div>
                <h2 className="font-display text-xl md:text-2xl font-bold tracking-wide" style={{ color: room.color, textShadow: `0 0 18px ${room.color}66` }}>
                  {room.name}
                </h2>
              </div>
              <div className="text-xs text-dim text-right max-w-xs hidden sm:block">{room.blurb}</div>
            </div>
            <div className={`p-4 md:p-5 grid gap-3 ${mods.length > 1 ? 'md:grid-cols-2' : ''} ${mods.length > 2 ? 'xl:grid-cols-3' : ''}`}>
              {mods.map((m) => (
                <ModuleCard key={m.id} m={m} />
              ))}
              {room.id === 'lounge' && (
                <Link to="/lounge" className="rounded-xl border border-dashed border-green/40 p-4 text-sm text-green hover:bg-green/5 transition-colors">
                  👂 Open the daily ear-training drills →
                </Link>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function HomePage() {
  const xp = useProgress((s) => s.xp);
  const completed = useProgress((s) => s.completed);
  const lvl = levelFor(xp);
  const allLessons = MODULES.flatMap((m) => m.lessons);
  const doneCount = allLessons.filter((l) => completed[l.id]).length;
  const next = allLessons.find((l) => !completed[l.id]);

  const floors: RoomId[][] = [['mastering'], ['mix'], ['beatlab'], ['control'], ['live'], ['gear'], ['physics'], ['lounge', 'label'], ['lobby']];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line/60">
        <HeroWave />
        <div className="relative max-w-[1400px] mx-auto px-6 pt-20 pb-24 md:pt-28 md:pb-32 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-line-2 bg-black/50 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-dim mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-red pulse-soft shadow-[0_0_8px_#ff4d5e]" /> On air · home recording academy
          </div>
          <h1 className="font-display font-bold text-6xl md:text-8xl tracking-[0.06em] leading-none">
            <span className="text-text">SIGNAL</span> <span className="text-amber glow-amber neon-flicker">PATH</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-dim max-w-2xl mx-auto leading-relaxed">
            Learn to record your guitar and vocals, drive a DAW, and mix and master real songs by <span className="text-text">touching the signal</span>. Every concept here makes a sound.
          </p>
          <div className="mt-9 flex flex-wrap gap-3 justify-center">
            {next ? (
              <Link to={`/lesson/${next.id}`} className="rounded-xl bg-amber text-ink font-semibold px-6 py-3 shadow-[0_0_30px_rgba(255,181,71,.45)] hover:shadow-[0_0_44px_rgba(255,181,71,.7)] transition-shadow">
                {doneCount ? 'Continue: ' : 'Start: '} {next.title} →
              </Link>
            ) : (
              <span className="rounded-xl bg-green text-ink font-semibold px-6 py-3">Every lesson complete. Golden ears! 🏆</span>
            )}
            <Link to="/lounge" className="rounded-xl border border-line-2 bg-black/40 px-6 py-3 font-semibold hover:border-green hover:text-green transition-colors">Daily ear training</Link>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {[
              { k: 'Level', v: lvl.title, c: '#ffb547' },
              { k: 'XP', v: String(xp), c: '#35e0ff' },
              { k: 'Lessons', v: `${doneCount}/${allLessons.length}`, c: '#5dff9e' },
              { k: 'Modules', v: String(MODULES.length), c: '#ff3d8b' },
            ].map((s) => (
              <div key={s.k} className="rounded-xl bg-black/60 border border-line px-5 py-2.5 scanlines min-w-[120px]">
                <div className="text-[9px] uppercase tracking-[0.2em] text-faint font-semibold">{s.k}</div>
                <div className="font-mono text-lg" style={{ color: s.c, textShadow: `0 0 10px ${s.c}` }}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BUILDING */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-6 py-16">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <div className="text-[11px] uppercase tracking-[0.24em] text-amber/80 font-semibold">The Studio Building</div>
            <h2 className="font-display text-3xl md:text-4xl font-bold mt-1">Start in the lobby. Finish on the roof.</h2>
          </div>
          <p className="text-dim max-w-md text-sm leading-relaxed">
            Each floor is a wing of the studio. Lessons mix explainers, hands-on gear, ear checks and real assignments for your own setup. Pick your DAW in the header and every “do it in your DAW” step adapts.
          </p>
        </div>
        <div className="relative">
          <div className="absolute left-[-14px] top-0 bottom-0 w-px bg-gradient-to-b from-pink/0 via-line-2 to-amber/0 hidden xl:block" />
          <div className="space-y-4">
            {floors.map((f) => (
              <Floor key={f.join('-')} roomIds={f} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
