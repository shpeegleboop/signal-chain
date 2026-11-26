import { useEffect, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import type { Channel } from '@/audio/multitrack';
import { Knob, Panel, PowerGate, Readout, Segmented, Toggle, fmt, useRaf, useThrottledState, useWidth } from '@/design-system';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, makeIR, IR_INFO, STEM_IDS, STEM_INFO,
  safeDisconnect, analyserRmsDb, type IrType, type DemoStemId,
} from './lib';

const STATIC_MIX: Record<DemoStemId, { db: number; pan: number }> = {
  kick: { db: -3, pan: 0 },
  snare: { db: -4, pan: 0 },
  hats: { db: -12, pan: 0.35 },
  bass: { db: -6, pan: 0 },
  gtrL: { db: -9, pan: -0.85 },
  gtrR: { db: -9, pan: 0.85 },
  keys: { db: -14, pan: -0.25 },
  vox: { db: -3, pan: 0 },
};

const DEFAULT_SENDS: Record<DemoStemId, number> = {
  kick: -40, snare: -16, hats: -40, bass: -40, gtrL: -24, gtrR: -24, keys: -18, vox: -12,
};

const OFF = -40;

function useHiDpiCanvas(width: number, height: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = width * dpr;
    c.height = height * dpr;
    c.style.width = `${width}px`;
    c.style.height = `${height}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [width, height]);
  return ref;
}

interface Fx {
  sendBus: GainNode;
  pre: DelayNode;
  conv: ConvolverNode;
  hpf: BiquadFilterNode;
  lpf: BiquadFilterNode;
  duck: GainNode;
  ret: GainNode;
  retAn: AnalyserNode;
  dry: GainNode;
  sends: Partial<Record<DemoStemId, GainNode>>;
}

interface Particle { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number }

function Inner({ type: initialType = 'plate' }: { type?: IrType }) {
  const song = useDemoSong();
  const rig = useMultitrack(song);
  const { mt } = rig;
  const [fx, setFx] = useState<Fx | null>(null);

  const [type, setType] = useState<IrType>(initialType);
  const [decay, setDecay] = useState(IR_INFO[initialType].decay);
  const [preMs, setPreMs] = useState(25);
  const [damping, setDamping] = useState(6000);
  const [retHp, setRetHp] = useState(250);
  const [retLp, setRetLp] = useState(9000);
  const [retDb, setRetDb] = useState(0);
  const [wetOnly, setWetOnly] = useState(false);
  const [ducked, setDucked] = useState(false);
  const [sends, setSends] = useState<Record<DemoStemId, number>>(DEFAULT_SENDS);

  // Static mix
  useEffect(() => {
    if (!mt) return;
    mt.channels.forEach((ch) => {
      const m = STATIC_MIX[ch.stem.id as DemoStemId];
      if (!m) return;
      ch.setFaderDb(m.db);
      ch.setPan(m.pan);
    });
  }, [mt]);

  // Build the send/return
  useEffect(() => {
    if (!mt) return;
    const ctx = engine.ctx;
    const sendBus = ctx.createGain();
    const pre = ctx.createDelay(1);
    const conv = ctx.createConvolver();
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.Q.value = -3.01;
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.Q.value = -3.01;
    const duck = ctx.createGain();
    const ret = ctx.createGain();
    const retAn = ctx.createAnalyser();
    retAn.fftSize = 1024;
    sendBus.connect(pre).connect(conv).connect(hpf).connect(lpf).connect(duck).connect(ret).connect(retAn).connect(engine.input);
    const dry = ctx.createGain();
    mt.busAnalyser.disconnect();
    mt.busAnalyser.connect(dry).connect(engine.input);
    const sendNodes: Partial<Record<DemoStemId, GainNode>> = {};
    const owners: [Channel, GainNode][] = [];
    mt.channels.forEach((ch) => {
      const g = ch.addSend(sendBus);
      sendNodes[ch.stem.id as DemoStemId] = g;
      owners.push([ch, g]);
    });
    setFx({ sendBus, pre, conv, hpf, lpf, duck, ret, retAn, dry, sends: sendNodes });
    return () => {
      owners.forEach(([ch, g]) => {
        try {
          ch.gate.disconnect(g);
        } catch {
          /* noop */
        }
      });
      try {
        mt.busAnalyser.disconnect(dry);
      } catch {
        /* mt already disposed */
      }
      safeDisconnect(sendBus, pre, conv, hpf, lpf, duck, ret, retAn, dry, ...Object.values(sendNodes));
      setFx(null);
    };
  }, [mt]);

  // IR regeneration (debounced)
  useEffect(() => {
    if (!fx) return;
    const id = window.setTimeout(() => {
      fx.conv.buffer = makeIR(engine.ctx, type, decay, damping);
    }, 140);
    return () => window.clearTimeout(id);
  }, [fx, type, decay, damping]);

  useEffect(() => { fx?.pre.delayTime.setTargetAtTime(preMs / 1000, engine.now, 0.03); }, [fx, preMs]);
  useEffect(() => { fx?.hpf.frequency.setTargetAtTime(retHp, engine.now, 0.03); }, [fx, retHp]);
  useEffect(() => { fx?.lpf.frequency.setTargetAtTime(retLp, engine.now, 0.03); }, [fx, retLp]);
  useEffect(() => { fx?.ret.gain.setTargetAtTime(dbToGain(retDb), engine.now, 0.03); }, [fx, retDb]);
  useEffect(() => { fx?.dry.gain.setTargetAtTime(wetOnly ? 0 : 1, engine.now, 0.03); }, [fx, wetOnly]);
  useEffect(() => {
    if (!fx) return;
    STEM_IDS.forEach((id) => {
      const g = fx.sends[id];
      if (g) g.gain.setTargetAtTime(sends[id] <= OFF ? 0 : dbToGain(sends[id]), engine.now, 0.03);
    });
  }, [fx, sends]);
  useEffect(() => {
    if (!fx || ducked) return;
    fx.duck.gain.setTargetAtTime(1, engine.now, 0.1);
  }, [fx, ducked]);

  // Metering + ducking + visual
  const meter = useRef({ dry: -100, wet: -100, vox: -100, duckDb: 0 });
  const bufs = useRef({ a: new Float32Array(1024), b: new Float32Array(2048), c: new Float32Array(1024) });
  const [stats, setStats] = useThrottledState({ dry: -100, wet: -100, duckDb: 0 }, 180);
  const [wrap, width] = useWidth<HTMLDivElement>(560);
  const H = 210;
  const canvas = useHiDpiCanvas(width, H);
  const parts = useRef<Particle[]>([]);
  const color = IR_INFO[type].color;

  useRaf((dt) => {
    if (!fx || !mt) return;
    const wet = analyserRmsDb(fx.retAn, bufs.current.a);
    const dry = analyserRmsDb(mt.busAnalyser, bufs.current.b);
    const voxCh = mt.channels.find((c) => c.stem.id === 'vox');
    const vox = voxCh ? analyserRmsDb(voxCh.analyser, bufs.current.c) : -100;
    const m = meter.current;
    m.wet = wet; m.dry = dry; m.vox = vox;
    if (ducked) {
      const prev = m.duckDb;
      const depth = Math.max(0, Math.min(1, (vox + 42) / 24)) * 9; // up to 9 dB of ducking
      m.duckDb = depth;
      fx.duck.gain.setTargetAtTime(dbToGain(-depth), engine.now, depth > prev ? 0.03 : 0.25);
    } else m.duckDb = 0;
    setStats({ dry, wet, duckDb: m.duckDb });

    // ---- space visual ----
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    const W = width;
    g.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.52;
    const size = Math.log(decay / 0.2) / Math.log(8 / 0.2); // 0..1
    const back = 0.62 - size * 0.48; // back wall scale
    const fw = W * 0.47, fh = H * 0.46;
    const proj = (x: number, y: number, z: number) => {
      const s = 1 + (back - 1) * z;
      return [cx + x * fw * s, cy + y * fh * s] as const;
    };
    // floor glow
    const grd = g.createRadialGradient(cx, cy + fh * 0.4, 4, cx, cy + fh * 0.4, fw);
    grd.addColorStop(0, color + '22');
    grd.addColorStop(1, 'transparent');
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    // wireframe
    g.strokeStyle = color + '66';
    g.lineWidth = 1;
    const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    g.beginPath();
    corners.forEach(([x, y], i) => { const [px, py] = proj(x, y, 1); i ? g.lineTo(px, py) : g.moveTo(px, py); });
    g.closePath();
    g.stroke();
    corners.forEach(([x, y]) => {
      const [x0, y0] = proj(x, y, 0);
      const [x1, y1] = proj(x, y, 1);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    });
    g.strokeStyle = color + '22';
    for (let i = 1; i < 6; i++) {
      const z = i / 6;
      const [a0, b0] = proj(-1, 1, z);
      const [a1, b1] = proj(1, 1, z);
      g.beginPath(); g.moveTo(a0, b0); g.lineTo(a1, b1); g.stroke();
    }
    // particles (reflections)
    const wetLin = Math.pow(10, wet / 20);
    const emit = Math.min(10, Math.round(wetLin * 260 * (1 + Math.random())));
    const P = parts.current;
    for (let i = 0; i < emit && P.length < 380; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.9 + Math.random() * 1.3;
      P.push({ x: 0, y: 0.35, z: 0.05, vx: Math.cos(a) * sp, vy: (Math.random() - 0.7) * sp, vz: Math.random() * 1.6 + 0.2, age: 0 });
    }
    const life = decay;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.age += dt;
      if (p.age > life) { P.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt * (0.6 / (0.3 + size));
      if (p.x < -1 || p.x > 1) { p.vx *= -1; p.x = Math.max(-1, Math.min(1, p.x)); }
      if (p.y < -1 || p.y > 1) { p.vy *= -1; p.y = Math.max(-1, Math.min(1, p.y)); }
      if (p.z < 0 || p.z > 1) { p.vz *= -1; p.z = Math.max(0, Math.min(1, p.z)); }
      const alpha = type === 'gated' ? 0.85 : Math.exp((-6.91 * p.age) / Math.max(0.1, decay)) * 0.95;
      const [px, py] = proj(p.x, p.y, p.z);
      const r = 1.2 + (1 - p.z) * 1.6;
      g.globalAlpha = alpha;
      g.fillStyle = color;
      g.shadowColor = color;
      g.shadowBlur = 6;
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    g.shadowBlur = 0;
    // dry source
    const dryLin = Math.pow(10, dry / 20);
    const [sx, sy] = proj(0, 0.35, 0.05);
    const pr = 5 + Math.min(14, dryLin * 60);
    g.fillStyle = '#ffffff';
    g.shadowColor = '#ffe45c';
    g.shadowBlur = 18;
    g.beginPath(); g.arc(sx, sy, pr * 0.5, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0;
    // labels
    g.fillStyle = color;
    g.font = '600 10px Inter, sans-serif';
    g.fillText(`${IR_INFO[type].name.toUpperCase()} · RT60 ${decay.toFixed(1)} s`, 10, 16);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.font = '9px "JetBrains Mono", monospace';
    g.fillText(`pre-delay ${Math.round(preMs)} ms`, 10, 30);
    if (ducked && m.duckDb > 0.5) {
      g.fillStyle = '#35e0ff';
      g.fillText(`ducking −${m.duckDb.toFixed(1)} dB`, 10, 44);
    }
  });

  if (!song || !mt) return <SongLoading />;

  const wetRel = stats.wet - stats.dry;
  const tooMuch = !wetOnly && rig.playing && stats.wet > -70 && wetRel > -7;
  const lowSends = (['kick', 'bass'] as DemoStemId[]).filter((id) => sends[id] > -30);

  let insight: string;
  if (wetOnly) insight = `You're hearing only the reverb return, 100% wet, exactly what the return channel in a DAW holds. Notice how the ${retHp} Hz HPF and ${fmt.hz(retLp)} LPF shape the tail.`;
  else if (tooMuch) insight = `⚠ Too much reverb: the return is only ${Math.abs(wetRel).toFixed(0)} dB under the dry mix. Things will sound washed out and far away on every system. Pull sends down until you only miss the verb when you mute it.`;
  else if (lowSends.length) insight = `You're sending ${lowSends.map((s) => STEM_INFO[s].name).join(' & ')} into the reverb. Low-end in a reverb turns into mud and boom: most engineers keep kick and bass dry (or use a tiny room) and HPF the return.`;
  else if (type === 'gated') insight = 'Gated: a big burst chopped short. Push the snare send up to hear the 1980s; on a vocal it just sounds odd (which can be the point).';
  else if (retHp < 120) insight = `Return HPF is only at ${retHp} Hz: the tail carries low-mids that cloud the bass and guitars. Try 200–500 Hz and listen to the mix clear up while the space stays.`;
  else if (preMs >= 30) insight = `${Math.round(preMs)} ms pre-delay: the dry vocal's consonants land first, then the space blooms. Keeps it upfront AND big. Try a 1/64 or 1/32 note (≈ 39 / 78 ms at 96 BPM).`;
  else if (decay > 3.5) insight = `${decay.toFixed(1)} s of decay is huge for a 96 BPM song: tails overlap the next phrase. Great for ambient swells; on a busy mix, shorter + more pre-delay usually reads as "big" without the wash.`;
  else insight = `${IR_INFO[type].name}: ${IR_INFO[type].blurb} Mute the reverb (Wet send knobs to off) and back on: if you miss it, it's the right amount.`;

  return (
    <Panel title="Reverb Space Explorer" accent={color} right={<Segmented size="sm" value={type} onChange={(t) => { setType(t); setDecay(IR_INFO[t].decay); }} options={(Object.keys(IR_INFO) as IrType[]).map((t) => ({ value: t, label: IR_INFO[t].name }))} />}>
      <Transport rig={rig} />
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
        <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line min-w-0">
          <canvas ref={canvas} className="block" />
        </div>
        <div className="flex md:flex-col gap-2 flex-wrap">
          <Readout label="Dry mix" value={stats.dry > -90 ? `${stats.dry.toFixed(1)}` : '–'} color="var(--color-text)" />
          <Readout label="Return" value={stats.wet > -90 ? `${stats.wet.toFixed(1)}` : '–'} color={color} />
          <Readout label="Wet vs dry" value={stats.wet > -90 && stats.dry > -90 ? `${wetRel.toFixed(1)} dB` : '–'} color={tooMuch ? 'var(--color-red)' : 'var(--color-green)'} />
        </div>
      </div>

      <div className="mt-4">
        <Label className="mb-2">Return channel (reverb plugin 100% wet)</Label>
        <div className="flex flex-wrap gap-x-2 gap-y-3 justify-center md:justify-between">
          <Knob label="Pre-delay" value={preMs} min={0} max={200} step={1} onChange={setPreMs} format={fmt.ms} color={color} defaultValue={25} />
          <Knob label="Decay" value={decay} min={0.2} max={8} scale="log" onChange={setDecay} format={(v) => `${v.toFixed(2)} s`} color={color} defaultValue={IR_INFO[type].decay} />
          <Knob label="Damping" value={damping} min={800} max={16000} scale="log" onChange={setDamping} format={fmt.hz} color={color} defaultValue={6000} />
          <Knob label="Return HPF" value={retHp} min={20} max={1000} scale="log" onChange={(v) => setRetHp(Math.round(v))} format={fmt.hz} color="#22d3ee" defaultValue={250} />
          <Knob label="Return LPF" value={retLp} min={2000} max={20000} scale="log" onChange={setRetLp} format={fmt.hz} color="#fb923c" defaultValue={9000} />
          <Knob label="Return lvl" value={retDb} min={-24} max={6} step={0.5} onChange={setRetDb} format={(v) => fmt.db(v)} color={color} defaultValue={0} bipolar />
        </div>
        <div className="mt-3 flex flex-wrap gap-5">
          <Toggle on={wetOnly} onChange={setWetOnly} label="Listen: wet only" color={color} />
          <Toggle on={ducked} onChange={setDucked} label="Duck verb under vox" color="var(--color-cyan)" />
        </div>
      </div>

      <div className="mt-5">
        <Label className="mb-2">Send level per track (post-fader)</Label>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-y-3 justify-items-center">
          {STEM_IDS.map((id) => (
            <Knob
              key={id}
              label={STEM_INFO[id].name.replace('"', '').replace('"', '')}
              value={sends[id]}
              min={OFF}
              max={0}
              step={0.5}
              size={46}
              color={STEM_INFO[id].color}
              defaultValue={DEFAULT_SENDS[id]}
              onChange={(v) => setSends((s) => ({ ...s, [id]: v }))}
              format={(v) => (v <= OFF ? 'off' : `${v.toFixed(0)} dB`)}
            />
          ))}
        </div>
      </div>

      <Insight color={tooMuch ? 'var(--color-red)' : color}>{insight}</Insight>
    </Panel>
  );
}

export default function Reverb(props: { type?: IrType }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
