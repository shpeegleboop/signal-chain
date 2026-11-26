import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Button, Led, Panel, PowerGate, Readout, Toggle, useRaf, useThrottledState, fmt } from '@/design-system';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, makeIR, makeStereoTap, correlation, safeDisconnect,
  analyserRmsDb, STEM_IDS, STEM_INFO, type DemoStemId, type DemoSong, type MultitrackRig,
} from './lib';

const TARGET_RMS: Record<DemoStemId, number> = {
  kick: -19, snare: -21, hats: -31, bass: -20, gtrL: -25, gtrR: -25, keys: -29, vox: -19.5,
};
const SHORT: Record<DemoStemId, string> = { kick: 'KCK', snare: 'SNR', hats: 'HAT', bass: 'BAS', gtrL: 'GT·L', gtrR: 'GT·R', keys: 'KEY', vox: 'VOX' };

type Pos = { x: number; y: number }; // x: pan −1..1, y: depth 0 (front) .. 1 (back)
type Layout = Record<DemoStemId, Pos>;

const PRESETS: Record<string, { label: string; layout: Layout }> = {
  mush: {
    label: 'Mono mush',
    layout: { kick: { x: 0, y: 0.2 }, snare: { x: 0, y: 0.2 }, hats: { x: 0, y: 0.2 }, bass: { x: 0, y: 0.2 }, gtrL: { x: 0, y: 0.2 }, gtrR: { x: 0, y: 0.2 }, keys: { x: 0, y: 0.2 }, vox: { x: 0, y: 0.2 } },
  },
  rock: {
    label: 'Rock stage',
    layout: { kick: { x: 0, y: 0.38 }, snare: { x: 0, y: 0.4 }, hats: { x: 0.3, y: 0.5 }, bass: { x: 0, y: 0.3 }, gtrL: { x: -0.9, y: 0.32 }, gtrR: { x: 0.9, y: 0.32 }, keys: { x: -0.4, y: 0.7 }, vox: { x: 0, y: 0.05 } },
  },
  lcr: {
    label: 'LCR',
    layout: { kick: { x: 0, y: 0.35 }, snare: { x: 0, y: 0.35 }, hats: { x: 1, y: 0.5 }, bass: { x: 0, y: 0.3 }, gtrL: { x: -1, y: 0.3 }, gtrR: { x: 1, y: 0.3 }, keys: { x: -1, y: 0.65 }, vox: { x: 0, y: 0.05 } },
  },
};

function bufferRmsDb(b: AudioBuffer) {
  const d = b.getChannelData(0);
  let s = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { s += d[i] * d[i]; n++; }
  return 10 * Math.log10(s / Math.max(1, n) + 1e-12);
}

// depth mapping
const depthDb = (y: number) => -11 * y;
const depthLpf = (y: number) => 20000 * Math.pow(3200 / 20000, y);
const depthSendDb = (y: number) => -34 + 26 * y;

function buildGraph() {
  const ctx = engine.ctx;
  const verbIn = ctx.createGain();
  const pre = ctx.createDelay(0.2);
  pre.delayTime.value = 0.025;
  const conv = ctx.createConvolver();
  conv.buffer = makeIR(ctx, 'hall', 2.0, 4500);
  const retHp = ctx.createBiquadFilter();
  retHp.type = 'highpass';
  retHp.frequency.value = 250;
  const ret = ctx.createGain();
  ret.gain.value = 0.9;
  verbIn.connect(pre).connect(conv).connect(retHp).connect(ret);
  const stereoG = ctx.createGain();
  const monoG = ctx.createGain();
  monoG.channelCount = 1;
  monoG.channelCountMode = 'explicit';
  monoG.channelInterpretation = 'speakers';
  monoG.gain.value = 0;
  const out = ctx.createGain();
  stereoG.connect(out);
  monoG.connect(out);
  out.connect(engine.input);
  const tap = makeStereoTap(out);
  return { verbIn, pre, conv, ret, retHp, stereoG, monoG, out, tap };
}
type Graph = ReturnType<typeof buildGraph>;

function PannerBody({ song, rig }: { song: DemoSong; rig: MultitrackRig }) {
  const mt = rig.mt!;
  const base = useMemo(() => Object.fromEntries(STEM_IDS.map((id) => [id, Math.max(-40, Math.min(6, TARGET_RMS[id] - bufferRmsDb(song.byId[id].buffer)))])) as Record<DemoStemId, number>, [song]);
  const [layout, setLayout] = useState<Layout>(PRESETS.mush.layout);
  const [mono, setMono] = useState(false);
  const [last, setLast] = useState<DemoStemId>('vox');
  const [corr, setCorr] = useThrottledState(1, 150);

  // audio graph: per-channel LPF insert + reverb send; bus → (stereo | mono) → out → engine
  const [graph, setGraph] = useState<Graph | null>(null);
  useEffect(() => {
    const g = buildGraph();
    setGraph(g);
    return () => {
      g.tap.dispose();
      safeDisconnect(g.verbIn, g.pre, g.conv, g.retHp, g.ret, g.stereoG, g.monoG, g.out);
      setGraph(null);
    };
  }, []);

  const strip = useRef<Partial<Record<DemoStemId, { lp: BiquadFilterNode; send: GainNode }>>>({});
  useEffect(() => {
    if (!graph) return;
    // reroute bus
    mt.busAnalyser.disconnect();
    mt.busAnalyser.connect(graph.stereoG);
    mt.busAnalyser.connect(graph.monoG);
    graph.ret.connect(mt.bus);
    const made: { lp: BiquadFilterNode; send: GainNode; ch: (typeof mt.channels)[number] }[] = [];
    mt.channels.forEach((ch) => {
      const id = ch.stem.id as DemoStemId;
      const lp = engine.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.5;
      lp.frequency.value = 20000;
      ch.setInsert(lp, lp);
      const send = ch.addSend(graph.verbIn);
      strip.current[id] = { lp, send };
      made.push({ lp, send, ch });
    });
    return () => {
      made.forEach(({ lp, send, ch }) => {
        try { ch.setInsert(null, null); } catch { /* channel gone */ }
        safeDisconnect(lp, send);
      });
      strip.current = {};
      try { graph.ret.disconnect(mt.bus); } catch { /* noop */ }
      safeDisconnect(mt.busAnalyser);
      try { mt.busAnalyser.connect(engine.input); } catch { /* noop */ }
    };
  }, [mt, graph]);

  // apply layout
  useEffect(() => {
    mt.channels.forEach((ch) => {
      const id = ch.stem.id as DemoStemId;
      const p = layout[id];
      ch.setPan(p.x);
      ch.setFaderDb(base[id] + depthDb(p.y));
      const s = strip.current[id];
      if (s) {
        s.lp.frequency.setTargetAtTime(depthLpf(p.y), engine.now, 0.03);
        s.send.gain.setTargetAtTime(dbToGain(depthSendDb(p.y)), engine.now, 0.03);
      }
    });
  }, [layout, mt, base, graph]);

  useEffect(() => {
    if (!graph) return;
    graph.stereoG.gain.setTargetAtTime(mono ? 0 : 1, engine.now, 0.02);
    graph.monoG.gain.setTargetAtTime(mono ? 1 : 0, engine.now, 0.02);
  }, [mono, graph]);

  // pulsing icons + correlation bar
  const iconRefs = useRef<Partial<Record<DemoStemId, HTMLDivElement | null>>>({});
  const corrBar = useRef<HTMLDivElement>(null);
  const bufs = useMemo(() => Object.fromEntries(STEM_IDS.map((id) => [id, new Float32Array(1024)])) as Record<DemoStemId, Float32Array>, []);
  const smooth = useRef(1);
  useRaf(() => {
    mt.channels.forEach((ch) => {
      const id = ch.stem.id as DemoStemId;
      const el = iconRefs.current[id];
      if (!el) return;
      const db = rig.playing ? analyserRmsDb(ch.analyser, bufs[id]) : -100;
      const k = Math.max(0, Math.min(1, (db + 45) / 35));
      el.style.boxShadow = `0 0 ${6 + k * 26}px ${STEM_INFO[id].color}, inset 0 0 ${4 + k * 10}px ${STEM_INFO[id].color}88`;
      el.style.transform = `translate(-50%, -50%) scale(${1 + k * 0.18})`;
    });
    if (!graph) return;
    graph.tap.l.getFloatTimeDomainData(graph.tap.bufL);
    graph.tap.r.getFloatTimeDomainData(graph.tap.bufR);
    const c = rig.playing && !mono ? correlation(graph.tap.bufL, graph.tap.bufR) : 1;
    smooth.current += (c - smooth.current) * 0.08;
    setCorr(smooth.current);
    if (corrBar.current) {
      const v = smooth.current;
      corrBar.current.style.left = `${((v + 1) / 2) * 100}%`;
      corrBar.current.style.background = v < 0 ? '#ff4d5e' : v < 0.3 ? '#ffb547' : '#5dff9e';
    }
  });

  // dragging
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<DemoStemId | null>(null);
  const moveTo = (id: DemoStemId, e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    const fy = (e.clientY - r.top) / r.height;
    let x = Math.max(-1, Math.min(1, (fx - 0.5) / 0.42));
    if (Math.abs(x) < 0.05) x = 0;
    const y = Math.max(0, Math.min(1, (0.86 - fy) / 0.74));
    setLayout((l) => ({ ...l, [id]: { x, y } }));
  };

  // stage checks
  const L = layout;
  const center = (id: DemoStemId) => Math.abs(L[id].x) < 0.15;
  const checks = [
    { ok: center('kick') && center('bass') && center('snare'), label: 'Kick, snare & bass anchored center' },
    { ok: center('vox') && L.vox.y < 0.25, label: 'Lead vocal front & center' },
    { ok: L.gtrL.x * L.gtrR.x < 0 && Math.abs(L.gtrL.x) > 0.55 && Math.abs(L.gtrR.x) > 0.55, label: 'Double-tracked guitars split wide' },
    { ok: STEM_IDS.some((id) => L[id].y > 0.55), label: 'Something sits in the back (depth)' },
    { ok: Math.abs(STEM_IDS.reduce((a, id) => a + L[id].x, 0) / STEM_IDS.length) < 0.15, label: 'Left/right weight balanced' },
  ];
  const passed = checks.filter((c) => c.ok).length;

  const p = L[last];
  const desc = `${STEM_INFO[last].name}: ${fmt.pan(p.x)}, depth ${Math.round(p.y * 100)}% → ${depthDb(p.y).toFixed(1)} dB, low-pass ${fmt.hz(depthLpf(p.y))}, reverb send ${depthSendDb(p.y).toFixed(0)} dB.`;
  let insight: string;
  if (mono) insight = `MONO: everything collapses onto one point. ${Math.abs(L.gtrL.x) > 0.5 ? 'Your wide guitars fold into the middle and get a bit quieter (pan law); if the vocal still reads clearly, your balance translates.' : 'If parts were fighting in stereo, they fight harder now.'} ${desc}`;
  else if (passed === checks.length) insight = `Stage nailed: a clear center, wide guitars and real front-to-back depth. Correlation ${corr.toFixed(2)}. Now toggle mono to check it translates. ${desc}`;
  else if (STEM_IDS.every((id) => center(id))) insight = 'Everything is stacked dead center: one big mono blob where every part masks the next. Drag the guitars out to the sides and push keys toward the back.';
  else insight = `${desc} Further back = quieter, darker, wetter: that's exactly how distance sounds in a real room.`;

  return (
    <Panel title="Soundstage panner" right={<Toggle on={mono} onChange={setMono} label="Mono sum" color="var(--color-red)" />}>
      <div className="space-y-4">
        <Transport rig={rig} />
        <div className="grid md:grid-cols-[1fr_210px] gap-4">
          <div
            ref={stage}
            className="relative rounded-xl border border-line overflow-hidden select-none touch-none"
            style={{
              height: 320,
              background:
                'radial-gradient(120% 90% at 50% 100%, rgba(53,224,255,.10), transparent 60%), linear-gradient(180deg, #07080d, #0d1018)',
            }}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              {[-1, -0.5, 0, 0.5, 1].map((x) => (
                <line key={x} x1={50 + x * 42} y1={86} x2={50 + x * 26} y2={12} stroke={x === 0 ? 'rgba(255,181,71,.35)' : 'rgba(255,255,255,.07)'} strokeWidth={0.3} strokeDasharray={x === 0 ? '1 1' : undefined} />
              ))}
              {[0, 0.25, 0.5, 0.75, 1].map((y) => {
                const yy = 86 - y * 74;
                const half = 42 - y * 16;
                return <line key={y} x1={50 - half} y1={yy} x2={50 + half} y2={yy} stroke="rgba(255,255,255,.06)" strokeWidth={0.3} />;
              })}
            </svg>
            <div className="absolute top-2 left-3 text-[9px] uppercase tracking-[0.2em] text-faint font-semibold">Back · far · wet</div>
            <div className="absolute bottom-2 left-3 text-[9px] uppercase tracking-[0.2em] text-faint font-semibold">Front · close · dry</div>
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] text-cyan font-semibold tracking-wider" style={{ textShadow: '0 0 8px #35e0ff' }}>▲ YOU</div>
            <div className="absolute top-[45%] left-2 font-mono text-xs text-faint">L</div>
            <div className="absolute top-[45%] right-2 font-mono text-xs text-faint">R</div>
            {STEM_IDS.map((id) => {
              const q = L[id];
              const spread = 0.42 - q.y * 0.16;
              const left = 50 + q.x * spread * 100;
              const top = (0.86 - q.y * 0.74) * 100;
              const size = Math.round(46 * (1 - q.y * 0.35));
              const col = STEM_INFO[id].color;
              const shownX = mono ? 50 : left;
              return (
                <div
                  key={id}
                  ref={(el) => { iconRefs.current[id] = el; }}
                  onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); drag.current = id; setLast(id); }}
                  onPointerMove={(e) => { if (drag.current === id) moveTo(id, e); }}
                  onPointerUp={() => { drag.current = null; }}
                  onPointerCancel={() => { drag.current = null; }}
                  className="absolute rounded-full flex items-center justify-center font-mono font-bold cursor-grab active:cursor-grabbing transition-[left] duration-300"
                  style={{
                    left: `${shownX}%`, top: `${top}%`, width: size, height: size, zIndex: Math.round(100 - q.y * 50),
                    fontSize: Math.max(8, size * 0.22), color: '#06070b', background: `radial-gradient(circle at 35% 30%, #fff8, ${col} 45%, ${col}aa)`,
                    opacity: 1 - q.y * 0.35, transform: 'translate(-50%, -50%)', border: last === id ? '2px solid #fff' : `1px solid ${col}`,
                  }}
                  title={STEM_INFO[id].name}
                >
                  {SHORT[id]}
                </div>
              );
            })}
          </div>
          <div className="space-y-3">
            <div>
              <Label className="mb-1">Correlation</Label>
              <div className="relative h-4 rounded bg-black/70 border border-line overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-1/4 bg-red/15" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-white/25" />
                <div ref={corrBar} className="absolute top-0 bottom-0 w-1.5 -ml-[3px] rounded" style={{ left: '100%', boxShadow: '0 0 10px currentColor' }} />
              </div>
              <div className="flex justify-between font-mono text-[9px] text-faint mt-0.5"><span>−1</span><span>0</span><span>+1</span></div>
              <div className="mt-1"><Readout label="Phase corr." value={corr.toFixed(2)} color={corr < 0 ? 'var(--color-red)' : corr < 0.3 ? 'var(--color-amber)' : 'var(--color-green)'} /></div>
            </div>
            <div>
              <Label className="mb-1.5">Stage check {passed}/{checks.length}</Label>
              <div className="space-y-1.5">
                {checks.map((c) => (
                  <div key={c.label} className="flex gap-2 items-start text-[11px] leading-snug">
                    <span className="mt-1"><Led on={c.ok} size={7} /></span>
                    <span className={c.ok ? 'text-text' : 'text-dim'}>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(PRESETS).map(([k, pr]) => (
                <Button key={k} size="sm" onClick={() => setLayout(pr.layout)}>{pr.label}</Button>
              ))}
            </div>
          </div>
        </div>
        <Insight color={passed === checks.length ? 'var(--color-green)' : 'var(--color-cyan)'}>{insight}</Insight>
      </div>
    </Panel>
  );
}

function Inner() {
  const song = useDemoSong();
  const rig = useMultitrack(song);
  if (!song || !rig.mt)
    return (
      <Panel title="Soundstage panner">
        <SongLoading />
      </Panel>
    );
  return <PannerBody song={song} rig={rig} />;
}

export default function Panner() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
