import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { makeNoiseBuffer } from '@/audio/sources';
import { Panel, PowerGate, Button, Toggle, Readout, Scope, useRaf, useWidth, fmt } from '@/design-system';
import { Insight, Label, Badge, useCanvas2d, safeDisconnect, safeStop, useStopAll } from './lib';

interface Adsr { a: number; d: number; s: number; r: number }

const PRESETS: { id: string; name: string; env: Adsr; pick: boolean }[] = [
  { id: 'pluck', name: 'Pluck / picked string', env: { a: 0.002, d: 0.45, s: 0, r: 0.25 }, pick: true },
  { id: 'pad', name: 'Pad', env: { a: 1.2, d: 0.8, s: 0.7, r: 2.5 }, pick: false },
  { id: 'organ', name: 'Organ', env: { a: 0.006, d: 0.02, s: 1, r: 0.03 }, pick: false },
  { id: 'bowed', name: 'Bowed string', env: { a: 0.35, d: 0.3, s: 0.8, r: 0.5 }, pick: false },
  { id: 'swell', name: 'Volume-knob swell', env: { a: 1.6, d: 0.1, s: 1, r: 1.2 }, pick: false },
];

const STRINGS = [
  { n: 'E2', f: 82.41 }, { n: 'A2', f: 110 }, { n: 'D3', f: 146.83 }, { n: 'G3', f: 196 }, { n: 'B3', f: 246.94 }, { n: 'E4', f: 329.63 },
];

const LIM = { a: 2, d: 2, r: 4 };

function Inner() {
  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.detune.value = 7;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    lp.Q.value = 0.7;
    const vca = ctx.createGain();
    vca.gain.value = 0;
    const out = ctx.createGain();
    out.gain.value = 0.13;
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    const noiseBuf = makeNoiseBuffer(ctx, 0.2, 'white');
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2500;
    osc.connect(lp);
    osc2.connect(lp);
    lp.connect(vca).connect(out);
    hp.connect(out);
    out.connect(an).connect(engine.input);
    osc.start();
    osc2.start();
    return { osc, osc2, lp, vca, out, an, hp, noiseBuf };
  }, []);

  const [env, setEnv] = useState<Adsr>(PRESETS[0].env);
  const [pick, setPick] = useState(true);
  const envRef = useRef(env);
  envRef.current = env;
  const gate = useRef({ on: false, onAt: 0, offAt: -100, l0: 0, lOff: 0 });
  const [held, setHeld] = useState<string | null>(null);
  const [lvl, setLvl] = useState(0);
  const lastLvl = useRef(0);

  const levelAt = (t: number) => {
    const { a, d, s, r } = envRef.current;
    const gst = gate.current;
    if (gst.on) {
      const e = t - gst.onAt;
      if (e < a) return gst.l0 + (1 - gst.l0) * (e / a);
      return s + (1 - s) * Math.exp(-(e - a) / (d / 4));
    }
    return gst.lOff * Math.exp(-(t - gst.offAt) / (r / 4));
  };

  const noteOn = (freq: number, id: string) => {
    const ctx = engine.ctx;
    const now = ctx.currentTime;
    const cur = levelAt(now);
    const { a, d, s } = envRef.current;
    nodes.osc.frequency.setValueAtTime(freq, now);
    nodes.osc2.frequency.setValueAtTime(freq, now);
    const p = nodes.vca.gain;
    p.cancelScheduledValues(now);
    p.setValueAtTime(cur, now);
    p.linearRampToValueAtTime(1, now + a);
    p.setTargetAtTime(s, now + a, d / 4);
    gate.current = { on: true, onAt: now, offAt: -100, l0: cur, lOff: 0 };
    if (pick) {
      const n = ctx.createBufferSource();
      n.buffer = nodes.noiseBuf;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0, now);
      ng.gain.linearRampToValueAtTime(1.4, now + 0.001);
      ng.gain.setTargetAtTime(0, now + 0.001, 0.006);
      n.connect(ng).connect(nodes.hp);
      n.start(now);
      n.stop(now + 0.12);
      n.onended = () => safeDisconnect(n, ng);
    }
    setHeld(id);
  };
  const noteOff = () => {
    if (!gate.current.on) return;
    const now = engine.ctx.currentTime;
    const cur = levelAt(now);
    const p = nodes.vca.gain;
    p.cancelScheduledValues(now);
    p.setValueAtTime(cur, now);
    p.setTargetAtTime(0, now, envRef.current.r / 4);
    gate.current = { ...gate.current, on: false, offAt: now, lOff: cur };
    setHeld(null);
  };
  const playFor = (freq: number, secs: number) => {
    noteOn(freq, 'auto');
    window.setTimeout(noteOff, secs * 1000);
  };

  useStopAll(() => {
    const now = engine.now;
    nodes.vca.gain.cancelScheduledValues(now);
    nodes.vca.gain.setTargetAtTime(0, now, 0.02);
    gate.current = { on: false, onAt: 0, offAt: now, l0: 0, lOff: 0 };
    setHeld(null);
  });
  useEffect(() => () => {
    safeStop(nodes.osc, nodes.osc2);
    safeDisconnect(nodes.osc, nodes.osc2, nodes.lp, nodes.vca, nodes.out, nodes.an, nodes.hp);
  }, [nodes]);

  // keyboard: keys 1-6 play strings
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const i = ['1', '2', '3', '4', '5', '6'].indexOf(e.key);
      if (i >= 0) noteOn(STRINGS[i].f, STRINGS[i].n);
    };
    const up = (e: KeyboardEvent) => { if (['1', '2', '3', '4', '5', '6'].includes(e.key)) noteOff(); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  });

  // ---------- envelope editor ----------
  const [wrap, width] = useWidth<HTMLDivElement>(600);
  const H = 200;
  const ref = useCanvas2d(width, H);
  const pad = 14, top = 22, bottom = H - 22;
  const seg = (width - pad * 2) * 0.25;
  const hold = (width - pad * 2) * 0.18;
  const geo = (e: Adsr) => {
    const x0 = pad;
    const x1 = x0 + Math.sqrt(e.a / LIM.a) * seg;
    const x2 = x1 + Math.sqrt(e.d / LIM.d) * seg;
    const x3 = x2 + hold;
    const x4 = x3 + Math.sqrt(e.r / LIM.r) * seg;
    const ys = bottom - e.s * (bottom - top);
    return { x0, x1, x2, x3, x4, ys };
  };
  const drag = useRef<null | 'p1' | 'p2' | 'p4'>(null);
  const onDown = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const G = geo(env);
    const pts: [typeof drag.current, number, number][] = [['p1', G.x1, top], ['p2', G.x2, G.ys], ['p4', G.x4, bottom]];
    let best: typeof drag.current = null, bd = 1e9;
    pts.forEach(([id, px, py]) => { const dd = Math.hypot(px - x, py - y); if (dd < bd) { bd = dd; best = id; } });
    if (bd < 40) {
      drag.current = best;
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    }
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const G = geo(env);
    const toT = (dx: number, lim: number, min: number) => Math.max(min, Math.min(lim, Math.pow(Math.max(0, dx) / seg, 2) * lim));
    if (drag.current === 'p1') setEnv({ ...env, a: toT(x - G.x0, LIM.a, 0.001) });
    if (drag.current === 'p2') setEnv({ ...env, d: toT(x - G.x1, LIM.d, 0.005), s: Math.max(0, Math.min(1, (bottom - y) / (bottom - top))) });
    if (drag.current === 'p4') setEnv({ ...env, r: toT(x - G.x3, LIM.r, 0.005) });
  };
  const onUp = () => { drag.current = null; };

  useRaf(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, H);
    const G = geo(env);
    const regions: [number, number, string, string][] = [
      [G.x0, G.x1, '#ff3d8b', 'A'], [G.x1, G.x2, '#ffb547', 'D'], [G.x2, G.x3, '#5dff9e', 'S'], [G.x3, G.x4, '#35e0ff', 'R'],
    ];
    regions.forEach(([a, b, col, l]) => {
      g.fillStyle = col + '0f';
      g.fillRect(a, top - 8, Math.max(1, b - a), bottom - top + 16);
      g.fillStyle = col;
      g.font = '700 11px "Space Grotesk", sans-serif';
      g.fillText(l, a + Math.max(2, (b - a) / 2 - 3), H - 6);
    });
    // curve
    const pts: [number, number][] = [];
    const { a, d, s, r } = env;
    const N = 40;
    for (let i = 0; i <= N; i++) pts.push([G.x0 + (G.x1 - G.x0) * (i / N), bottom - (i / N) * (bottom - top)]);
    for (let i = 1; i <= N; i++) {
      const tt = (i / N) * d;
      const v = s + (1 - s) * Math.exp(-tt / (d / 4));
      pts.push([G.x1 + (G.x2 - G.x1) * (i / N), bottom - v * (bottom - top)]);
    }
    pts.push([G.x3, G.ys]);
    for (let i = 1; i <= N; i++) {
      const tt = (i / N) * r;
      const v = s * Math.exp(-tt / (r / 4));
      pts.push([G.x3 + (G.x4 - G.x3) * (i / N), bottom - v * (bottom - top)]);
    }
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineTo(G.x4, bottom);
    g.lineTo(G.x0, bottom);
    const grad = g.createLinearGradient(0, top, 0, bottom);
    grad.addColorStop(0, 'rgba(255,181,71,0.35)');
    grad.addColorStop(1, 'rgba(255,181,71,0)');
    g.fillStyle = grad;
    g.fill();
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineWidth = 2.5; g.strokeStyle = '#ffb547'; g.shadowColor = '#ffb547'; g.shadowBlur = 12; g.stroke(); g.shadowBlur = 0;
    // handles
    [[G.x1, top, '#ff3d8b'], [G.x2, G.ys, '#ffb547'], [G.x4, bottom, '#35e0ff']].forEach(([x, y, col]) => {
      g.beginPath(); g.arc(x as number, y as number, 7, 0, Math.PI * 2);
      g.fillStyle = '#0b0d13'; g.fill();
      g.lineWidth = 2.5; g.strokeStyle = col as string; g.shadowColor = col as string; g.shadowBlur = 12; g.stroke(); g.shadowBlur = 0;
    });
    // live level dot
    const now = engine.now;
    const L = Math.max(0, levelAt(now));
    const gst = gate.current;
    let x: number | null = null;
    if (gst.on) {
      const e = now - gst.onAt;
      x = e < a ? G.x0 + (G.x1 - G.x0) * (e / a) : Math.min(G.x3, G.x1 + (G.x2 - G.x1) * Math.min(1, (e - a) / d) + (e - a > d ? Math.min(hold, ((e - a - d) / 1.5) * hold) : 0));
    } else if (now - gst.offAt < r * 1.2) {
      x = G.x3 + (G.x4 - G.x3) * Math.min(1, (now - gst.offAt) / r);
    }
    if (x !== null && L > 0.002) {
      g.beginPath(); g.arc(x, bottom - L * (bottom - top), 5, 0, Math.PI * 2);
      g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0;
    }
    if (Math.abs(L - lastLvl.current) > 0.02) { lastLvl.current = L; setLvl(L); }
  });

  // ---------- mystery game ----------
  const [mystery, setMystery] = useState<string | null>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const playMystery = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!;
    envRef.current = p.env;
    setEnv(p.env);
    setPick(p.pick);
    window.setTimeout(() => playFor(110, Math.max(0.6, p.env.a + 0.5)), 30);
  };
  const startMystery = () => {
    const p = PRESETS[Math.floor(Math.random() * PRESETS.length)];
    setMystery(p.id);
    setGuess(null);
    playMystery(p.id);
  };
  const answer = (id: string) => {
    if (!mystery || guess) return;
    setGuess(id);
    setScore((s) => ({ right: s.right + (id === mystery ? 1 : 0), total: s.total + 1 }));
  };

  const hidden = !!mystery && !guess;
  const { a, d, s, r } = env;
  let insight: string;
  if (a < 0.01) insight = `Attack ${fmt.ms(a * 1000)}: a sharp transient. That instant jump is the "pick attack" your ear uses to locate and identify the sound. ${pick ? 'The pick-noise click on top is the actual pick scraping the string.' : ''}`;
  else if (a < 0.1) insight = `Attack ${fmt.ms(a * 1000)}: softened. Like playing with your thumb or a felt pick: less snap, smoother.`;
  else insight = `Attack ${fmt.ms(a * 1000)}: no transient at all, a swell. It's like rolling the volume knob up after picking (a "violining" technique), or a bowed string.`;
  insight += s === 0 ? ' Sustain 0: the note always dies away, like a real plucked string.' : s > 0.95 ? ' Full sustain: it stays at full level as long as you hold, like an organ.' : '';

  return (
    <Panel title="Envelope Lab · ADSR" accent="#ffb547">
      <div className="flex flex-wrap gap-2 mb-3 items-center">
        <Label className="mr-1">Presets</Label>
        {PRESETS.map((p) => (
          <Button key={p.id} size="sm" onClick={() => { setEnv(p.env); setPick(p.pick); }}>{p.name}</Button>
        ))}
      </div>
      <div ref={wrap} className="relative rounded-xl bg-black/80 border border-line overflow-hidden cursor-grab touch-none scanlines" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <canvas ref={ref} className="block" style={hidden ? { filter: 'blur(14px)', opacity: 0.4 } : undefined} />
        {hidden && <div className="absolute inset-0 flex items-center justify-center font-display text-amber glow-amber tracking-wide">Mystery envelope hidden: use your ears</div>}
      </div>
      <div className="text-[11px] text-faint mt-1">Drag the three handles: pink = attack time, amber = decay time + sustain level, cyan = release time.</div>
      <div className="flex flex-wrap gap-2 mt-3" style={hidden ? { visibility: 'hidden' } : undefined}>
        <Readout label="Attack" value={fmt.ms(a * 1000)} color="#ff3d8b" />
        <Readout label="Decay" value={fmt.ms(d * 1000)} color="#ffb547" />
        <Readout label="Sustain" value={s <= 0.001 ? '-∞ dB' : fmt.db(20 * Math.log10(s))} color="#5dff9e" />
        <Readout label="Release" value={fmt.ms(r * 1000)} color="#35e0ff" />
        <Readout label="Level now" value={fmt.pct(lvl)} color="#ffffff" />
      </div>
      <div className="grid md:grid-cols-[auto_1fr] gap-4 mt-4 items-center">
        <div>
          <Label className="mb-2">Hold a string (or keys 1–6)</Label>
          <div className="flex gap-1.5">
            {STRINGS.map((st) => (
              <button
                key={st.n}
                type="button"
                onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); noteOn(st.f, st.n); }}
                onPointerUp={noteOff}
                onPointerCancel={noteOff}
                className={`w-11 h-16 rounded-lg border font-mono text-xs font-semibold transition-all select-none touch-none ${held === st.n ? 'border-amber text-ink bg-amber shadow-[0_0_20px_rgba(255,181,71,.6)]' : 'border-line-2 bg-panel-2 text-text hover:border-amber/60'}`}
              >
                {st.n}
              </button>
            ))}
          </div>
          <div className="mt-3"><Toggle on={pick} onChange={setPick} label="Pick-noise transient" color="var(--color-pink)" /></div>
        </div>
        <div className="min-w-0"><Scope analyser={nodes.an} height={110} color="#ffb547" gain={3} label="Output" /></div>
      </div>
      <Insight>{hidden ? 'Listen to the mystery note: how fast does it start? Does it hold or die away? How long is the tail after release?' : insight}</Insight>
      <div className="mt-4 rounded-xl border border-amber/40 bg-amber/[0.05] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Label>Game · name that envelope</Label>
          <Badge color="#ffb547">{score.right}/{score.total}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={startMystery}>{mystery ? 'Next mystery' : 'Play a mystery note'}</Button>
          {mystery && <Button size="sm" variant="subtle" onClick={() => playMystery(mystery)}>Replay</Button>}
        </div>
        {mystery && (
          <div className="flex flex-wrap gap-2 mt-3">
            {PRESETS.map((p) => {
              const st = !guess ? '' : p.id === mystery ? 'border-green text-green bg-green/10' : p.id === guess ? 'border-red text-red bg-red/10' : 'opacity-50';
              return (
                <button key={p.id} type="button" onClick={() => answer(p.id)} className={`rounded-lg border border-line-2 px-3 py-1.5 text-xs font-semibold ${st}`}>
                  {p.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Panel>
  );
}

export default function Envelope() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
