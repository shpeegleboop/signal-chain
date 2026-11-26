import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PowerGate, PlayButton, Button, Segmented, Spectrum, useRaf, useWidth, bandColor, fmt } from '@/design-system';
import { Insight, Label, Badge, useCanvas2d, safeDisconnect, safeStop, useStopAll } from './lib';

const N = 16;

type Preset = { id: string; name: string; amps: number[]; signs?: number[] };

const arr = (fn: (n: number) => number) => Array.from({ length: N }, (_, i) => Math.max(0, Math.min(1, fn(i + 1))));

const PRESETS: Preset[] = [
  { id: 'sine', name: 'Sine', amps: arr((n) => (n === 1 ? 1 : 0)) },
  { id: 'square', name: 'Square', amps: arr((n) => (n % 2 ? 1 / n : 0)) },
  { id: 'saw', name: 'Saw', amps: arr((n) => 1 / n) },
  { id: 'triangle', name: 'Triangle', amps: arr((n) => (n % 2 ? 1 / (n * n) : 0)), signs: arr(() => 1).map((_, i) => ((i / 2) % 2 === 1 ? -1 : 1)) },
  // string plucked 1/5 of the way along: harmonics 5, 10, 15 vanish (sin(nπ/5) = 0)
  { id: 'guitar', name: 'Guitar-ish', amps: arr((n) => Math.abs(Math.sin((n * Math.PI) / 5)) / Math.pow(n, 1.1) / Math.sin(Math.PI / 5)) },
  // closed cylindrical bore: odd harmonics dominate, even ones very weak
  { id: 'clarinet', name: 'Clarinet-ish', amps: arr((n) => (n % 2 ? Math.pow(0.8, (n - 1) / 2) : 0.04 / n)) },
  { id: 'organ', name: 'Organ (8′+4′+2′)', amps: arr((n) => (n === 1 ? 1 : n === 2 ? 0.8 : n === 4 ? 0.6 : n === 3 ? 0.3 : 0)) },
];

const normalize = (a: number[]) => {
  const m = Math.sqrt(a.reduce((s, v) => s + v * v, 0)) || 1;
  return a.map((v) => v / m);
};
/** cosine-similarity → 0..100 */
const similarity = (a: number[], b: number[]) => {
  const x = normalize(a), y = normalize(b);
  const dot = x.reduce((s, v, i) => s + v * y[i], 0);
  return Math.round(Math.max(0, dot) * 100);
};

function describe(amps: number[]) {
  const total = amps.reduce((s, v) => s + v * v, 0) || 1;
  const odd = amps.reduce((s, v, i) => s + ((i + 1) % 2 && i > 0 ? v * v : 0), 0);
  const even = amps.reduce((s, v, i) => s + ((i + 1) % 2 === 0 ? v * v : 0), 0);
  const high = amps.reduce((s, v, i) => s + (i >= 6 ? v * v : 0), 0) / total;
  const fund = (amps[0] * amps[0]) / total;
  if (fund > 0.97) return 'Almost pure fundamental: a sine. Clean, dull, "test tone".';
  const parts: string[] = [];
  if (odd > even * 3) parts.push('odd harmonics dominate → hollow, woody, clarinet/square-like');
  else if (even > odd * 1.5) parts.push('strong even harmonics (octaves and fifths above) → warm, full, "tube-like"');
  else parts.push('a mix of odd and even harmonics → rich and natural, like a string');
  if (high > 0.15) parts.push('lots of upper harmonics → bright, buzzy, cutting');
  else if (high < 0.02) parts.push('few upper harmonics → soft and mellow');
  if (fund < 0.2) parts.push('weak fundamental, yet you still hear the pitch: your brain fills in the "missing fundamental"');
  return parts.join('; ') + '.';
}

function Inner({ fundamental = 110, challenge = true }: { fundamental?: number; challenge?: boolean }) {
  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    amp.gain.value = 0;
    osc.connect(amp).connect(an).connect(engine.input);
    osc.start();
    return { osc, amp, an };
  }, []);
  const [amps, setAmps] = useState<number[]>(PRESETS[0].amps);
  const [signs, setSigns] = useState<number[] | undefined>(undefined);
  const [f0, setF0] = useState(fundamental);
  const [on, setOn] = useState(false);
  const [listen, setListen] = useState<'mine' | 'target'>('mine');
  const [target, setTarget] = useState<Preset | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [best, setBest] = useState(0);

  const playing = listen === 'target' && target ? target.amps : amps;
  const playingSigns = listen === 'target' && target ? target.signs : signs;

  useEffect(() => {
    const ctx = engine.ctx;
    const real = new Float32Array(N + 1);
    const imag = new Float32Array(N + 1);
    let any = false;
    playing.forEach((a, i) => {
      imag[i + 1] = a * (playingSigns?.[i] ?? 1);
      if (a > 0) any = true;
    });
    if (!any) imag[1] = 0.0001;
    nodes.osc.setPeriodicWave(ctx.createPeriodicWave(real, imag));
  }, [playing, playingSigns, nodes]);
  useEffect(() => { nodes.osc.frequency.setTargetAtTime(f0, engine.now, 0.01); }, [f0, nodes]);
  useEffect(() => { nodes.amp.gain.setTargetAtTime(on ? 0.2 : 0, engine.now, 0.02); }, [on, nodes]);
  useStopAll(() => setOn(false));
  useEffect(() => () => { safeStop(nodes.osc); safeDisconnect(nodes.osc, nodes.amp, nodes.an); }, [nodes]);

  // ---------- harmonic bar editor (drag to paint) ----------
  const [wrap, width] = useWidth<HTMLDivElement>(600);
  const H = 170;
  const barsRef = useCanvas2d(width, H);
  const painting = useRef(false);
  const paint = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const i = Math.max(0, Math.min(N - 1, Math.floor((x / r.width) * N)));
    const v = Math.max(0, Math.min(1, 1 - (y - 18) / (r.height - 36)));
    setAmps((a) => {
      const n = [...a];
      n[i] = v < 0.03 ? 0 : v;
      return n;
    });
    setListen('mine');
  };
  useRaf(() => {
    const c = barsRef.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, width, H);
    const bw = width / N;
    for (let i = 0; i < N; i++) {
      const f = f0 * (i + 1);
      const col = bandColor(f);
      const x = i * bw;
      const h = amps[i] * (H - 36);
      g.fillStyle = 'rgba(255,255,255,0.03)';
      g.fillRect(x + 3, 18, bw - 6, H - 36);
      if (target && revealed) {
        g.strokeStyle = 'rgba(255,255,255,0.55)';
        g.setLineDash([3, 3]);
        g.strokeRect(x + 3, H - 18 - target.amps[i] * (H - 36), bw - 6, target.amps[i] * (H - 36));
        g.setLineDash([]);
      }
      const grad = g.createLinearGradient(0, H - 18 - h, 0, H - 18);
      grad.addColorStop(0, col);
      grad.addColorStop(1, col + '33');
      g.fillStyle = grad;
      g.shadowColor = col;
      g.shadowBlur = amps[i] > 0 ? 12 : 0;
      g.fillRect(x + 4, H - 18 - h, bw - 8, h);
      g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.font = '600 10px "JetBrains Mono", monospace';
      g.textAlign = 'center';
      g.fillText(String(i + 1), x + bw / 2, 12);
      if (bw > 34) {
        g.fillStyle = 'rgba(255,255,255,0.3)';
        g.font = '9px "JetBrains Mono", monospace';
        g.fillText(f >= 1000 ? `${(f / 1000).toFixed(1)}k` : `${Math.round(f)}`, x + bw / 2, H - 5);
      }
    }
    g.textAlign = 'left';
  });

  // ---------- waveform preview (math, not analyser) ----------
  const [wrap2, w2] = useWidth<HTMLDivElement>(600);
  const WH = 120;
  const waveRef = useCanvas2d(w2, WH);
  const phase = useRef(0);
  useRaf((dt) => {
    const c = waveRef.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, w2, WH);
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.beginPath(); g.moveTo(0, WH / 2); g.lineTo(w2, WH / 2); g.stroke();
    if (on) phase.current += dt * 0.25;
    const draw = (a: number[], s: number[] | undefined, color: string, lw: number) => {
      const pts: number[] = [];
      let max = 0.0001;
      for (let x = 0; x <= w2; x += 2) {
        const t = (x / w2) * 2 + phase.current; // two cycles
        let v = 0;
        for (let i = 0; i < N; i++) if (a[i]) v += a[i] * (s?.[i] ?? 1) * Math.sin(2 * Math.PI * (i + 1) * t);
        pts.push(v);
        max = Math.max(max, Math.abs(v));
      }
      g.beginPath();
      pts.forEach((v, k) => {
        const y = WH / 2 - (v / max) * (WH / 2 - 8);
        k ? g.lineTo(k * 2, y) : g.moveTo(0, y);
      });
      g.lineWidth = lw;
      g.strokeStyle = color;
      g.shadowColor = color;
      g.shadowBlur = 10;
      g.stroke();
      g.shadowBlur = 0;
    };
    if (target && revealed) draw(target.amps, target.signs, 'rgba(255,255,255,0.35)', 1.2);
    draw(amps, signs, '#35e0ff', 2);
  });

  const loadPreset = (p: Preset) => {
    setAmps(p.amps);
    setSigns(p.signs);
    setListen('mine');
  };
  const newTarget = () => {
    const pool = PRESETS.filter((p) => p.id !== 'sine');
    const t = pool[Math.floor(Math.random() * pool.length)];
    setTarget(t);
    setRevealed(false);
    setAmps(PRESETS[0].amps);
    setSigns(undefined);
    setListen('target');
    setOn(true);
  };
  const score = target ? similarity(amps, target.amps) : 0;
  useEffect(() => { if (target && score > best) setBest(score); }, [score, target, best]);

  return (
    <Panel title="Harmonic Builder · additive synthesis" accent="#35e0ff" right={<PlayButton playing={on} onToggle={() => setOn(!on)} />}>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Label className="mr-1">Presets</Label>
        {PRESETS.map((p) => (
          <Button key={p.id} size="sm" variant="ghost" onClick={() => loadPreset(p)}>{p.name}</Button>
        ))}
        <Button size="sm" variant="subtle" onClick={() => { setAmps(arr(() => 0).map((_, i) => (i === 0 ? 1 : 0))); setSigns(undefined); }}>Clear</Button>
      </div>
      <div className="grid md:grid-cols-[1fr_auto] gap-4 items-start">
        <div className="min-w-0 space-y-3">
          <div
            ref={wrap}
            className="rounded-xl bg-black/80 border border-line overflow-hidden cursor-crosshair touch-none"
            onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); painting.current = true; paint(e); }}
            onPointerMove={(e) => painting.current && paint(e)}
            onPointerUp={() => (painting.current = false)}
            onPointerCancel={() => (painting.current = false)}
          >
            <canvas ref={barsRef} className="block" />
          </div>
          <div ref={wrap2} className="rounded-xl bg-black/80 border border-line overflow-hidden scanlines relative">
            <canvas ref={waveRef} className="block" />
            <div className="absolute left-3 top-2 text-[10px] uppercase tracking-[0.16em] text-faint font-semibold">Resulting waveform (2 cycles)</div>
          </div>
        </div>
        <div className="flex md:flex-col gap-4 items-center justify-center">
          <Knob label="Fundamental" value={f0} min={55} max={880} scale="log" onChange={setF0} format={fmt.hz} defaultValue={fundamental} size={76} color="#35e0ff" />
          <div className="text-center">
            <Label>Harmonic n</Label>
            <div className="font-mono text-xs text-dim mt-1">= n × {Math.round(f0)} Hz</div>
          </div>
        </div>
      </div>
      <div className="mt-3">
        <Spectrum analyser={nodes.an} height={110} minDb={-100} maxDb={-10} />
      </div>
      <Insight tone="cyan">
        {listen === 'target' ? 'You are hearing the TARGET. Switch to "Mine" and paint the bars until it sounds the same.' : describe(amps)}{' '}
        <span className="text-dim">Drag across the bars to paint a timbre. Each bar is a sine at a whole-number multiple of the fundamental.</span>
      </Insight>

      {challenge && (
        <div className="mt-4 rounded-xl border border-cyan/40 bg-cyan/[0.05] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <Label>Challenge · match the mystery timbre by ear</Label>
            <div className="flex gap-2">
              {target && <Badge color={score >= 90 ? '#5dff9e' : score >= 70 ? '#ffb547' : '#ff4d5e'}>match {score}%</Badge>}
              <Badge color="#35e0ff">best {best}%</Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Button variant="primary" size="sm" onClick={newTarget}>{target ? 'New mystery' : 'Start challenge'}</Button>
            {target && (
              <>
                <Segmented<'mine' | 'target'> size="sm" value={listen} onChange={(v) => { setListen(v); setOn(true); }} options={[{ value: 'mine', label: 'Mine' }, { value: 'target', label: 'Target' }]} />
                <Button size="sm" variant="subtle" onClick={() => setRevealed(!revealed)}>{revealed ? 'Hide ghost' : 'Show ghost (cheat)'}</Button>
              </>
            )}
          </div>
          {target && (
            <div className="mt-2 text-sm text-dim">
              {score >= 90 ? (
                <span className="text-green glow-green font-semibold">Match! That was "{target.name}". Score is spectral similarity (how closely your harmonic recipe lines up), so timbre = harmonic recipe, proven.</span>
              ) : (
                'Tip: first decide "odd only, or odd + even?", then shape how fast the harmonics fall off.'
              )}
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

export default function Harmonics(props: { fundamental?: number; challenge?: boolean }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
