import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { makeNoiseBuffer } from '@/audio/sources';
import { getDemoSong } from '@/audio/demoSong';
import { Knob, Panel, PowerGate, PlayButton, Segmented, Spectrum, Toggle, Readout, Button, useRaf, useWidth, freqToX, fmt } from '@/design-system';
import { Insight, Label, Badge, useCanvas2d, safeDisconnect, safeStop, useStopAll, SPEED_OF_SOUND, makeGuitarLoop } from './lib';

type Mode = 'waves' | 'comb';
type Src = 'pink' | 'guitar' | 'band';

/** magnitude of 1 + p·g·e^{-jωτ} */
const combMag = (f: number, tau: number, g: number, pol: number) => {
  const w = 2 * Math.PI * f * tau;
  const re = 1 + pol * g * Math.cos(w);
  const im = -pol * g * Math.sin(w);
  return Math.sqrt(re * re + im * im);
};

function WavesMode() {
  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const osc = ctx.createOscillator();
    const a = ctx.createGain();
    const dl = ctx.createDelay(1);
    const pol = ctx.createGain();
    const b = ctx.createGain();
    const out = ctx.createGain();
    out.gain.value = 0;
    osc.connect(a).connect(out);
    osc.connect(dl).connect(pol).connect(b).connect(out);
    out.connect(engine.input);
    osc.start();
    return { osc, a, dl, pol, b, out };
  }, []);
  const [freq, setFreq] = useState(220);
  const [phase, setPhase] = useState(90);
  const [flip, setFlip] = useState(false);
  const [listen, setListen] = useState<'a' | 'b' | 'sum'>('sum');
  const [on, setOn] = useState(false);
  const [wins, setWins] = useState(0);
  const won = useRef(false);

  const tau = phase / 360 / freq;
  useEffect(() => { nodes.osc.frequency.setTargetAtTime(freq, engine.now, 0.01); }, [freq, nodes]);
  useEffect(() => { nodes.dl.delayTime.setTargetAtTime(tau, engine.now, 0.01); }, [tau, nodes]);
  useEffect(() => { nodes.pol.gain.setTargetAtTime(flip ? -1 : 1, engine.now, 0.005); }, [flip, nodes]);
  useEffect(() => {
    nodes.a.gain.setTargetAtTime(listen === 'b' ? 0 : 1, engine.now, 0.01);
    nodes.b.gain.setTargetAtTime(listen === 'a' ? 0 : 1, engine.now, 0.01);
  }, [listen, nodes]);
  useEffect(() => { nodes.out.gain.setTargetAtTime(on ? 0.1 : 0, engine.now, 0.02); }, [on, nodes]);
  useStopAll(() => setOn(false));
  useEffect(() => () => { safeStop(nodes.osc); safeDisconnect(nodes.osc, nodes.a, nodes.dl, nodes.pol, nodes.b, nodes.out); }, [nodes]);

  const effPhase = ((phase + (flip ? 180 : 0)) % 360 + 360) % 360;
  const sumAmp = Math.abs(2 * Math.cos((effPhase * Math.PI) / 360)); // |1 + e^{jφ}|
  const sumDb = sumAmp < 1e-4 ? -Infinity : 20 * Math.log10(sumAmp);
  const cancelled = sumDb < -30;
  useEffect(() => {
    if (cancelled && !won.current) { won.current = true; setWins((w) => w + 1); }
    if (!cancelled) won.current = false;
  }, [cancelled]);

  const [wrap, width] = useWidth<HTMLDivElement>(600);
  const H = 190;
  const ref = useCanvas2d(width, H);
  const t0 = useRef(0);
  useRaf((dt) => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, H);
    if (on) t0.current += dt * 0.3;
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.beginPath(); g.moveTo(0, H / 2); g.lineTo(width, H / 2); g.stroke();
    const sgn = flip ? -1 : 1;
    const ph = (phase * Math.PI) / 180;
    const amp = H / 5.2;
    const line = (fn: (t: number) => number, color: string, lw: number, scale = 1) => {
      g.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const t = (x / width) * 2 * 2 * Math.PI + t0.current;
        const y = H / 2 - fn(t) * amp * scale;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.lineWidth = lw; g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0;
    };
    line((t) => Math.sin(t), 'rgba(53,224,255,0.75)', 1.5);
    line((t) => sgn * Math.sin(t - ph), 'rgba(255,61,139,0.75)', 1.5);
    line((t) => Math.sin(t) + sgn * Math.sin(t - ph), cancelled ? '#5dff9e' : '#ffb547', 3);
    g.font = '600 10px Inter, sans-serif';
    g.fillStyle = '#35e0ff'; g.fillText('A', 8, 14);
    g.fillStyle = '#ff3d8b'; g.fillText('B', 22, 14);
    g.fillStyle = cancelled ? '#5dff9e' : '#ffb547'; g.fillText('A + B', 36, 14);
  });

  const delayMs = tau * 1000;
  let insight: string;
  if (cancelled) insight = `Silence! B is exactly 180° from A, so every push meets an equal pull. ${flip ? 'Polarity flip alone did it: that is what the Ø button does.' : `At ${fmt.hz(freq)} that only took a ${delayMs.toFixed(2)} ms delay.`}`;
  else if (sumDb > 5.5) insight = `In phase: the waves add up to +6 dB (double the amplitude). This is what two mics at the same distance do.`;
  else insight = `Offset ${effPhase.toFixed(0)}° → the sum is ${fmt.db(sumDb)} relative to one wave. ${effPhase > 90 && effPhase < 270 ? 'Partial cancellation: thin, weak.' : 'Mostly reinforcing.'} Delay = ${delayMs.toFixed(2)} ms at ${fmt.hz(freq)}.`;

  return (
    <div>
      <div className="grid md:grid-cols-[auto_1fr] gap-5 items-center">
        <div className="flex flex-wrap md:flex-col items-center gap-4 justify-center">
          <div className="flex gap-3">
            <Knob label="Phase offset" value={phase} min={0} max={360} step={1} onChange={setPhase} format={(v) => `${Math.round(v)}°`} defaultValue={90} size={84} color="#ff3d8b" />
            <Knob label="Frequency" value={freq} min={50} max={2000} scale="log" onChange={setFreq} format={fmt.hz} defaultValue={220} size={64} color="#35e0ff" />
          </div>
          <Toggle on={flip} onChange={setFlip} label="Ø Polarity B" color="var(--color-pink)" />
          <Segmented<'a' | 'b' | 'sum'> size="sm" value={listen} onChange={setListen} options={[{ value: 'a', label: 'A only' }, { value: 'b', label: 'B only' }, { value: 'sum', label: 'A + B' }]} />
          <PlayButton playing={on} onToggle={() => setOn(!on)} />
        </div>
        <div className="min-w-0 space-y-2">
          <div ref={wrap} className="rounded-xl bg-black/80 border border-line overflow-hidden scanlines">
            <canvas ref={ref} className="block" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Readout label="Sum level" value={fmt.db(sumDb)} color={cancelled ? 'var(--color-green)' : 'var(--color-amber)'} />
            <Readout label="Delay of B" value={`${delayMs.toFixed(2)} ms`} color="var(--color-pink)" />
            <Readout label="Path diff." value={`${(tau * SPEED_OF_SOUND * 100).toFixed(1)} cm`} color="var(--color-cyan)" />
            <div className="ml-auto self-center"><Badge color="#5dff9e">silences found {wins}</Badge></div>
          </div>
        </div>
      </div>
      <Insight tone={cancelled ? 'green' : 'amber'}>{insight} <span className="text-dim">Goal: make it silent two different ways (phase knob, then polarity).</span></Insight>
    </div>
  );
}

function CombMode() {
  const [src, setSrc] = useState<Src>('pink');
  const [d1, setD1] = useState(0.15);
  const [d2, setD2] = useState(0.6);
  const [mic2, setMic2] = useState(true);
  const [flip, setFlip] = useState(false);
  const [level2, setLevel2] = useState(0.85);
  const [on, setOn] = useState(false);
  const [loading, setLoading] = useState(false);

  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const input = ctx.createGain();
    const direct = ctx.createGain();
    const dl = ctx.createDelay(0.1);
    const pol = ctx.createGain();
    const g2 = ctx.createGain();
    const out = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 8192;
    out.gain.value = 0;
    input.connect(direct).connect(out);
    input.connect(dl).connect(pol).connect(g2).connect(out);
    out.connect(an).connect(engine.input);
    return { input, direct, dl, pol, g2, out, an, src: null as AudioBufferSourceNode | null };
  }, []);

  const tau = Math.max(0, d2 - d1) / SPEED_OF_SOUND;
  // inverse-square-ish: the far mic hears a quieter copy
  const g = mic2 ? Math.min(1, level2 * (d1 / Math.max(d1, d2)) * 2.2) : 0;

  useEffect(() => { nodes.dl.delayTime.setTargetAtTime(tau, engine.now, 0.01); }, [tau, nodes]);
  useEffect(() => { nodes.pol.gain.setTargetAtTime(flip ? -1 : 1, engine.now, 0.005); }, [flip, nodes]);
  useEffect(() => { nodes.g2.gain.setTargetAtTime(g, engine.now, 0.01); }, [g, nodes]);
  useEffect(() => { nodes.out.gain.setTargetAtTime(on ? (src === 'guitar' ? 0.45 : 0.35) : 0, engine.now, 0.03); }, [on, src, nodes]);

  useEffect(() => {
    if (!on) return;
    let cancelled = false;
    let s: AudioBufferSourceNode | null = null;
    (async () => {
      const ctx = engine.ctx;
      let buf: AudioBuffer;
      if (src === 'pink') buf = makeNoiseBuffer(ctx, 4, 'pink');
      else if (src === 'band') buf = makeGuitarLoop(ctx, 8);
      else {
        setLoading(true);
        const song = await getDemoSong();
        setLoading(false);
        buf = song.byId.gtrL.buffer;
      }
      if (cancelled) return;
      s = ctx.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      s.connect(nodes.input);
      s.start();
    })();
    return () => { cancelled = true; safeStop(s); safeDisconnect(s); };
  }, [on, src, nodes]);
  useStopAll(() => setOn(false));
  useEffect(() => () => safeDisconnect(nodes.input, nodes.direct, nodes.dl, nodes.pol, nodes.g2, nodes.out, nodes.an), [nodes]);

  const pol = flip ? -1 : 1;
  const firstNotch = tau > 0 ? (flip ? 0 : 1 / (2 * tau)) : 0;
  const spacing = tau > 0 ? 1 / tau : 0;
  const overlay = (gx: CanvasRenderingContext2D, w: number, h: number) => {
    if (!mic2 || tau <= 0) return;
    gx.strokeStyle = 'rgba(255,77,94,0.55)';
    gx.setLineDash([2, 3]);
    for (let k = 0; k < 400; k++) {
      const f = flip ? k / tau : (2 * k + 1) / (2 * tau);
      if (f < 20) continue;
      if (f > 20000) break;
      const x = freqToX(f, w);
      gx.beginPath(); gx.moveTo(x, 0); gx.lineTo(x, h); gx.stroke();
    }
    gx.setLineDash([]);
  };

  let insight: string;
  if (!mic2) insight = 'One mic only: a flat, honest spectrum. Now turn mic 2 back on and listen for the "flanged / hollow / phasey" tone.';
  else if (tau === 0) insight = flip ? 'Same distance, polarity flipped: almost total cancellation. The two mics fight each other at every frequency.' : 'Same distance: both mics arrive together and add up evenly. No comb.';
  else insight = `Mic 2 is ${((d2 - d1) * 100).toFixed(0)} cm farther → ${(tau * 1000).toFixed(2)} ms late. ${flip ? 'With polarity flipped the notches move to 0 Hz and every ' + fmt.hz(spacing) + ': the low end vanishes.' : `First notch at ${fmt.hz(firstNotch)}, then every ${fmt.hz(spacing)} after: a comb.`} ${firstNotch > 200 && firstNotch < 2000 && !flip ? 'That first notch is right in the guitar\'s body: thin and hollow.' : ''}`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <Segmented<Src> size="sm" value={src} onChange={setSrc} options={[{ value: 'pink', label: 'Pink noise' }, { value: 'band', label: 'Clean guitar' }, { value: 'guitar', label: 'Demo dist. guitar' }]} />
        <PlayButton playing={on} onToggle={() => setOn(!on)} />
        {loading && <span className="text-xs text-dim animate-pulse">rendering demo song…</span>}
      </div>
      {/* mic-distance diagram */}
      <MicDiagram d1={d1} d2={d2} mic2={mic2} />
      <div className="grid md:grid-cols-[auto_1fr] gap-5 items-center mt-3">
        <div className="flex flex-wrap md:flex-col gap-3 items-center justify-center">
          <div className="flex gap-2">
            <Knob label="Mic 1 dist." value={d1} min={0.03} max={1} onChange={setD1} format={(v) => `${Math.round(v * 100)} cm`} defaultValue={0.15} size={60} color="#35e0ff" />
            <Knob label="Mic 2 dist." value={d2} min={0.03} max={3} onChange={setD2} format={(v) => `${Math.round(v * 100)} cm`} defaultValue={0.6} size={60} color="#ff3d8b" />
            <Knob label="Mic 2 level" value={level2} min={0} max={1} onChange={setLevel2} format={fmt.pct} defaultValue={0.85} size={60} color="#ffb547" />
          </div>
          <div className="flex gap-4">
            <Toggle on={mic2} onChange={setMic2} label="Mic 2" color="var(--color-pink)" />
            <Toggle on={flip} onChange={setFlip} label="Ø Mic 2" color="var(--color-violet)" />
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            <Readout label="Delay" value={`${(tau * 1000).toFixed(2)} ms`} color="var(--color-pink)" />
            <Readout label="1st notch" value={mic2 && tau > 0 ? fmt.hz(firstNotch || spacing) : '-'} color="var(--color-red)" />
          </div>
        </div>
        <div className="min-w-0">
          <Spectrum
            analyser={nodes.an}
            height={200}
            minDb={-110}
            maxDb={-20}
            smoothing={0.85}
            curve={mic2 ? (f) => 20 * Math.log10(Math.max(1e-3, combMag(f, tau, g, pol) / (1 + g))) : undefined}
            curveRange={30}
            overlay={overlay}
          />
          <div className="text-[11px] text-faint mt-1">Amber curve = theoretical comb response. Red dashed lines = predicted notches.</div>
        </div>
      </div>
      <Insight tone="cyan">{insight}</Insight>
      <div className="flex flex-wrap gap-2 mt-3">
        <Label className="self-center mr-1">Try</Label>
        <Button size="sm" variant="subtle" onClick={() => { setD1(0.1); setD2(0.3); setFlip(false); setMic2(true); }}>Close + 20 cm back</Button>
        <Button size="sm" variant="subtle" onClick={() => { setD1(0.05); setD2(0.05); setFlip(true); setMic2(true); }}>Same spot, flipped</Button>
        <Button size="sm" variant="subtle" onClick={() => { setD1(0.1); setD2(0.4); setLevel2(0.35); setMic2(true); setFlip(false); }}>3:1 rule (quiet 2nd mic)</Button>
        <Button size="sm" variant="subtle" onClick={() => { setD1(0.2); setD2(0.2 + 0.343 * 0.003); setFlip(false); setMic2(true); }}>DI + amp (3 ms late)</Button>
      </div>
    </div>
  );
}

function MicDiagram({ d1, d2, mic2 }: { d1: number; d2: number; mic2: boolean }) {
  const max = 3.1;
  const x = (d: number) => 70 + (d / max) * 740;
  return (
    <svg viewBox="0 0 860 70" className="w-full h-auto rounded-xl bg-black/50 border border-line">
      <defs>
        <radialGradient id="ph-amp" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#ffb547" stopOpacity="0.7" /><stop offset="100%" stopColor="#ffb547" stopOpacity="0" /></radialGradient>
      </defs>
      {[1, 2, 3, 4, 5].map((k) => <circle key={k} cx={40} cy={35} r={k * 16} fill="none" stroke="#ffb547" strokeOpacity={0.18 / k} />)}
      <rect x={18} y={12} width={42} height={46} rx={5} fill="#1b1f2c" stroke="#ffb547" />
      <circle cx={39} cy={35} r={14} fill="url(#ph-amp)" stroke="#ffb547" strokeOpacity={0.6} />
      <text x={39} y={68} fill="#9096a6" fontSize={9} textAnchor="middle">AMP</text>
      <line x1={70} y1={35} x2={810} y2={35} stroke="#262c3c" strokeDasharray="3 4" />
      <g transform={`translate(${x(d1)},22)`}>
        <rect x={-6} y={0} width={12} height={26} rx={6} fill="#35e0ff" style={{ filter: 'drop-shadow(0 0 6px #35e0ff)' }} />
        <text y={-4} fill="#35e0ff" fontSize={10} textAnchor="middle">MIC 1</text>
      </g>
      {mic2 && (
        <g transform={`translate(${x(d2)},22)`}>
          <rect x={-6} y={0} width={12} height={26} rx={6} fill="#ff3d8b" style={{ filter: 'drop-shadow(0 0 6px #ff3d8b)' }} />
          <text y={-4} fill="#ff3d8b" fontSize={10} textAnchor="middle">MIC 2</text>
        </g>
      )}
    </svg>
  );
}

function Inner({ mode: m0 = 'waves' }: { mode?: Mode }) {
  const [mode, setMode] = useState<Mode>(m0);
  return (
    <Panel
      title="Phase Lab"
      accent="#ff3d8b"
      right={<Segmented<Mode> size="sm" value={mode} onChange={setMode} options={[{ value: 'waves', label: 'Two waves' }, { value: 'comb', label: 'Comb filter' }]} />}
    >
      {mode === 'waves' ? <WavesMode /> : <CombMode />}
    </Panel>
  );
}

export default function Phase(props: { mode?: Mode }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
