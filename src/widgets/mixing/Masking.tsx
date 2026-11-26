import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PowerGate, Segmented, Toggle, bandColor, fmt, freqToX, xToFreq, useRaf, useThrottledState, useWidth, BANDS } from '@/design-system';
import { useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, STEM_INFO, safeDisconnect, ramp, logFreqs, chainResponseDb, type DemoSong } from './lib';

type DipMode = 'off' | 'static' | 'dynamic';
const GTR = STEM_INFO.gtrL.color;
const VOX = '#35e0ff'; // vox drawn in cyan for contrast against orange guitars (legend says so)
const H = 230;
const MIN_DB = -100, MAX_DB = -20;

function bandPowerDb(d: Float32Array, sr: number, lo: number, hi: number) {
  const n = d.length;
  const i0 = Math.max(1, Math.floor((lo / (sr / 2)) * n));
  const i1 = Math.min(n - 1, Math.ceil((hi / (sr / 2)) * n));
  let p = 0;
  for (let i = i0; i <= i1; i++) p += Math.pow(10, d[i] / 10);
  return 10 * Math.log10(p / Math.max(1, i1 - i0 + 1) + 1e-20);
}

function Inner(props: { startMode?: DipMode }) {
  const song = useDemoSong();
  if (!song) return <SongLoading />;
  return <Main song={song} {...props} />;
}

function Main({ song, startMode = 'off' }: { song: DemoSong; startMode?: DipMode }) {
  const rig = useMultitrack(song);
  const { mt } = rig;
  const [mode, setMode] = useState<DipMode>(startMode);
  const [freq, setFreq] = useState(3000);
  const [depth, setDepth] = useState(-6);
  const [q, setQ] = useState(1.4);
  const [wide, setWide] = useState(false);
  const [band, setBand] = useState(false);
  const [clarity, setClarity] = useThrottledState(0, 150);
  const [duck, setDuck] = useThrottledState(0, 100);

  const [graph, setGraph] = useState<{ dipL: BiquadFilterNode; dipR: BiquadFilterNode; gtrAn: AnalyserNode; voxAn: AnalyserNode; dispose: () => void } | null>(null);
  useEffect(() => {
    const ctx = engine.ctx;
    const mkDip = () => {
      const f = ctx.createBiquadFilter();
      f.type = 'peaking';
      f.gain.value = 0;
      return f;
    };
    const dipL = mkDip(), dipR = mkDip();
    const gtrAn = ctx.createAnalyser();
    const voxAn = ctx.createAnalyser();
    gtrAn.fftSize = 4096;
    voxAn.fftSize = 4096;
    gtrAn.smoothingTimeConstant = 0.75;
    voxAn.smoothingTimeConstant = 0.75;
    const g = { dipL, dipR, gtrAn, voxAn, dispose: () => safeDisconnect(dipL, dipR, gtrAn, voxAn) };
    setGraph(g);
    return () => {
      g.dispose();
      setGraph(null);
    };
  }, []);

  // wire inserts + analyser taps
  useEffect(() => {
    if (!mt || !graph) return;
    const gl = mt.channels.find((c) => c.stem.id === 'gtrL')!;
    const gr = mt.channels.find((c) => c.stem.id === 'gtrR')!;
    const vx = mt.channels.find((c) => c.stem.id === 'vox')!;
    gl.setInsert(graph.dipL, graph.dipL);
    gr.setInsert(graph.dipR, graph.dipR);
    gl.analyser.connect(graph.gtrAn);
    gr.analyser.connect(graph.gtrAn);
    vx.analyser.connect(graph.voxAn);
    gl.setFaderDb(-3);
    gr.setFaderDb(-3);
    vx.setFaderDb(-9);
    return () => {
      [gl, gr].forEach((c) => {
        try { c.setInsert(null, null); } catch { /* noop */ }
        try { c.analyser.disconnect(graph.gtrAn); } catch { /* noop */ }
      });
      try { vx.analyser.disconnect(graph.voxAn); } catch { /* noop */ }
    };
  }, [mt, graph]);

  // which stems play + panning
  useEffect(() => {
    if (!mt) return;
    mt.channels.forEach((c) => {
      const core = c.stem.id === 'gtrL' || c.stem.id === 'gtrR' || c.stem.id === 'vox';
      c.muted = !core && !band;
      if (c.stem.id === 'gtrL') c.setPan(wide ? -0.9 : 0);
      if (c.stem.id === 'gtrR') c.setPan(wide ? 0.9 : 0);
      if (['kick', 'snare', 'hats', 'bass', 'keys'].includes(c.stem.id)) c.setFaderDb(c.stem.id === 'keys' ? -12 : -7);
    });
    mt.updateMuteSolo();
  }, [mt, wide, band]);

  // static dip params
  useEffect(() => {
    if (!graph) return;
    [graph.dipL, graph.dipR].forEach((f) => {
      ramp(f.frequency, freq);
      ramp(f.Q, q);
      if (mode !== 'dynamic') ramp(f.gain, mode === 'static' ? depth : 0, 0.03);
    });
  }, [graph, freq, q, depth, mode]);

  // envelope follower for the dynamic dip
  const env = useRef(0);
  const tbuf = useRef(new Float32Array(1024));
  const gData = useRef<Float32Array | null>(null);
  const vData = useRef<Float32Array | null>(null);
  const clar = useRef(0);
  const freqs = useRef(logFreqs(160)).current;
  const [wrap, width] = useWidth<HTMLDivElement>(640);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = width * dpr;
    c.height = H * dpr;
    c.style.width = `${width}px`;
    c.style.height = `${H}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [width]);

  useRaf((dt) => {
    if (!graph) return;
    const vx = mt?.channels.find((c) => c.stem.id === 'vox');
    // vox envelope (RMS of the post-fader vox)
    if (vx) {
      vx.analyser.getFloatTimeDomainData(tbuf.current);
      let s = 0;
      for (const v of tbuf.current) s += v * v;
      const rms = Math.sqrt(s / tbuf.current.length);
      const target = Math.min(1, rms / 0.08);
      const coef = target > env.current ? Math.min(1, dt * 40) : Math.min(1, dt * 6);
      env.current += (target - env.current) * coef;
      if (mode === 'dynamic') {
        const gdb = depth * env.current;
        [graph.dipL, graph.dipR].forEach((f) => f.gain.setTargetAtTime(gdb, engine.now, 0.02));
        setDuck(gdb);
      }
    }
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    const w = width;
    g.clearRect(0, 0, w, H);
    BANDS.forEach((b) => {
      const x0 = freqToX(b.lo, w), x1 = freqToX(b.hi, w);
      g.fillStyle = b.color + (b.id === 'presence' ? '1a' : '0a');
      g.fillRect(x0, 0, x1 - x0, H);
      g.fillStyle = b.color + '77';
      g.font = '600 9px Inter, sans-serif';
      g.fillText(b.name.toUpperCase(), x0 + 4, H - 6);
    });
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.font = '9px "JetBrains Mono", monospace';
    [100, 200, 500, 1000, 2000, 5000, 10000].forEach((f) => {
      const x = freqToX(f, w);
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillText(f >= 1000 ? `${f / 1000}k` : `${f}`, x + 3, 11);
    });
    const ga = graph.gtrAn, va = graph.voxAn;
    if (!gData.current) gData.current = new Float32Array(ga.frequencyBinCount);
    if (!vData.current) vData.current = new Float32Array(va.frequencyBinCount);
    ga.getFloatFrequencyData(gData.current);
    va.getFloatFrequencyData(vData.current);
    const sr = ga.context.sampleRate;
    const yOf = (v: number) => H - ((Math.max(MIN_DB, Math.min(MAX_DB, v)) - MIN_DB) / (MAX_DB - MIN_DB)) * H;
    const sample = (d: Float32Array, f: number) => {
      const bin = Math.min(d.length - 1, Math.round((f / (sr / 2)) * d.length));
      let v = d[bin];
      const span = Math.max(1, Math.round(bin * 0.03));
      for (let k = 1; k < span && bin + k < d.length; k++) v = Math.max(v, d[bin + k]);
      return v;
    };
    const cols = Math.floor(w / 3);
    const gy: number[] = [], vy: number[] = [];
    for (let i = 0; i <= cols; i++) {
      const f = xToFreq((i / cols) * w, w);
      gy.push(yOf(sample(gData.current, f)));
      vy.push(yOf(sample(vData.current, f)));
    }
    // masking zone: where both are strong and close
    for (let i = 0; i < cols; i++) {
      const x = (i / cols) * w;
      const top = Math.max(gy[i], vy[i]);
      if (gy[i] < H * 0.72 && vy[i] < H * 0.72 && Math.abs(gy[i] - vy[i]) < 22) {
        g.fillStyle = 'rgba(255,61,139,0.22)';
        g.fillRect(x, top, w / cols + 0.5, H - top);
      }
    }
    const fillLine = (ys: number[], col: string, alpha: number) => {
      g.beginPath();
      g.moveTo(0, H);
      ys.forEach((y, i) => g.lineTo((i / cols) * w, y));
      g.lineTo(w, H);
      g.closePath();
      g.globalAlpha = alpha;
      g.fillStyle = col;
      g.fill();
      g.globalAlpha = 1;
      g.beginPath();
      ys.forEach((y, i) => (i ? g.lineTo((i / cols) * w, y) : g.moveTo(0, y)));
      g.strokeStyle = col;
      g.lineWidth = 1.8;
      g.shadowColor = col;
      g.shadowBlur = 8;
      g.stroke();
      g.shadowBlur = 0;
    };
    fillLine(gy, GTR, 0.28);
    fillLine(vy, VOX, 0.18);
    // dip curve (top area)
    const resp = chainResponseDb([graph.dipL], freqs);
    g.beginPath();
    for (let i = 0; i < freqs.length; i++) {
      const x = freqToX(freqs[i], w);
      const y = 34 - (resp[i] / 12) * 22;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokeStyle = '#ffb547';
    g.lineWidth = 2;
    g.shadowColor = '#ffb547';
    g.shadowBlur = 10;
    g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,181,71,.6)';
    g.font = '600 9px Inter, sans-serif';
    g.fillText('GUITAR EQ', 6, 26);
    // clarity: vox minus guitars in 2–5 kHz
    const vb = bandPowerDb(vData.current, sr, 2000, 5000);
    const gb = bandPowerDb(gData.current, sr, 2000, 5000);
    if (vb > -95) {
      clar.current += (vb - gb - clar.current) * Math.min(1, dt * 3);
      setClarity(clar.current);
    }
  });

  const cl = Math.max(-15, Math.min(15, clarity));
  const clPct = ((cl + 15) / 30) * 100;
  const clColor = cl < -3 ? 'var(--color-red)' : cl < 3 ? 'var(--color-yellow)' : 'var(--color-green)';
  const verdict = cl < -3 ? 'Buried' : cl < 3 ? 'Fighting' : 'Clear';

  let insight: string;
  if (mode === 'off' && !wide) insight = 'Guitars and "vocal" are both centered and both full of 2–5 kHz. The pink zones show masking: same space, same frequencies. The vocal sounds smeared even though its fader is up. Try panning the guitars first, then carve.';
  else if (mode === 'off' && wide) insight = 'Panning the guitars wide is the cheapest fix there is: the vocal gets the center to itself. Now add a gentle dip in the guitars at the vocal’s presence to finish the job.';
  else if (mode === 'static' && Math.abs(depth) < 2) insight = 'The dip is barely there. 3–6 dB is a typical carve. Keep it broad (Q ≈ 1–2) so the guitars don’t sound hollow.';
  else if (mode === 'static' && (freq < 1800 || freq > 6000)) insight = `Dipping at ${fmt.hz(freq)} isn't where the vocal's presence lives. Sweep toward 2.5–4 kHz and watch the clarity meter.`;
  else if (mode === 'static') insight = `A ${Math.abs(depth).toFixed(1)} dB static dip at ${fmt.hz(freq)} in the guitars: the vocal steps forward without touching its fader. Soloed, the guitars lose a bit of bite. In the mix, nobody will notice. That's the trade.`;
  else insight = `Dynamic dip: the guitars only duck at ${fmt.hz(freq)} while the vocal is singing (now ${duck.toFixed(1)} dB). Between phrases they get their bite back. This is what TDR Nova's sidechain, Pro-Q's dynamic bands and Trackspacer do.`;

  return (
    <Panel title="Masking & Carving" accent={VOX}>
      <div className="space-y-3">
        <Transport rig={rig} />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Toggle on={wide} onChange={setWide} label="Pan guitars wide" />
          <Toggle on={band} onChange={setBand} label="Add the band" color="var(--color-violet)" />
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5" style={{ color: GTR }}><span className="w-3 h-1.5 rounded" style={{ background: GTR }} />Guitars</span>
            <span className="flex items-center gap-1.5" style={{ color: VOX }}><span className="w-3 h-1.5 rounded" style={{ background: VOX }} />Vocal</span>
            <span className="flex items-center gap-1.5 text-pink"><span className="w-3 h-1.5 rounded bg-pink/60" />Masking</span>
          </div>
        </div>
        <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line">
          <canvas ref={canvas} className="block" />
        </div>
        <div className="grid md:grid-cols-[1fr_260px] gap-4 items-center">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-black/30 p-3">
            <div>
              <Label className="mb-1">Guitar carve</Label>
              <Segmented<DipMode>
                size="sm"
                value={mode}
                onChange={setMode}
                options={[{ value: 'off', label: 'Off' }, { value: 'static', label: 'Static dip' }, { value: 'dynamic', label: 'Dynamic (vox-keyed)' }]}
              />
            </div>
            <Knob label="Freq" value={freq} min={500} max={10000} scale="log" onChange={(v) => setFreq(Math.round(v))} format={fmt.hz} color={bandColor(freq)} size={56} defaultValue={3000} />
            <Knob label={mode === 'dynamic' ? 'Max depth' : 'Depth'} value={depth} min={-12} max={0} step={0.5} onChange={setDepth} format={(v) => fmt.db(v)} color={bandColor(freq)} size={56} defaultValue={-6} />
            <Knob label="Q" value={q} min={0.5} max={6} scale="log" onChange={setQ} format={(v) => v.toFixed(2)} color={bandColor(freq)} size={56} defaultValue={1.4} />
          </div>
          <div className="rounded-xl border border-line bg-black/60 p-3 scanlines">
            <div className="flex justify-between items-baseline">
              <Label>Clarity meter · 2–5 kHz</Label>
              <span className="font-mono text-sm" style={{ color: clColor, textShadow: `0 0 10px ${clColor}` }}>{verdict}</span>
            </div>
            <div className="relative h-4 mt-2 rounded-full bg-black border border-line overflow-hidden">
              <div className="absolute inset-y-0 left-0 w-[40%] bg-red/15" />
              <div className="absolute inset-y-0 left-[40%] w-[20%] bg-yellow/10" />
              <div className="absolute inset-y-0 right-0 w-[40%] bg-green/10" />
              <div className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-150" style={{ width: `${clPct}%`, background: clColor, boxShadow: `0 0 12px ${clColor}`, opacity: 0.85 }} />
            </div>
            <div className="flex justify-between font-mono text-[9px] text-faint mt-1">
              <span>vox buried</span>
              <span>{`${cl > 0 ? '+' : ''}${cl.toFixed(1)} dB`}</span>
              <span>vox clear</span>
            </div>
          </div>
        </div>
      </div>
      <Insight color={mode === 'off' && !wide ? 'var(--color-pink)' : clColor}>{insight}</Insight>
    </Panel>
  );
}

export default function Masking(props: { startMode?: DipMode }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
