import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PowerGate, PlayButton, Segmented, Spectrum, Toggle, Readout, Button, useRaf, useWidth, freqToX, fmt } from '@/design-system';
import { Insight, Label, useCanvas2d, safeDisconnect, safeStop, useStopAll, makeGuitarLoop } from './lib';

/**
 * Decimator + bit-crusher worklet. Sample-and-hold at a reduced rate with NO anti-alias filter
 * (so aliasing is real and audible), then quantize to N bits with optional TPDF dither.
 */
const WORKLET_SRC = `
class SpCrusher extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'rate', defaultValue: 48000, minValue: 100, maxValue: 192000, automationRate: 'k-rate' },
      { name: 'bits', defaultValue: 24, minValue: 1, maxValue: 24, automationRate: 'k-rate' },
      { name: 'dither', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
    ];
  }
  constructor() { super(); this.phase = 1; this.held = 0; }
  process(inputs, outputs, params) {
    const inp = inputs[0], out = outputs[0];
    if (!out || !out[0]) return true;
    const step = Math.min(1, params.rate[0] / sampleRate);
    const bits = params.bits[0];
    const q = 2 / Math.pow(2, bits);
    const dith = params.dither[0] > 0.5;
    const src = inp && inp[0] ? inp[0] : null;
    const o = out[0];
    for (let i = 0; i < o.length; i++) {
      this.phase += step;
      if (this.phase >= 1) {
        this.phase -= 1;
        let x = src ? src[i] : 0;
        if (bits < 24) {
          if (dith) x += (Math.random() - Math.random()) * q;
          x = Math.round(x / q) * q;
        }
        this.held = x;
      }
      o[i] = this.held;
    }
    for (let c = 1; c < out.length; c++) out[c].set(o);
    return true;
  }
}
registerProcessor('sp-crusher', SpCrusher);
`;

const loaded = new WeakMap<BaseAudioContext, Promise<void>>();
function loadWorklet(ctx: AudioContext) {
  let p = loaded.get(ctx);
  if (!p) {
    const url = URL.createObjectURL(new Blob([WORKLET_SRC], { type: 'application/javascript' }));
    p = ctx.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
    loaded.set(ctx, p);
  }
  return p;
}

type Src = 'sine' | 'saw' | 'guitar';

const aliasOf = (f: number, R: number) => Math.abs(f - R * Math.round(f / R));

function Inner() {
  const [rate, setRate] = useState(8000);
  const [bits, setBits] = useState(16);
  const [dither, setDither] = useState(false);
  const [freq, setFreq] = useState(1000);
  const [src, setSrc] = useState<Src>('sine');
  const [on, setOn] = useState(false);
  const [bypass, setBypass] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [workletOk, setWorkletOk] = useState<boolean | null>(null);
  const [crusher, setCrusher] = useState<AudioWorkletNode | null>(null);

  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const input = ctx.createGain();
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    const out = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    out.gain.value = 0;
    input.connect(dry).connect(out);
    wet.connect(out);
    out.connect(an).connect(engine.input);
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0;
    osc.connect(oscGain).connect(input);
    osc.start();
    return { input, dry, wet, out, an, osc, oscGain };
  }, []);

  useEffect(() => {
    let node: AudioWorkletNode | null = null;
    let dead = false;
    loadWorklet(engine.ctx)
      .then(() => {
        if (dead) return;
        node = new AudioWorkletNode(engine.ctx, 'sp-crusher', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
        nodes.input.connect(node);
        node.connect(nodes.wet);
        setCrusher(node);
        setWorkletOk(true);
      })
      .catch(() => !dead && setWorkletOk(false));
    return () => {
      dead = true;
      if (node) { try { nodes.input.disconnect(node); } catch { /* noop */ } safeDisconnect(node); }
      setCrusher(null);
    };
  }, [nodes]);

  useEffect(() => {
    if (!crusher) return;
    const p = crusher.parameters;
    p.get('rate')?.setValueAtTime(rate, engine.now);
    p.get('bits')?.setValueAtTime(bits, engine.now);
    p.get('dither')?.setValueAtTime(dither ? 1 : 0, engine.now);
  }, [crusher, rate, bits, dither]);
  useEffect(() => {
    const useWet = !bypass && !!crusher;
    nodes.dry.gain.setTargetAtTime(useWet ? 0 : 1, engine.now, 0.01);
    nodes.wet.gain.setTargetAtTime(useWet ? 1 : 0, engine.now, 0.01);
  }, [bypass, crusher, nodes]);
  useEffect(() => { nodes.out.gain.setTargetAtTime(on ? 0.5 : 0, engine.now, 0.02); }, [on, nodes]);
  useEffect(() => { nodes.osc.type = src === 'saw' ? 'sawtooth' : 'sine'; }, [src, nodes]);
  useEffect(() => { if (!sweeping) nodes.osc.frequency.setTargetAtTime(freq, engine.now, 0.01); }, [freq, sweeping, nodes]);
  useEffect(() => { nodes.oscGain.gain.setTargetAtTime(src === 'guitar' ? 0 : src === 'saw' ? 0.18 : 0.3, engine.now, 0.02); }, [src, nodes]);

  // guitar loop source
  useEffect(() => {
    if (src !== 'guitar' || !on) return;
    const ctx = engine.ctx;
    const s = ctx.createBufferSource();
    s.buffer = makeGuitarLoop(ctx, 8, 7);
    s.loop = true;
    const g = ctx.createGain();
    g.gain.value = 0.8;
    s.connect(g).connect(nodes.input);
    s.start();
    return () => { safeStop(s); safeDisconnect(s, g); };
  }, [src, on, nodes]);

  // sweep 100 Hz → 20 kHz
  const sweepStart = useRef(0);
  const SWEEP = 10;
  const startSweep = () => {
    if (src === 'guitar') setSrc('sine');
    setOn(true);
    setSweeping(true);
    const now = engine.now;
    sweepStart.current = now;
    const f = nodes.osc.frequency;
    f.cancelScheduledValues(now);
    f.setValueAtTime(100, now);
    f.exponentialRampToValueAtTime(20000, now + SWEEP);
  };
  const stopSweep = () => {
    setSweeping(false);
    nodes.osc.frequency.cancelScheduledValues(engine.now);
  };
  useStopAll(() => { setOn(false); stopSweep(); });
  useEffect(() => () => {
    safeStop(nodes.osc);
    safeDisconnect(nodes.osc, nodes.oscGain, nodes.input, nodes.dry, nodes.wet, nodes.out, nodes.an);
  }, [nodes]);

  // ---------- stair-step canvas ----------
  const [wrap, width] = useWidth<HTMLDivElement>(600);
  const H = 210;
  const ref = useCanvas2d(width, H);
  const liveF = useRef(freq);
  useRaf(() => {
    if (sweeping) {
      const e = engine.now - sweepStart.current;
      if (e >= SWEEP) {
        setSweeping(false);
        setFreq(20000);
        liveF.current = 20000;
      } else {
        liveF.current = 100 * Math.pow(200, e / SWEEP);
        setFreqThrottled(liveF.current);
      }
    } else liveF.current = freq;
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, H);
    const f = liveF.current;
    const cycles = 3;
    const win = cycles / f; // seconds shown
    const mid = H / 2;
    const A = H / 2 - 16;
    // grid of quantization levels (only when few)
    const levels = Math.pow(2, bits);
    if (levels <= 64) {
      g.strokeStyle = 'rgba(155,107,255,0.12)';
      for (let k = 0; k <= levels; k++) {
        const y = mid - (-1 + (2 * k) / levels) * A;
        g.beginPath(); g.moveTo(0, y); g.lineTo(width, y); g.stroke();
      }
    }
    // analog wave
    g.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const t = (x / width) * win;
      const y = mid - Math.sin(2 * Math.PI * f * t) * 0.9 * A;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(53,224,255,0.55)'; g.stroke();
    // samples + stair step
    const q = 2 / levels;
    const Ts = 1 / rate;
    const nS = Math.floor(win / Ts);
    const quant = (v: number) => (bits >= 24 ? v : Math.round(v / q) * q);
    if (nS < 1500) {
      g.beginPath();
      let prevY = mid;
      for (let n = 0; n <= nS; n++) {
        const t = n * Ts;
        const x = (t / win) * width;
        const v = quant(Math.sin(2 * Math.PI * f * t) * 0.9);
        const y = mid - v * A;
        if (n === 0) g.moveTo(x, y);
        else { g.lineTo(x, prevY); g.lineTo(x, y); }
        prevY = y;
      }
      g.lineTo(width, prevY);
      g.lineWidth = 2; g.strokeStyle = '#ffb547'; g.shadowColor = '#ffb547'; g.shadowBlur = 8; g.stroke(); g.shadowBlur = 0;
      if (nS < 120) {
        for (let n = 0; n <= nS; n++) {
          const t = n * Ts;
          const x = (t / win) * width;
          const v = quant(Math.sin(2 * Math.PI * f * t) * 0.9);
          g.strokeStyle = 'rgba(255,181,71,0.35)';
          g.beginPath(); g.moveTo(x, mid); g.lineTo(x, mid - v * A); g.stroke();
          g.beginPath(); g.arc(x, mid - v * A, 3.2, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
        }
      }
    } else {
      g.fillStyle = 'rgba(255,181,71,0.7)';
      g.font = '11px Inter, sans-serif';
      g.fillText('(samples too dense to draw: thousands per cycle)', 10, H - 10);
    }
    // alias ghost
    if (f > rate / 2) {
      const fa = aliasOf(f, rate);
      // the alias has the same sample values; sign matters for its phase
      const k = Math.round(f / rate);
      const sgn = f - k * rate >= 0 ? 1 : -1;
      g.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const t = (x / width) * win;
        const y = mid - sgn * Math.sin(2 * Math.PI * fa * t) * 0.9 * A;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.setLineDash([6, 4]);
      g.lineWidth = 2; g.strokeStyle = '#ff3d8b'; g.shadowColor = '#ff3d8b'; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0;
      g.setLineDash([]);
      g.fillStyle = '#ff3d8b';
      g.font = '600 11px Inter, sans-serif';
      g.fillText(`ALIAS: the samples also fit a ${fmt.hz(fa)} wave`, 10, 16);
    }
    g.fillStyle = 'rgba(53,224,255,0.7)';
    g.font = '600 10px Inter, sans-serif';
    g.fillText(`analog ${fmt.hz(f)}`, width - 110, 16);
  });
  const [, setFreqThrottledState] = useState(0);
  const lastSet = useRef(0);
  function setFreqThrottled(v: number) {
    const n = performance.now();
    if (n - lastSet.current > 90) { lastSet.current = n; setFreqThrottledState(v); }
  }

  const fNow = sweeping ? liveF.current : freq;
  const nyq = rate / 2;
  const fa = aliasOf(fNow, rate);
  const dr = 6.02 * bits + 1.76;

  const overlay = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const x = freqToX(Math.min(20000, nyq), w);
    g.fillStyle = 'rgba(255,61,139,0.08)';
    g.fillRect(x, 0, w - x, h);
    g.strokeStyle = '#ff3d8b';
    g.setLineDash([4, 3]);
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ff3d8b';
    g.font = '600 10px Inter, sans-serif';
    g.fillText(`NYQUIST ${fmt.hz(nyq)}`, Math.min(x + 4, w - 100), 24);
  };

  let insight: string;
  if (src !== 'guitar' && fNow > nyq) insight = `Your ${fmt.hz(fNow)} tone is above Nyquist (${fmt.hz(nyq)}), so it folds back and comes out at ${fmt.hz(fa)}: a note that was never played. ${sweeping ? 'Listen: as the input goes UP, the alias swoops DOWN and back up.' : ''}`;
  else if (bits <= 6) insight = `${bits} bits = only ${Math.pow(2, bits)} levels and ~${dr.toFixed(0)} dB of dynamic range: that gritty fizz is quantization error. ${dither ? 'Dither turns it into smooth hiss instead of distortion.' : 'Turn on dither and listen to the grit become plain hiss.'}`;
  else if (rate < 16000) insight = `${fmt.hz(rate)} sample rate keeps only content below ${fmt.hz(nyq)}. That's telephone-quality bandwidth${src === 'guitar' ? ': the pick sparkle is gone and the highs alias into a metallic haze.' : '.'}`;
  else insight = `${fmt.hz(rate)} / ${bits}-bit: Nyquist at ${fmt.hz(nyq)}, ~${dr.toFixed(0)} dB theoretical dynamic range. ${rate >= 44100 && bits >= 16 ? 'Already beyond what your ears can tell apart from the analog wave.' : ''}`;

  return (
    <Panel
      title="Sample-Rate & Bit-Depth Crusher"
      accent="#9b6bff"
      right={<PlayButton playing={on} onToggle={() => { if (on) stopSweep(); setOn(!on); }} />}
    >
      {workletOk === false && <div className="mb-3 text-xs text-red">Your browser blocked the AudioWorklet, so audio processing is off. The visuals still work.</div>}
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <Segmented<Src> size="sm" value={src} onChange={(v) => { stopSweep(); setSrc(v); }} options={[{ value: 'sine', label: 'Sine' }, { value: 'saw', label: 'Saw' }, { value: 'guitar', label: 'Guitar' }]} />
        <Button size="sm" variant={sweeping ? 'ghost' : 'primary'} active={sweeping} onClick={() => (sweeping ? stopSweep() : startSweep())}>{sweeping ? 'Stop sweep' : 'Sweep 100 Hz → 20 kHz'}</Button>
        <Toggle on={bypass} onChange={setBypass} label="Bypass (hear original)" color="var(--color-cyan)" />
      </div>
      <div ref={wrap} className="rounded-xl bg-black/80 border border-line overflow-hidden scanlines">
        <canvas ref={ref} className="block" />
      </div>
      <div className="grid md:grid-cols-[auto_1fr] gap-5 mt-4 items-center">
        <div className="flex flex-wrap gap-3 justify-center items-end">
          <Knob label="Sample rate" value={rate} min={500} max={48000} scale="log" onChange={setRate} format={(v) => fmt.hz(v)} defaultValue={8000} size={78} color="#9b6bff" />
          <Knob label="Bit depth" value={bits} min={1} max={24} step={1} onChange={setBits} format={(v) => `${Math.round(v)} bit`} defaultValue={16} size={66} color="#ffb547" />
          <Knob label="Tone freq" value={fNow} min={50} max={20000} scale="log" onChange={(v) => { stopSweep(); setFreq(v); }} format={fmt.hz} defaultValue={1000} size={66} color="#35e0ff" disabled={src === 'guitar'} />
          <div className="flex flex-col gap-2 items-center">
            <Toggle on={dither} onChange={setDither} label="Dither" color="var(--color-violet)" />
          </div>
        </div>
        <div className="min-w-0">
          <Spectrum analyser={nodes.an} height={150} minDb={-120} maxDb={-10} overlay={overlay} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        <Readout label="Nyquist" value={fmt.hz(nyq)} color="#ff3d8b" />
        <Readout label="Levels" value={Math.pow(2, bits) >= 1e6 ? `${(Math.pow(2, bits) / 1e6).toFixed(1)} M` : Math.pow(2, bits).toLocaleString()} color="#ffb547" />
        <Readout label="Dyn. range" value={`${dr.toFixed(1)} dB`} color="#5dff9e" />
        {src !== 'guitar' && <Readout label="You hear" value={fNow > nyq ? fmt.hz(fa) : fmt.hz(fNow)} color={fNow > nyq ? '#ff3d8b' : '#35e0ff'} />}
      </div>
      <div className="flex flex-wrap gap-2 mt-3 items-center">
        <Label className="mr-1">Jump to</Label>
        <Button size="sm" variant="subtle" onClick={() => { setRate(44100); setBits(16); }}>CD 44.1k/16</Button>
        <Button size="sm" variant="subtle" onClick={() => { setRate(8000); setBits(8); }}>Telephone 8k/8</Button>
        <Button size="sm" variant="subtle" onClick={() => { setRate(11025); setBits(4); }}>Lo-fi crusher</Button>
        <Button size="sm" variant="subtle" onClick={() => { setRate(4000); setBits(16); setSrc('sine'); setFreq(3000); }}>Alias demo: 3 kHz @ 4k</Button>
      </div>
      <Insight tone="violet">{insight}</Insight>
    </Panel>
  );
}

export default function Sampling() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
