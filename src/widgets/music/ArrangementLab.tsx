import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { getDemoSong, DEMO_BPM, DEMO_STEM_INFO, type DemoSong, type DemoStemId } from '@/audio/demoSong';
import { Button, Panel, PlayButton, PowerGate, Segmented, Toggle, useRaf } from '@/design-system';
import { Insight } from './ui';
import { useAudioResource } from './lib';

const STEMS: DemoStemId[] = ['kick', 'snare', 'hats', 'bass', 'gtrL', 'gtrR', 'keys', 'vox'];
const WEIGHT: Record<DemoStemId, number> = { kick: 1.3, snare: 1.1, hats: 0.8, bass: 1.3, gtrL: 1, gtrR: 1, keys: 0.7, vox: 1 };
const WSUM = Object.values(WEIGHT).reduce((a, b) => a + b, 0);
const SECTIONS = [
  { id: 'intro', name: 'Intro', bars: 4 },
  { id: 'verse', name: 'Verse 1', bars: 8 },
  { id: 'pre', name: 'Pre', bars: 4 },
  { id: 'chorus', name: 'Chorus 1', bars: 8 },
  { id: 'verse2', name: 'Verse 2', bars: 8 },
  { id: 'chorus2', name: 'Chorus 2', bars: 8 },
  { id: 'bridge', name: 'Bridge', bars: 4 },
  { id: 'final', name: 'Final Ch.', bars: 8 },
  { id: 'outro', name: 'Outro', bars: 4 },
] as const;
type Grid = boolean[][]; // [section][stem]
const BAR = (60 / DEMO_BPM) * 4;

const fromLists = (lists: DemoStemId[][]): Grid => lists.map((l) => STEMS.map((s) => l.includes(s)));
const ALL = [...STEMS];
const PRESETS: Record<string, Grid> = {
  empty: SECTIONS.map(() => STEMS.map(() => false)),
  flat: SECTIONS.map(() => STEMS.map(() => true)),
  pro: fromLists([
    ['gtrL', 'keys'],
    ['kick', 'hats', 'bass', 'gtrL', 'vox'],
    ['kick', 'snare', 'hats', 'bass', 'gtrL', 'keys', 'vox'],
    ALL,
    ['kick', 'snare', 'hats', 'bass', 'gtrL', 'vox'],
    ALL,
    ['bass', 'keys', 'vox'],
    ALL,
    ['keys', 'gtrR'],
  ]),
};

const energyOf = (row: boolean[]) => (row.reduce((a, on, i) => a + (on ? WEIGHT[STEMS[i]] : 0), 0) / WSUM) * 10;

function score(g: Grid) {
  const e = g.map(energyOf);
  const [intro, v1, pre, c1, v2, c2, br, fin, out] = e;
  const has = (si: number, s: DemoStemId) => g[si][STEMS.indexOf(s)];
  const count = (si: number) => g[si].filter(Boolean).length;
  const checks = [
    { pts: 10, ok: intro <= 4.5 && intro > 0, label: 'Intro starts small (but not silent)' },
    { pts: 15, ok: c1 - v1 >= 2, label: 'Chorus hits clearly harder than the verse' },
    { pts: 10, ok: pre > v1 && pre <= c1, label: 'Pre-chorus builds between verse and chorus' },
    { pts: 10, ok: v2 >= v1, label: 'Verse 2 develops (same or more than verse 1)' },
    { pts: 15, ok: fin >= Math.max(intro, v1, pre, c1, v2, c2, br, out) - 0.01, label: 'Final chorus is the peak' },
    { pts: 15, ok: br <= c2 - 3, label: 'Bridge gives a breather (big drop from chorus)' },
    { pts: 10, ok: [1, 3, 4, 5, 7].every((si) => has(si, 'vox')), label: 'Lead vocal present in verses and choruses' },
    { pts: 10, ok: out < fin, label: 'Outro winds down' },
    { pts: 5, ok: count(1) <= 5 && count(1) >= 3, label: 'Verse 1 uses 3–5 layers (room for the vocal)' },
  ];
  const total = checks.reduce((a, c) => a + (c.ok ? c.pts : 0), 0);
  const pro = PRESETS.pro.map(energyOf);
  const diff = e.reduce((a, x, i) => a + Math.abs(x - pro[i]), 0) / e.length;
  return { e, checks, total, shape: Math.max(0, Math.round(100 - diff * 15)) };
}

function curvePath(pts: [number, number][]) {
  if (!pts.length) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

class SectionPlayer {
  private bus: GainNode;
  private timer = 0;
  private queue: { si: number; t0: number; dur: number; gains: GainNode[]; srcs: AudioBufferSourceNode[] }[] = [];
  private nextSi = 0;
  private nextT = 0;
  playing = false;
  constructor(private song: DemoSong, private getGrid: () => Grid, private getLen: () => 'quick' | 'real', private onEnd: () => void) {
    this.bus = engine.ctx.createGain();
    this.bus.gain.value = 0.9;
    this.bus.connect(engine.input);
  }
  private secDur(si: number) {
    return (this.getLen() === 'quick' ? 2 : SECTIONS[si].bars) * BAR;
  }
  private schedule(si: number, t0: number) {
    const ctx = engine.ctx;
    const dur = this.secDur(si);
    const row = this.getGrid()[si];
    const gains: GainNode[] = [], srcs: AudioBufferSourceNode[] = [];
    STEMS.forEach((id, k) => {
      const src = ctx.createBufferSource();
      src.buffer = this.song.byId[id].buffer;
      const g = ctx.createGain();
      g.gain.value = 0;
      const lvl = row[k] ? 1 : 0;
      g.gain.setValueAtTime(lvl, t0);
      g.gain.setValueAtTime(lvl, t0 + dur - 0.012);
      g.gain.linearRampToValueAtTime(0, t0 + dur);
      src.connect(g).connect(this.bus);
      src.start(t0, 0, dur + 0.01);
      gains.push(g);
      srcs.push(src);
    });
    this.queue.push({ si, t0, dur, gains, srcs });
  }
  start(fromSi: number) {
    this.stop();
    this.playing = true;
    this.nextSi = fromSi;
    this.nextT = engine.now + 0.08;
    const tick = () => {
      if (!this.playing) return;
      while (this.nextSi < SECTIONS.length && this.nextT < engine.now + 0.5) {
        this.schedule(this.nextSi, this.nextT);
        this.nextT += this.secDur(this.nextSi);
        this.nextSi++;
      }
      this.queue = this.queue.filter((q) => {
        if (q.t0 + q.dur < engine.now - 0.2) {
          q.srcs.forEach((s) => s.disconnect());
          q.gains.forEach((g) => g.disconnect());
          return false;
        }
        return true;
      });
      if (this.nextSi >= SECTIONS.length && engine.now > this.nextT) {
        this.stop();
        this.onEnd();
      }
    };
    tick();
    this.timer = window.setInterval(tick, 100);
  }
  /** apply a grid change to sections already scheduled */
  refresh() {
    const g = this.getGrid();
    const now = engine.now;
    this.queue.forEach((q) =>
      q.gains.forEach((gain, k) => {
        const lvl = g[q.si][k] ? 1 : 0;
        if (q.t0 + q.dur <= now) return;
        const from = Math.max(now, q.t0);
        gain.gain.cancelScheduledValues(from);
        gain.gain.setTargetAtTime(lvl, from, 0.015);
        gain.gain.setValueAtTime(lvl, Math.max(from + 0.05, q.t0 + q.dur - 0.012));
        gain.gain.linearRampToValueAtTime(0, q.t0 + q.dur);
      }),
    );
  }
  position(): { si: number; frac: number } | null {
    const now = engine.now;
    const q = this.queue.find((x) => now >= x.t0 && now < x.t0 + x.dur);
    return q ? { si: q.si, frac: (now - q.t0) / q.dur } : null;
  }
  stop() {
    this.playing = false;
    clearInterval(this.timer);
    this.queue.forEach((q) => {
      q.srcs.forEach((s) => {
        try {
          s.stop();
        } catch {
          /* noop */
        }
        s.disconnect();
      });
      q.gains.forEach((g) => g.disconnect());
    });
    this.queue = [];
  }
  dispose() {
    this.stop();
    this.bus.disconnect();
  }
}

function Inner({ song, preset = 'flat' }: { song: DemoSong; preset?: string }) {
  const [grid, setGrid] = useState<Grid>(() => (PRESETS[preset] ?? PRESETS.flat).map((r) => [...r]));
  const [len, setLen] = useState<'quick' | 'real'>('quick');
  const [playing, setPlaying] = useState(false);
  const [compare, setCompare] = useState(false);
  const [ph, setPh] = useState<{ si: number; frac: number } | null>(null);
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const lenRef = useRef(len);
  lenRef.current = len;

  const player = useAudioResource(
    () => new SectionPlayer(song, () => gridRef.current, () => lenRef.current, () => setPlaying(false)),
    (p) => p.dispose(),
  );
  useEffect(() => {
    if (!player) return;
    const off = engine.onStopAll(() => {
      player.stop();
      setPlaying(false);
    });
    return () => {
      off();
      player.stop();
      setPlaying(false);
    };
  }, [player]);
  useEffect(() => {
    if (playing) player?.refresh();
  }, [grid, playing, player]);

  const last = useRef(-2);
  useRaf(() => {
    const p = player?.position() ?? null;
    const key = p ? p.si * 1000 + Math.round(p.frac * 200) : -1;
    if (key !== last.current) {
      last.current = key;
      setPh(p);
    }
  }, playing);

  const playFrom = (si: number) => {
    if (!player) return;
    player.start(si);
    setPlaying(true);
  };
  const toggle = (si: number, k: number) => setGrid((g) => g.map((r, i) => (i === si ? r.map((v, j) => (j === k ? !v : v)) : r)));
  const s = score(grid);
  const proE = useMemo(() => PRESETS.pro.map(energyOf), []);

  // graph geometry
  const GW = 860, GH = 150, PAD = 16;
  const totalBars = SECTIONS.reduce((a, x) => a + x.bars, 0);
  const xs: number[] = [];
  let acc = 0;
  SECTIONS.forEach((sec) => {
    xs.push(PAD + ((acc + sec.bars / 2) / totalBars) * (GW - 2 * PAD));
    acc += sec.bars;
  });
  const y = (e: number) => GH - 18 - (e / 10) * (GH - 36);
  const mine = curvePath(s.e.map((e, i) => [xs[i], y(e)]));
  const pro = curvePath(proE.map((e, i) => [xs[i], y(e)]));
  let phX: number | null = null;
  if (ph) {
    const startBars = SECTIONS.slice(0, ph.si).reduce((a, x) => a + x.bars, 0);
    phX = PAD + ((startBars + ph.frac * SECTIONS[ph.si].bars) / totalBars) * (GW - 2 * PAD);
  }

  const worst = s.checks.find((c) => !c.ok);

  return (
    <Panel
      title="Arrangement Lab · Night Drive"
      accent="#3b82f6"
      right={
        <PlayButton
          playing={playing}
          onToggle={() => {
            if (playing) {
              player?.stop();
              setPlaying(false);
            } else playFrom(0);
          }}
          label={playing ? 'Stop' : 'Play song'}
        />
      }
    >
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" onClick={() => setGrid(PRESETS.empty.map((r) => [...r]))}>Clear</Button>
          <Button size="sm" onClick={() => setGrid(PRESETS.flat.map((r) => [...r]))}>All on (flat)</Button>
          <Button size="sm" onClick={() => setGrid(PRESETS.pro.map((r) => [...r]))}>Load pro</Button>
        </div>
        <Segmented size="sm" value={len} onChange={setLen} options={[{ value: 'quick', label: 'Quick (2 bars/section)' }, { value: 'real', label: 'Real lengths' }]} />
        <Toggle on={compare} onChange={setCompare} label="Compare to pro" color="var(--color-pink)" />
      </div>

      {/* energy graph */}
      <div className="rounded-xl bg-black/75 border border-line overflow-hidden mb-3 scanlines">
        <svg viewBox={`0 0 ${GW} ${GH}`} className="block w-full" preserveAspectRatio="none" style={{ height: 150 }}>
          <defs>
            <linearGradient id="al-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b82f6" stopOpacity="0.55" />
              <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="al-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#35e0ff" />
              <stop offset="0.5" stopColor="#9b6bff" />
              <stop offset="1" stopColor="#ff3d8b" />
            </linearGradient>
          </defs>
          {[0, 2.5, 5, 7.5, 10].map((e) => (
            <line key={e} x1={0} x2={GW} y1={y(e)} y2={y(e)} stroke="rgba(255,255,255,0.05)" />
          ))}
          {SECTIONS.map((sec, i) => {
            const x0 = PAD + (SECTIONS.slice(0, i).reduce((a, x) => a + x.bars, 0) / totalBars) * (GW - 2 * PAD);
            return <line key={sec.id} x1={x0} x2={x0} y1={0} y2={GH} stroke="rgba(255,255,255,0.06)" />;
          })}
          <path d={`${mine} L ${xs[xs.length - 1]} ${GH} L ${xs[0]} ${GH} Z`} fill="url(#al-fill)" />
          <path d={mine} stroke="url(#al-line)" strokeWidth={3} fill="none" style={{ filter: 'drop-shadow(0 0 6px #9b6bff)' }} />
          {compare && <path d={pro} stroke="#ff3d8b" strokeWidth={2} strokeDasharray="6 6" fill="none" opacity={0.85} />}
          {s.e.map((e, i) => (
            <g key={i}>
              <circle cx={xs[i]} cy={y(e)} r={4.5} fill="#0b0d13" stroke="#ece8e1" strokeWidth={2} />
              <text x={xs[i]} y={y(e) - 9} textAnchor="middle" fontSize={10} fill="#ece8e1" fontFamily="JetBrains Mono, monospace">
                {e.toFixed(1)}
              </text>
            </g>
          ))}
          {phX !== null && <rect x={phX - 1} y={0} width={2} height={GH} fill="#ffb547" style={{ filter: 'drop-shadow(0 0 6px #ffb547)' }} />}
          <text x={8} y={14} fontSize={9} fill="#5d6375" letterSpacing={2}>
            ENERGY
          </text>
          {compare && (
            <text x={GW - 8} y={14} fontSize={9} fill="#ff3d8b" textAnchor="end" letterSpacing={1}>
              - - - PRO
            </text>
          )}
        </svg>
      </div>

      {/* grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[620px]">
          <div className="grid gap-1 mb-1" style={{ gridTemplateColumns: `72px repeat(${SECTIONS.length}, minmax(0, 1fr))` }}>
            <div />
            {SECTIONS.map((sec, i) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => playFrom(i)}
                title="Play from here"
                className={`rounded-md px-1 py-1 text-center transition-all border ${ph?.si === i ? 'border-amber bg-amber/15 text-amber shadow-[0_0_14px_rgba(255,181,71,.35)]' : 'border-line text-dim hover:text-text hover:border-line-2'}`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider truncate">{sec.name}</div>
                <div className="font-mono text-[9px] text-faint">{sec.bars} bars ▸</div>
              </button>
            ))}
          </div>
          {STEMS.map((id, k) => {
            const info = DEMO_STEM_INFO[id];
            return (
              <div key={id} className="grid gap-1 mb-1" style={{ gridTemplateColumns: `72px repeat(${SECTIONS.length}, minmax(0, 1fr))` }}>
                <div className="text-[10px] font-bold uppercase tracking-wider truncate self-center" style={{ color: info.color }}>
                  {info.name.replace(' "Vox"', ' vox')}
                </div>
                {SECTIONS.map((sec, si) => {
                  const on = grid[si][k];
                  const now = ph?.si === si;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      aria-label={`${info.name} in ${sec.name}: ${on ? 'on' : 'off'}`}
                      onClick={() => toggle(si, k)}
                      className="h-7 rounded-md border transition-all"
                      style={{
                        borderColor: on ? info.color : now ? '#343b50' : '#232838',
                        background: on ? `color-mix(in srgb, ${info.color} ${now ? 75 : 45}%, #06070b)` : now ? 'rgba(255,255,255,.04)' : '#10131b',
                        boxShadow: on ? `0 0 ${now ? 16 : 8}px ${info.color}${now ? '' : '77'}` : 'inset 0 1px 2px rgba(0,0,0,.6)',
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
          <div className="grid gap-1 mt-1" style={{ gridTemplateColumns: `72px repeat(${SECTIONS.length}, minmax(0, 1fr))` }}>
            <div className="text-[9px] uppercase tracking-wider text-faint self-center">layers</div>
            {grid.map((r, i) => {
              const n = r.filter(Boolean).length;
              return (
                <div key={i} className={`text-center font-mono text-[11px] ${n > 6 ? 'text-red' : n >= 3 ? 'text-green' : 'text-dim'}`}>
                  {n}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-[auto_1fr] gap-4 mt-4 items-start">
        <div className="rounded-xl bg-black/70 border border-line p-4 text-center min-w-[150px] scanlines">
          <div className="text-[9px] uppercase tracking-[0.2em] text-faint font-semibold">Arrangement score</div>
          <div className="font-mono text-4xl leading-tight" style={{ color: s.total >= 85 ? '#5dff9e' : s.total >= 60 ? '#ffe45c' : '#ff4d5e', textShadow: '0 0 14px currentColor' }}>
            {s.total}
          </div>
          <div className="text-[10px] text-dim">shape match vs pro: <span className="font-mono text-pink">{s.shape}%</span></div>
        </div>
        <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {s.checks.map((c) => (
            <li key={c.label} className="flex gap-2 items-start">
              <span className={`mt-0.5 font-mono text-xs ${c.ok ? 'text-green' : 'text-red'}`}>{c.ok ? '✓' : '✗'}</span>
              <span className={c.ok ? 'text-text/85' : 'text-dim'}>
                {c.label} <span className="font-mono text-[10px] text-faint">+{c.pts}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Insight color="#3b82f6">
        {s.total === 100
          ? 'Perfect arc: small start, verses that leave room, a chorus lift, a bridge breather and a final-chorus peak. That is the shape of most hit songs.'
          : s.e.every((e) => Math.abs(e - s.e[0]) < 0.1)
            ? 'A flat line: every section is equally loud and busy, so nothing feels BIG. Arrangement is contrast. Take things away so the chorus can add them back.'
            : worst
              ? `Next fix: "${worst.label}". The same 8 stems can feel like a totally different song just by choosing when they play.`
              : 'Nice shape.'}{' '}
        <span className="text-faint">Click a section name to play from there; toggles take effect live.</span>
      </Insight>
    </Panel>
  );
}

function Loader(props: { preset?: string }) {
  const [song, setSong] = useState<DemoSong | null>(null);
  useEffect(() => {
    let alive = true;
    getDemoSong().then((s) => alive && setSong(s));
    return () => {
      alive = false;
    };
  }, []);
  if (!song)
    return (
      <div className="rounded-2xl border border-line bg-black/50 h-64 flex flex-col items-center justify-center gap-2">
        <div className="w-10 h-10 rounded-full border-2 border-blue-400/30 border-t-[#3b82f6] animate-spin" />
        <div className="text-sm text-dim">Rendering the band (8 stems)…</div>
      </div>
    );
  return <Inner song={song} {...props} />;
}

export default function ArrangementLab(props: { preset?: string }) {
  return (
    <PowerGate>
      <Loader {...props} />
    </PowerGate>
  );
}
