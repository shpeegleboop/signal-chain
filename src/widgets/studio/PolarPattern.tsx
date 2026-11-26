import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { getDemoSong } from '@/audio/demoSong';
import { makeNoiseBuffer } from '@/audio/sources';
import { Panel, PowerGate, PlayButton, Segmented, Readout, LevelMeter, Toggle, useRaf, useWidth } from '@/design-system';
import { Insight, Label, Chip, useNodes } from './lib';

export type PatternId = 'omni' | 'cardioid' | 'supercardioid' | 'hypercardioid' | 'figure8';

/** First-order patterns: g(θ) = A + B·cos θ */
const PATTERNS: Record<PatternId, { name: string; A: number; B: number; color: string; note: string }> = {
  omni: { name: 'Omni', A: 1, B: 0, color: '#5dff9e', note: 'Equal pickup all around, no proximity effect. Natural, but hears the whole room.' },
  cardioid: { name: 'Cardioid', A: 0.5, B: 0.5, color: '#ffb547', note: 'The default. Null directly behind (180°). Point the back at the noise.' },
  supercardioid: { name: 'Supercardioid', A: 0.37, B: 0.63, color: '#ff3d8b', note: 'Tighter front, nulls near ±126°, a small rear lobe at 180°.' },
  hypercardioid: { name: 'Hypercardioid', A: 0.25, B: 0.75, color: '#9b6bff', note: 'Tightest first-order pattern, nulls at ±110°, bigger rear lobe.' },
  figure8: { name: 'Figure-8', A: 0, B: 1, color: '#35e0ff', note: 'Front and back equally (opposite polarity). Dead nulls at the sides (90°).' },
};

const gainAt = (p: PatternId, thetaRad: number) => {
  const { A, B } = PATTERNS[p];
  return A + B * Math.cos(thetaRad);
};
const toDb = (g: number) => (Math.abs(g) < 1e-4 ? -80 : 20 * Math.log10(Math.abs(g)));

interface Src { x: number; y: number } // in "meters", mic at (0,0) pointing toward -y (up on screen)

function Inner({ pattern: initial = 'cardioid' }: { pattern?: PatternId }) {
  const [pattern, setPattern] = useState<PatternId>(initial);
  const [singer, setSinger] = useState<Src>({ x: 0, y: -0.3 });
  const [noise, setNoise] = useState<Src>({ x: 0.15, y: 0.75 });
  const [noiseKind, setNoiseKind] = useState<'fridge' | 'amp'>('fridge');
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [solo, setSolo] = useState(false); // hear only the noise
  const [wrap, width] = useWidth<HTMLDivElement>(600);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<'singer' | 'noise' | null>(null);
  const t = useRef(0);

  const H = Math.min(440, Math.max(300, width * 0.72));
  const span = 1.0; // meters from center to edge of plot

  const nodes = useNodes(() => {
    const ctx = engine.ctx;
    const voxG = ctx.createGain();
    const noiseG = ctx.createGain();
    const fridgeG = ctx.createGain();
    const ampG = ctx.createGain();
    const sum = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    voxG.gain.value = 0;
    noiseG.gain.value = 0;
    fridgeG.gain.value = 1;
    ampG.gain.value = 0;
    // fridge: low hum + filtered noise
    const hum = ctx.createOscillator();
    hum.frequency.value = 120;
    const humG = ctx.createGain();
    humG.gain.value = 0.12;
    const hum2 = ctx.createOscillator();
    hum2.frequency.value = 240;
    const hum2G = ctx.createGain();
    hum2G.gain.value = 0.05;
    const nsrc = ctx.createBufferSource();
    nsrc.buffer = makeNoiseBuffer(ctx, 3, 'pink');
    nsrc.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    const nG = ctx.createGain();
    nG.gain.value = 0.5;
    hum.connect(humG).connect(fridgeG);
    hum2.connect(hum2G).connect(fridgeG);
    nsrc.connect(lp).connect(nG).connect(fridgeG);
    fridgeG.connect(noiseG);
    ampG.connect(noiseG);
    hum.start();
    hum2.start();
    nsrc.start();
    voxG.connect(sum);
    noiseG.connect(sum);
    sum.connect(an).connect(engine.input);
    return { voxG, noiseG, fridgeG, ampG, sum, an, hum, hum2, nsrc, srcs: [] as AudioBufferSourceNode[] };
  }, (n) => {
    n.srcs.forEach((s) => { try { s.stop(); } catch { /* */ } s.disconnect(); });
    [n.hum, n.hum2, n.nsrc].forEach((s) => { try { s.stop(); } catch { /* */ } s.disconnect(); });
    [n.voxG, n.noiseG, n.fridgeG, n.ampG, n.sum, n.an].forEach((x) => x.disconnect());
  });

  useEffect(() => engine.onStopAll(() => setPlaying(false)), []);

  // start/stop stems
  useEffect(() => {
    if (!nodes) return;
    let cancelled = false;
    const stopSrcs = () => {
      nodes.srcs.forEach((s) => { try { s.stop(); } catch { /* */ } s.disconnect(); });
      nodes.srcs = [];
    };
    if (!playing) { stopSrcs(); return; }
    setLoading(true);
    getDemoSong().then((song) => {
      if (cancelled) return;
      setLoading(false);
      stopSrcs();
      const when = engine.now + 0.05;
      const v = engine.ctx.createBufferSource();
      v.buffer = song.byId.vox.buffer;
      v.loop = true;
      v.connect(nodes.voxG);
      const g = engine.ctx.createBufferSource();
      g.buffer = song.byId.gtrL.buffer;
      g.loop = true;
      g.connect(nodes.ampG);
      v.start(when);
      g.start(when);
      nodes.srcs = [v, g];
    });
    return () => { cancelled = true; };
  }, [playing, nodes]);

  // geometry → levels
  const levels = useMemo(() => {
    const calc = (s: Src) => {
      const d = Math.max(0.05, Math.hypot(s.x, s.y));
      const theta = Math.atan2(s.x, -s.y); // 0 = on-axis (up)
      const pat = gainAt(pattern, theta);
      const patDb = toDb(pat);
      const distDb = 20 * Math.log10(0.3 / d); // relative to 30 cm
      return { d, theta, pat, patDb, distDb, total: Math.max(-80, patDb + distDb) };
    };
    return { s: calc(singer), n: calc(noise) };
  }, [singer, noise, pattern]);

  useEffect(() => {
    if (!nodes) return;
    const vg = playing && !solo ? 0.9 * dbToGain(Math.max(-60, levels.s.total)) : 0;
    const ng = playing ? 0.55 * dbToGain(Math.max(-60, levels.n.total + 6)) : 0;
    nodes.voxG.gain.setTargetAtTime(Math.min(1.2, vg), engine.now, 0.04);
    nodes.noiseG.gain.setTargetAtTime(Math.min(1.2, ng), engine.now, 0.04);
  }, [levels, playing, solo, nodes]);

  useEffect(() => {
    if (!nodes) return;
    nodes.fridgeG.gain.setTargetAtTime(noiseKind === 'fridge' ? 1 : 0, engine.now, 0.03);
    nodes.ampG.gain.setTargetAtTime(noiseKind === 'amp' ? 0.9 : 0, engine.now, 0.03);
  }, [noiseKind, nodes]);

  const toScreen = (s: Src) => {
    const R = H / 2 - 24;
    return { x: width / 2 + (s.x / span) * R, y: H / 2 + (s.y / span) * R };
  };
  const fromScreen = (x: number, y: number): Src => {
    const R = H / 2 - 24;
    let sx = ((x - width / 2) / R) * span;
    let sy = ((y - H / 2) / R) * span;
    const d = Math.hypot(sx, sy);
    if (d > span) { sx *= span / d; sy *= span / d; }
    return { x: sx, y: sy };
  };

  useRaf((dt) => {
    t.current += dt;
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(width * dpr) || c.height !== Math.round(H * dpr)) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(H * dpr);
      c.style.width = `${width}px`;
      c.style.height = `${H}px`;
    }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, H);
    const cx = width / 2, cy = H / 2, R = H / 2 - 24;
    // rings (dB scale for the pattern: 0 dB at R, -30 dB at center)
    g.lineWidth = 1;
    [0, -6, -12, -18, -24].forEach((db) => {
      const r = ((db + 30) / 30) * R;
      g.strokeStyle = db === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.06)';
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.3)';
      g.font = '9px "JetBrains Mono", monospace';
      g.fillText(`${db}`, cx + 3, cy - r + 10);
    });
    for (let a = 0; a < 360; a += 30) {
      const rad = (a * Math.PI) / 180;
      g.strokeStyle = 'rgba(255,255,255,0.05)';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(rad) * R, cy - Math.cos(rad) * R); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.fillText(`${a}°`, cx + Math.sin(rad) * (R + 12) - 9, cy - Math.cos(rad) * (R + 12) + 3);
    }
    // pattern
    const P = PATTERNS[pattern];
    const drawLobe = (positive: boolean, color: string) => {
      g.beginPath();
      let started = false;
      for (let i = 0; i <= 360; i++) {
        const th = (i * Math.PI) / 180;
        const v = gainAt(pattern, th);
        if ((v >= 0) !== positive) { started = false; continue; }
        const r = ((Math.max(-30, toDb(v)) + 30) / 30) * R;
        const x = cx + Math.sin(th) * r, y = cy - Math.cos(th) * r;
        if (!started) { g.moveTo(cx, cy); g.lineTo(x, y); started = true; } else g.lineTo(x, y);
      }
      g.closePath();
      g.fillStyle = color + '22';
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2.4;
      g.shadowColor = color;
      g.shadowBlur = 14;
      g.stroke();
      g.shadowBlur = 0;
    };
    drawLobe(true, P.color);
    if (P.A < P.B) drawLobe(false, '#ff4d5e');
    // source waves
    const srcDraw = (s: Src, color: string, emoji: string, lvl: number) => {
      const p = toScreen(s);
      for (let k = 0; k < 3; k++) {
        const ph = (t.current * 0.8 + k / 3) % 1;
        g.strokeStyle = color;
        g.globalAlpha = (1 - ph) * 0.35 * (playing ? 1 : 0.4);
        g.lineWidth = 1.5;
        g.beginPath(); g.arc(p.x, p.y, 10 + ph * 46, 0, Math.PI * 2); g.stroke();
      }
      g.globalAlpha = 1;
      // line to mic
      g.setLineDash([3, 5]);
      g.strokeStyle = color + '88';
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(cx, cy); g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.arc(p.x, p.y, 17, 0, Math.PI * 2);
      g.fillStyle = '#0b0d13';
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.shadowColor = color;
      g.shadowBlur = 12;
      g.stroke();
      g.shadowBlur = 0;
      g.font = '17px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(emoji, p.x, p.y + 1);
      g.font = '600 10px "JetBrains Mono", monospace';
      g.fillStyle = color;
      g.fillText(`${lvl <= -60 ? '-∞' : lvl.toFixed(1)} dB`, p.x, p.y + 29);
      g.textAlign = 'start';
      g.textBaseline = 'alphabetic';
    };
    srcDraw(noise, '#ff4d5e', noiseKind === 'fridge' ? '🧊' : '🔊', levels.n.total);
    srcDraw(singer, '#ffe45c', '🎤', levels.s.total);
    // mic capsule
    g.save();
    g.translate(cx, cy);
    g.fillStyle = '#1d2230';
    g.strokeStyle = '#ece8e1';
    g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(-6, -2, 12, 26, 4); g.fill(); g.stroke();
    g.beginPath(); g.arc(0, -6, 9, 0, Math.PI * 2); g.fillStyle = '#343b50'; g.fill(); g.stroke();
    g.fillStyle = P.color;
    g.beginPath(); g.moveTo(0, -26); g.lineTo(-5, -18); g.lineTo(5, -18); g.closePath(); g.fill();
    g.restore();
  });

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const ps = toScreen(singer), pn = toScreen(noise);
    const ds = Math.hypot(x - ps.x, y - ps.y), dn = Math.hypot(x - pn.x, y - pn.y);
    if (Math.min(ds, dn) > 34) return;
    drag.current = ds <= dn ? 'singer' : 'noise';
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const s = fromScreen(e.clientX - r.left, e.clientY - r.top);
    (drag.current === 'singer' ? setSinger : setNoise)(s);
  };
  const onUp = () => { drag.current = null; };

  const snr = levels.s.total - levels.n.total;
  const deg = (rad: number) => Math.round(Math.abs((rad * 180) / Math.PI));
  const goal = snr >= 25;

  let insight: string;
  if (Math.abs(levels.s.patDb) > 6) insight = `Your singer is ${deg(levels.s.theta)}° off-axis: the mic itself is turning them down ${(-levels.s.patDb).toFixed(1)} dB. Bring them back toward 0°.`;
  else if (levels.n.patDb <= -25) insight = `Noise is parked in a null at ${deg(levels.n.theta)}°: the ${PATTERNS[pattern].name.toLowerCase()} pattern rejects it by ${levels.n.patDb <= -60 ? 'basically everything' : `${(-levels.n.patDb).toFixed(0)} dB`}. This is free noise reduction, no plugin needed.`;
  else if (pattern === 'omni') insight = 'Omni rejects nothing. The only weapon left is distance: every time you double the distance to the noise, it drops about 6 dB.';
  else if (pattern === 'figure8' && Math.abs(levels.n.patDb) < 3) insight = 'Figure-8 hears the back as loud as the front. Rotate the noise to the SIDE (90°): that is where the null is.';
  else insight = `Noise rejection from the pattern alone: ${(-levels.n.patDb).toFixed(1)} dB at ${deg(levels.n.theta)}°. ${PATTERNS[pattern].note}`;

  return (
    <Panel
      title="Polar pattern lab"
      accent={PATTERNS[pattern].color}
      right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} label={loading ? 'Loading…' : undefined} />}
    >
      <div className="flex flex-wrap gap-3 items-center justify-between mb-3">
        <Segmented size="sm" value={pattern} onChange={setPattern} options={(Object.keys(PATTERNS) as PatternId[]).map((p) => ({ value: p, label: PATTERNS[p].name }))} />
        <div className="flex items-center gap-3 flex-wrap">
          <Segmented size="sm" value={noiseKind} onChange={setNoiseKind} options={[{ value: 'fridge', label: '🧊 Fridge' }, { value: 'amp', label: '🔊 Guitar amp' }]} />
          <Toggle on={solo} onChange={setSolo} label="Noise only" color="var(--color-red)" />
        </div>
      </div>
      <div className="grid md:grid-cols-[1fr_auto] gap-4">
        <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line scanlines">
          <canvas ref={canvas} className="block touch-none cursor-grab active:cursor-grabbing" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
          <div className="absolute left-3 top-2 text-[10px] uppercase tracking-[0.16em] text-faint font-semibold">Drag 🎤 and the noise · mic points up · rings in dB</div>
          {goal && <div className="absolute right-3 top-2"><Chip color="var(--color-green)">★ 25 dB+ isolation</Chip></div>}
        </div>
        <div className="flex md:flex-col gap-3 items-start flex-wrap">
          <Readout label="Singer" value={`${levels.s.total.toFixed(1)} dB`} color="var(--color-yellow)" />
          <Readout label="Noise" value={levels.n.total <= -60 ? '-∞ dB' : `${levels.n.total.toFixed(1)} dB`} color="var(--color-red)" />
          <Readout label="Singer − noise" value={`${snr > 60 ? '60+' : snr.toFixed(1)} dB`} color={goal ? 'var(--color-green)' : 'var(--color-amber)'} big />
          <div className="flex items-end gap-2">
            <LevelMeter analyser={nodes?.an ?? null} height={110} />
            <Label>Mic out</Label>
          </div>
        </div>
      </div>
      <div className="mt-3 grid sm:grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg border border-line bg-panel-2/50 px-3 py-2"><span className="text-dim">Pattern rejection at noise: </span><span className="font-mono text-red">{levels.n.patDb <= -60 ? '-∞' : levels.n.patDb.toFixed(1)} dB</span></div>
        <div className="rounded-lg border border-line bg-panel-2/50 px-3 py-2"><span className="text-dim">Distance effect at noise: </span><span className="font-mono text-cyan">{levels.n.distDb.toFixed(1)} dB</span></div>
        <div className="rounded-lg border border-line bg-panel-2/50 px-3 py-2"><span className="text-dim">Singer distance: </span><span className="font-mono text-yellow">{Math.round(levels.s.d * 100)} cm</span></div>
      </div>
      <Insight color={PATTERNS[pattern].color}>
        <span className="font-semibold">Challenge: get the singer 25 dB louder than the noise.</span> {insight}
      </Insight>
    </Panel>
  );
}

export default function PolarPattern(props: { pattern?: PatternId }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
