import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Button, Knob, Panel, PlayButton, PowerGate, Readout, Toggle, useRaf, useWidth } from '@/design-system';
import { Insight, OPEN_CHORDS, RSR, midiToHz, pluck, rng, safeStop, useCached, type InsightTone } from './lib';

const LEN = 10;
const PHRASES = [0.2, 2.7, 5.2, 7.7];
interface Params { thr: number; att: number; hold: number; rel: number; range: number }

const PRESETS: Record<string, Params> = {
  Chattery: { thr: -38, att: 0.2, hold: 0, rel: 8, range: -80 },
  Choked: { thr: -18, att: 1, hold: 10, rel: 30, range: -80 },
  'Sweet spot': { thr: -29, att: 1, hold: 60, rel: 180, range: -30 },
};

/** Clean-ish electric phrases with single-coil hum + hiss underneath the whole time. */
function makeSignal() {
  const n = LEN * RSR;
  const sig = new Float32Array(n);
  const r = rng(77);
  const chords = [OPEN_CHORDS.Am, OPEN_CHORDS.F, OPEN_CHORDS.C, OPEN_CHORDS.G];
  PHRASES.forEach((t, p) => {
    [0, 0.4, 0.8].forEach((b, k) => {
      const st = Math.round((t + b) * RSR);
      chords[p].forEach((m, si) =>
        pluck(sig, st + si * 300, midiToHz(m), { len: Math.round((k === 2 ? 1.3 : 0.4) * RSR), amp: 0.16, bright: 0.6, decay: k === 2 ? 2.5 : 2, seed: p * 50 + k * 7 + si }),
      );
    });
  });
  for (let i = 0; i < n; i++) sig[i] = Math.tanh(sig[i] * 2.2) * 0.45;
  // noise: 60 Hz hum + harmonics, buzz, hiss, with a slow wobble
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RSR;
    const wob = 1 + 0.35 * Math.sin(2 * Math.PI * 0.7 * t) + 0.2 * Math.sin(2 * Math.PI * 2.3 * t + 1);
    const hum = 0.006 * Math.sin(2 * Math.PI * 60 * t) + 0.004 * Math.sin(2 * Math.PI * 180 * t) + 0.0025 * Math.sin(2 * Math.PI * 300 * t);
    lp += 0.35 * (r() * 2 - 1 - lp);
    sig[i] += (hum + lp * 0.012) * wob;
  }
  return sig;
}

/** Sample-accurate gate. Returns output, gain trace (dB, per 256-sample block min) and stats. */
function gate(x: Float32Array, p: Params, bypass: boolean) {
  const n = x.length;
  const y = new Float32Array(n);
  const blocks = Math.ceil(n / 256);
  const gr = new Float32Array(blocks).fill(0);
  if (bypass) {
    y.set(x);
    return { y, gr, transitions: 0, chatter: 0 };
  }
  const thr = Math.pow(10, p.thr / 20);
  const floor = Math.pow(10, p.range / 20);
  const aA = 1 - Math.exp(-1 / (RSR * Math.max(0.00005, p.att / 1000)));
  const aR = 1 - Math.exp(-1 / (RSR * Math.max(0.0005, p.rel / 1000)));
  const envRel = Math.exp(-1 / (RSR * 0.008));
  const holdN = Math.floor((p.hold / 1000) * RSR);
  let env = 0, g = floor, holdC = 0, open = false, transitions = 0, chatter = 0, lastOpen = -1e9;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(x[i]);
    env = a > env ? a : env * envRel;
    if (env > thr) {
      if (!open) {
        open = true;
        transitions++;
        if (i - lastOpen < RSR * 0.08) chatter++;
        lastOpen = i;
      }
      holdC = holdN;
    } else if (open) {
      if (holdC > 0) holdC--;
      else open = false;
    }
    const target = open ? 1 : floor;
    g += (target - g) * (target > g ? aA : aR);
    y[i] = x[i] * g;
    const b = i >> 8;
    const db = 20 * Math.log10(Math.max(1e-6, g));
    if (db < gr[b]) gr[b] = db;
  }
  return { y, gr, transitions, chatter };
}

function stats(x: Float32Array, y: Float32Array) {
  // gaps = between phrases (noise only); notes = inside phrases
  let gx = 0, gy = 0, nx = 0, ny = 0;
  for (let i = 0; i < x.length; i += 3) {
    const t = i / RSR;
    const tail = PHRASES.some((s) => t >= s + 1.0 && t < s + 1.4);
    if (!PHRASES.some((s) => t >= s - 0.05 && t < s + 2.15)) {
      gx += x[i] * x[i];
      gy += y[i] * y[i];
    } else if (tail) {
      nx += x[i] * x[i];
      ny += y[i] * y[i];
    }
  }
  return { noiseCut: 10 * Math.log10((gy + 1e-12) / (gx + 1e-12)), tailLoss: 10 * Math.log10((ny + 1e-12) / (nx + 1e-12)) };
}

function Inner() {
  const sig = useCached('rec-gate-signal', makeSignal);
  const [p, setP] = useState<Params>(PRESETS.Chattery);
  const [bypass, setBypass] = useState(false);
  const [playing, setPlaying] = useState(false);
  const res = useMemo(() => (sig ? gate(sig, p, bypass) : null), [sig, p, bypass]);
  const st = useMemo(() => (sig && res ? stats(sig, res.y) : null), [sig, res]);
  const buf = useMemo(() => {
    if (!res) return null;
    const b = engine.ctx.createBuffer(1, res.y.length, RSR);
    b.copyToChannel(res.y, 0);
    return b;
  }, [res]);
  const src = useRef<AudioBufferSourceNode | null>(null);
  const srcGain = useRef<GainNode | null>(null);
  const fadeStop = () => {
    const s = src.current, g = srcGain.current;
    src.current = null;
    srcGain.current = null;
    if (!s || !g) return;
    g.gain.setTargetAtTime(0, engine.now, 0.006);
    try {
      s.stop(engine.now + 0.05);
    } catch {
      /* noop */
    }
  };
  const pos = useRef({ t0: 0, off: 0 });

  // (re)start playback whenever the processed buffer changes, from the current position
  useEffect(() => {
    if (!playing || !buf) return;
    const now = engine.now;
    const off = src.current ? (pos.current.off + (now - pos.current.t0)) % LEN : 0;
    fadeStop();
    const s = engine.ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    const g = engine.ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(1.3, now, 0.005);
    s.connect(g).connect(engine.input);
    s.start(now, off);
    s.onended = () => g.disconnect();
    src.current = s;
    srcGain.current = g;
    pos.current = { t0: now, off };
  }, [playing, buf]);
  useEffect(() => {
    if (!playing) fadeStop();
  }, [playing]);
  useEffect(() => {
    const off = engine.onStopAll(() => setPlaying(false));
    return () => {
      off();
      safeStop(src.current);
    };
  }, []);

  const [wrap, width] = useWidth<HTMLDivElement>(700);
  const cv = useRef<HTMLCanvasElement>(null);
  const H = 190;
  // static drawing (peaks in dB) computed per width/result
  const peaks = useMemo(() => {
    if (!sig || !res) return null;
    const cols = Math.max(1, width);
    const step = Math.floor(sig.length / cols);
    const a = new Float32Array(cols), b = new Float32Array(cols);
    for (let c = 0; c < cols; c++) {
      let mx = 0, my = 0;
      for (let i = c * step; i < (c + 1) * step; i++) {
        mx = Math.max(mx, Math.abs(sig[i]));
        my = Math.max(my, Math.abs(res.y[i]));
      }
      a[c] = mx;
      b[c] = my;
    }
    return { a, b };
  }, [sig, res, width]);

  useRaf(() => {
    const c = cv.current;
    if (!c || !peaks || !res) return;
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
    const mid = H / 2 + 10, half = H / 2 - 16;
    const dbY = (v: number) => {
      const db = 20 * Math.log10(Math.max(1e-5, v));
      return Math.max(0, (db + 80) / 80) * half;
    };
    // threshold lines
    const ty = ((p.thr + 80) / 80) * half;
    g.fillStyle = 'rgba(255,77,94,0.06)';
    g.fillRect(0, mid - ty, width, ty * 2);
    g.strokeStyle = '#ff4d5e';
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(0, mid - ty); g.lineTo(width, mid - ty);
    g.moveTo(0, mid + ty); g.lineTo(width, mid + ty);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ff4d5e';
    g.font = '9px "JetBrains Mono", monospace';
    g.fillText(`threshold ${p.thr.toFixed(0)} dB`, 6, mid - ty - 4);
    for (let x = 0; x < peaks.a.length; x++) {
      const ha = dbY(peaks.a[x]);
      g.fillStyle = 'rgba(255,255,255,0.13)';
      g.fillRect(x, mid - ha, 1, ha * 2);
      const hb = dbY(peaks.b[x]);
      g.fillStyle = '#35e0ff';
      g.fillRect(x, mid - hb, 1, hb * 2);
    }
    // gain reduction trace across the top
    g.beginPath();
    for (let x = 0; x < width; x++) {
      const bi = Math.floor((x / width) * res.gr.length);
      const db = res.gr[bi] ?? 0;
      const y = 8 + (Math.max(-80, db) / -80) * 22;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokeStyle = '#ffb547';
    g.lineWidth = 1.5;
    g.shadowColor = '#ffb547';
    g.shadowBlur = 6;
    g.stroke();
    g.shadowBlur = 0;
    g.lineWidth = 1;
    g.fillStyle = '#ffb547';
    g.fillText('gain reduction', width - 84, 40);
    if (playing && src.current) {
      const t = (pos.current.off + (engine.now - pos.current.t0)) % LEN;
      const x = (t / LEN) * width;
      g.fillStyle = '#5dff9e';
      g.shadowColor = '#5dff9e';
      g.shadowBlur = 8;
      g.fillRect(x - 1, 0, 2, H);
      g.shadowBlur = 0;
    }
  });

  if (!sig || !res || !st) return <div className="h-48 rounded-xl bg-black/40 border border-line animate-pulse" />;
  const chatterPerSec = res.chatter / LEN;
  let info: { t: string; tone: InsightTone };
  if (bypass) info = { t: 'Gate bypassed: hear the single-coil hum and hiss between phrases? That\'s what the gate is for. On a real recording, fix the source first (rotate away from the PC/monitor, lower the gain), then gate.', tone: 'info' };
  else if (chatterPerSec > 1.2)
    info = { t: `CHATTER: the gate opened and slammed shut ${res.chatter} times in rapid bursts. The threshold sits right at the noise level and the release is too fast with no hold, so the gate flutters on noise and on decaying notes. Raise the threshold a little and add hold (50–100 ms) and release (100–300 ms).`, tone: 'bad' };
  else if (st.tailLoss < -4)
    info = { t: `CHOKED: the threshold is too high, so the gate cuts the natural decay of the chords (tails down ${Math.abs(st.tailLoss).toFixed(1)} dB). Sustain sounds chopped and unnatural. Lower the threshold or lengthen the release.`, tone: 'warn' };
  else if (st.noiseCut > -6)
    info = { t: 'The gate is barely doing anything between phrases: the noise is only slightly reduced. Bring the threshold up until it sits just above the noise floor.', tone: 'warn' };
  else
    info = { t: `Sweet spot: ${Math.abs(st.noiseCut).toFixed(0)} dB less noise between phrases, chord tails intact, no chatter.${p.range > -50 ? ' A partial range (−20 to −40 dB) instead of full mute keeps it natural: the noise ducks rather than switching on and off.' : ''}`, tone: 'good' };

  return (
    <Panel
      title="Noise Gate Lab"
      accent="#ff4d5e"
      right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />}
    >
      <div className="flex flex-wrap gap-2 items-center mb-3">
        {Object.entries(PRESETS).map(([k, v]) => (
          <Button key={k} size="sm" active={JSON.stringify(v) === JSON.stringify(p)} onClick={() => setP(v)}>
            {k}
          </Button>
        ))}
        <div className="ml-auto">
          <Toggle on={bypass} onChange={setBypass} label="Bypass" color="var(--color-red)" />
        </div>
      </div>
      <div ref={wrap} className="rounded-xl overflow-hidden bg-black/80 border border-line scanlines">
        <canvas ref={cv} className="block" />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-3 justify-center md:justify-start mt-4">
        <Knob label="Threshold" value={p.thr} min={-70} max={-6} step={0.5} onChange={(v) => setP((o) => ({ ...o, thr: v }))} format={(v) => `${v.toFixed(1)} dB`} color="#ff4d5e" defaultValue={-40} />
        <Knob label="Attack" value={p.att} min={0.05} max={50} scale="log" onChange={(v) => setP((o) => ({ ...o, att: v }))} format={(v) => `${v < 1 ? v.toFixed(2) : v.toFixed(1)} ms`} color="#35e0ff" defaultValue={1} />
        <Knob label="Hold" value={p.hold} min={0} max={400} step={1} onChange={(v) => setP((o) => ({ ...o, hold: v }))} format={(v) => `${Math.round(v)} ms`} color="#5dff9e" defaultValue={50} />
        <Knob label="Release" value={p.rel} min={2} max={1500} scale="log" onChange={(v) => setP((o) => ({ ...o, rel: v }))} format={(v) => `${Math.round(v)} ms`} color="#ffb547" defaultValue={150} />
        <Knob label="Range" value={p.range} min={-80} max={0} step={1} onChange={(v) => setP((o) => ({ ...o, range: v }))} format={(v) => (v <= -79 ? 'mute' : `${Math.round(v)} dB`)} color="#9b6bff" defaultValue={-80} />
      </div>
      <div className="flex flex-wrap gap-3 mt-4">
        <Readout label="Noise between phrases" value={bypass ? '0.0 dB' : `${st.noiseCut.toFixed(1)} dB`} color="#5dff9e" />
        <Readout label="Note tails" value={bypass ? '0.0 dB' : `${st.tailLoss.toFixed(1)} dB`} color={st.tailLoss < -4 ? '#ff4d5e' : '#35e0ff'} />
        <Readout label="Gate openings" value={bypass ? '—' : res.transitions} color={chatterPerSec > 1.2 ? '#ff4d5e' : '#ffb547'} />
      </div>
      <div className="mt-4">
        <Insight tone={info.tone}>{info.t}</Insight>
      </div>
    </Panel>
  );
}

export default function NoiseGate() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
