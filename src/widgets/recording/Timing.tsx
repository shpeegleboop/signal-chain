import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Button, Knob, Panel, PlayButton, PowerGate, Readout, Toggle, useRaf } from '@/design-system';
import { Insight, POWER_MIDI, RSR, ScoreBadge, makeClick, midiToHz, normalize, pluck, rng, safeStop, useBest, type InsightTone } from './lib';

const BPM = 90;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const SIX = BEAT / 4;
type Lane = 'kick' | 'snare' | 'hat' | 'gtr';
const LANES: { id: Lane; name: string; color: string }[] = [
  { id: 'gtr', name: 'Guitar', color: '#ff8a1f' },
  { id: 'hat', name: 'Hi-hat', color: '#f472b6' },
  { id: 'snare', name: 'Snare', color: '#3b82f6' },
  { id: 'kick', name: 'Kick', color: '#8b5cf6' },
];

interface Hit { id: number; lane: Lane; pos: number; off: number; orig: number }

const START: [Lane, number, number][] = [
  ['kick', 0, 4], ['kick', 8, -6], ['kick', 10, -38],
  ['snare', 4, 7], ['snare', 12, 46],
  ['hat', 0, -3], ['hat', 2, 8], ['hat', 4, 2], ['hat', 6, -9], ['hat', 8, 5], ['hat', 10, 31], ['hat', 12, -4], ['hat', 14, 6],
  ['gtr', 0, 9], ['gtr', 2, -5], ['gtr', 6, 55], ['gtr', 8, 3], ['gtr', 10, -7], ['gtr', 14, -28],
];
const initHits = (): Hit[] => START.map(([lane, pos, off], id) => ({ id, lane, pos, off, orig: off }));

/** Swing target offset (ms) for a 16th position: only off-beat 8ths move. */
const swingMs = (pos: number, swing: number) => (pos % 4 === 2 ? (swing - 0.5) * BEAT * 1000 : 0);

function makeSounds() {
  const sr = RSR;
  const mk = (sec: number, f: (i: number, t: number, r: () => number) => number, seed = 1) => {
    const n = Math.floor(sec * sr);
    const a = new Float32Array(n);
    const r = rng(seed);
    for (let i = 0; i < n; i++) a[i] = f(i, i / sr, r);
    return a;
  };
  let ph = 0;
  const kick = mk(0.4, (_i, t) => {
    const f = 45 + 110 * Math.exp(-t * 28);
    ph += (2 * Math.PI * f) / sr;
    return Math.sin(ph) * Math.exp(-t * 7) * 0.9;
  });
  let lp = 0;
  const snare = mk(0.25, (_i, t, r) => {
    const n = r() * 2 - 1;
    lp += 0.6 * (n - lp);
    return ((n - lp) * 0.7 * Math.exp(-t * 18) + Math.sin(2 * Math.PI * 185 * t) * 0.5 * Math.exp(-t * 30)) * 0.8;
  }, 3);
  let hp = 0, prev = 0;
  const hat = mk(0.06, (_i, t, r) => {
    const n = r() * 2 - 1;
    hp = 0.85 * (hp + n - prev);
    prev = n;
    return hp * 0.35 * Math.exp(-t * 70);
  }, 5);
  const chug = new Float32Array(Math.floor(0.3 * sr));
  POWER_MIDI[0].forEach((m, i) => pluck(chug, i * 60, midiToHz(m), { len: chug.length - i * 60, amp: 0.35, bright: 0.7, decay: 0.4, damp: 0.4, seed: 9 + i }));
  for (let i = 0; i < chug.length; i++) chug[i] = Math.tanh(chug[i] * 10) * 0.35 * Math.min(1, (chug.length - i) / 400);
  const toB = (a: Float32Array) => {
    normalize(a, 0.8);
    const b = engine.ctx.createBuffer(1, a.length, sr);
    b.copyToChannel(a, 0);
    return b;
  };
  return { kick: toB(kick), snare: toB(snare), hat: toB(hat), gtr: toB(chug), clickHi: makeClick(true), clickLo: makeClick(false) };
}

function Inner() {
  const sounds = useMemo(makeSounds, []);
  const [hits, setHits] = useState<Hit[]>(initHits);
  const [strength, setStrength] = useState(1);
  const [swing, setSwing] = useState(0.5);
  const [click, setClick] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [best, submitBest] = useBest('rec-timing:best');
  const state = useRef({ hits, click, swing });
  state.current = { hits, click, swing };
  const laneRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; off: number } | null>(null);
  const t0 = useRef(0);

  // lookahead scheduler
  useEffect(() => {
    if (!playing) return;
    const ctx = engine.ctx;
    const out = ctx.createGain();
    out.gain.value = 0.8;
    out.connect(engine.input);
    const srcs: AudioBufferSourceNode[] = [];
    t0.current = engine.now + 0.08;
    let cursor = t0.current;
    const tick = () => {
      const horizon = engine.now + 0.15;
      const { hits: hs, click: ck } = state.current;
      const evs: { t: number; buf: AudioBuffer; g: number }[] = hs.map((h) => ({ t: h.pos * SIX + h.off / 1000, buf: sounds[h.lane], g: h.lane === 'hat' ? 0.7 : 1 }));
      if (ck) for (let b = 0; b < 4; b++) evs.push({ t: b * BEAT, buf: b === 0 ? sounds.clickHi : sounds.clickLo, g: 0.5 });
      const k0 = Math.floor((cursor - t0.current) / BAR) - 1;
      const k1 = Math.floor((horizon - t0.current) / BAR) + 1;
      for (let k = k0; k <= k1; k++) {
        evs.forEach((e) => {
          const at = t0.current + k * BAR + e.t;
          if (at >= cursor && at < horizon && at >= t0.current - 0.05) {
            const s = ctx.createBufferSource();
            s.buffer = e.buf;
            const g = ctx.createGain();
            g.gain.value = e.g;
            s.connect(g).connect(out);
            s.start(Math.max(engine.now, at));
            s.onended = () => g.disconnect();
            srcs.push(s);
            if (srcs.length > 64) srcs.shift();
          }
        });
      }
      cursor = horizon;
    };
    tick();
    const id = window.setInterval(tick, 25);
    return () => {
      clearInterval(id);
      srcs.forEach(safeStop);
      out.disconnect();
    };
  }, [playing, sounds]);
  useEffect(() => engine.onStopAll(() => setPlaying(false)), []);

  useRaf(() => {
    const el = headRef.current;
    if (!el) return;
    if (!playing) {
      el.style.opacity = '0';
      return;
    }
    const p = (((engine.now - t0.current) % BAR) + BAR) % BAR / BAR;
    el.style.opacity = '1';
    el.style.left = `${p * 100}%`;
  });

  const quantize = () =>
    setHits((hs) => hs.map((h) => ({ ...h, off: h.off + (swingMs(h.pos, swing) - h.off) * strength })));
  const humanize = () => {
    const r = rng(Date.now() % 100000);
    setHits((hs) => hs.map((h) => ({ ...h, off: h.off + (r() - 0.5) * 12 })));
  };

  const errs = hits.map((h) => h.off - swingMs(h.pos, swing));
  const flubs = errs.filter((e) => Math.abs(e) > 20).length;
  const mean = errs.reduce((a, b) => a + b, 0) / errs.length;
  const spread = Math.sqrt(errs.reduce((a, b) => a + (b - mean) ** 2, 0) / errs.length);
  const avgAbs = errs.reduce((a, b) => a + Math.abs(b), 0) / errs.length;
  const success = flubs === 0 && spread >= 2;
  useEffect(() => {
    if (success) submitBest(100);
  }, [success, submitBest]);

  let info: { t: string; tone: InsightTone };
  if (flubs > 0)
    info = { t: `${flubs} flub${flubs > 1 ? 's' : ''} (red, more than 20 ms off). Fix them by dragging them onto their grid line, or quantize. Pro move: fix only the flubs, and leave the small human pushes and pulls alone.`, tone: 'warn' };
  else if (spread < 1)
    info = { t: 'Machine-tight: every hit is dead on the grid. That\'s perfect for EDM and some metal, but a "live band" part can feel stiff and lifeless like this. Try Humanize, or re-quantize at 50–80% strength.', tone: 'info' };
  else info = { t: `Tight but human! No flubs, ${spread.toFixed(1)} ms of natural variation left in. This is the goal for most rock, pop and acoustic music.`, tone: 'good' };

  const onDown = (e: React.PointerEvent, h: Hit) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { id: h.id, x: e.clientX, off: h.off };
    setSel(h.id);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !laneRef.current) return;
    const w = laneRef.current.getBoundingClientRect().width;
    const dms = ((e.clientX - d.x) / w) * BAR * 1000;
    setHits((hs) => hs.map((h) => (h.id === d.id ? { ...h, off: Math.max(-120, Math.min(120, d.off + dms)) } : h)));
  };
  const onUp = () => (drag.current = null);
  const selHit = hits.find((h) => h.id === sel);

  return (
    <Panel title="Timing Trainer · 1 bar at 90 BPM" accent="#8b5cf6" right={<div className="flex items-center gap-3"><ScoreBadge score={success ? 100 : null} best={best} /><PlayButton playing={playing} onToggle={() => setPlaying(!playing)} /></div>}>
      <div className="grid grid-cols-[56px_1fr] gap-2">
        <div className="flex flex-col">
          {LANES.map((l) => (
            <div key={l.id} className="h-11 flex items-center text-[10px] uppercase tracking-[0.12em] font-semibold" style={{ color: l.color }}>
              {l.name}
            </div>
          ))}
        </div>
        <div ref={laneRef} className="relative rounded-xl bg-black/70 border border-line overflow-hidden touch-none select-none" onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          {/* grid */}
          {Array.from({ length: 16 }, (_, i) => (
            <div key={i} className="absolute top-0 bottom-0" style={{ left: `${(i / 16) * 100}%`, width: 1, background: i % 4 === 0 ? 'rgba(255,255,255,.22)' : i % 2 === 0 ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.04)' }} />
          ))}
          {swing > 0.51 &&
            [2, 6, 10, 14].map((p) => (
              <div key={p} className="absolute top-0 bottom-0 border-l border-dashed border-violet/60" style={{ left: `${((p * SIX + swingMs(p, swing) / 1000) / BAR) * 100}%` }} />
            ))}
          {LANES.map((l, li) => (
            <div key={l.id} className="h-11 relative border-b border-line/50 last:border-0">
              {hits
                .filter((h) => h.lane === l.id)
                .map((h) => {
                  const err = h.off - swingMs(h.pos, swing);
                  const c = Math.abs(err) > 20 ? '#ff4d5e' : Math.abs(err) > 10 ? '#ffb547' : '#5dff9e';
                  const left = ((h.pos * SIX + h.off / 1000) / BAR) * 100;
                  return (
                    <div
                      key={h.id}
                      onPointerDown={(e) => onDown(e, h)}
                      className="absolute top-1/2 cursor-ew-resize"
                      style={{ left: `${left}%`, transform: 'translate(-50%,-50%)' }}
                    >
                      <div
                        className="w-3.5 h-7 rounded-md border-2"
                        style={{ borderColor: c, background: `${l.color}aa`, boxShadow: `0 0 ${sel === h.id ? 16 : 8}px ${c}` }}
                      />
                      {Math.abs(err) > 10 && (
                        <div className="absolute left-1/2 -translate-x-1/2 font-mono text-[9px] whitespace-nowrap" style={{ color: c, top: li === 3 ? -12 : 30 }}>
                          {err > 0 ? '+' : ''}
                          {Math.round(err)}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
          <div ref={headRef} className="absolute top-0 bottom-0 w-0.5 bg-amber pointer-events-none" style={{ boxShadow: '0 0 10px #ffb547', opacity: 0 }} />
        </div>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 items-end mt-4">
        <Knob label="Strength" value={strength} min={0} max={1} step={0.05} onChange={setStrength} format={(v) => `${Math.round(v * 100)}%`} defaultValue={1} color="#8b5cf6" />
        <Knob label="Swing" value={swing} min={0.5} max={0.75} step={0.01} onChange={setSwing} format={(v) => `${Math.round(v * 100)}%`} defaultValue={0.5} color="#f472b6" />
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={quantize}>Quantize</Button>
          <Button onClick={humanize}>Humanize</Button>
          <Button variant="subtle" onClick={() => setHits(initHits())}>Reset</Button>
        </div>
        <Toggle on={click} onChange={setClick} label="Click" />
      </div>
      <div className="flex flex-wrap gap-3 mt-4">
        <Readout label="Flubs (>20 ms)" value={flubs} color={flubs ? '#ff4d5e' : '#5dff9e'} />
        <Readout label="Avg error" value={`${avgAbs.toFixed(1)} ms`} color="#35e0ff" />
        <Readout label="Human feel (spread)" value={`${spread.toFixed(1)} ms`} color={spread < 1 ? '#ffb547' : '#5dff9e'} />
        {selHit && <Readout label={`Selected ${selHit.lane}`} value={`${selHit.off - swingMs(selHit.pos, swing) > 0 ? '+' : ''}${(selHit.off - swingMs(selHit.pos, swing)).toFixed(1)} ms`} color="#ffb547" />}
      </div>
      <div className="mt-4">
        <Insight tone={info.tone}>{info.t}</Insight>
      </div>
    </Panel>
  );
}

export default function Timing() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
