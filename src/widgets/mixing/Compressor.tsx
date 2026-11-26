import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Knob, Panel, PowerGate, Readout, Segmented, Toggle, fmt, useRaf, useThrottledState, useWidth } from '@/design-system';
import { useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, StemPicker, compCurve, STEM_INFO, safeDisconnect, type DemoSong } from './lib';

type CompStem = 'vox' | 'snare' | 'bass';
interface P { threshold: number; ratio: number; attack: number; release: number; knee: number; makeup: number }
type PresetId = 'vca' | 'fet' | 'opto' | 'glue' | 'smash';

const PRESETS: Record<PresetId, { name: string; p: P; blurb: string }> = {
  vca: { name: 'VCA punch', p: { threshold: -20, ratio: 4, attack: 10, release: 100, knee: 6, makeup: 4 }, blurb: 'VCA (dbx 160 / SSL style): clean, precise, punchy. 4:1 with a 10 ms attack lets the front of each note through.' },
  fet: { name: 'FET 1176', p: { threshold: -26, ratio: 12, attack: 0.5, release: 60, knee: 2, makeup: 8 }, blurb: 'FET (UREI 1176): sub-millisecond attack, fast release, aggressive and colorful. Grabs every peak; "all buttons in" goes further still.' },
  opto: { name: 'Opto LA-2A', p: { threshold: -24, ratio: 3, attack: 10, release: 350, knee: 18, makeup: 5 }, blurb: 'Optical (Teletronix LA-2A): soft knee, gentle ratio, slow program-dependent release. Smooth leveling that is hard to make sound bad.' },
  glue: { name: 'Bus glue', p: { threshold: -16, ratio: 2, attack: 30, release: 200, knee: 10, makeup: 2 }, blurb: 'Bus glue (SSL G-bus style): 2:1, slow 30 ms attack, 1–3 dB of reduction. Not a fix: a gentle "everything moves together".' },
  smash: { name: 'Smash', p: { threshold: -45, ratio: 20, attack: 1, release: 50, knee: 0, makeup: 18 }, blurb: 'Smash: brutal settings that flatten everything. Great on a parallel drum bus, ugly as a vocal insert. Listen to it pump.' },
};

/**
 * The Web Audio DynamicsCompressorNode applies its own automatic makeup gain
 * ((1/fullRangeGain)^0.6, per spec). We undo that so "Makeup" means what it says.
 */
const autoMakeupDb = (p: P) => -0.6 * compCurve(0, p.threshold, p.ratio, p.knee);

const N = 520; // trace columns

function useHiDpi(w: number, h: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * dpr;
    c.height = h * dpr;
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [w, h]);
  return ref;
}

function peakDb(an: AnalyserNode, buf: Float32Array) {
  an.getFloatTimeDomainData(buf);
  let p = 0;
  for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i]));
  return { lin: p, db: p > 0 ? 20 * Math.log10(p) : -100 };
}

/** Little SVG: how gain reduction responds to a burst, given attack & release. */
function AttackRelease({ attack, release, color }: { attack: number; release: number; color: string }) {
  const W = 260, H = 70;
  const span = Math.min(1500, 260 + release * 2.2);
  const burstOn = 40, burstOff = 230;
  const x = (ms: number) => (ms / span) * W;
  let g = 0;
  const pts: string[] = [];
  const dt = span / 260;
  for (let t = 0; t <= span; t += dt) {
    const on = t >= burstOn && t < burstOff;
    const tc = on ? Math.max(0.05, attack / 3) : Math.max(1, release / 4);
    g += ((on ? 1 : 0) - g) * (1 - Math.exp(-dt / tc));
    pts.push(`${x(t).toFixed(1)},${(8 + g * (H - 22)).toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[70px]">
      <rect x={x(burstOn)} y={2} width={x(burstOff) - x(burstOn)} height={H - 14} fill={`${color}14`} stroke={`${color}44`} />
      <text x={x(burstOn) + 4} y={H - 16} fontSize="8" fill={`${color}cc`} fontFamily="JetBrains Mono">loud note</text>
      <polyline points={pts.join(' ')} fill="none" stroke="#ff4d5e" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 4px #ff4d5e)' }} />
      <text x={2} y={H - 2} fontSize="8" fill="#9096a6" fontFamily="JetBrains Mono">0</text>
      <text x={W - 44} y={H - 2} fontSize="8" fill="#9096a6" fontFamily="JetBrains Mono">{Math.round(span)} ms</text>
      <text x={W - 70} y={10} fontSize="8" fill="#ff4d5e" fontFamily="JetBrains Mono">GR (down = more)</text>
    </svg>
  );
}

function Body({ song, stem: stemProp = 'vox', preset: presetProp = 'vca' }: { song: DemoSong; stem?: string; preset?: string }) {
  const rig = useMultitrack(song);
  const [stem, setStem] = useState<CompStem>((['vox', 'snare', 'bass'] as string[]).includes(stemProp) ? (stemProp as CompStem) : 'vox');
  const initialPreset: PresetId = presetProp in PRESETS ? (presetProp as PresetId) : 'vca';
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [p, setP] = useState<P>(PRESETS[initialPreset].p);
  const [bypass, setBypass] = useState(false);
  const [match, setMatch] = useState(true);
  const [solo, setSolo] = useState(true);
  const [read, setRead] = useThrottledState({ inDb: -100, outDb: -100, gr: 0, avg: 0 }, 140);

  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const n = {
      inG: ctx.createGain(), pre: ctx.createAnalyser(), comp: ctx.createDynamicsCompressor(), make: ctx.createGain(),
      wet: ctx.createGain(), dry: ctx.createGain(), out: ctx.createGain(), post: ctx.createAnalyser(),
    };
    n.pre.fftSize = 1024;
    n.post.fftSize = 1024;
    n.dry.gain.value = 0;
    return n;
  }, []);

  // internal wiring
  useEffect(() => {
    const n = nodes;
    n.inG.connect(n.pre);
    n.inG.connect(n.comp);
    n.comp.connect(n.make).connect(n.wet).connect(n.out);
    n.inG.connect(n.dry).connect(n.out);
    n.out.connect(n.post);
    return () => {
      safeDisconnect(n.inG, n.comp, n.make, n.wet, n.dry, n.pre, n.post);
      try { n.out.disconnect(n.post); } catch { /* noop */ }
    };
  }, [nodes]);

  // insert on the chosen channel
  useEffect(() => {
    const ch = rig.mt?.channels.find((c) => c.stem.id === stem);
    if (!ch) return;
    ch.setInsert(nodes.inG, nodes.out);
    return () => {
      try { ch.setInsert(null, null); } catch { /* noop */ }
    };
  }, [rig.mt, stem, nodes]);

  // solo
  useEffect(() => {
    const mt = rig.mt;
    if (!mt) return;
    mt.channels.forEach((c) => (c.soloed = solo && c.stem.id === stem));
    mt.updateMuteSolo();
  }, [rig.mt, stem, solo]);

  // params
  useEffect(() => {
    const c = nodes.comp, t = engine.now;
    c.threshold.setTargetAtTime(p.threshold, t, 0.02);
    c.ratio.setTargetAtTime(p.ratio, t, 0.02);
    c.knee.setTargetAtTime(p.knee, t, 0.02);
    c.attack.setTargetAtTime(p.attack / 1000, t, 0.02);
    c.release.setTargetAtTime(p.release / 1000, t, 0.02);
    nodes.make.gain.setTargetAtTime(dbToGain(p.makeup - autoMakeupDb(p)), t, 0.03);
  }, [p, nodes]);

  const grAvg = useRef(0);
  const matchTimer = useRef(0);
  const dryTarget = () => (match ? dbToGain(Math.max(-24, Math.min(24, p.makeup - grAvg.current))) : 1);
  useEffect(() => {
    nodes.wet.gain.setTargetAtTime(bypass ? 0 : 1, engine.now, 0.03);
    nodes.dry.gain.setTargetAtTime(bypass ? dryTarget() : 0, engine.now, 0.03);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bypass, match, p.makeup, nodes]);

  // visuals
  const [curveWrap, curveW0] = useWidth<HTMLDivElement>(240);
  const S = Math.max(150, Math.min(240, curveW0 - 40));
  const curveRef = useHiDpi(S, S);
  const [traceWrap, traceW] = useWidth<HTMLDivElement>(500);
  const TH = 150;
  const traceRef = useHiDpi(traceW, TH);
  const grBar = useRef<HTMLDivElement>(null);
  const ring = useRef({ inp: new Float32Array(N), out: new Float32Array(N), gr: new Float32Array(N), i: 0 });
  const bufs = useMemo(() => ({ a: new Float32Array(1024), b: new Float32Array(1024) }), []);
  const dot = useRef(-100);
  const color = STEM_INFO[stem].color;
  const pRef = useRef(p);
  pRef.current = p;

  useRaf((dt) => {
    const pp = pRef.current;
    const i = peakDb(nodes.pre, bufs.a);
    const o = peakDb(nodes.post, bufs.b);
    const gr = Math.max(0, -nodes.comp.reduction);
    dot.current = i.db > dot.current ? i.db : dot.current + (i.db - dot.current) * Math.min(1, dt * 6);
    if (i.db > -50 && !bypass) grAvg.current += (gr - grAvg.current) * Math.min(1, dt / 2);
    matchTimer.current += dt;
    if (bypass && match && matchTimer.current > 0.3) {
      matchTimer.current = 0;
      nodes.dry.gain.setTargetAtTime(dryTarget(), engine.now, 0.15);
    }
    const r = ring.current;
    r.inp[r.i] = i.lin;
    r.out[r.i] = o.lin;
    r.gr[r.i] = bypass ? 0 : gr;
    r.i = (r.i + 1) % N;
    setRead({ inDb: i.db, outDb: o.db, gr: bypass ? 0 : gr, avg: grAvg.current });
    if (grBar.current) grBar.current.style.height = `${Math.min(100, ((bypass ? 0 : gr) / 24) * 100)}%`;

    // transfer curve
    const cc = curveRef.current;
    if (cc) {
      const g = cc.getContext('2d')!;
      const lo = -60, hi = 0;
      const X = (db: number) => ((db - lo) / (hi - lo)) * S;
      const Y = (db: number) => S - ((Math.max(lo, Math.min(hi + 6, db)) - lo) / (hi - lo)) * S;
      g.clearRect(0, 0, S, S);
      g.fillStyle = '#05060a';
      g.fillRect(0, 0, S, S);
      g.strokeStyle = 'rgba(255,255,255,0.06)';
      g.lineWidth = 1;
      for (let d = -48; d < 0; d += 12) {
        g.beginPath(); g.moveTo(X(d), 0); g.lineTo(X(d), S); g.stroke();
        g.beginPath(); g.moveTo(0, Y(d)); g.lineTo(S, Y(d)); g.stroke();
      }
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.font = '9px "JetBrains Mono", monospace';
      [-48, -36, -24, -12].forEach((d) => { g.fillText(String(d), X(d) + 2, S - 3); g.fillText(String(d), 2, Y(d) - 2); });
      // knee shade
      if (pp.knee > 0) {
        g.fillStyle = 'rgba(255,181,71,0.07)';
        g.fillRect(X(pp.threshold - pp.knee / 2), 0, X(pp.threshold + pp.knee / 2) - X(pp.threshold - pp.knee / 2), S);
      }
      // unity
      g.setLineDash([3, 4]);
      g.strokeStyle = 'rgba(255,255,255,0.18)';
      g.beginPath(); g.moveTo(X(lo), Y(lo)); g.lineTo(X(hi), Y(hi)); g.stroke();
      g.strokeStyle = 'rgba(255,77,94,0.5)';
      g.beginPath(); g.moveTo(X(pp.threshold), 0); g.lineTo(X(pp.threshold), S); g.stroke();
      g.setLineDash([]);
      g.fillStyle = 'rgba(255,77,94,0.8)';
      g.fillText('THR', X(pp.threshold) + 3, 11);
      // curve
      g.beginPath();
      for (let k = 0; k <= 120; k++) {
        const x = lo + (k / 120) * (hi - lo);
        const y = bypass ? x : compCurve(x, pp.threshold, pp.ratio, pp.knee) + pp.makeup;
        k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y));
      }
      g.strokeStyle = bypass ? '#9096a6' : '#ffb547';
      g.lineWidth = 2.5;
      g.shadowColor = '#ffb547';
      g.shadowBlur = bypass ? 0 : 10;
      g.stroke();
      g.shadowBlur = 0;
      // dot
      const dx = Math.max(lo, dot.current);
      const dy = bypass ? dx : compCurve(dx, pp.threshold, pp.ratio, pp.knee) + pp.makeup;
      if (dot.current > -60) {
        const over = dx > pp.threshold && !bypass;
        g.fillStyle = over ? '#ff3d8b' : color;
        g.shadowColor = g.fillStyle;
        g.shadowBlur = 16;
        g.beginPath(); g.arc(X(dx), Y(dy), 6, 0, Math.PI * 2); g.fill();
        g.shadowBlur = 0;
        if (over) {
          g.strokeStyle = 'rgba(255,61,139,0.6)';
          g.beginPath(); g.moveTo(X(dx), Y(dx + pp.makeup)); g.lineTo(X(dx), Y(dy)); g.stroke();
        }
      }
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.fillText('IN →', S - 30, S - 14);
      g.save(); g.translate(12, 40); g.rotate(-Math.PI / 2); g.fillText('OUT →', -30, 0); g.restore();
    }

    // scrolling trace
    const tc = traceRef.current;
    if (tc) {
      const g = tc.getContext('2d')!;
      const w = traceW, h = TH, mid = h / 2;
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#05060a';
      g.fillRect(0, 0, w, h);
      const thrA = dbToGain(pp.threshold) * (mid - 4);
      g.setLineDash([4, 4]);
      g.strokeStyle = 'rgba(255,77,94,0.35)';
      g.beginPath(); g.moveTo(0, mid - thrA); g.lineTo(w, mid - thrA); g.moveTo(0, mid + thrA); g.lineTo(w, mid + thrA); g.stroke();
      g.setLineDash([]);
      const colW = w / N;
      for (let k = 0; k < N; k++) {
        const idx = (r.i + k) % N;
        const x = k * colW;
        const a = Math.min(1, r.inp[idx]) * (mid - 4);
        g.fillStyle = `${color}40`;
        g.fillRect(x, mid - a, Math.ceil(colW), a * 2);
        const b = Math.min(1, r.out[idx]) * (mid - 4);
        g.fillStyle = color;
        g.fillRect(x, mid - b, Math.ceil(colW), Math.max(1, b * 2));
      }
      // GR trace from the top
      g.beginPath();
      for (let k = 0; k < N; k++) {
        const idx = (r.i + k) % N;
        const y = 2 + (Math.min(24, r.gr[idx]) / 24) * (h - 4);
        k ? g.lineTo(k * colW, y) : g.moveTo(0, y);
      }
      g.strokeStyle = '#ff4d5e';
      g.lineWidth = 2;
      g.shadowColor = '#ff4d5e';
      g.shadowBlur = 8;
      g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,0.4)';
      g.font = '600 9px Inter, sans-serif';
      g.fillText('DIM = INPUT · BRIGHT = OUTPUT · RED = GAIN REDUCTION (0 → 24 dB)', 8, h - 6);
    }
  });

  const set = (patch: Partial<P>) => {
    setP((cur) => ({ ...cur, ...patch }));
    setPresetId('custom');
  };

  const gr = read.gr;
  const lines: string[] = [];
  if (bypass) {
    lines.push(match ? `Bypassed and level-matched (dry trimmed by ${fmt.db(p.makeup - read.avg)}), so you compare tone and dynamics, not loudness. Louder always "sounds better": don't fall for it.` : 'Bypassed WITHOUT level-matching: notice the compressed version probably sounded "better" just because it was louder. Turn level-match on.');
  } else if (read.inDb < -55) {
    lines.push('Hit play: the dot on the curve shows the incoming level, and the red trace shows how hard the compressor is working.');
  } else if (gr < 0.5) {
    lines.push(`Barely any gain reduction: the signal isn't crossing the ${p.threshold.toFixed(0)} dB threshold. Pull the threshold down until the GR meter starts to dance.`);
  } else if (gr < 7) {
    lines.push(`${gr.toFixed(1)} dB of gain reduction${stem === 'vox' && gr >= 2.5 ? ': right in the 3–6 dB sweet spot for a lead vocal' : ''}. The loud notes come down, the quiet ones stay, and makeup gain brings the whole thing back up.`);
  } else if (gr < 14) {
    lines.push(`${gr.toFixed(1)} dB of reduction is heavy. Fine for an effect or a parallel bus, but on a vocal insert it starts to sound flat and lifeless.`);
  } else {
    lines.push(`${gr.toFixed(1)} dB of gain reduction: you're smashing it. Hear the pumping and the breath of the release? That's the sound of a compressor working too hard.`);
  }
  if (!bypass && read.inDb > -55) {
    if (stem === 'snare' && p.attack < 3) lines.push('A sub-3 ms attack clamps the stick hit itself: the snare loses its crack and gets "flat".');
    else if (stem === 'snare' && p.attack >= 10) lines.push(`A ${fmt.ms(p.attack)} attack lets the initial crack slip through before the compressor grabs: that's how compression adds punch.`);
    else if (p.release > 500) lines.push('Long release: the compressor never fully recovers between notes, so it behaves like a slow leveler (very LA-2A).');
    else if (p.release < 40 && p.ratio > 6) lines.push('Fast release + high ratio = distortion and pumping on low notes, as the gain wobbles along with the waveform itself.');
    else if (p.ratio >= 15) lines.push('A ratio of 15:1 and up is basically limiting: nothing gets past the threshold.');
  }

  return (
    <Panel
      title="Compressor Visualizer"
      right={<Toggle on={!bypass} onChange={(v) => setBypass(!v)} label={bypass ? 'Bypassed' : 'Active'} color="var(--color-amber)" />}
    >
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <StemPicker<CompStem> value={stem} onChange={setStem} options={['vox', 'snare', 'bass']} />
        <Toggle on={solo} onChange={setSolo} label="Solo stem" color={color} />
        <Toggle on={match} onChange={setMatch} label="Level-match bypass" color="var(--color-cyan)" />
      </div>
      <Transport rig={rig} />

      <div className="mt-4">
        <Label className="mb-1.5">Presets (classic archetypes)</Label>
        <Segmented<string>
          size="sm"
          value={presetId}
          onChange={(id) => {
            setPresetId(id);
            if (id in PRESETS) setP(PRESETS[id as PresetId].p);
          }}
          options={(Object.keys(PRESETS) as PresetId[]).map((k) => ({ value: k, label: PRESETS[k].name }))}
        />
        {presetId in PRESETS && <div className="text-xs text-dim mt-2 leading-relaxed">{PRESETS[presetId as PresetId].blurb}</div>}
      </div>

      <div className="grid md:grid-cols-[auto_1fr] gap-4 mt-4 items-start">
        <div ref={curveWrap} className="w-full md:w-[280px] flex gap-3 items-stretch">
          <div className="rounded-xl overflow-hidden border border-line shrink-0">
            <canvas ref={curveRef} className="block" />
          </div>
          <div className="flex flex-col items-center gap-1 w-7 shrink-0">
            <Label>GR</Label>
            <div className="relative flex-1 w-3 rounded-full bg-black/70 border border-line overflow-hidden min-h-[120px]">
              <div ref={grBar} className="absolute top-0 left-0 right-0" style={{ height: 0, background: 'linear-gradient(#ff4d5e,#ff3d8b)', boxShadow: '0 0 10px #ff4d5e' }} />
            </div>
            <span className="font-mono text-[9px] text-faint">-24</span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 justify-items-center">
            <Knob label="Threshold" value={p.threshold} min={-60} max={0} step={0.5} onChange={(v) => set({ threshold: v })} format={(v) => fmt.db(v, 0)} size={56} color="#ff4d5e" defaultValue={-20} />
            <Knob label="Ratio" value={p.ratio} min={1} max={20} scale="log" onChange={(v) => set({ ratio: v })} format={fmt.ratio} size={56} defaultValue={4} />
            <Knob label="Attack" value={p.attack} min={0.1} max={300} scale="log" onChange={(v) => set({ attack: v })} format={fmt.ms} size={56} color="#35e0ff" defaultValue={10} />
            <Knob label="Release" value={p.release} min={10} max={1000} scale="log" onChange={(v) => set({ release: v })} format={fmt.ms} size={56} color="#9b6bff" defaultValue={100} />
            <Knob label="Knee" value={p.knee} min={0} max={40} step={0.5} onChange={(v) => set({ knee: v })} format={(v) => `${v.toFixed(0)} dB`} size={56} color="#34d399" defaultValue={6} />
            <Knob label="Makeup" value={p.makeup} min={0} max={24} step={0.5} onChange={(v) => set({ makeup: v })} format={(v) => fmt.db(v)} size={56} color="#5dff9e" defaultValue={0} />
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <Readout label="Input peak" value={read.inDb < -60 ? '-∞' : read.inDb.toFixed(1)} color={color} />
            <Readout label="Gain red." value={`-${gr.toFixed(1)}`} color="#ff4d5e" />
            <Readout label="Output peak" value={read.outDb < -60 ? '-∞' : read.outDb.toFixed(1)} color="#5dff9e" />
          </div>
          <div className="mt-3 rounded-xl border border-line bg-black/50 px-3 pt-2">
            <Label>Attack & release, visualized</Label>
            <AttackRelease attack={p.attack} release={p.release} color={color} />
          </div>
        </div>
      </div>

      <div ref={traceWrap} className="mt-4 rounded-xl overflow-hidden border border-line">
        <canvas ref={traceRef} className="block" />
      </div>
      <Insight color={gr > 10 ? 'var(--color-pink)' : 'var(--color-cyan)'}>{lines.join(' ')}</Insight>
    </Panel>
  );
}

function Inner(props: { stem?: string; preset?: string }) {
  const song = useDemoSong();
  if (!song) return <SongLoading />;
  return <Body song={song} {...props} />;
}

export default function Compressor(props: { stem?: string; preset?: string }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
