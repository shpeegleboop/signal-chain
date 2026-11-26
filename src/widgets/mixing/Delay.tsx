import { useEffect, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import type { Channel } from '@/audio/multitrack';
import { Button, Knob, Panel, PowerGate, Readout, Segmented, Toggle, fmt, useRaf, useThrottledState, useWidth } from '@/design-system';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, VOX_PHRASES, BEAT_SEC, SONG_BPM,
  safeDisconnect, analyserRmsDb, type DemoStemId,
} from './lib';

const STATIC_MIX: Record<DemoStemId, { db: number; pan: number }> = {
  kick: { db: -3, pan: 0 },
  snare: { db: -4, pan: 0 },
  hats: { db: -12, pan: 0.35 },
  bass: { db: -6, pan: 0 },
  gtrL: { db: -11, pan: -0.85 },
  gtrR: { db: -11, pan: 0.85 },
  keys: { db: -15, pan: -0.25 },
  vox: { db: -2, pan: 0 },
};

type NoteVal = 'q' | 'e' | 'ed' | 'et' | 's';
const NOTES: { id: NoteVal; label: string; factor: number; factorTxt: string }[] = [
  { id: 'q', label: '1/4', factor: 1, factorTxt: '× 1' },
  { id: 'e', label: '1/8', factor: 0.5, factorTxt: '× 0.5' },
  { id: 'ed', label: '1/8 dotted', factor: 0.75, factorTxt: '× 0.75' },
  { id: 'et', label: '1/8 triplet', factor: 1 / 3, factorTxt: '× ⅓' },
  { id: 's', label: '1/16', factor: 0.25, factorTxt: '× 0.25' },
];

type Preset = 'slapback' | 'quarter' | 'dotted';
type Mode = 'sync' | 'slap';

interface Net {
  input: GainNode;
  dL: DelayNode;
  dR: DelayNode;
  hpf: BiquadFilterNode;
  lpf: BiquadFilterNode;
  fb: GainNode;
  fb2: GainNode;
  ret: GainNode;
  retAn: AnalyserNode;
  send: GainNode;
  throwSend: GainNode;
}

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

function presetState(p: Preset) {
  if (p === 'slapback') return { mode: 'slap' as Mode, note: 'e' as NoteVal, fb: 0.08, hp: 200, lp: 5000, pp: false, send: -6 };
  if (p === 'quarter') return { mode: 'sync' as Mode, note: 'q' as NoteVal, fb: 0.3, hp: 300, lp: 4000, pp: false, send: -10 };
  return { mode: 'sync' as Mode, note: 'ed' as NoteVal, fb: 0.4, hp: 350, lp: 5000, pp: true, send: -10 };
}

/** Echo diagram: dry hit + repeats laid against the beat grid. */
function EchoDiagram({ timeMs, fb, pp, lpHz, sync }: { timeMs: number; fb: number; pp: boolean; lpHz: number; sync: boolean }) {
  const beatMs = BEAT_SEC * 1000;
  const span = Math.max(beatMs * 4, Math.min(beatMs * 8, timeMs * 9));
  const W = 600, Hh = 110, base = 92;
  const echoes: { x: number; h: number; side: 'L' | 'R' | 'C'; k: number }[] = [];
  let amp = 1;
  for (let k = 1; k < 40; k++) {
    const t = k * timeMs;
    if (t > span) break;
    if (k > 1) amp *= pp ? Math.sqrt(fb) : fb;
    if (amp < 0.01) break;
    echoes.push({ x: (t / span) * W, h: amp, side: pp ? (k % 2 ? 'L' : 'R') : 'C', k });
  }
  const beats = Math.floor(span / beatMs);
  const dark = Math.max(0, Math.min(1, Math.log(lpHz / 1500) / Math.log(20000 / 1500)));
  return (
    <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full h-auto block" preserveAspectRatio="none">
      <defs>
        <filter id="echo-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {Array.from({ length: beats * 4 + 1 }, (_, i) => {
        const x = ((i * beatMs) / 4 / span) * W;
        const isBeat = i % 4 === 0;
        return <line key={i} x1={x} x2={x} y1={8} y2={base} stroke={isBeat ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.05)'} strokeWidth={1} />;
      })}
      {Array.from({ length: beats + 1 }, (_, i) => (
        <text key={i} x={((i * beatMs) / span) * W + 3} y={104} fontSize={9} fill="rgba(255,255,255,.35)" fontFamily="JetBrains Mono, monospace">
          {i === 0 ? '0' : `beat ${i + 1}`}
        </text>
      ))}
      <line x1={0} x2={W} y1={base} y2={base} stroke="rgba(255,255,255,.15)" />
      <rect x={2} y={base - 78} width={7} height={78} rx={2} fill="#facc15" filter="url(#echo-glow)" />
      {echoes.map((e) => {
        const h = 78 * e.h;
        const col = e.side === 'L' ? '#ff3d8b' : e.side === 'R' ? '#35e0ff' : '#35e0ff';
        const op = Math.max(0.25, 1 - (1 - dark) * (e.k - 1) * 0.12);
        return (
          <g key={e.k} opacity={op}>
            <rect x={e.x - 3} y={base - h} width={6} height={h} rx={2} fill={col} filter="url(#echo-glow)" />
            {pp && e.k <= 6 && <text x={e.x - 3} y={base - h - 4} fontSize={9} fill={col} fontFamily="Inter">{e.side}</text>}
          </g>
        );
      })}
      {!sync && <text x={W - 6} y={18} textAnchor="end" fontSize={10} fill="rgba(255,181,71,.8)" fontFamily="Inter">free time (not tempo-synced)</text>}
    </svg>
  );
}

function Inner({ preset = 'dotted' }: { preset?: Preset }) {
  const song = useDemoSong();
  const rig = useMultitrack(song);
  const { mt } = rig;
  const init = presetState(preset);
  const [mode, setMode] = useState<Mode>(init.mode);
  const [note, setNote] = useState<NoteVal>(init.note);
  const [bpm, setBpm] = useState(SONG_BPM);
  const [slapMs, setSlapMs] = useState(110);
  const [fb, setFb] = useState(init.fb);
  const [hp, setHp] = useState(init.hp);
  const [lp, setLp] = useState(init.lp);
  const [pp, setPp] = useState(init.pp);
  const [sendDb, setSendDb] = useState(init.send);
  const [throwsOnly, setThrowsOnly] = useState(false);
  const [net, setNet] = useState<Net | null>(null);
  const taps = useRef<number[]>([]);
  const [tapFlash, setTapFlash] = useState(0);

  const applyPreset = (p: Preset) => {
    const s = presetState(p);
    setMode(s.mode); setNote(s.note); setFb(s.fb); setHp(s.hp); setLp(s.lp); setPp(s.pp); setSendDb(s.send); setBpm(SONG_BPM); setThrowsOnly(false);
  };

  const factor = NOTES.find((n) => n.id === note)!.factor;
  const quarterMs = 60000 / bpm;
  const timeMs = mode === 'slap' ? slapMs : quarterMs * factor;

  useEffect(() => {
    if (!mt) return;
    mt.channels.forEach((ch) => {
      const m = STATIC_MIX[ch.stem.id as DemoStemId];
      if (!m) return;
      ch.setFaderDb(m.db);
      ch.setPan(m.pan);
    });
  }, [mt]);

  // Delay network (rebuilt when switching ping-pong topology)
  useEffect(() => {
    if (!mt) return;
    const vox = mt.channels.find((c) => c.stem.id === 'vox');
    if (!vox) return;
    const ctx = engine.ctx;
    const input = ctx.createGain();
    input.channelCount = 1;
    input.channelCountMode = 'explicit';
    const dL = ctx.createDelay(2);
    const dR = ctx.createDelay(2);
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.Q.value = -3.01;
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.Q.value = -3.01;
    const fbG = ctx.createGain();
    const fb2 = ctx.createGain();
    fbG.gain.value = 0;
    fb2.gain.value = 0;
    const ret = ctx.createGain();
    const retAn = ctx.createAnalyser();
    retAn.fftSize = 1024;
    let merger: ChannelMergerNode | null = null;
    input.connect(dL);
    dL.connect(hpf).connect(lpf);
    if (!pp) {
      lpf.connect(fbG).connect(dL);
      lpf.connect(ret);
    } else {
      merger = ctx.createChannelMerger(2);
      lpf.connect(merger, 0, 0);
      lpf.connect(fbG).connect(dR);
      dR.connect(merger, 0, 1);
      dR.connect(fb2).connect(dL);
      merger.connect(ret);
    }
    ret.connect(retAn).connect(engine.input);
    const send = vox.addSend(input);
    const throwSend = vox.addSend(input);
    throwSend.gain.value = 0;
    const owner: Channel = vox;
    setNet({ input, dL, dR, hpf, lpf, fb: fbG, fb2, ret, retAn, send, throwSend });
    return () => {
      [send, throwSend].forEach((g) => {
        try {
          owner.gate.disconnect(g);
        } catch {
          /* noop */
        }
      });
      safeDisconnect(send, throwSend, input, dL, dR, hpf, lpf, fbG, fb2, ret, retAn, merger);
      setNet(null);
    };
  }, [mt, pp]);

  useEffect(() => {
    if (!net) return;
    const t = timeMs / 1000;
    net.dL.delayTime.setTargetAtTime(t, engine.now, 0.04);
    net.dR.delayTime.setTargetAtTime(t, engine.now, 0.04);
  }, [net, timeMs]);
  useEffect(() => {
    if (!net) return;
    const f = Math.min(0.88, fb);
    net.fb.gain.setTargetAtTime(pp ? Math.sqrt(f) : f, engine.now, 0.03);
    net.fb2.gain.setTargetAtTime(pp ? Math.sqrt(f) : 0, engine.now, 0.03);
  }, [net, fb, pp]);
  useEffect(() => { net?.hpf.frequency.setTargetAtTime(hp, engine.now, 0.03); }, [net, hp]);
  useEffect(() => { net?.lpf.frequency.setTargetAtTime(lp, engine.now, 0.03); }, [net, lp]);
  useEffect(() => {
    if (!net) return;
    const g = throwsOnly || sendDb <= -40 ? 0 : dbToGain(sendDb);
    net.send.gain.setTargetAtTime(g, engine.now, 0.03);
  }, [net, sendDb, throwsOnly]);

  // Throw scheduling
  const throwWin = useRef<{ at: number; end: number; bar: number } | null>(null);
  const [throwLabel, setThrowLabel] = useThrottledState<string>('', 120);
  const doThrow = () => {
    if (!net || !mt || !mt.playing) return;
    const pos = mt.position;
    const dur = mt.duration;
    let best = VOX_PHRASES[0];
    let dt = Infinity;
    VOX_PHRASES.forEach((p) => {
      let d = p.start - pos;
      if (d < 0.05) d += dur;
      if (d < dt) { dt = d; best = p; }
    });
    const at = engine.now + dt;
    const end = at + (best.end - best.start);
    const p = net.throwSend.gain;
    p.cancelScheduledValues(engine.now);
    p.setTargetAtTime(0, engine.now, 0.02);
    p.setTargetAtTime(dbToGain(-2), at - 0.01, 0.01);
    p.setTargetAtTime(0, end, 0.04);
    throwWin.current = { at, end, bar: best.bar + 1 };
  };

  useEffect(() => {
    const off = engine.onStopAll(() => {
      throwWin.current = null;
    });
    return () => {
      off();
    };
  }, []);

  // Trail visual
  const [wrap, width] = useWidth<HTMLDivElement>(560);
  const H = 96;
  const canvas = useHiDpiCanvas(width, H);
  const hist = useRef<{ dry: number[]; wet: number[] }>({ dry: [], wet: [] });
  const bufs = useRef({ a: new Float32Array(1024), b: new Float32Array(1024) });
  useRaf(() => {
    if (!net || !mt) return;
    const vox = mt.channels.find((c) => c.stem.id === 'vox');
    const dry = mt.playing && vox ? analyserRmsDb(vox.analyser, bufs.current.a) : -100;
    const wet = analyserRmsDb(net.retAn, bufs.current.b);
    const h = hist.current;
    const N = 240;
    h.dry.push(dry); h.wet.push(wet);
    if (h.dry.length > N) { h.dry.shift(); h.wet.shift(); }
    const tw = throwWin.current;
    if (tw) {
      if (engine.now > tw.end + 0.1) { throwWin.current = null; setThrowLabel(''); }
      else setThrowLabel(engine.now < tw.at ? `armed → bar ${tw.bar}` : `THROWING bar ${tw.bar}`);
    }
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, H);
    g.strokeStyle = 'rgba(255,255,255,.05)';
    for (let y = H / 4; y < H; y += H / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(width, y); g.stroke(); }
    const toY = (db: number) => H - Math.max(0, Math.min(1, (db + 60) / 54)) * (H - 6);
    const draw = (arr: number[], col: string, fill: boolean) => {
      g.beginPath();
      g.moveTo(0, H);
      arr.forEach((v, i) => g.lineTo((i / (N - 1)) * width, toY(v)));
      g.lineTo(((arr.length - 1) / (N - 1)) * width, H);
      g.closePath();
      if (fill) { g.globalAlpha = 0.25; g.fillStyle = col; g.fill(); g.globalAlpha = 1; }
      g.beginPath();
      arr.forEach((v, i) => (i ? g.lineTo((i / (N - 1)) * width, toY(v)) : g.moveTo(0, toY(v))));
      g.strokeStyle = col;
      g.lineWidth = 1.6;
      g.shadowColor = col;
      g.shadowBlur = 8;
      g.stroke();
      g.shadowBlur = 0;
    };
    draw(h.wet, '#35e0ff', true);
    draw(h.dry, '#facc15', false);
    g.font = '600 9px Inter, sans-serif';
    g.fillStyle = '#facc15';
    g.fillText('DRY VOX', 8, 12);
    g.fillStyle = '#35e0ff';
    g.fillText('ECHOES (RETURN)', 62, 12);
    if (tw && engine.now >= tw.at && engine.now <= tw.end) {
      g.fillStyle = 'rgba(255,61,139,.15)';
      g.fillRect(0, 0, width, H);
    }
  });

  const onTap = () => {
    const now = performance.now();
    const t = taps.current;
    if (t.length && now - t[t.length - 1] > 2000) t.length = 0;
    t.push(now);
    if (t.length > 6) t.shift();
    if (t.length >= 2) {
      const iv = (t[t.length - 1] - t[0]) / (t.length - 1);
      setBpm(Math.max(40, Math.min(240, Math.round((60000 / iv) * 10) / 10)));
    }
    setTapFlash((x) => x + 1);
  };

  if (!song || !mt) return <SongLoading />;

  const n = NOTES.find((x) => x.id === note)!;
  const outOfSync = mode === 'sync' && Math.abs(bpm - SONG_BPM) > 1;
  let insight: string;
  if (mode === 'slap') insight = `Slapback: a single quick echo at ${Math.round(slapMs)} ms with almost no feedback. No tempo sync needed: it thickens and "places" the voice. Elvis at Sun Records, rockabilly guitar, and modern indie vocals.`;
  else if (outOfSync) insight = `Your tapped tempo (${bpm.toFixed(1)} BPM) doesn't match the song (96 BPM): the echoes drift against the groove and smear the rhythm. Tap along with the snare, or hit "Song tempo".`;
  else if (throwsOnly) insight = 'Throws only: the delay send is closed except when you hit Throw. That is how pros keep a verse dry and tight and still get the big echo on the last word of a line. In a DAW you automate the send for that one word.';
  else if (fb > 0.6) insight = `Feedback ${Math.round(fb * 100)}%: the repeats pile up into a wash. Great for a throw or a breakdown; under a busy verse it smears. ${lp < 4000 ? 'Your LPF darkens each repeat, like a tape echo, so they sit behind the vocal.' : 'Try pulling the LPF down so repeats get darker and stay out of the way.'}`;
  else if (note === 'ed') insight = `Dotted 1/8 = ${timeMs.toFixed(1)} ms. The echo lands between the 8th notes: play 8ths and the delay fills in the 16ths. The Edge built a career on this.${pp ? ' Ping-pong bounces the repeats L/R, widening the vocal without touching the dry signal.' : ''}`;
  else if (note === 'et') insight = `1/8 triplet = ${timeMs.toFixed(1)} ms: a swung, rolling feel against straight 8ths. Good for adding bounce.`;
  else insight = `${n.label} note at ${bpm.toFixed(0)} BPM = ${timeMs.toFixed(1)} ms. Tempo-synced repeats lock to the grid (see the bars land on the beat lines) so they groove instead of cluttering. Filtered repeats (HPF ${hp} Hz / LPF ${fmt.hz(lp)}) stay out of the vocal's way.`;

  return (
    <Panel
      title="Delay Lab · Tap Tempo"
      accent="var(--color-cyan)"
      right={
        <Segmented<Preset | 'custom'>
          size="sm"
          value="custom"
          onChange={(v) => v !== 'custom' && applyPreset(v)}
          options={[{ value: 'slapback', label: 'Slapback' }, { value: 'quarter', label: '1/4 vocal' }, { value: 'dotted', label: 'Dotted 8th' }]}
        />
      }
    >
      <Transport rig={rig} />

      <div className="mt-4 grid gap-4 md:grid-cols-[auto_1fr] items-start">
        <div className="flex flex-col items-center gap-2">
          <button
            key={tapFlash}
            type="button"
            onClick={onTap}
            className="w-28 h-28 rounded-full border-2 border-cyan/70 bg-panel flex flex-col items-center justify-center select-none transition-transform active:scale-95 shadow-[0_0_24px_rgba(53,224,255,.35)] hover:shadow-[0_0_40px_rgba(53,224,255,.6)] rise-in"
            aria-label="Tap tempo"
          >
            <span className="text-[10px] uppercase tracking-[0.2em] text-cyan font-bold">Tap</span>
            <span className="font-mono text-2xl text-text tabular-nums" style={{ textShadow: '0 0 12px #35e0ff' }}>{bpm.toFixed(1)}</span>
            <span className="text-[9px] text-dim">BPM</span>
          </button>
          <div className="flex gap-1">
            <Button size="sm" variant="subtle" onClick={() => setBpm((b) => Math.max(40, b - 1))}>−</Button>
            <Button size="sm" variant="ghost" onClick={() => setBpm(SONG_BPM)}>Song tempo</Button>
            <Button size="sm" variant="subtle" onClick={() => setBpm((b) => Math.min(240, b + 1))}>+</Button>
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Segmented<Mode> size="sm" value={mode} onChange={setMode} options={[{ value: 'sync', label: 'Tempo sync' }, { value: 'slap', label: 'Free (ms)' }]} />
            {mode === 'sync' && <Segmented<NoteVal> size="sm" value={note} onChange={setNote} options={NOTES.map((x) => ({ value: x.id, label: x.label }))} />}
          </div>
          <div className="rounded-xl bg-black/70 border border-line px-4 py-3 scanlines font-mono text-sm md:text-base flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {mode === 'sync' ? (
              <>
                <span className="text-dim">60,000 ÷</span>
                <span className="text-cyan">{bpm.toFixed(1)}</span>
                <span className="text-dim">=</span>
                <span className="text-text">{quarterMs.toFixed(1)} ms</span>
                <span className="text-dim">(1/4)</span>
                <span className="text-amber">{n.factorTxt}</span>
                <span className="text-dim">=</span>
                <span className="text-2xl text-amber" style={{ textShadow: '0 0 12px #ffb547' }}>{timeMs.toFixed(1)} ms</span>
              </>
            ) : (
              <>
                <span className="text-dim">Free time:</span>
                <span className="text-2xl text-amber" style={{ textShadow: '0 0 12px #ffb547' }}>{Math.round(slapMs)} ms</span>
                <span className="text-dim text-xs">(slapback lives at ~80–150 ms)</span>
              </>
            )}
          </div>
          <div className="mt-3 rounded-xl bg-black/70 border border-line p-2">
            <EchoDiagram timeMs={timeMs} fb={Math.min(0.88, fb)} pp={pp} lpHz={lp} sync={mode === 'sync'} />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-2 gap-y-3 justify-center md:justify-between">
        {mode === 'slap' && <Knob label="Time" value={slapMs} min={40} max={400} step={1} onChange={setSlapMs} format={fmt.ms} color="var(--color-amber)" defaultValue={110} />}
        <Knob label="Feedback" value={fb} min={0} max={0.85} onChange={setFb} format={fmt.pct} color="var(--color-cyan)" defaultValue={0.35} />
        <Knob label="Repeat HPF" value={hp} min={20} max={2000} scale="log" onChange={(v) => setHp(Math.round(v))} format={fmt.hz} color="#22d3ee" defaultValue={300} />
        <Knob label="Repeat LPF" value={lp} min={1000} max={20000} scale="log" onChange={setLp} format={fmt.hz} color="#fb923c" defaultValue={5000} />
        <Knob label="Vox send" value={sendDb} min={-40} max={0} step={0.5} onChange={setSendDb} format={(v) => (v <= -40 ? 'off' : `${v.toFixed(0)} dB`)} color="#facc15" defaultValue={-10} disabled={throwsOnly} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-5">
        <Toggle on={pp} onChange={setPp} label="Ping-pong" color="var(--color-pink)" />
        <Toggle on={throwsOnly} onChange={setThrowsOnly} label="Throws only" color="var(--color-pink)" />
        <Button variant={throwLabel ? 'primary' : 'ghost'} onClick={doThrow} disabled={!rig.playing} title="Send just the next vocal phrase into the delay">
          ✈ Throw next phrase
        </Button>
        {throwLabel && <span className="font-mono text-xs text-pink animate-pulse">{throwLabel}</span>}
      </div>

      <div className="mt-4">
        <Label className="mb-2">Echo trail (live)</Label>
        <div ref={wrap} className="rounded-xl overflow-hidden bg-black/80 border border-line min-w-0">
          <canvas ref={canvas} className="block" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Readout label="Delay time" value={`${timeMs.toFixed(1)} ms`} color="var(--color-amber)" />
        <Readout label="Repeats to −40 dB" value={fb > 0.01 ? Math.max(1, Math.ceil(Math.log(0.01) / Math.log(Math.min(0.88, fb))) + 1) : 1} color="var(--color-cyan)" />
        <Readout label="Tail length" value={fmt.ms(timeMs * (fb > 0.01 ? Math.max(1, Math.ceil(Math.log(0.01) / Math.log(Math.min(0.88, fb))) + 1) : 1))} color="var(--color-pink)" />
      </div>
      <Insight color={outOfSync ? 'var(--color-red)' : 'var(--color-cyan)'}>{insight}</Insight>
    </Panel>
  );
}

export default function Delay(props: { preset?: Preset }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
