import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { makeNoiseBuffer } from '@/audio/sources';
import { Knob, Panel, PowerGate, PlayButton, Button, Segmented, Readout } from '@/design-system';
import { Insight, Label, Badge, safeDisconnect, useStopAll } from './lib';

const LEVELS = [0, 10, 20, 35, 50, 80, 120, 200];
const TAPS_PER_LEVEL = 8;

const SCENARIOS: { id: string; label: string; ms: number; note: string }[] = [
  { id: 'direct', label: 'Direct monitoring', ms: 0, note: 'Interface sends the input straight to your headphones. Analog-fast: under 1 ms.' },
  { id: 'asio64', label: 'ASIO @ 64 samples', ms: 4, note: '64-sample buffer at 48 kHz: ~1.3 ms each way, ~4 ms round trip with converters.' },
  { id: 'asio256', label: 'ASIO @ 256', ms: 12, note: '256 samples at 48 kHz: ~5.3 ms each way, ~12 ms round trip. Usable, some feel it.' },
  { id: 'generic', label: 'Generic USB / MME', ms: 40, note: 'Windows MME/DirectSound or a generic driver: 30 to 60 ms. This is why you install ASIO.' },
  { id: 'browser', label: 'Browser monitoring', ms: 60, note: 'Monitoring your mic live through a web page is typically 20 to 60+ ms. Record, then play back.' },
  { id: 'bt', label: 'Bluetooth headphones', ms: 200, note: 'Bluetooth codecs (SBC/AAC) add ~150 to 250 ms. Unplayable for tracking. Use wired headphones.' },
];

function feel(ms: number) {
  if (ms <= 3) return 'Imperceptible: closer than standing 1 m from your amp (sound travels ~34 cm per ms).';
  if (ms <= 10) return `${ms} ms ≈ standing ${(ms * 0.343).toFixed(1)} m from your amp. Most players don't notice.`;
  if (ms <= 20) return `${ms} ms ≈ ${(ms * 0.343).toFixed(1)} m away. Tight players start to feel a subtle "drag", especially on fast picking and percussive parts.`;
  if (ms <= 40) return `${ms} ms: most guitarists clearly feel it. Your hands start rushing ahead to compensate.`;
  if (ms <= 100) return `${ms} ms: a distinct slap-back echo of yourself. Playing tight is a fight.`;
  return `${ms} ms: Bluetooth territory. Your note arrives after the beat has moved on: basically impossible to perform to.`;
}

interface Tap { level: number; err: number }

function Inner() {
  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(engine.input);
    const noise = makeNoiseBuffer(ctx, 0.3, 'white');
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 1.2;
    bp.connect(out);
    return { out, noise, bp };
  }, []);
  const [bpm, setBpm] = useState(100);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<'test' | 'free'>('test');
  const [freeMs, setFreeMs] = useState(20);
  const [levelIdx, setLevelIdx] = useState(0);
  const [taps, setTaps] = useState<Tap[]>([]);
  const [lastErr, setLastErr] = useState<number | null>(null);
  const [threshold, setThreshold] = useState<number | null>(null);
  const [flash, setFlash] = useState(0);
  const clicks = useRef<number[]>([]);
  const beat = useRef(0);
  const nextT = useRef(0);

  const added = mode === 'test' ? LEVELS[Math.min(levelIdx, LEVELS.length - 1)] : freeMs;
  const addedRef = useRef(added);
  addedRef.current = added;
  const done = mode === 'test' && levelIdx >= LEVELS.length;

  const outLat = () => {
    const ctx = engine.ctx as AudioContext & { outputLatency?: number };
    return (ctx.baseLatency || 0) + (ctx.outputLatency || 0);
  };

  const click = (t: number, accent: boolean) => {
    const ctx = engine.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = accent ? 1500 : 1000;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(accent ? 0.35 : 0.22, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    o.connect(g).connect(nodes.out);
    o.start(t);
    o.stop(t + 0.06);
    o.onended = () => safeDisconnect(o, g);
  };
  const pickSound = (t: number) => {
    const ctx = engine.ctx;
    const s = ctx.createBufferSource();
    s.buffer = nodes.noise;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1.2, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    // a little pitched "thock" so it reads as your note
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(196, t);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0, t);
    og.gain.linearRampToValueAtTime(0.3, t + 0.002);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    s.connect(g).connect(nodes.bp);
    o.connect(og).connect(nodes.out);
    s.start(t);
    s.stop(t + 0.12);
    o.start(t);
    o.stop(t + 0.3);
    o.onended = () => safeDisconnect(s, g, o, og);
  };

  // look-ahead scheduler
  useEffect(() => {
    if (!running) return;
    const ctx = engine.ctx;
    nextT.current = ctx.currentTime + 0.15;
    beat.current = 0;
    clicks.current = [];
    const spb = 60 / bpm;
    const id = window.setInterval(() => {
      while (nextT.current < ctx.currentTime + 0.12) {
        click(nextT.current, beat.current % 4 === 0);
        clicks.current.push(nextT.current);
        if (clicks.current.length > 32) clicks.current.shift();
        nextT.current += spb;
        beat.current++;
      }
    }, 25);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, bpm]);

  const tap = () => {
    if (!running) { setRunning(true); return; }
    const ctx = engine.ctx;
    const now = ctx.currentTime;
    pickSound(now + addedRef.current / 1000);
    setFlash((f) => f + 1);
    // compare against the click as you HEARD it (scheduled time + output latency)
    const heard = clicks.current.map((c) => c + outLat());
    if (!heard.length) return;
    let best = heard[0];
    for (const h of heard) if (Math.abs(h - now) < Math.abs(best - now)) best = h;
    const err = (now - best) * 1000;
    if (Math.abs(err) > (60 / bpm) * 500) return; // way off-beat, ignore
    setLastErr(err);
    if (mode === 'test' && !done) {
      const next = [...taps, { level: LEVELS[levelIdx], err }];
      setTaps(next);
      if (next.filter((x) => x.level === LEVELS[levelIdx]).length >= TAPS_PER_LEVEL) setLevelIdx(levelIdx + 1);
    } else if (mode === 'free') {
      setTaps((t) => [...t.slice(-40), { level: freeMs, err }]);
    }
  };

  // spacebar
  const tapRef = useRef(tap);
  tapRef.current = tap;
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      // only grab the spacebar while this widget is running or focused
      if (!running && !wrapRef.current?.contains(document.activeElement)) return;
      e.preventDefault();
      tapRef.current();
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [running]);

  useStopAll(() => setRunning(false));
  useEffect(() => () => safeDisconnect(nodes.out, nodes.bp), [nodes]);

  const reset = () => { setTaps([]); setLevelIdx(0); setThreshold(null); setLastErr(null); };

  // stats per level (skip the first 2 taps of each level: settling in)
  const stats = LEVELS.map((lv) => {
    const xs = taps.filter((t) => t.level === lv).slice(2).map((t) => t.err);
    if (!xs.length) return { lv, n: 0, mean: 0, sd: 0 };
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
    return { lv, n: xs.length, mean, sd };
  });
  const maxBar = Math.max(40, ...stats.map((s) => Math.abs(s.mean) + s.sd));

  // ---------- calculator ----------
  const [buf, setBuf] = useState(128);
  const [sr, setSr] = useState(48000);
  const oneWay = (buf / sr) * 1000;
  const rt = oneWay * 2 + 1.5;

  const scenario = SCENARIOS.find((s) => s.ms === freeMs);
  const insight = done
    ? `Test complete. ${threshold !== null ? `You flagged it as "wrong" at ${threshold} ms.` : 'You never hit "feels wrong": iron hands!'} Look at the spread (wobble) bars: for most players timing gets messier somewhere between 10 and 30 ms. Interfaces at 64 to 128 samples keep you well under that.`
    : `${feel(added)} ${lastErr !== null ? `Last tap: ${Math.abs(lastErr).toFixed(0)} ms ${lastErr < 0 ? 'early' : 'late'}.` : ''}`;

  return (
    <Panel title="Latency Feel Test" accent="#35e0ff" right={<PlayButton playing={running} onToggle={() => setRunning(!running)} label={running ? 'Stop click' : 'Start click'} />}>
      <div ref={wrapRef} tabIndex={-1} className="outline-none">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Segmented<'test' | 'free'> size="sm" value={mode} onChange={(m) => { setMode(m); reset(); }} options={[{ value: 'test', label: 'Guided test' }, { value: 'free', label: 'Free play / scenarios' }]} />
          <Knob label="Tempo" value={bpm} min={60} max={140} step={1} onChange={setBpm} format={(v) => `${Math.round(v)} BPM`} defaultValue={100} size={54} color="#9b6bff" />
          {mode === 'free' && <Knob label="Added delay" value={freeMs} min={0} max={300} step={1} onChange={setFreeMs} format={(v) => `${Math.round(v)} ms`} defaultValue={20} size={64} color="#35e0ff" />}
        </div>
        {mode === 'free' && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {SCENARIOS.map((s) => (
              <Button key={s.id} size="sm" variant="ghost" active={freeMs === s.ms} onClick={() => setFreeMs(s.ms)}>{s.label}</Button>
            ))}
          </div>
        )}
        <div className="grid md:grid-cols-[auto_1fr] gap-5 items-center">
          <div className="flex flex-col items-center gap-3">
            <button
              key={flash}
              type="button"
              onPointerDown={(e) => { e.preventDefault(); tap(); }}
              className="relative w-36 h-36 rounded-full border-2 border-cyan/70 bg-panel-2 font-display font-bold text-cyan text-lg shadow-[0_0_30px_rgba(53,224,255,.3)] active:scale-95 transition-transform select-none touch-none"
              style={{ animation: flash ? 'rise-in 0.25s ease-out' : undefined }}
            >
              <span className="absolute inset-3 rounded-full border border-cyan/20" />
              {running ? 'TAP' : 'START'}
              <div className="text-[10px] font-sans text-dim tracking-wider uppercase mt-1">or spacebar</div>
            </button>
            <div className="flex gap-2">
              <Readout label="Added delay" value={`${added} ms`} color="#35e0ff" />
              <Readout label="Last tap" value={lastErr === null ? '-' : `${lastErr > 0 ? '+' : ''}${lastErr.toFixed(0)} ms`} color={lastErr !== null && Math.abs(lastErr) > 30 ? '#ff4d5e' : '#5dff9e'} />
            </div>
          </div>
          <div className="min-w-0">
            {mode === 'test' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <Label>Your timing vs added monitoring delay</Label>
                  <div className="flex gap-2">
                    {!done && <Badge color="#35e0ff">level {Math.min(levelIdx + 1, LEVELS.length)}/{LEVELS.length} · {taps.filter((t) => t.level === LEVELS[levelIdx]).length}/{TAPS_PER_LEVEL} taps</Badge>}
                    {threshold !== null && <Badge color="#ff3d8b">felt wrong at {threshold} ms</Badge>}
                  </div>
                </div>
                <svg viewBox="0 0 400 150" className="w-full h-auto rounded-xl bg-black/70 border border-line">
                  <line x1="0" y1="75" x2="400" y2="75" stroke="#343b50" />
                  <text x="4" y="12" fill="#5d6375" fontSize="8">LATE</text>
                  <text x="4" y="146" fill="#5d6375" fontSize="8">EARLY</text>
                  {stats.map((s, i) => {
                    const x = 30 + i * 46;
                    const sc = 65 / maxBar;
                    const cur = mode === 'test' && i === levelIdx;
                    const col = s.lv === threshold ? '#ff3d8b' : cur ? '#35e0ff' : '#ffb547';
                    return (
                      <g key={s.lv}>
                        {cur && <rect x={x - 18} y={2} width={36} height={136} rx={6} fill="#35e0ff" opacity={0.07} />}
                        {s.n > 0 && (
                          <>
                            <rect x={x - 3} y={75 - (s.mean + s.sd) * sc} width={6} height={Math.max(1, 2 * s.sd * sc)} fill={col} opacity={0.25} rx={3} />
                            <rect x={x - 9} y={Math.min(75, 75 - s.mean * sc)} width={18} height={Math.max(1.5, Math.abs(s.mean * sc))} fill={col} rx={2} style={{ filter: `drop-shadow(0 0 4px ${col})` }} />
                          </>
                        )}
                        <text x={x} y={147} fill="#9096a6" fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono">{s.lv}ms</text>
                      </g>
                    );
                  })}
                </svg>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Button size="sm" variant="danger" disabled={done || !running} onClick={() => setThreshold(LEVELS[levelIdx])}>It feels wrong now!</Button>
                  <Button size="sm" variant="subtle" onClick={reset}>Restart test</Button>
                </div>
                <div className="text-[11px] text-faint mt-1">Solid bar = average offset (late/early). Faint bar = your spread (how wobbly). Tap along to the click; you'll hear your own "note" delayed by the added latency.</div>
              </>
            ) : (
              <div className="rounded-xl border border-line bg-black/40 p-4 text-sm text-dim">
                {scenario ? <><span className="text-cyan font-semibold">{scenario.label}:</span> {scenario.note}</> : 'Pick a scenario or dial in any delay, then play along.'}
                {taps.length > 3 && (
                  <div className="mt-2 font-mono text-xs">
                    Your last {Math.min(taps.length, 12)} taps: avg {(() => { const xs = taps.slice(-12).map((t) => t.err); const m = xs.reduce((a, b) => a + b, 0) / xs.length; return `${m > 0 ? '+' : ''}${m.toFixed(0)} ms`; })()}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <Insight tone="cyan">{insight}</Insight>

        <div className="mt-4 rounded-xl border border-violet/40 bg-violet/[0.05] p-4">
          <Label className="mb-2">Buffer → latency calculator</Label>
          <div className="flex flex-wrap items-center gap-3">
            <Segmented<string> size="sm" value={String(buf)} onChange={(v) => setBuf(Number(v))} options={[32, 64, 128, 256, 512, 1024, 2048].map((b) => ({ value: String(b), label: String(b) }))} />
            <Segmented<string> size="sm" value={String(sr)} onChange={(v) => setSr(Number(v))} options={[44100, 48000, 96000].map((r) => ({ value: String(r), label: `${r / 1000}k` }))} />
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <Readout label="One way" value={`${oneWay.toFixed(1)} ms`} color="#9b6bff" />
            <Readout label="Round trip (est.)" value={`≈${rt.toFixed(1)} ms`} color="#35e0ff" />
            <Readout label="Like standing" value={`${(rt * 0.343).toFixed(1)} m away`} color="#5dff9e" />
          </div>
          <div className="mt-2 font-mono text-xs text-dim">
            {buf} samples ÷ {sr.toLocaleString()} Hz × 1000 = {oneWay.toFixed(2)} ms per buffer. Round trip ≈ input buffer + output buffer + ~1–2 ms of converter/driver overhead (varies by interface; your DAW often reports the real figure).
          </div>
          <div className="mt-1 text-xs text-faint">{buf <= 128 ? 'Tracking territory: low latency, higher CPU load (risk of clicks/dropouts on a weak PC).' : buf >= 512 ? 'Mixing territory: rock-solid playback with lots of plugins, too laggy to play through.' : 'Middle ground: fine for most tracking on a decent PC.'}</div>
        </div>
      </div>
    </Panel>
  );
}

export default function Latency() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
