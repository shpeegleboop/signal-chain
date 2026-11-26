import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { findLesson } from '@/content';
import { StepView } from '@/lessons/Steps';
import { Markdown } from '@/lessons/Markdown';
import { useProgress } from '@/state/progress';

const STEP_LABEL: Record<string, string> = {
  text: 'Read', callout: 'Note', widget: 'Play', quiz: 'Quiz', table: 'Table', keyNumbers: 'Numbers',
  daw: 'In your DAW', checklist: 'Checklist', assignment: 'Assignment', compare: 'Compare', steps: 'How-to',
};

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const found = findLesson(lessonId);
  const completed = useProgress((s) => s.completed);
  const completeLesson = useProgress((s) => s.completeLesson);
  const nav = useNavigate();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-step]'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lessonId]);

  if (!found) return <div className="p-20 text-center text-dim">Lesson not found. <Link to="/" className="text-amber">Back</Link></div>;
  const { module: m, lesson, index } = found;
  const nextLesson = m.lessons[index + 1];
  const isDone = !!completed[lesson.id];

  const titleOf = (s: (typeof lesson.steps)[number]) =>
    ('title' in s && s.title) || STEP_LABEL[s.type] || s.type;

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-10 grid lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_200px] gap-10">
      {/* Outline */}
      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <Link to={`/module/${m.id}`} className="text-xs text-dim hover:text-amber">← {m.code} {m.title}</Link>
          <div className="mt-5 text-[10px] uppercase tracking-[0.2em] text-faint font-semibold mb-2">In this lesson</div>
          <ol className="space-y-0.5 border-l border-line">
            {lesson.steps.map((s, i) => (
              <li key={i}>
                <a
                  href={`#step-${i}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`step-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`block pl-3 -ml-px border-l py-1 text-[13px] leading-snug transition-colors ${active === i ? 'border-amber text-amber' : 'border-transparent text-dim hover:text-text'}`}
                >
                  {titleOf(s)}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </aside>

      {/* Body */}
      <article className="min-w-0 max-w-[860px]">
        <div className="lg:hidden mb-4">
          <Link to={`/module/${m.id}`} className="text-xs text-dim hover:text-amber">← {m.code} {m.title}</Link>
        </div>
        <header className="mb-10">
          <div className="flex items-center gap-3 text-xs flex-wrap">
            <span className="font-mono font-semibold px-2 py-0.5 rounded" style={{ color: m.color, background: m.color + '1a' }}>
              {m.code}.{index + 1}
            </span>
            <span className="text-faint font-mono">{lesson.minutes} min · {lesson.xp} XP · {lesson.level}</span>
            {isDone && <span className="text-green font-semibold">✓ Completed</span>}
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mt-3 leading-tight" style={{ textShadow: `0 0 40px ${m.color}44` }}>{lesson.title}</h1>
          <p className="text-dim text-lg mt-3">{lesson.summary}</p>
          {lesson.objectives.length > 0 && (
            <div className="mt-6 rounded-2xl border border-line bg-black/40 p-5">
              <div className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-2" style={{ color: m.color }}>You’ll be able to</div>
              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5">
                {lesson.objectives.map((o) => (
                  <li key={o} className="flex gap-2 text-sm text-dim">
                    <span style={{ color: m.color }}>▸</span>
                    <Markdown inline>{o}</Markdown>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </header>

        <div className="space-y-12">
          {lesson.steps.map((s, i) => (
            <div key={i} id={`step-${i}`} data-step={i} className="scroll-mt-24">
              <StepView step={s} skey={`${lesson.id}:${i}`} />
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl border border-line bg-panel/70 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-display font-semibold text-lg">{isDone ? 'Lesson complete.' : 'Finished the lesson?'}</div>
            <div className="text-sm text-dim">{isDone ? 'Nice work. Keep the momentum going.' : `Mark it done to earn ${lesson.xp} XP.`}</div>
          </div>
          <div className="flex gap-3">
            {!isDone && (
              <button type="button" onClick={() => completeLesson(lesson.id, lesson.xp)} className="rounded-xl bg-green text-ink font-semibold px-5 py-2.5 shadow-[0_0_24px_rgba(93,255,158,.35)]">
                ✓ Mark complete (+{lesson.xp} XP)
              </button>
            )}
            {nextLesson ? (
              <button
                type="button"
                onClick={() => {
                  completeLesson(lesson.id, lesson.xp);
                  nav(`/lesson/${nextLesson.id}`);
                }}
                className="rounded-xl bg-amber text-ink font-semibold px-5 py-2.5 shadow-[0_0_24px_rgba(255,181,71,.35)]"
              >
                Next: {nextLesson.title} →
              </button>
            ) : (
              <Link to={`/module/${m.id}`} className="rounded-xl border border-line-2 px-5 py-2.5 font-semibold hover:border-amber hover:text-amber">Back to {m.code}</Link>
            )}
          </div>
        </div>
      </article>

      {/* Right rail */}
      <aside className="hidden xl:block">
        <div className="sticky top-24 space-y-3 text-xs text-dim">
          <div className="rounded-xl border border-line bg-black/40 p-4">
            <div className="text-[10px] uppercase tracking-[0.2em] text-faint font-semibold mb-2">Tips</div>
            <p className="leading-relaxed">Hover <span className="gloss">dashed terms</span> for definitions.</p>
            <p className="leading-relaxed mt-2">Drag knobs up/down. Hold <kbd className="font-mono text-amber">Shift</kbd> for fine control, double-click to reset.</p>
            <p className="leading-relaxed mt-2">Keep your volume moderate. A safety limiter guards the output.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
