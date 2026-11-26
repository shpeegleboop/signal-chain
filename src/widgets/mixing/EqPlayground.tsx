import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PowerGate, Segmented, Spectrum, Toggle, bandColor, bandFor, fmt, freqToX, xToFreq, Readout, Button } from '@/design-system';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, StemPicker, STEM_IDS, STEM_INFO,
  logFreqs, chainResponseDb, safeDisconnect, ramp, dbToGain, type DemoStemId,
} from './lib';

type Src = DemoStemId | 'mix';
type BandKind = 'hpf' | 'lowshelf' | 'bell' | 'highshelf' | 'lpf';
interface Band { kind: BandKind; name: string; short: string; on: boolean; freq: number; gain: number; q: number; slope: 12 | 24 }

const RANGE = 18;
const mk = (kind: BandKind, name: string, short: string, freq: number, on = true, gain = 0, q = 1): Band => ({ kind, name, short, on, freq, gain, q, slope: 12 });
const DEFAULT_BANDS: Band[] = [
  mk('hpf', 'High-pass', 'HPF', 30, false, 0, 0.707),
  mk('lowshelf', 'Low shelf', 'LS', 100),
  mk('bell', 'Bell 1', 'B1', 300, true, 0, 1.2),
  mk('bell', 'Bell 2', 'B2', 1000, true, 0, 1.2),
  mk('bell', 'Bell 3', 'B3', 3500, true, 0, 1.2),
  mk('highshelf', 'High shelf', 'HS', 10000),
  mk('lpf', 'Low-pass', 'LPF', 18000, false, 0, 0.707),
];

type PresetId = 'flat' | 'vocal' | 'guitar' | 'kick' | 'phone' | 'smile';
const PRESETS: Record<PresetId, { label: string; apply: (b: Band[]) => Band[] }> = {
  flat: { label: 'Flat', apply: () => DEFAULT_BANDS.map((b) => ({ ...b })) },
  vocal: {
    label: 'Vocal clean-up',
    apply: () => [
      { ...DEFAULT_BANDS[0], on: true, freq: 100, slope: 24 },
      { ...DEFAULT_BANDS[1] },
      { ...DEFAULT_BANDS[2], freq: 300, gain: -3, q: 1.2 },
      { ...DEFAULT_BANDS[3], freq: 1000, gain: -1.5, q: 2 },
      { ...DEFAULT_BANDS[4], freq: 4000, gain: 2.5, q: 0.9 },
      { ...DEFAULT_BANDS[5], freq: 12000, gain: 2 },
      { ...DEFAULT_BANDS[6] },
    ],
  },
  guitar: {
    label: 'Guitar de-mud',
    apply: () => [
      { ...DEFAULT_BANDS[0], on: true, freq: 90, slope: 24 },
      { ...DEFAULT_BANDS[1] },
      { ...DEFAULT_BANDS[2], freq: 350, gain: -4, q: 1.4 },
      { ...DEFAULT_BANDS[3], freq: 1200, gain: 1, q: 1 },
      { ...DEFAULT_BANDS[4], freq: 3200, gain: -2, q: 2 },
      { ...DEFAULT_BANDS[5] },
      { ...DEFAULT_BANDS[6], on: true, freq: 9000, slope: 24 },
    ],
  },
  kick: {
    label: 'Kick punch',
    apply: () => [
      { ...DEFAULT_BANDS[0], on: true, freq: 30 },
      { ...DEFAULT_BANDS[1], freq: 60, gain: 2 },
      { ...DEFAULT_BANDS[2], freq: 400, gain: -5, q: 1.5 },
      { ...DEFAULT_BANDS[3], freq: 1000, gain: 0 },
      { ...DEFAULT_BANDS[4], freq: 3500, gain: 3, q: 1.8 },
      { ...DEFAULT_BANDS[5] },
      { ...DEFAULT_BANDS[6] },
    ],
  },
  phone: {
    label: 'Telephone FX',
    apply: () => [
      { ...DEFAULT_BANDS[0], on: true, freq: 400, slope: 24 },
      { ...DEFAULT_BANDS[1] },
      { ...DEFAULT_BANDS[2] },
      { ...DEFAULT_BANDS[3], freq: 1500, gain: 6, q: 1 },
      { ...DEFAULT_BANDS[4] },
      { ...DEFAULT_BANDS[5] },
      { ...DEFAULT_BANDS[6], on: true, freq: 3000, slope: 24 },
    ],
  },
  smile: {
    label: 'Smiley curve (trap!)',
    apply: () => [
      { ...DEFAULT_BANDS[0] },
      { ...DEFAULT_BANDS[1], freq: 100, gain: 8 },
      { ...DEFAULT_BANDS[2], freq: 500, gain: -4, q: 0.7 },
      { ...DEFAULT_BANDS[3], freq: 900, gain: -6, q: 0.8 },
      { ...DEFAULT_BANDS[4] },
      { ...DEFAULT_BANDS[5], freq: 8000, gain: 8 },
      { ...DEFAULT_BANDS[6] },
    ],
  },
};

const hasGain = (b: Band) => b.kind === 'lowshelf' || b.kind === 'bell' || b.kind === 'highshelf';
const isFilter = (b: Band) => b.kind === 'hpf' || b.kind === 'lpf';
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function buildEq() {
  const ctx = engine.ctx;
  const bq = (t: BiquadFilterType) => {
    const f = ctx.createBiquadFilter();
    f.type = t;
    return f;
  };
  const inp = ctx.createGain();
  const out = ctx.createGain();
  const wet = ctx.createGain();
  const dry = ctx.createGain();
  const lis = ctx.createGain();
  const trim = ctx.createGain();
  const bandNodes: BiquadFilterNode[][] = [
    [bq('highpass'), bq('highpass')],
    [bq('lowshelf')],
    [bq('peaking')],
    [bq('peaking')],
    [bq('peaking')],
    [bq('highshelf')],
    [bq('lowpass'), bq('lowpass')],
  ];
  const all = bandNodes.flat();
  let node: AudioNode = inp;
  all.forEach((f) => {
    node.connect(f);
    node = f;
  });
  node.connect(wet).connect(trim);
  inp.connect(dry).connect(trim);
  const bp = bq('bandpass');
  inp.connect(bp).connect(lis).connect(trim);
  trim.connect(out);
  const an = ctx.createAnalyser();
  an.fftSize = 4096;
  out.connect(an);
  dry.gain.value = 0;
  lis.gain.value = 0;
  return { inp, out, wet, dry, lis, bp, trim, an, bandNodes, all, dispose: () => safeDisconnect(inp, out, wet, dry, lis, bp, trim, an, ...all) };
}
type EqNodes = ReturnType<typeof buildEq>;

function insightFor(bands: Band[], stem: Src, bypass: boolean, listen: boolean, sel: number): { text: string; color: string } {
  if (listen) {
    const b = bands[sel];
    return { text: `Listening to a slice around ${fmt.hz(b.freq)} (${bandFor(b.freq).name}). Sweep the handle left and right: when something rings, honks or whistles, that's a resonance. Note it, then cut it there.`, color: bandColor(b.freq) };
  }
  if (bypass) return { text: 'EQ bypassed. Flip A/B a few times. Is it actually better, or just louder or different? Boosts add level, and louder always fools us, so trim the output to match.', color: 'var(--color-violet)' };
  const name = stem === 'mix' ? 'the mix' : STEM_INFO[stem].name;
  const hpf = bands[0];
  const lowStem = stem === 'kick' || stem === 'bass';
  if (hpf.on && lowStem && hpf.freq > 50) return { text: `High-passing the ${name} at ${fmt.hz(hpf.freq)} is cutting its foundation. Kick and bass live down there; keep their HPF around 25–40 Hz (just below the fundamental).`, color: 'var(--color-red)' };
  if (hpf.on && !lowStem && stem !== 'mix' && hpf.freq > 180 && hpf.freq < 600) return { text: `HPF at ${fmt.hz(hpf.freq)} on ${name}: it may sound thin soloed but could be fine in the mix. "High-pass judiciously": check it with the context toggle on.`, color: 'var(--color-yellow)' };
  const big = bands.filter((b) => hasGain(b) && b.on).sort((a, b) => Math.abs(b.gain) - Math.abs(a.gain))[0];
  if (big && big.gain >= 9) return { text: `+${big.gain.toFixed(1)} dB at ${fmt.hz(big.freq)} is a big boost. Rule of thumb: cut narrow, boost wide and gentle. If you need this much, the source (mic, amp, arrangement) may be the real problem.`, color: 'var(--color-red)' };
  if (bands[1].gain > 5 && bands[5].gain > 5 && bands[3].gain < -3) return { text: 'The "smiley face" curve sounds huge soloed... and leaves a hole where the vocal and guitar body live. In a full mix, scooped mids disappear.', color: 'var(--color-pink)' };
  if (big && Math.abs(big.gain) >= 1.5) {
    const f = big.freq;
    const band = bandFor(f).name;
    if (big.gain < 0 && f >= 200 && f <= 500) return { text: `Cutting ${Math.abs(big.gain).toFixed(1)} dB at ${fmt.hz(f)} (${band}): the low-mid mud and boxiness are clearing. This is the most common useful cut in home mixes.`, color: bandColor(f) };
    if (big.gain < 0 && f > 700 && f < 1600) return { text: `Cutting around ${fmt.hz(f)} tames honk and nasal "telephone" tone. Go easy: this is also where body and character live.`, color: bandColor(f) };
    if (big.gain > 0 && f >= 2000 && f <= 5000) return { text: `+${big.gain.toFixed(1)} dB at ${fmt.hz(f)}: presence and bite. Your ear is most sensitive here, so a little goes a long way, and too much turns harsh fast.`, color: bandColor(f) };
    if (big.gain < 0 && f >= 2000 && f <= 5000) return { text: `Cutting ${fmt.hz(f)} softens harshness, or carves room for the vocal's presence if this is a guitar.`, color: bandColor(f) };
    if (big.gain > 0 && f >= 9000) return { text: `High shelf/boost at ${fmt.hz(f)}: "air" and sheen. Great on vocals and overheads, but it also lifts hiss, sibilance and fizz.`, color: bandColor(f) };
    if (big.gain > 0 && f < 120) return { text: `Boosting ${fmt.hz(f)} adds weight, but small speakers can't reproduce it and it eats headroom. Check on earbuds.`, color: bandColor(f) };
    return { text: `${big.gain > 0 ? 'Boosting' : 'Cutting'} ${Math.abs(big.gain).toFixed(1)} dB at ${fmt.hz(f)} in the ${band} band. Listen in context, not just soloed.`, color: bandColor(f) };
  }
  if (bands[6].on && bands[6].freq < 11000) return { text: `Low-pass at ${fmt.hz(bands[6].freq)}: tames amp-sim fizz and hiss. Distorted guitars usually lose nothing useful above ~8–10 kHz.`, color: bandColor(bands[6].freq) };
  if (hpf.on) return { text: `HPF at ${fmt.hz(hpf.freq)} clears rumble you don't need. Most non-bass tracks can lose content below their lowest note.`, color: bandColor(hpf.freq) };
  return { text: 'Drag a glowing handle: left/right = frequency, up/down = gain. Scroll on a handle for Q (width). Turn on Listen to solo a band and hunt resonances.', color: 'var(--color-cyan)' };
}

function Inner({ stem: startStem = 'mix' }: { stem?: Src }) {
  const song = useDemoSong();
  const rig = useMultitrack(song);
  const { mt } = rig;
  const [nodes, setNodes] = useState<EqNodes | null>(null);
  const [bands, setBands] = useState<Band[]>(() => DEFAULT_BANDS.map((b) => ({ ...b })));
  const [sel, setSel] = useState(2);
  const [stem, setStem] = useState<Src>(startStem);
  const [context, setContext] = useState(false);
  const [bypass, setBypass] = useState(false);
  const [listen, setListen] = useState(false);
  const [trimDb, setTrimDb] = useState(0);
  const [preset, setPreset] = useState<PresetId>('flat');

  const bandsRef = useRef(bands);
  bandsRef.current = bands;
  const selRef = useRef(sel);
  selRef.current = sel;
  const bypassRef = useRef(bypass);
  bypassRef.current = bypass;
  const nodesRef = useRef<EqNodes | null>(null);
  nodesRef.current = nodes;
  const freqs = useRef(logFreqs(220)).current;
  const handles = useRef<{ x: number; y: number }[]>([]);
  const dims = useRef({ w: 600, h: 240 });
  const drag = useRef<number | null>(null);
  const overlayEl = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const n = buildEq();
    setNodes(n);
    return () => {
      n.dispose();
      setNodes(null);
    };
  }, []);

  // channel faders: tame the raw stems a little
  useEffect(() => {
    mt?.channels.forEach((c) => c.setFaderDb(c.stem.id === 'vox' ? -4 : -6));
  }, [mt]);

  // solo / context
  useEffect(() => {
    if (!mt) return;
    mt.channels.forEach((c) => (c.soloed = stem !== 'mix' && !context && c.stem.id === stem));
    mt.updateMuteSolo();
  }, [mt, stem, context]);

  // insert routing
  useEffect(() => {
    if (!mt || !nodes) return;
    if (stem === 'mix') {
      const ba = mt.busAnalyser;
      ba.disconnect();
      ba.connect(nodes.inp);
      nodes.out.connect(engine.input);
      return () => {
        try { ba.disconnect(nodes.inp); } catch { /* noop */ }
        try { nodes.out.disconnect(engine.input); } catch { /* noop */ }
        try { ba.connect(engine.input); } catch { /* noop */ }
      };
    }
    const ch = mt.channels.find((c) => c.stem.id === stem);
    if (!ch) return;
    ch.setInsert(nodes.inp, nodes.out);
    return () => {
      try { ch.setInsert(null, null); } catch { /* noop */ }
    };
  }, [mt, nodes, stem]);

  // apply band params
  useEffect(() => {
    if (!nodes) return;
    const nyq = engine.ctx.sampleRate / 2 - 300;
    bands.forEach((b, i) => {
      const ns = nodes.bandNodes[i];
      if (isFilter(b)) {
        const off = b.kind === 'hpf' ? 5 : nyq;
        const f = b.on ? clamp(b.freq, 10, nyq) : off;
        const qs = b.slope === 24 ? [0.541, 1.307] : [b.q, b.q];
        ramp(ns[0].frequency, f);
        ramp(ns[0].Q, 20 * Math.log10(qs[0]));
        ramp(ns[1].frequency, b.on && b.slope === 24 ? f : off);
        ramp(ns[1].Q, 20 * Math.log10(b.slope === 24 ? qs[1] : 0.707));
      } else {
        ramp(ns[0].frequency, b.freq);
        ramp(ns[0].gain, b.on ? b.gain : 0);
        ramp(ns[0].Q, b.q);
      }
    });
  }, [bands, nodes]);

  // A/B + listen
  useEffect(() => {
    if (!nodes) return;
    ramp(nodes.wet.gain, !bypass && !listen ? 1 : 0, 0.015);
    ramp(nodes.dry.gain, bypass && !listen ? 1 : 0, 0.015);
    ramp(nodes.lis.gain, listen ? 1.6 : 0, 0.015);
  }, [nodes, bypass, listen]);
  useEffect(() => {
    if (!nodes) return;
    const b = bands[sel];
    ramp(nodes.bp.frequency, b.freq);
    ramp(nodes.bp.Q, Math.max(1.4, hasGain(b) && b.kind === 'bell' ? b.q : 2));
  }, [nodes, bands, sel]);
  useEffect(() => {
    if (nodes) ramp(nodes.trim.gain, dbToGain(trimDb));
  }, [nodes, trimDb]);

  // wheel → Q (non-passive)
  useEffect(() => {
    const el = overlayEl.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      let idx = -1, best = 30;
      handles.current.forEach((p, i) => {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < best) { best = d; idx = i; }
      });
      if (idx < 0) return;
      e.preventDefault();
      setSel(idx);
      setBands((bs) => bs.map((b, i) => (i === idx && b.kind === 'bell' ? { ...b, q: clamp(b.q * Math.pow(1.12, -Math.sign(e.deltaY)), 0.3, 12) } : b)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [song]);

  const yOf = (db: number, h: number) => h / 2 - (db / RANGE) * (h / 2 - 10);

  const overlay = (g: CanvasRenderingContext2D, w: number, h: number) => {
    dims.current = { w, h };
    const n = nodesRef.current;
    const bs = bandsRef.current;
    if (!n) return;
    const total = chainResponseDb(n.all, freqs);
    const off = bypassRef.current;
    const zero = h / 2;
    // selected band contribution
    const sb = bs[selRef.current];
    if (sb && sb.on) {
      const part = chainResponseDb(n.bandNodes[selRef.current], freqs);
      const col = bandColor(sb.freq);
      g.beginPath();
      g.moveTo(0, zero);
      for (let i = 0; i < freqs.length; i++) g.lineTo(freqToX(freqs[i], w), yOf(clamp(part[i], -RANGE - 4, RANGE + 4), h));
      g.lineTo(w, zero);
      g.closePath();
      g.fillStyle = col + '30';
      g.fill();
    }
    // 0 dB line
    g.strokeStyle = 'rgba(255,181,71,0.22)';
    g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(0, zero); g.lineTo(w, zero); g.stroke();
    g.setLineDash([]);
    // total curve
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,181,71,0.28)');
    grad.addColorStop(0.5, 'rgba(255,181,71,0.02)');
    grad.addColorStop(1, 'rgba(255,181,71,0.28)');
    g.beginPath();
    g.moveTo(0, zero);
    for (let i = 0; i < freqs.length; i++) g.lineTo(freqToX(freqs[i], w), yOf(clamp(total[i], -RANGE - 6, RANGE + 6), h));
    g.lineTo(w, zero);
    g.closePath();
    g.fillStyle = grad;
    if (!off) g.fill();
    g.beginPath();
    for (let i = 0; i < freqs.length; i++) {
      const x = freqToX(freqs[i], w), y = yOf(clamp(total[i], -RANGE - 6, RANGE + 6), h);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokeStyle = off ? 'rgba(255,181,71,0.35)' : '#ffb547';
    g.lineWidth = 2.5;
    g.shadowColor = '#ffb547';
    g.shadowBlur = off ? 0 : 12;
    g.stroke();
    g.shadowBlur = 0;
    // handles
    const pts: { x: number; y: number }[] = [];
    bs.forEach((b, i) => {
      const x = clamp(freqToX(b.freq, w), 8, w - 8);
      let y: number;
      if (hasGain(b)) y = yOf(b.on ? b.gain : 0, h);
      else {
        const idx = Math.round((Math.log(b.freq / 20) / Math.log(1000)) * (freqs.length - 1));
        y = yOf(clamp(b.on ? total[clamp(idx, 0, freqs.length - 1)] : 0, -RANGE, RANGE), h);
      }
      pts.push({ x, y });
      const col = bandColor(b.freq);
      const isSel = i === selRef.current;
      g.globalAlpha = b.on ? 1 : 0.4;
      g.beginPath();
      g.arc(x, y, isSel ? 11 : 9, 0, Math.PI * 2);
      g.fillStyle = '#06070bcc';
      g.fill();
      g.lineWidth = isSel ? 2.5 : 1.8;
      g.strokeStyle = col;
      g.shadowColor = col;
      g.shadowBlur = isSel ? 18 : 10;
      g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = col;
      g.font = '700 8px Inter, sans-serif';
      g.textAlign = 'center';
      g.fillText(b.short, x, y + 3);
      if (isSel) {
        g.font = '10px "JetBrains Mono", monospace';
        g.fillStyle = '#ece8e1';
        const label = `${fmt.hz(b.freq)}${hasGain(b) ? ` ${b.gain > 0 ? '+' : ''}${b.gain.toFixed(1)}dB` : ''}`;
        g.fillText(label, clamp(x, 50, w - 50), y < 30 ? y + 26 : y - 16);
      }
      g.textAlign = 'start';
      g.globalAlpha = 1;
    });
    handles.current = pts;
  };

  const hit = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  const onDown = (e: React.PointerEvent) => {
    const { x, y } = hit(e);
    let idx = -1, best = 24;
    handles.current.forEach((p, i) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < best) { best = d; idx = i; }
    });
    if (idx < 0) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = idx;
    setSel(idx);
    setPreset('flat');
  };
  const onMove = (e: React.PointerEvent) => {
    const i = drag.current;
    if (i === null) return;
    const { x, y, w, h } = hit(e);
    const freq = clamp(xToFreq(clamp(x, 0, w), w), 20, 20000);
    const gain = clamp(((h / 2 - y) / (h / 2 - 10)) * RANGE, -RANGE, RANGE);
    setBands((bs) => bs.map((b, j) => (j === i ? { ...b, on: true, freq: Math.round(freq), gain: hasGain(b) ? Math.round(gain * 2) / 2 : b.gain } : b)));
  };
  const onUp = () => {
    drag.current = null;
  };

  const upd = (patch: Partial<Band>) => setBands((bs) => bs.map((b, i) => (i === sel ? { ...b, ...patch } : b)));

  if (!song) return <SongLoading />;
  const b = bands[sel];
  const ins = insightFor(bands, stem, bypass, listen, sel);

  return (
    <Panel
      title="Parametric EQ"
      right={
        <div className="flex items-center gap-3">
          <Toggle on={listen} onChange={setListen} label="Listen" color="var(--color-cyan)" />
          <Segmented
            size="sm"
            value={bypass ? 'a' : 'b'}
            onChange={(v) => setBypass(v === 'a')}
            options={[{ value: 'a', label: 'A · Bypass' }, { value: 'b', label: 'B · EQ' }]}
          />
        </div>
      }
    >
      <div className="space-y-3">
        <Transport rig={rig} />
        <div className="flex flex-wrap items-center gap-3">
          <StemPicker<Src> value={stem} onChange={setStem} options={['mix', ...STEM_IDS]} />
          {stem !== 'mix' && <Toggle on={context} onChange={setContext} label="In context (hear the band)" />}
        </div>
        <div className="relative">
          <Spectrum analyser={nodes?.an ?? null} height={250} overlay={overlay} smoothing={0.82} />
          <div
            ref={overlayEl}
            className="absolute inset-0 touch-none cursor-crosshair"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onDoubleClick={() => upd(hasGain(b) ? { gain: 0 } : { on: !b.on })}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {bands.map((bb, i) => {
            const col = bandColor(bb.freq);
            const active = i === sel;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSel(i)}
                className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all"
                style={{
                  borderColor: active ? col : 'var(--color-line-2)',
                  color: active ? col : 'var(--color-dim)',
                  background: active ? `${col}14` : 'transparent',
                  boxShadow: active ? `0 0 14px ${col}44` : 'none',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: bb.on ? col : '#2a2f3d', boxShadow: bb.on ? `0 0 6px ${col}` : 'none' }} />
                {bb.name}
              </button>
            );
          })}
        </div>
        <div className="grid md:grid-cols-[1fr_auto] gap-4 items-center rounded-xl border border-line bg-black/30 p-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="min-w-[110px]">
              <Label>Selected band</Label>
              <div className="font-display font-semibold" style={{ color: bandColor(b.freq) }}>{b.name}</div>
              <div className="text-[11px] text-dim">{bandFor(b.freq).name} region</div>
              <div className="mt-2"><Toggle on={b.on} onChange={(v) => upd({ on: v })} label={b.on ? 'On' : 'Off'} color={bandColor(b.freq)} /></div>
            </div>
            <Knob label="Freq" value={b.freq} min={20} max={20000} scale="log" onChange={(v) => upd({ freq: Math.round(v), on: true })} format={fmt.hz} color={bandColor(b.freq)} size={60} defaultValue={DEFAULT_BANDS[sel].freq} />
            {hasGain(b) && (
              <Knob label="Gain" value={b.gain} min={-RANGE} max={RANGE} step={0.5} bipolar onChange={(v) => upd({ gain: v, on: true })} format={(v) => fmt.db(v)} color={bandColor(b.freq)} size={60} defaultValue={0} />
            )}
            {b.kind === 'bell' && (
              <Knob label="Q (width)" value={b.q} min={0.3} max={12} scale="log" onChange={(v) => upd({ q: v })} format={(v) => v.toFixed(2)} color={bandColor(b.freq)} size={60} defaultValue={1.2} />
            )}
            {isFilter(b) && (
              <div>
                <Label className="mb-1">Slope</Label>
                <Segmented size="sm" value={String(b.slope)} onChange={(v) => upd({ slope: v === '24' ? 24 : 12, on: true })} options={[{ value: '12', label: '12 dB/oct' }, { value: '24', label: '24 dB/oct' }]} />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Knob label="Output" value={trimDb} min={-12} max={6} step={0.5} bipolar onChange={setTrimDb} format={(v) => fmt.db(v)} size={52} defaultValue={0} />
            <Readout label="Q / BW" value={b.kind === 'bell' ? `${(2 * Math.asinh(1 / (2 * b.q)) / Math.LN2).toFixed(2)} oct` : '—'} color={bandColor(b.freq)} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Label>Starting points</Label>
          {(Object.keys(PRESETS) as PresetId[]).map((p) => (
            <Button
              key={p}
              size="sm"
              active={preset === p}
              onClick={() => {
                setPreset(p);
                setBands(PRESETS[p].apply(bands));
              }}
            >
              {PRESETS[p].label}
            </Button>
          ))}
        </div>
      </div>
      <Insight color={ins.color}>{ins.text}</Insight>
    </Panel>
  );
}

export default function EqPlayground(props: { stem?: Src }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
