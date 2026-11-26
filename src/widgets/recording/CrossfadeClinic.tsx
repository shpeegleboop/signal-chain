import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Panel, PlayButton, PowerGate, Readout, Segmented, Slider, Toggle, WaveformView, useRaf, useWidth } from '@/design-system';
import { Insight, safeStop, type InsightTone } from './lib';

const SR = 44100;
const LEN = 2.0;
const EDIT = 1.0;
const SEG = 1.2; // seconds of audio around the edit that we loop
const GAP = 0.15;
type FadeMode = 'none' | 'butt' | 'xfade';
type Curve = 'linear' | 'power' | 'scurve';

const fadeIn = (x: number, c: Curve) => {
  const v = Math.max(0, Math.min(1, x));
  return c === 'linear' ? v : c === 'power' ? Math.sin((v * Math.PI) / 2) : 0.5 - 0.5 * Math.cos(v * Math.PI);
};

/** Two "takes": A is a G chord tone, B a C chord tone starting at a mismatched phase. */
function makeSources() {
  const n = Math.floor(LEN * SR);
  const A = new Float32Array(n), B = new Float32Array(n);
  const tone = (out: Float32Array, freqs: number[], phase: number, amp: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let v = 0;
      freqs.forEach((f, k) => {
        for (let h = 1; h <= 5; h++) v += (Math.sin(2 * Math.PI * f * h * t + phase * (k + 1) * h) / (h * 1.3)) * (h === 1 ? 1 : 0.55);
      });
      out[i] = v * amp * (0.85 + 0.15 * Math.exp(-t * 1.2));
    }
  };
  tone(A, [196, 246.94, 293.66], 0, 0.14);
  tone(B, [261.63, 329.63, 392], 1.9, 0.14);
  return { A, B };
}

function nearestZero(a: Float32Array, at: number, span: number) {
  for (let d = 0; d < span; d++) {
    for (const i of [at + d, at - d]) if (i > 0 && i < a.length && a[i - 1] <= 0 && a[i] > 0) return i;
  }
  return at;
}

function render(src: { A: Float32Array; B: Float32Array }, mode: FadeMode, curve: Curve, ms: number, snap: boolean) {
  const n = src.A.length;
  const y = new Float32Array(n);
  const fa = new Float32Array(n), fb = new Float32Array(n);
  const E = Math.floor(EDIT * SR);
  const L = Math.max(1, Math.floor((ms / 1000) * SR));
  let ea = E, offB = 0;
  if (mode === 'none' && snap) {
    ea = nearestZero(src.A, E, Math.floor(SR * 0.01));
    const eb = nearestZero(src.B, E, Math.floor(SR * 0.01));
    offB = eb - ea;
  }
  for (let i = 0; i < n; i++) {
    let a = 0, b = 0;
    if (mode === 'none') {
      a = i < ea ? 1 : 0;
      b = 1 - a;
    } else if (mode === 'butt') {
      a = i < E - L ? 1 : i < E ? fadeIn((E - i) / L, curve) : 0;
      b = i < E ? 0 : i < E + L ? fadeIn((i - E) / L, curve) : 1;
    } else {
      const s = E - L / 2;
      const x = (i - s) / L;
      a = fadeIn(1 - x, curve);
      b = fadeIn(x, curve);
    }
    fa[i] = a;
    fb[i] = b;
    const bi = Math.min(n - 1, Math.max(0, i + offB));
    y[i] = src.A[i] * a + src.B[bi] * b;
  }
  // click detector: biggest sample-to-sample jump near the edit vs the steady-state maximum
  const d = (i: number) => Math.abs(y[i] - y[i - 1]);
  let steady = 0, edit = 0;
  for (let i = Math.floor(0.2 * SR); i < Math.floor(0.8 * SR); i++) steady = Math.max(steady, d(i));
  const w = Math.max(Math.floor(0.004 * SR), L);
  for (let i = E - w; i < E + w; i++) edit = Math.max(edit, d(i));
  const clickDb = 20 * Math.log10(Math.max(1e-9, edit) / Math.max(1e-9, steady));
  return { y, fa, fb, clickDb, E, L };
}

function Inner() {
  const src = useMemo(makeSources, []);
  const [mode, setMode] = useState<FadeMode>('none');
  const [curve, setCurve] = useState<Curve>('power');
  const [ms, setMs] = useState(20);
  const [snap, setSnap] = useState(false);
  const [zoom, setZoom] = useState(12);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const s = useRef<AudioBufferSourceNode | null>(null);
  const t0 = useRef(0);
  const r = useMemo(() => render(src, mode, curve, ms, snap), [src, mode, curve, ms, snap]);
  const buf = useMemo(() => {
    const b = engine.ctx.createBuffer(1, r.y.length, SR);
    b.copyToChannel(r.y, 0);
    return b;
  }, [r]);
  /** Playback loop: EDIT ± 0.6 s with gentle fades at its own ends (so the loop point never clicks) + a short gap. */
  const loopBuf = useMemo(() => {
    const seg = Math.floor(SEG * SR), gap = Math.floor(GAP * SR), f = Math.floor(0.02 * SR);
    const a = new Float32Array(seg + gap);
    const s0 = Math.floor((EDIT - SEG / 2) * SR);
    for (let i = 0; i < seg; i++) a[i] = r.y[s0 + i] * Math.min(1, i / f, (seg - 1 - i) / f);
    const b = engine.ctx.createBuffer(1, a.length, SR);
    b.copyToChannel(a, 0);
    return b;
  }, [r]);

  useEffect(() => {
    if (!playing) return;
    // play 0.6 s either side of the edit
    const src0 = engine.ctx.createBufferSource();
    src0.buffer = loopBuf;
    src0.loop = loop;
    const g = engine.ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(0.9, engine.now, 0.004);
    src0.connect(g).connect(engine.input);
    src0.start(engine.now + 0.01);
    src0.onended = () => {
      g.disconnect();
      if (s.current === src0) setPlaying(false);
    };
    t0.current = engine.now + 0.01;
    s.current = src0;
    return () => {
      g.gain.setTargetAtTime(0, engine.now, 0.004);
      try {
        src0.stop(engine.now + 0.03);
      } catch {
        /* noop */
      }
    };
  }, [playing, loopBuf, loop]);
  useEffect(() => {
    const off = engine.onStopAll(() => setPlaying(false));
    return () => {
      off();
      safeStop(s.current);
    };
  }, []);

  // zoom canvas
  const [wrap, width] = useWidth<HTMLDivElement>(600);
  const cv = useRef<HTMLCanvasElement>(null);
  const H = 200;
  useRaf(() => {
    const c = cv.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.floor(width * dpr)) {
      c.width = Math.floor(width * dpr);
      c.height = H * dpr;
      c.style.width = `${width}px`;
      c.style.height = `${H}px`;
    }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, H);
    const span = Math.floor((zoom / 1000) * SR);
    const i0 = r.E - span, i1 = r.E + span;
    const X = (i: number) => ((i - i0) / (i1 - i0)) * width;
    const mid = H * 0.58, amp = H * 0.36;
    // grid + edit line
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.beginPath(); g.moveTo(0, mid); g.lineTo(width, mid); g.stroke();
    g.strokeStyle = '#ff3d8b';
    g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(X(r.E), 0); g.lineTo(X(r.E), H); g.stroke();
    g.setLineDash([]);
    if (mode !== 'none') {
      const fs = mode === 'xfade' ? r.E - r.L / 2 : r.E - r.L;
      const fe = mode === 'xfade' ? r.E + r.L / 2 : r.E + r.L;
      g.fillStyle = 'rgba(255,181,71,0.07)';
      g.fillRect(X(fs), 0, X(fe) - X(fs), H);
    }
    const step = Math.max(1, Math.floor((i1 - i0) / (width * 2)));
    const line = (f: (i: number) => number, color: string, lw: number, glow = 0) => {
      g.beginPath();
      for (let i = i0; i <= i1; i += step) {
        const y = mid - f(i) * amp * 2.6;
        i === i0 ? g.moveTo(X(i), y) : g.lineTo(X(i), y);
      }
      g.strokeStyle = color;
      g.lineWidth = lw;
      g.shadowColor = color;
      g.shadowBlur = glow;
      g.stroke();
      g.shadowBlur = 0;
    };
    line((i) => src.A[i] ?? 0, 'rgba(255,181,71,0.22)', 1);
    line((i) => src.B[i] ?? 0, 'rgba(53,224,255,0.22)', 1);
    line((i) => r.y[i] ?? 0, '#5dff9e', 2, 8);
    // fade curves (top strip)
    const fy = (v: number) => 8 + (1 - v) * (H * 0.18);
    const curveLine = (arr: Float32Array, color: string) => {
      g.beginPath();
      for (let i = i0; i <= i1; i += step) {
        const v = arr[i] ?? 0;
        i === i0 ? g.moveTo(X(i), fy(v)) : g.lineTo(X(i), fy(v));
      }
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.stroke();
    };
    curveLine(r.fa, '#ffb547');
    curveLine(r.fb, '#35e0ff');
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.font = '9px "JetBrains Mono", monospace';
    g.fillText(`±${zoom} ms around the edit`, 8, H - 8);
    g.fillStyle = '#ffb547';
    g.fillText('clip A', 8, 22);
    g.fillStyle = '#35e0ff';
    g.fillText('clip B', width - 44, 22);
  });

  // level-through-the-fade chart (uncorrelated vs correlated)
  const chart = useMemo(() => {
    const pts = 60;
    const unc: string[] = [], cor: string[] = [];
    for (let k = 0; k <= pts; k++) {
      const x = k / pts;
      const a = fadeIn(1 - x, curve), b = fadeIn(x, curve);
      const u = 20 * Math.log10(Math.max(1e-4, Math.sqrt(a * a + b * b)));
      const c = 20 * Math.log10(Math.max(1e-4, a + b));
      const Y = (db: number) => 40 - Math.max(-6, Math.min(6, db)) * 5.5;
      unc.push(`${(x * 200).toFixed(1)},${Y(u).toFixed(1)}`);
      cor.push(`${(x * 200).toFixed(1)},${Y(c).toFixed(1)}`);
    }
    const mid = (f: (a: number, b: number) => number) => 20 * Math.log10(Math.max(1e-4, f(fadeIn(0.5, curve), fadeIn(0.5, curve))));
    return { unc: unc.join(' '), cor: cor.join(' '), uMid: mid((a, b) => Math.sqrt(a * a + b * b)), cMid: mid((a, b) => a + b) };
  }, [curve]);

  const click = r.clickDb;
  let info: { t: string; tone: InsightTone };
  if (mode === 'none')
    info = snap
      ? { t: `Cut at zero crossings: the waveform no longer jumps, so the click is much smaller (${click.toFixed(1)} dB). But the waveform's slope still changes abruptly, and on real, dense audio you rarely find a clean match. That's why DAWs add tiny fades by default.`, tone: click > 6 ? 'warn' : 'good' }
      : { t: `Hard cut: the waveform jumps from one value to another in a single sample. That step is a broadband CLICK (${click.toFixed(1)} dB above the normal sample-to-sample motion). Zoom in to see it.`, tone: 'bad' };
  else if (ms < 1.5) info = { t: `A ${ms.toFixed(1)} ms fade is almost as abrupt as a hard cut. Try 3–10 ms for an invisible edit on most material.`, tone: 'warn' };
  else if (mode === 'butt' && ms > 25)
    info = { t: 'Butt-joined fades this long leave an audible DIP or gap in the sound. For a seamless join inside a sustained note, overlap the clips with a crossfade instead.', tone: 'warn' };
  else if (mode === 'xfade' && curve === 'linear' && ms > 60)
    info = { t: `Long linear (equal-gain) crossfade between DIFFERENT takes: the level sags ${chart.uMid.toFixed(1)} dB in the middle. Equal-power keeps uncorrelated material at constant loudness.`, tone: 'warn' };
  else if (mode === 'xfade' && curve === 'power')
    info = { t: `Equal-power crossfade: smooth and click-free, constant loudness for different takes (uncorrelated). Use equal-GAIN (linear) when both sides are the same, phase-aligned audio (e.g. a loop point), or equal-power will bump +${chart.cMid.toFixed(1)} dB.`, tone: 'good' };
  else info = { t: `Clean edit: the click detector reads ${click.toFixed(1)} dB, basically the sound of the notes themselves. This is how every comp seam should sound.`, tone: 'good' };

  return (
    <Panel title="Crossfade Clinic" accent="#ff3d8b" right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} label={playing ? 'Stop' : 'Play edit'} />}>
      <div className="flex flex-wrap gap-3 items-center mb-3">
        <Segmented options={[{ value: 'none', label: 'No fade' }, { value: 'butt', label: 'Fade out + in' }, { value: 'xfade', label: 'Crossfade' }]} value={mode} onChange={setMode} />
        {mode !== 'none' && (
          <Segmented size="sm" options={[{ value: 'linear', label: 'Linear (equal gain)' }, { value: 'power', label: 'Equal power' }, { value: 'scurve', label: 'S-curve' }]} value={curve} onChange={setCurve} />
        )}
        {mode === 'none' && <Toggle on={snap} onChange={setSnap} label="Snap to zero crossings" />}
      </div>
      <div ref={wrap} className="rounded-xl overflow-hidden bg-black/80 border border-line scanlines">
        <canvas ref={cv} className="block" />
      </div>
      <div className="grid md:grid-cols-2 gap-x-6 gap-y-2 mt-3">
        <Slider label="Fade length" value={ms} min={0.5} max={200} step={0.5} onChange={setMs} format={(v) => `${v.toFixed(1)} ms`} className={mode === 'none' ? 'opacity-40 pointer-events-none' : ''} />
        <Slider label="Zoom" value={zoom} min={2} max={250} step={1} onChange={setZoom} format={(v) => `±${v} ms`} />
      </div>
      <div className="grid md:grid-cols-[1fr_220px] gap-4 mt-3 items-start">
        <div className="space-y-2 min-w-0">
          <WaveformView buffer={buf} height={56} color="#5dff9e" regions={[{ from: (EDIT - 0.6) / LEN, to: (EDIT + 0.6) / LEN, color: '#ff3d8b', label: 'playback region' }]} playhead={playing ? () => (EDIT - SEG / 2 + Math.min(SEG, Math.max(0, engine.now - t0.current) % (SEG + GAP))) / LEN : undefined} />
          <div className="flex flex-wrap gap-3 items-center">
            <Readout label="Click detector" value={`${click.toFixed(1)} dB`} color={click > 8 ? '#ff4d5e' : click > 3 ? '#ffb547' : '#5dff9e'} />
            <Toggle on={loop} onChange={setLoop} label="Loop" />
          </div>
        </div>
        <div className="rounded-xl border border-line bg-black/60 p-2">
          <div className="text-[9px] uppercase tracking-[0.14em] text-faint font-semibold mb-1">Level through the crossfade</div>
          <svg viewBox="0 0 200 80" className="w-full">
            <line x1="0" y1="40" x2="200" y2="40" stroke="#fff" strokeOpacity="0.15" strokeDasharray="3 3" />
            <text x="2" y="37" fontSize="7" fill="#9096a6">0 dB</text>
            <polyline points={chart.unc} fill="none" stroke="#5dff9e" strokeWidth="2" />
            <polyline points={chart.cor} fill="none" stroke="#9b6bff" strokeWidth="2" />
          </svg>
          <div className="flex justify-between text-[9px] font-mono">
            <span className="text-green">different takes {chart.uMid >= 0 ? '+' : ''}{chart.uMid.toFixed(1)} dB</span>
            <span className="text-violet">same audio {chart.cMid >= 0 ? '+' : ''}{chart.cMid.toFixed(1)}</span>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <Insight tone={info.tone}>{info.t}</Insight>
      </div>
    </Panel>
  );
}

export default function CrossfadeClinic() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
