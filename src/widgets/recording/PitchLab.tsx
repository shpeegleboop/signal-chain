import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Button, Knob, Panel, PlayButton, PowerGate, Readout, Segmented, Toggle, useRaf, useWidth } from '@/design-system';
import { CTRL_RATE, Insight, ScoreBadge, buildPitchCurve, midiName, safeStop, scheduleVox, useBest, type InsightTone, type VoxNote } from './lib';

/** A short sung phrase in A minor: [start s, dur s, midi, cents off] */
const PHRASE: [number, number, number, number][] = [
  [0.1, 0.55, 64, 4],
  [0.7, 0.55, 67, 38],
  [1.3, 0.9, 69, -6],
  [2.3, 0.45, 72, -47],
  [2.8, 0.45, 71, 8],
  [3.3, 1.0, 69, 56],
  [4.45, 0.5, 67, -24],
  [5.0, 1.2, 64, -3],
];
const TOTAL = 6.5;
const LO = 61, HI = 75; // visible MIDI range
const A_MINOR = [9, 11, 0, 2, 4, 5, 7]; // pitch classes

const baseNotes = (): VoxNote[] => PHRASE.map(([t, dur, midi, cents]) => ({ t, dur, midi, cents, vel: 0.85 }));

function nearestTarget(m: number, scale: boolean) {
  if (!scale) return Math.round(m);
  let best = Math.round(m), bd = 99;
  for (let c = Math.floor(m) - 2; c <= Math.ceil(m) + 2; c++) {
    if (!A_MINOR.includes(((c % 12) + 12) % 12)) continue;
    const d = Math.abs(c - m);
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best;
}

/** Output pitch curve. Manual = raw + per-note correction (smoothed). Auto = Auto-Tune style retune toward the nearest target. */
function process(raw: { pitch: Float32Array; idx: Int16Array }, corr: number[], mode: 'manual' | 'auto' | 'raw', retuneMs: number, scale: boolean) {
  const n = raw.pitch.length;
  const out = new Float32Array(n);
  if (mode === 'raw') return raw.pitch.slice();
  if (mode === 'manual') {
    let c = corr[raw.idx[0]] / 100;
    const a = 1 - Math.exp(-1 / (CTRL_RATE * 0.03));
    for (let i = 0; i < n; i++) {
      c += (corr[raw.idx[i]] / 100 - c) * a;
      out[i] = raw.pitch[i] + c;
    }
    return out;
  }
  // auto: correction signal tracks (target - input) with a time constant = retune speed
  const tau = retuneMs / 1000;
  const a = tau <= 0.0005 ? 1 : 1 - Math.exp(-1 / (CTRL_RATE * tau));
  let c = 0;
  for (let i = 0; i < n; i++) {
    const target = nearestTarget(raw.pitch[i], scale);
    c += (target - raw.pitch[i] - c) * a;
    out[i] = raw.pitch[i] + c;
  }
  return out;
}

function Inner() {
  const notes = useMemo(baseNotes, []);
  const raw = useMemo(() => buildPitchCurve(notes, TOTAL, { vibDepth: 30, seed: 11 }), [notes]);
  const [corr, setCorr] = useState<number[]>(() => notes.map(() => 0));
  const [mode, setMode] = useState<'manual' | 'auto' | 'raw'>('manual');
  const [retune, setRetune] = useState(50);
  const [scale, setScale] = useState(true);
  const [snap, setSnap] = useState(false);
  const [sel, setSel] = useState<number>(1);
  const [playing, setPlaying] = useState(false);
  const [best, submitBest] = useBest('rec-pitch-lab:best');
  const out = useMemo(() => process(raw, corr, mode, retune, scale), [raw, corr, mode, retune, scale]);
  const voice = useRef<ReturnType<typeof scheduleVox> | null>(null);
  const t0 = useRef(0);
  const [wrap, width] = useWidth<HTMLDivElement>(700);
  const H = 300;
  const rowH = H / (HI - LO);
  const drag = useRef<{ i: number; y: number; c: number } | null>(null);
  const headRef = useRef<SVGLineElement>(null);

  // play / restart on change while playing
  useEffect(() => {
    if (!playing) return;
    const g = engine.ctx.createGain();
    g.gain.value = 0.55;
    g.connect(engine.input);
    const at = engine.now + 0.05;
    t0.current = at;
    const v = scheduleVox(engine.ctx, g, at, notes, out, { level: 1 });
    voice.current = v;
    const id = window.setTimeout(() => setPlaying(false), (TOTAL + 0.3) * 1000);
    return () => {
      clearTimeout(id);
      v.env.gain.cancelScheduledValues(engine.now);
      v.env.gain.setTargetAtTime(0, engine.now, 0.02);
      const vv = v;
      window.setTimeout(() => {
        safeStop(vv.osc);
        safeStop(vv.osc2);
        vv.out.disconnect();
        g.disconnect();
      }, 120);
    };
    // restart only when the play state changes (not on every drag)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);
  useEffect(() => engine.onStopAll(() => setPlaying(false)), []);

  useRaf(() => {
    const l = headRef.current;
    if (!l) return;
    const x = playing ? ((engine.now - t0.current) / TOTAL) * width : -10;
    l.setAttribute('x1', String(x));
    l.setAttribute('x2', String(x));
  });

  const X = (t: number) => (t / TOTAL) * width;
  const Y = (m: number) => H - (m - LO) * rowH;
  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i < out.length; i += 2) {
      const t = i / CTRL_RATE;
      const inNote = notes.some((n) => t >= n.t && t < n.t + n.dur);
      pts.push(`${inNote && pts.length ? 'L' : 'M'}${X(t).toFixed(1)},${Y(out[i]).toFixed(1)}`);
    }
    return pts.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out, width]);
  const rawPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i < raw.pitch.length; i += 2) {
      const t = i / CTRL_RATE;
      const inNote = notes.some((n) => t >= n.t && t < n.t + n.dur);
      pts.push(`${inNote && pts.length ? 'L' : 'M'}${X(t).toFixed(1)},${Y(raw.pitch[i]).toFixed(1)}`);
    }
    return pts.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw, width]);

  // per-note result: average output pitch over the note's body vs nearest semitone
  const noteErr = notes.map((n) => {
    const a = Math.floor((n.t + 0.12) * CTRL_RATE), b = Math.floor((n.t + n.dur) * CTRL_RATE);
    let s = 0;
    for (let i = a; i < b; i++) s += out[i];
    const avg = s / Math.max(1, b - a);
    return { avg, cents: (avg - n.midi) * 100 };
  });
  const worst = Math.max(...noteErr.map((e) => Math.abs(e.cents)));
  const avgErr = noteErr.reduce((a, e) => a + Math.abs(e.cents), 0) / noteErr.length;
  const solved = mode === 'manual' && worst <= 10;
  useEffect(() => {
    if (solved) submitBest(100);
  }, [solved, submitBest]);

  const onDown = (e: React.PointerEvent, i: number) => {
    if (mode !== 'manual') return;
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { i, y: e.clientY, c: corr[i] };
    setSel(i);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dc = (-(e.clientY - d.y) / rowH) * 100;
    setCorr((c) => c.map((v, k) => (k === d.i ? Math.max(-300, Math.min(300, d.c + dc)) : v)));
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && snap) {
      const n = notes[d.i];
      setCorr((c) => c.map((v, k) => {
        if (k !== d.i) return v;
        const center = n.midi + (n.cents ?? 0) / 100 + v / 100;
        return v + (nearestTarget(center, scale) - center) * 100;
      }));
    }
  };

  let info: { t: string; tone: InsightTone };
  if (mode === 'raw') info = { t: `The raw take: ${noteErr.filter((e) => Math.abs(e.cents) > 15).length} notes are noticeably off (worst ${Math.round(worst)} cents). Listen to how the sour notes rub against the melody.`, tone: 'warn' };
  else if (mode === 'auto') {
    if (retune < 8) info = { t: `Retune speed ${Math.round(retune)} ms: the ROBOT. Pitch snaps instantly between notes, vibrato is flattened, scoops become steps. That's the Cher "Believe" / T-Pain effect: a deliberate sound, not a fix.`, tone: 'info' };
    else if (retune < 40) info = { t: `Retune ${Math.round(retune)} ms: fast and noticeable. Common in modern pop for a polished, slightly "tuned" sheen. Watch the vibrato get ironed out.`, tone: 'warn' };
    else info = { t: `Retune ${Math.round(retune)} ms: slow and gentle. Vibrato and scoops survive, sustained notes drift toward pitch. But notice it only corrects slowly: the short sharp note at 2.3 s barely gets fixed.`, tone: 'good' };
  } else if (solved) info = { t: 'Every note within ±10 cents and the vibrato is untouched: a transparent, Melodyne-style tune. Nobody will hear the edit.', tone: 'good' };
  else info = { t: `Drag the blobs up/down to center them on their note line. Selected note: ${midiName(notes[sel].midi)}, ${noteErr[sel].cents > 0 ? '+' : ''}${noteErr[sel].cents.toFixed(0)} cents. Goal: every note within ±10 cents.`, tone: 'info' };

  return (
    <Panel
      title="Pitch Lab"
      accent="#9b6bff"
      right={<div className="flex items-center gap-3"><ScoreBadge score={solved ? 100 : null} best={best} /><PlayButton playing={playing} onToggle={() => setPlaying(!playing)} /></div>}
    >
      <div className="flex flex-wrap gap-3 items-center mb-3">
        <Segmented options={[{ value: 'raw', label: 'Raw take' }, { value: 'manual', label: 'Manual (Melodyne-style)' }, { value: 'auto', label: 'Auto (Auto-Tune-style)' }]} value={mode} onChange={setMode} />
        {mode === 'manual' && <Toggle on={snap} onChange={setSnap} label="Snap to note" />}
        <Toggle on={scale} onChange={setScale} label="A minor scale" color="var(--color-violet)" />
      </div>
      <div ref={wrap} className="rounded-xl overflow-hidden bg-black/80 border border-line touch-none select-none">
        <svg width={width} height={H} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} className="block">
          {Array.from({ length: HI - LO }, (_, k) => {
            const m = LO + k;
            const inScale = A_MINOR.includes(m % 12);
            return (
              <g key={m}>
                <rect x={0} y={Y(m + 0.5)} width={width} height={rowH} fill={inScale && scale ? 'rgba(155,107,255,0.06)' : 'transparent'} />
                <line x1={0} x2={width} y1={Y(m)} y2={Y(m)} stroke="#fff" strokeOpacity={inScale ? 0.12 : 0.04} />
                <text x={4} y={Y(m) + 3} fontSize={9} fill={inScale ? '#9096a6' : '#4b5266'} fontFamily="JetBrains Mono">
                  {midiName(m)}
                </text>
              </g>
            );
          })}
          {mode !== 'raw' && <path d={rawPath} fill="none" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={1.5} strokeDasharray="3 3" />}
          {notes.map((n, i) => {
            const e = noteErr[i];
            const err = Math.abs(e.cents);
            const c = err <= 10 ? '#5dff9e' : err <= 25 ? '#ffb547' : '#ff4d5e';
            const y = Y(e.avg);
            return (
              <g key={i} onPointerDown={(ev) => onDown(ev, i)} className={mode === 'manual' ? 'cursor-ns-resize' : ''}>
                <rect
                  x={X(n.t)}
                  y={y - rowH * 0.42}
                  width={Math.max(6, X(n.dur))}
                  height={rowH * 0.84}
                  rx={rowH * 0.42}
                  fill={c}
                  fillOpacity={sel === i ? 0.4 : 0.22}
                  stroke={c}
                  strokeWidth={sel === i ? 2 : 1.2}
                  style={{ filter: `drop-shadow(0 0 6px ${c})` }}
                />
                <text x={X(n.t) + 6} y={y - rowH * 0.6} fontSize={9} fill={c} fontFamily="JetBrains Mono">
                  {e.cents > 0 ? '+' : ''}
                  {Math.round(e.cents)}¢
                </text>
              </g>
            );
          })}
          <path d={path} fill="none" stroke="#35e0ff" strokeWidth={2} style={{ filter: 'drop-shadow(0 0 4px #35e0ff)' }} pointerEvents="none" />
          <line ref={headRef} x1={-10} x2={-10} y1={0} y2={H} stroke="#ffb547" strokeWidth={2} pointerEvents="none" />
        </svg>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 items-end mt-4">
        <Knob label="Retune speed" value={retune} min={0} max={400} step={1} onChange={setRetune} format={(v) => `${Math.round(v)} ms`} defaultValue={50} color="#9b6bff" disabled={mode !== 'auto'} />
        <Readout label="Avg error" value={`${avgErr.toFixed(0)}¢`} color={avgErr <= 10 ? '#5dff9e' : '#ffb547'} />
        <Readout label="Worst note" value={`${Math.round(worst)}¢`} color={worst <= 10 ? '#5dff9e' : worst <= 25 ? '#ffb547' : '#ff4d5e'} />
        <Button variant="subtle" onClick={() => setCorr(notes.map(() => 0))}>
          Reset edits
        </Button>
        <div className="text-[11px] text-faint">Edits apply on the next play.</div>
      </div>
      <div className="mt-4">
        <Insight tone={info.tone}>{info.t}</Insight>
      </div>
    </Panel>
  );
}

export default function PitchLab() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
