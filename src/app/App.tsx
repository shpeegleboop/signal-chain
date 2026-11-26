import { HashRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense } from 'react';
import { GlossaryHoverCard } from '@/lessons/Markdown';
import { useProgress, levelFor } from '@/state/progress';
import { engine, useEngineStore } from '@/audio/engine';
import { DAW_NAMES, type DawId } from '@/content/types';
import { HomePage } from '@/pages/HomePage';
import { ModulePage } from '@/pages/ModulePage';
import { LessonPage } from '@/pages/LessonPage';
import { GlossaryPage } from '@/pages/GlossaryPage';
import { LoungePage } from '@/pages/LoungePage';
import { LogPage } from '@/pages/LogPage';
import { AboutPage } from '@/pages/AboutPage';

const GearPage = lazy(() => import('@/pages/GearPage'));
const DawsPage = lazy(() => import('@/pages/DawsPage'));

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="#10131b" stroke="#343b50" />
      <path d="M3 16h5l3-8 5 16 4-12 3 4h6" fill="none" stroke="#ffb547" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 4px rgba(255,181,71,.8))' }} />
    </svg>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    engine.stopAll();
  }, [pathname]);
  return null;
}

function MasterVolume() {
  const started = useEngineStore((s) => s.started);
  const vol = useEngineStore((s) => s.masterVolume);
  const setVol = useEngineStore((s) => s.setMasterVolume);
  return (
    <div className="hidden md:flex items-center gap-2" title="Master volume (with hearing-safety limiter)">
      <span className={`text-[10px] uppercase tracking-[0.16em] font-semibold ${started ? 'text-green' : 'text-faint'}`}>{started ? '● Audio on' : '○ Audio off'}</span>
      <input aria-label="Master volume" type="range" min={0} max={1} step={0.01} value={vol} onChange={(e) => setVol(parseFloat(e.target.value))} className="sp-range w-20" />
      <button type="button" onClick={() => engine.stopAll()} className="text-[10px] uppercase tracking-wider font-bold text-dim hover:text-red border border-line-2 rounded-md px-2 py-1" title="Stop all audio">
        ■ Stop
      </button>
    </div>
  );
}

function Header() {
  const xp = useProgress((s) => s.xp);
  const daw = useProgress((s) => s.daw);
  const setDaw = useProgress((s) => s.setDaw);
  const lvl = levelFor(xp);
  const [open, setOpen] = useState(false);
  const nav = [
    { to: '/', label: 'Building' },
    { to: '/lounge', label: 'Ear Lounge' },
    { to: '/gear', label: 'Gear Locker' },
    { to: '/daws', label: 'DAW Guide' },
    { to: '/glossary', label: 'Glossary' },
    { to: '/log', label: 'Studio Log' },
  ];
  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ink/80 backdrop-blur-xl">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 h-14 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <Logo />
          <span className="font-display font-bold tracking-[0.12em] text-[15px]">
            SIGNAL<span className="text-amber glow-amber"> PATH</span>
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1 ml-4">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) => `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-amber bg-amber/10' : 'text-dim hover:text-text'}`}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex-1" />
        <MasterVolume />
        <label className="hidden sm:flex items-center gap-2 text-xs text-dim">
          <span className="uppercase tracking-[0.14em] font-semibold text-[10px]">My DAW</span>
          <select
            value={daw}
            onChange={(e) => setDaw(e.target.value as DawId)}
            className="bg-panel-2 border border-line-2 rounded-lg px-2 py-1 text-text text-xs focus:outline-none focus:border-pink"
          >
            {(Object.keys(DAW_NAMES) as DawId[]).map((d) => (
              <option key={d} value={d}>{DAW_NAMES[d]}</option>
            ))}
          </select>
        </label>
        <div className="hidden sm:flex flex-col items-end leading-tight" title={`${xp} XP`}>
          <span className="text-[11px] font-semibold text-amber">{lvl.title}</span>
          <span className="w-24 h-1 rounded-full bg-panel-3 overflow-hidden mt-1">
            <span className="block h-full bg-amber shadow-[0_0_8px_#ffb547]" style={{ width: `${lvl.progress * 100}%` }} />
          </span>
        </div>
        <button type="button" className="lg:hidden text-dim hover:text-text px-2" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-line px-4 py-2 flex flex-wrap gap-1" onClick={() => setOpen(false)}>
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `px-3 py-1.5 rounded-lg text-sm ${isActive ? 'text-amber bg-amber/10' : 'text-dim'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line/70 mt-24">
      <div className="max-w-[1400px] mx-auto px-6 py-10 flex flex-wrap gap-6 items-center justify-between text-sm text-faint">
        <div className="flex items-center gap-2">
          <Logo size={20} /> <span>Signal Path: learn to record, mix and master by touching the signal.</span>
        </div>
        <div className="flex gap-4">
          <Link to="/about" className="hover:text-text">Sources & credits</Link>
          <span>Protect your ears. Keep it under 85 dB.</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <HashRouter>
      <ScrollTop />
      <div className="studio-bg min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Suspense fallback={<div className="p-20 text-center text-dim">Loading…</div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/module/:moduleId" element={<ModulePage />} />
              <Route path="/lesson/:lessonId" element={<LessonPage />} />
              <Route path="/glossary" element={<GlossaryPage />} />
              <Route path="/lounge" element={<LoungePage />} />
              <Route path="/gear" element={<GearPage />} />
              <Route path="/daws" element={<DawsPage />} />
              <Route path="/log" element={<LogPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<div className="p-20 text-center text-dim">Room not found. <Link className="text-amber" to="/">Back to the lobby</Link></div>} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <GlossaryHoverCard />
      </div>
    </HashRouter>
  );
}
