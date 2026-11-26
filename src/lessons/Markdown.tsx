import { useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import { lookupTerm } from '@/content/glossary';

marked.setOptions({ gfm: true, breaks: false });

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Converts [[key]] / [[key|label]] into glossary spans before Markdown parsing. */
function withGlossary(md: string) {
  return md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, key: string, label?: string) => {
    const k = key.trim().toLowerCase();
    const text = (label ?? key).trim();
    return `<span class="gloss" data-term="${esc(k)}">${esc(text)}</span>`;
  });
}

export function Markdown({ children, className = '', inline }: { children: string; className?: string; inline?: boolean }) {
  const html = useMemo(() => {
    const src = withGlossary(children ?? '');
    return inline ? (marked.parseInline(src) as string) : (marked.parse(src) as string);
  }, [children, inline]);
  if (inline) return <span className={`prose-sp ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  return <div className={`prose-sp ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** One global hover card for every `.gloss` span in the app. Mount once (in App). */
export function GlossaryHoverCard() {
  const [state, setState] = useState<{ key: string; x: number; y: number } | null>(null);
  const hideTimer = useRef<number>(0);
  useEffect(() => {
    const over = (e: MouseEvent) => {
      const el = (e.target as HTMLElement)?.closest?.('.gloss') as HTMLElement | null;
      if (el) {
        window.clearTimeout(hideTimer.current);
        const r = el.getBoundingClientRect();
        setState({ key: el.dataset.term ?? '', x: r.left + r.width / 2, y: r.bottom });
      }
    };
    const out = (e: MouseEvent) => {
      const el = (e.target as HTMLElement)?.closest?.('.gloss');
      if (el) hideTimer.current = window.setTimeout(() => setState(null), 120);
    };
    const scroll = () => setState(null);
    document.addEventListener('mouseover', over);
    document.addEventListener('mouseout', out);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('mouseover', over);
      document.removeEventListener('mouseout', out);
      window.removeEventListener('scroll', scroll, true);
    };
  }, []);
  if (!state) return null;
  const term = lookupTerm(state.key);
  const left = Math.max(12, Math.min(window.innerWidth - 332, state.x - 160));
  return (
    <div className="fixed z-[100] w-80 rise-in pointer-events-none" style={{ left, top: state.y + 8 }}>
      <div className="rack rounded-xl p-3.5 border-cyan/40 shadow-[0_0_30px_rgba(53,224,255,.15)]">
        <div className="text-[9px] uppercase tracking-[0.18em] text-cyan/80 font-semibold mb-1">{term?.category ?? 'glossary'}</div>
        <div className="font-display font-semibold text-text mb-1">{term?.term ?? state.key}</div>
        <div className="text-sm text-dim leading-relaxed">{term?.short ?? 'Definition coming soon.'}</div>
      </div>
    </div>
  );
}
