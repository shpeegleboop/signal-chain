import { useMemo, useState } from 'react';
import { Button, Panel } from '@/design-system';
import { useProgress } from '@/state/progress';
import { DAWS, recommendDaws, type QuizAnswers } from '@/content/daws';

type Key = keyof QuizAnswers;

const QUESTIONS: { key: Key; q: string; hint: string; options: { value: string; label: string; sub: string; icon: string }[] }[] = [
  {
    key: 'os', q: 'What will you make music on?', hint: 'No PC yet? Pick the one you plan to buy, or "phone" to start today.',
    options: [
      { value: 'windows', label: 'Windows PC', sub: 'the likely first computer', icon: '🪟' },
      { value: 'mac', label: 'Mac', sub: 'MacBook, iMac, Mac mini', icon: '🍎' },
      { value: 'linux', label: 'Linux', sub: 'for the brave', icon: '🐧' },
      { value: 'mobile', label: 'Phone / Chromebook', sub: 'what I have right now', icon: '📱' },
    ],
  },
  {
    key: 'budget', q: 'Software budget?', hint: 'Prices are approximate; sales are common.',
    options: [
      { value: 'free', label: 'Free', sub: '$0, for now', icon: '🆓' },
      { value: 'low', label: 'Under $100', sub: 'one good guitar pedal', icon: '💵' },
      { value: 'mid', label: 'Under $300', sub: 'serious, not crazy', icon: '💳' },
      { value: 'any', label: 'Whatever it takes', sub: 'buy once, cry once', icon: '💎' },
    ],
  },
  {
    key: 'goal', q: 'What do you mostly want to make?', hint: 'Pick the main thing; every DAW can do a bit of everything.',
    options: [
      { value: 'record', label: 'Record my guitar & vocals', sub: 'bands, covers, riffs', icon: '🎸' },
      { value: 'songwriter', label: 'Write & demo songs fast', sub: 'singer-songwriter', icon: '✍️' },
      { value: 'beats', label: 'Make beats', sub: 'hip-hop, trap, pop', icon: '🥁' },
      { value: 'electronic', label: 'Electronic & sound design', sub: 'synths, live sets', icon: '🎛️' },
      { value: 'compose', label: 'Compose / score', sub: 'MIDI-heavy, film, orchestral', icon: '🎼' },
      { value: 'pro', label: 'Work in pro studios', sub: 'career engineering', icon: '🏢' },
    ],
  },
  {
    key: 'style', q: 'How do your ideas usually start?', hint: 'Linear = a timeline you record top to bottom. Loops = jam clips, arrange later.',
    options: [
      { value: 'linear', label: 'Play the whole song', sub: 'verse → chorus, top to bottom', icon: '➡️' },
      { value: 'loops', label: 'Loop a riff & build', sub: 'layers, then arrange', icon: '🔁' },
      { value: 'both', label: 'Bit of both', sub: 'depends on the day', icon: '🔀' },
    ],
  },
  {
    key: 'learn', q: 'How do you like to learn tools?', hint: 'Be honest; this matters more than features.',
    options: [
      { value: 'easy', label: 'Just let me make music', sub: 'simple and obvious', icon: '🚀' },
      { value: 'tutorials', label: 'YouTube everything', sub: 'tons of tutorials please', icon: '📺' },
      { value: 'deep', label: 'I love going deep', sub: 'customize every key', icon: '🧠' },
    ],
  },
];

export default function DawQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const myDaw = useProgress((s) => s.daw);
  const setDaw = useProgress((s) => s.setDaw);
  const done = step >= QUESTIONS.length;

  const results = useMemo(() => (done ? recommendDaws(answers as QuizAnswers) : []), [done, answers]);
  const max = results.length ? Math.max(1, results[0].score) : 1;

  const pick = (key: Key, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setStep((s) => s + 1);
  };

  const cur = QUESTIONS[step];
  return (
    <Panel title="Which DAW should I start with?" accent="var(--color-pink)" right={<span className="font-mono text-[11px] text-faint">{done ? 'RESULTS' : `${step + 1} / ${QUESTIONS.length}`}</span>}>
      {/* progress rail */}
      <div className="flex gap-1.5 mb-5">
        {QUESTIONS.map((q, i) => (
          <div
            key={q.key}
            className="h-1.5 flex-1 rounded-full transition-all duration-300"
            style={{ background: i < step ? '#ff3d8b' : i === step ? '#ff3d8b66' : '#232838', boxShadow: i < step ? '0 0 8px #ff3d8b' : 'none' }}
          />
        ))}
      </div>

      {!done && cur && (
        <div key={cur.key} className="rise-in">
          <div className="font-display text-xl md:text-2xl font-semibold">{cur.q}</div>
          <div className="text-sm text-dim mt-1 mb-4">{cur.hint}</div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {cur.options.map((o) => {
              const sel = answers[cur.key] === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => pick(cur.key, o.value)}
                  className={`group text-left rounded-xl border px-4 py-3 transition-all hover:-translate-y-0.5 ${sel ? 'border-pink bg-pink/10' : 'border-line-2 bg-panel-2/60 hover:border-pink/70 hover:bg-pink/5'}`}
                  style={sel ? { boxShadow: '0 0 18px rgba(255,61,139,.3)' } : undefined}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{o.icon}</span>
                    <div>
                      <div className="font-semibold text-sm group-hover:text-pink transition-colors">{o.label}</div>
                      <div className="text-xs text-dim">{o.sub}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {step > 0 && (
            <div className="mt-4">
              <Button size="sm" variant="subtle" onClick={() => setStep(step - 1)}>← Back</Button>
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="rise-in">
          <div className="text-sm text-dim mb-4">
            Ranked for you. Remember the forum mantra: <span className="text-text font-semibold">the best DAW is the one you learn deeply.</span> Concepts transfer; switching later is normal.
          </div>
          <div className="space-y-3">
            {results.slice(0, 4).map((r, i) => {
              const d = DAWS[r.daw];
              const pct = Math.max(4, Math.min(100, (r.score / max) * 100));
              const mine = myDaw === r.daw;
              return (
                <div
                  key={r.daw}
                  className={`relative rounded-xl border p-4 ${r.available ? '' : 'opacity-50'}`}
                  style={{ borderColor: i === 0 ? d.color : '#262c3c', background: i === 0 ? `${d.color}10` : 'rgba(0,0,0,.35)', boxShadow: i === 0 ? `0 0 26px ${d.color}33` : 'none' }}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-lg w-7" style={{ color: d.color, textShadow: `0 0 10px ${d.color}` }}>#{i + 1}</span>
                    <div className="flex-1 min-w-[160px]">
                      <div className="font-display font-bold text-lg" style={{ color: i === 0 ? d.color : undefined }}>
                        {d.name} {i === 0 && <span className="text-[10px] uppercase tracking-[0.2em] ml-2 align-middle text-text/80">Top pick</span>}
                      </div>
                      <div className="text-xs text-dim">{d.tagline}</div>
                    </div>
                    <Button size="sm" variant={mine ? 'ghost' : 'primary'} active={mine} onClick={() => setDaw(r.daw)} disabled={!r.available}>
                      {mine ? '★ My DAW' : 'Make it my DAW'}
                    </Button>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-black/60 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: d.color, boxShadow: `0 0 10px ${d.color}` }} />
                  </div>
                  <ul className="mt-3 grid gap-1 sm:grid-cols-2 text-xs text-dim">
                    {r.reasons.map((x) => (
                      <li key={x} className="flex gap-2"><span style={{ color: d.color }}>▸</span>{x}</li>
                    ))}
                  </ul>
                  <div className="mt-2 text-[11px] text-faint font-mono">{d.priceModel.split('. ')[0]}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <Button size="sm" onClick={() => { setAnswers({}); setStep(0); }}>↺ Retake quiz</Button>
            <span className="text-xs text-faint">Prices approximate, last checked {DAWS.reaper.lastVerified}.</span>
          </div>
        </div>
      )}
    </Panel>
  );
}
