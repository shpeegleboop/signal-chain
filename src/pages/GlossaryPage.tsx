import { useMemo, useState } from 'react';
import { GLOSSARY_LIST } from '@/content/glossary';
import { Markdown } from '@/lessons/Markdown';

export function GlossaryPage() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const cats = useMemo(() => ['all', ...Array.from(new Set(GLOSSARY_LIST.map((t) => t.category ?? 'other'))).sort()], []);
  const ql = q.toLowerCase();
  const list = GLOSSARY_LIST.filter(
    (t) => (cat === 'all' || (t.category ?? 'other') === cat) && (t.term.toLowerCase().includes(ql) || t.short.toLowerCase().includes(ql)),
  );
  const letters = Array.from(new Set(list.map((t) => t.term[0].toUpperCase())));
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
      <div className="text-[11px] uppercase tracking-[0.24em] text-cyan/80 font-semibold">Reference</div>
      <h1 className="font-display text-4xl md:text-5xl font-bold mt-1">The Glossary</h1>
      <p className="text-dim mt-2">{GLOSSARY_LIST.length} studio terms, in plain English.</p>
      <div className="mt-6 flex flex-wrap gap-3 items-center">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms…" className="bg-panel-2 border border-line-2 rounded-xl px-4 py-2.5 w-full sm:w-80 focus:outline-none focus:border-cyan" />
        <div className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize ${cat === c ? 'border-cyan text-cyan bg-cyan/10' : 'border-line-2 text-dim hover:text-text'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 space-y-8">
        {letters.map((L) => (
          <div key={L}>
            <div className="font-display text-2xl font-bold text-cyan glow-cyan mb-3">{L}</div>
            <div className="grid md:grid-cols-2 gap-3">
              {list
                .filter((t) => t.term[0].toUpperCase() === L)
                .map((t) => (
                  <div key={t.key} className="rounded-xl border border-line bg-black/40 p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="font-display font-semibold">{t.term}</div>
                      <div className="text-[9px] uppercase tracking-[0.16em] text-faint">{t.category}</div>
                    </div>
                    <div className="text-sm text-dim mt-1 leading-relaxed">{t.short}</div>
                    {t.long && <Markdown className="text-sm mt-2">{t.long}</Markdown>}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
