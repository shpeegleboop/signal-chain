import { Suspense, useState, Component, type ReactNode } from 'react';
import type { Step, QuizQuestion, DawId } from '@/content/types';
import { DAW_NAMES } from '@/content/types';
import { Markdown } from './Markdown';
import { WIDGETS } from '@/widgets';
import { useProgress } from '@/state/progress';

const TONES: Record<string, { color: string; label: string; icon: string }> = {
  tip: { color: '#5dff9e', label: 'Pro tip', icon: '💡' },
  warning: { color: '#ff4d5e', label: 'Watch out', icon: '⚠️' },
  myth: { color: '#9b6bff', label: 'Myth buster', icon: '🧪' },
  pro: { color: '#ffb547', label: 'In the pro studio', icon: '🎚️' },
  forum: { color: '#35e0ff', label: 'Forum wisdom', icon: '💬' },
  history: { color: '#fb923c', label: 'Studio history', icon: '📼' },
};

function StepTitle({ children, kicker }: { children?: ReactNode; kicker?: string }) {
  if (!children && !kicker) return null;
  return (
    <div className="mb-3">
      {kicker && <div className="text-[10px] uppercase tracking-[0.2em] text-amber/80 font-semibold">{kicker}</div>}
      {children && <h3 className="font-display text-xl font-semibold text-text">{children}</h3>}
    </div>
  );
}

class WidgetBoundary extends Component<{ children: ReactNode; name: string }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error)
      return (
        <div className="rounded-xl border border-red/40 bg-red/5 p-4 text-sm text-red">
          Widget “{this.props.name}” crashed: {this.state.error.message}
        </div>
      );
    return this.props.children;
  }
}

export function WidgetHost({ id, props }: { id: string; props?: Record<string, unknown> }) {
  const W = WIDGETS[id];
  if (!W)
    return (
      <div className="rounded-xl border border-dashed border-line-2 p-6 text-center text-dim text-sm">
        🔧 Interactive widget <code className="text-amber">{id}</code> is under construction.
      </div>
    );
  return (
    <WidgetBoundary name={id}>
      <Suspense fallback={<div className="h-48 rounded-xl bg-black/40 border border-line animate-pulse" />}>
        <W {...(props ?? {})} />
      </Suspense>
    </WidgetBoundary>
  );
}

function Quiz({ questions, qkey }: { questions: QuizQuestion[]; qkey: string }) {
  return (
    <div className="space-y-5">
      {questions.map((q, i) => (
        <QuizItem key={i} q={q} k={`${qkey}:${i}`} n={i + 1} />
      ))}
    </div>
  );
}

function QuizItem({ q, k, n }: { q: QuizQuestion; k: string; n: number }) {
  const answerQuiz = useProgress((s) => s.answerQuiz);
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  return (
    <div>
      <div className="flex gap-3 mb-3">
        <span className="font-mono text-amber text-sm mt-0.5">Q{n}</span>
        <Markdown className="font-medium !text-text" inline>{q.q}</Markdown>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.choices.map((c, i) => {
          const isAns = i === q.answer;
          const state = !done ? 'idle' : isAns ? 'right' : i === picked ? 'wrong' : 'dim';
          return (
            <button
              key={i}
              type="button"
              disabled={done}
              onClick={() => {
                setPicked(i);
                answerQuiz(k, i === q.answer);
              }}
              className={`text-left rounded-xl border px-4 py-3 text-sm transition-all ${
                state === 'idle'
                  ? 'border-line-2 bg-panel-2/60 hover:border-amber/70 hover:bg-amber/5'
                  : state === 'right'
                    ? 'border-green bg-green/10 text-text shadow-[0_0_18px_rgba(93,255,158,.2)]'
                    : state === 'wrong'
                      ? 'border-red bg-red/10 text-text'
                      : 'border-line bg-panel-2/30 text-faint'
              }`}
            >
              <Markdown inline>{c}</Markdown>
            </button>
          );
        })}
      </div>
      {done && (
        <div className={`mt-3 rounded-xl px-4 py-3 text-sm border ${picked === q.answer ? 'border-green/40 bg-green/5' : 'border-amber/40 bg-amber/5'} rise-in`}>
          <span className={`font-semibold mr-2 ${picked === q.answer ? 'text-green' : 'text-amber'}`}>{picked === q.answer ? 'Correct! +5 XP' : 'Not quite.'}</span>
          <Markdown inline>{q.explain}</Markdown>
        </div>
      )}
    </div>
  );
}

function DawSteps({ steps, intro }: { steps: Partial<Record<DawId, string[]>>; intro?: string }) {
  const myDaw = useProgress((s) => s.daw);
  const available = Object.keys(steps) as DawId[];
  const [sel, setSel] = useState<DawId>(available.includes(myDaw) ? myDaw : available[0]);
  const list = steps[sel] ?? [];
  return (
    <div>
      {intro && <Markdown className="mb-3">{intro}</Markdown>}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {available.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setSel(d)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
              sel === d ? 'border-pink text-pink bg-pink/10 shadow-[0_0_12px_rgba(255,61,139,.3)]' : 'border-line-2 text-dim hover:text-text'
            }`}
          >
            {DAW_NAMES[d]}
            {d === myDaw && ' ★'}
          </button>
        ))}
      </div>
      {!available.includes(myDaw) && (
        <div className="text-xs text-faint mb-3">No steps written for {DAW_NAMES[myDaw]} here yet. The concept is identical; the menu names differ.</div>
      )}
      <ol className="space-y-2.5">
        {list.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="shrink-0 w-6 h-6 rounded-full border border-pink/50 text-pink font-mono text-xs flex items-center justify-center mt-0.5">{i + 1}</span>
            <Markdown className="flex-1">{s}</Markdown>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Checklist({ items, ckey }: { items: string[]; ckey: string }) {
  const checked = useProgress((s) => s.checklists[ckey] ?? []);
  const toggle = useProgress((s) => s.toggleCheck);
  return (
    <div className="space-y-2">
      {items.map((it, i) => {
        const on = checked.includes(i);
        return (
          <button
            key={i}
            type="button"
            onClick={() => toggle(ckey, i)}
            className={`w-full text-left flex gap-3 items-start rounded-xl border px-4 py-2.5 transition-all ${on ? 'border-green/50 bg-green/5' : 'border-line bg-panel-2/40 hover:border-line-2'}`}
          >
            <span className={`shrink-0 mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center text-xs ${on ? 'bg-green border-green text-ink' : 'border-line-2'}`}>{on ? '✓' : ''}</span>
            <Markdown className={on ? 'opacity-70' : ''} inline>{it}</Markdown>
          </button>
        );
      })}
      <div className="text-xs text-faint font-mono">{checked.length}/{items.length} done</div>
    </div>
  );
}

/** Renders one lesson step. `skey` is a stable key for persisted state. */
export function StepView({ step, skey }: { step: Step; skey: string }) {
  switch (step.type) {
    case 'text':
      return (
        <section>
          <StepTitle>{step.title}</StepTitle>
          <Markdown>{step.body}</Markdown>
        </section>
      );
    case 'callout': {
      const t = TONES[step.tone] ?? TONES.tip;
      return (
        <aside className="rounded-2xl border p-5 relative overflow-hidden" style={{ borderColor: t.color + '55', background: `linear-gradient(135deg, ${t.color}12, transparent 60%)` }}>
          <div className="flex items-center gap-2 mb-2">
            <span>{t.icon}</span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold" style={{ color: t.color }}>{t.label}</span>
          </div>
          <div className="font-display font-semibold text-lg mb-1.5">{step.title}</div>
          <Markdown>{step.body}</Markdown>
        </aside>
      );
    }
    case 'widget':
      return (
        <section>
          <StepTitle kicker="Interactive">{step.title}</StepTitle>
          <WidgetHost id={step.widget} props={step.props} />
          {step.caption && <Markdown className="mt-3 text-sm !text-dim">{step.caption}</Markdown>}
        </section>
      );
    case 'quiz':
      return (
        <section className="rack rounded-2xl p-5">
          <StepTitle kicker="Check yourself">{step.title ?? 'Quick quiz'}</StepTitle>
          <Quiz questions={step.questions} qkey={skey} />
        </section>
      );
    case 'table':
      return (
        <section>
          <StepTitle>{step.title}</StepTitle>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-panel-2">
                  {step.headers.map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 font-semibold text-[11px] uppercase tracking-wider text-amber/90 border-b border-line">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {step.rows.map((r, i) => (
                  <tr key={i} className="border-b border-line/60 last:border-0 hover:bg-white/[0.02]">
                    {r.map((c, j) => (
                      <td key={j} className={`px-4 py-2.5 align-top ${j === 0 ? 'font-medium text-text' : 'text-dim'}`}>
                        <Markdown inline>{c}</Markdown>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {step.caption && <Markdown className="mt-2 text-xs !text-faint">{step.caption}</Markdown>}
        </section>
      );
    case 'keyNumbers':
      return (
        <section>
          <StepTitle kicker="Numbers to know">{step.title}</StepTitle>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-3">
            {step.items.map((it) => (
              <div key={it.label} className="rounded-xl bg-black/60 border border-line p-4 scanlines">
                <div className="font-mono text-2xl text-amber glow-amber leading-tight">{it.value}</div>
                <div className="text-sm font-semibold mt-1">{it.label}</div>
                {it.note && <div className="text-xs text-dim mt-1 leading-relaxed">{it.note}</div>}
              </div>
            ))}
          </div>
        </section>
      );
    case 'daw':
      return (
        <section className="rounded-2xl border border-pink/30 p-5 bg-gradient-to-br from-pink/[0.06] to-transparent">
          <StepTitle kicker="Do it in your DAW">{step.title ?? 'In your DAW'}</StepTitle>
          <DawSteps steps={step.steps} intro={step.intro} />
        </section>
      );
    case 'checklist':
      return (
        <section>
          <StepTitle kicker="Checklist">{step.title}</StepTitle>
          <Checklist items={step.items} ckey={skey} />
        </section>
      );
    case 'assignment':
      return (
        <section className="rounded-2xl border border-green/40 p-5 bg-gradient-to-br from-green/[0.07] to-transparent relative overflow-hidden">
          <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-green mb-1">🎯 Studio assignment</div>
          <div className="font-display font-semibold text-lg mb-2">{step.title}</div>
          <Markdown>{step.body}</Markdown>
        </section>
      );
    case 'compare':
      return (
        <section>
          <StepTitle>{step.title}</StepTitle>
          <div className="grid md:grid-cols-2 gap-3">
            {[step.left, step.right].map((side, i) => (
              <div key={i} className="rounded-xl border border-line bg-panel-2/50 p-4" style={{ borderTop: `2px solid ${i ? 'var(--color-cyan)' : 'var(--color-amber)'}` }}>
                <div className={`font-display font-semibold mb-2 ${i ? 'text-cyan' : 'text-amber'}`}>{side.title}</div>
                <Markdown className="text-sm">{side.body}</Markdown>
              </div>
            ))}
          </div>
        </section>
      );
    case 'steps':
      return (
        <section>
          <StepTitle>{step.title}</StepTitle>
          <ol className="relative border-l border-line-2 ml-3 space-y-5">
            {step.items.map((it, i) => (
              <li key={i} className="pl-6 relative">
                <span className="absolute -left-[13px] top-0 w-6 h-6 rounded-full bg-panel border border-amber/60 text-amber font-mono text-xs flex items-center justify-center">{i + 1}</span>
                <div className="font-semibold mb-1">{it.title}</div>
                <Markdown className="text-[0.95rem]">{it.body}</Markdown>
              </li>
            ))}
          </ol>
        </section>
      );
    default:
      return null;
  }
}
