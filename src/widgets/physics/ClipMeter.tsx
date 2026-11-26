import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Knob, Panel, PowerGate, PlayButton, Button, Led, Scope, Readout, useRaf, useWidth, fmt } from '@/design-system';
import { useProgress } from '@/state/progress';
import { Insight, Label, Badge, useCanvas2d, safeDisconnect, safeStop, useStopAll, makeGuitarLoop } from './lib';

const GOAL_SECONDS = 8;

function Inner() {
  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const trim = ctx.createGain(); // hidden "how hard the player is playing"
    const gain = ctx.createGain(); // the input-gain knob
    const preAn = ctx.createAnalyser();
    preAn.fftSize = 1024;
    const shaper = ctx.createWaveShaper();
    // hard clip at ±1: what an ADC does at 0 dBFS
    const curve = new Float32Array(4096);
    for (let i = 0; i < curve.length; i++) {
      const x = (i / (curve.length - 1)) * 8 - 4; // input range ±4 (+12 dB over)
      curve[i] = Math.max(-1, Math.min(1, x));
    }
    shaper.curve = curve;
    // the shaper's input domain is ±1, so scale by 1/4 going in; the curve then outputs clamp(signal)
    const pre = ctx.createGain();
    pre.gain.value = 0.25;
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    const mon = ctx.createGain();
    mon.gain.value = 0;
    trim.connect(gain);
    gain.connect(preAn);
    gain.connect(pre).connect(shaper).connect(an).connect(mon).connect(engine.input);
    return { trim, gain, preAn, shaper, pre, an, mon, buffer: makeGuitarLoop(ctx, 8, 11) };
  }, []);
  const [gainDb, setGainDb] = useState(0);
  const [on, setOn] = useState(false);
  const [monitor, setMonitor] = useState(0.35);

  useEffect(() => { nodes.gain.gain.setTargetAtTime(dbToGain(gainDb), engine.now, 0.02); }, [gainDb, nodes]);
  useEffect(() => { nodes.mon.gain.setTargetAtTime(on ? monitor : 0, engine.now, 0.03); }, [on, monitor, nodes]);
  useEffect(() => {
    if (!on) return;
    const s = engine.ctx.createBufferSource();
    s.buffer = nodes.buffer;
    s.loop = true;
    s.connect(nodes.trim);
    s.start();
    return () => { safeStop(s); safeDisconnect(s); };
  }, [on, nodes]);
  useStopAll(() => setOn(false));
  useEffect(() => () => safeDisconnect(nodes.trim, nodes.gain, nodes.preAn, nodes.pre, nodes.shaper, nodes.an, nodes.mon), [nodes]);

  // ---------- challenge ----------
  const best = useProgress((s) => (s.widgetData['physics-clip-meter'] as number | undefined) ?? 0);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const [chal, setChal] = useState<{ trimDb: number; progress: number; clips: number; done: boolean; startedAt: number } | null>(null);
  const chalRef = useRef(chal);
  useEffect(() => { nodes.trim.gain.setTargetAtTime(dbToGain(chal?.trimDb ?? -6), engine.now, 0.05); }, [chal?.trimDb, nodes]);

  const startChallenge = () => {
    // a new "player": somewhere between a quiet fingerpicker and a heavy strummer
    const trimDb = -18 + Math.random() * 24;
    setGainDb(trimDb > 0 ? -12 : 12);
    const c = { trimDb, progress: 0, clips: 0, done: false, startedAt: performance.now() };
    chalRef.current = c;
    setChal(c);
    setOn(true);
  };

  // ---------- meters ----------
  const [wrap, width] = useWidth<HTMLDivElement>(600);
  const H = 64;
  const ref = useCanvas2d(width, H);
  const data = useRef(new Float32Array(1024));
  const data2 = useRef(new Float32Array(2048));
  const hold = useRef({ db: -60, t: 0 });
  const window2s = useRef<{ t: number; db: number }[]>([]);
  const [clipLed, setClipLed] = useState(false);
  const clipT = useRef(0);
  const [readout, setReadout] = useState({ peak: -60, rms: -60, win: -60 });
  const lastR = useRef(0);
  const flash = useRef(0);

  useRaf((dt) => {
    // pre-clip peak (what the signal WANTS to be) for the clip LED
    nodes.preAn.getFloatTimeDomainData(data.current);
    let pre = 0;
    for (const v of data.current) pre = Math.max(pre, Math.abs(v));
    // post-clip (the recorded file)
    nodes.an.getFloatTimeDomainData(data2.current);
    let peak = 0, sum = 0;
    for (const v of data2.current) { const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; }
    const pDb = on ? (peak > 0 ? 20 * Math.log10(peak) : -60) : -60;
    const rDb = on ? 20 * Math.log10(Math.sqrt(sum / data2.current.length) || 1e-6) : -60;
    const now = performance.now();
    const clipping = on && pre >= 0.999;
    if (clipping) { clipT.current = now; flash.current = 1; }
    const led = now - clipT.current < 1200;
    if (led !== clipLed) setClipLed(led);
    if (pDb >= hold.current.db || now - hold.current.t > 1500) hold.current = { db: pDb, t: now };
    // 2-second peak window (what a "held peak" reading shows)
    const w = window2s.current;
    w.push({ t: now, db: pDb });
    while (w.length && now - w[0].t > 2000) w.shift();
    const winDb = w.reduce((m, x) => Math.max(m, x.db), -60);
    // challenge scoring
    const c = chalRef.current;
    if (c && !c.done && on) {
      let progress = c.progress;
      let clips = c.clips;
      if (clipping) {
        if (c.progress > 0) clips += 1;
        progress = 0;
      } else if (winDb >= -12 && winDb <= -6 && now - c.startedAt > 2000) progress += dt;
      const done = progress >= GOAL_SECONDS;
      if (progress !== c.progress || done || clips !== c.clips) {
        const next = { ...c, progress, clips, done };
        chalRef.current = next;
        if (done || Math.floor(progress * 4) !== Math.floor(c.progress * 4) || clips !== c.clips || progress === 0) setChal(next);
        if (done) setWidgetData('physics-clip-meter', best + 1);
      }
    }
    if (now - lastR.current > 120) { lastR.current = now; setReadout({ peak: hold.current.db, rms: rDb, win: winDb }); }

    // draw horizontal meter
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext('2d')!;
    g.clearRect(0, 0, width, H);
    const toX = (db: number) => ((Math.max(-48, Math.min(0, db)) + 48) / 48) * (width - 20) + 10;
    const top = 14, bh = 22;
    g.fillStyle = '#05060a';
    g.fillRect(10, top, width - 20, bh);
    // zones
    g.fillStyle = 'rgba(93,255,158,0.14)';
    g.fillRect(toX(-12), top - 6, toX(-6) - toX(-12), bh + 12);
    g.fillStyle = 'rgba(255,77,94,0.18)';
    g.fillRect(toX(-1), top - 6, toX(0) - toX(-1) + 1, bh + 12);
    // bars
    const grad = g.createLinearGradient(toX(-48), 0, toX(0), 0);
    grad.addColorStop(0, '#1fd17a');
    grad.addColorStop((48 - 12) / 48, '#5dff9e');
    grad.addColorStop((48 - 6) / 48, '#ffe45c');
    grad.addColorStop((48 - 1.5) / 48, '#ff4d5e');
    grad.addColorStop(1, '#ff4d5e');
    g.globalAlpha = 0.45;
    g.fillStyle = grad;
    g.fillRect(10, top, toX(pDb) - 10, bh);
    g.globalAlpha = 1;
    g.fillRect(10, top + 6, toX(rDb) - 10, bh - 12);
    g.fillStyle = '#05060a';
    for (let x = 10; x < width - 10; x += 5) g.fillRect(x, top, 1, bh);
    g.fillStyle = hold.current.db > -0.1 ? '#ff4d5e' : '#ffffff';
    g.fillRect(toX(hold.current.db) - 1, top - 2, 2.5, bh + 4);
    // scale
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.font = '9px "JetBrains Mono", monospace';
    g.textAlign = 'center';
    [-48, -36, -24, -18, -12, -6, -3, 0].forEach((db) => g.fillText(String(db), toX(db), H - 4));
    g.fillStyle = '#5dff9e';
    g.font = '600 9px Inter, sans-serif';
    g.fillText('TARGET PEAKS', (toX(-12) + toX(-6)) / 2, 9);
    g.textAlign = 'left';
    if (flash.current > 0) {
      g.fillStyle = `rgba(255,77,94,${flash.current * 0.35})`;
      g.fillRect(0, 0, width, H);
      flash.current = Math.max(0, flash.current - dt * 3);
    }
  });

  const pk = readout.win;
  let insight: string;
  let tone: 'amber' | 'green' | 'red' | 'cyan' = 'amber';
  if (!on) insight = 'Press play: a clean fingerpicked guitar with a big strum at the end of each phrase. Set the input gain so even that strum stays out of the red.';
  else if (clipLed) { insight = 'CLIPPED. The converter ran out of numbers and sliced the wave tops flat (look at the scope). That distortion is now baked into the recording: no plugin can undo it. Turn the gain down.'; tone = 'red'; }
  else if (pk > -6) insight = `Peaks around ${pk.toFixed(1)} dBFS: technically not clipping, but hot. One harder strum and you're over. On 24-bit there's zero benefit to living up here.`;
  else if (pk >= -12) { insight = `Peaks around ${pk.toFixed(1)} dBFS: the sweet spot. ${(0 - pk).toFixed(0)} dB of headroom for surprises, and the noise floor of a 24-bit recording is still ~100 dB below you.`; tone = 'green'; }
  else if (pk >= -24) { insight = `Peaks around ${pk.toFixed(1)} dBFS: a little conservative but totally usable in 24-bit. You can turn it up later with clip gain, losslessly. Too quiet beats too loud.`; tone = 'cyan'; }
  else insight = `Peaks around ${pk.toFixed(1)} dBFS: too quiet. Raising it later raises the preamp/room noise too. Add gain at the source (the preamp), not the fader.`;

  return (
    <Panel
      title="Clip-o-Meter · set your recording level"
      accent="#ff4d5e"
      right={<div className="flex items-center gap-3"><span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] font-bold" style={{ color: clipLed ? '#ff4d5e' : '#5d6375' }}><Led on={clipLed} color="var(--color-red)" size={10} /> CLIP</span><PlayButton playing={on} onToggle={() => setOn(!on)} /></div>}
    >
      <div className="grid md:grid-cols-[auto_1fr] gap-5 items-center">
        <div className="flex gap-3 justify-center items-end">
          <Knob label="Input gain" value={gainDb} min={-24} max={30} step={0.5} onChange={setGainDb} format={(v) => fmt.db(v)} defaultValue={0} size={96} color={clipLed ? '#ff4d5e' : '#ffb547'} />
          <Knob label="Monitor vol" value={monitor} min={0} max={0.6} onChange={setMonitor} format={(v) => fmt.pct(v / 0.6)} defaultValue={0.35} size={56} color="#35e0ff" />
        </div>
        <div className="min-w-0 space-y-2">
          <div ref={wrap} className="rounded-xl bg-black/80 border border-line overflow-hidden"><canvas ref={ref} className="block" /></div>
          <Scope analyser={nodes.an} height={96} color={clipLed ? '#ff4d5e' : '#5dff9e'} label="Recorded waveform: watch the tops flatten when you clip" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        <Readout label="Peak (held)" value={on ? fmt.db(readout.peak) : '-∞ dB'} color={readout.peak > -1 ? '#ff4d5e' : '#ffb547'} />
        <Readout label="RMS (average)" value={on ? fmt.db(readout.rms) : '-∞ dB'} color="#5dff9e" />
        <Readout label="Headroom" value={on ? `${Math.max(0, -readout.win).toFixed(1)} dB` : '-'} color="#35e0ff" />
      </div>
      <Insight tone={tone}>{insight}</Insight>

      <div className="mt-4 rounded-xl border border-green/40 bg-green/[0.05] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Label>Challenge · new player, new level</Label>
          <Badge color="#5dff9e">sessions nailed: {best}</Badge>
        </div>
        <p className="text-sm text-dim mb-3">Each challenge brings a "player" who plays at an unknown loudness. Ride the input gain until the held peaks sit in the green zone (−12 to −6 dBFS) for {GOAL_SECONDS} seconds total. Any clip resets the progress. Just like a real session.</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="sm" onClick={startChallenge}>{chal ? 'New player' : 'Start challenge'}</Button>
          {chal && (
            <div className="flex-1 min-w-[160px]">
              <div className="h-3 rounded-full bg-black/60 border border-line overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (chal.progress / GOAL_SECONDS) * 100)}%`, background: '#5dff9e', boxShadow: '0 0 14px #5dff9e' }} />
              </div>
              <div className="text-xs mt-1 font-mono text-dim">
                {chal.done ? <span className="text-green glow-green font-semibold">Level set like a pro! The player was {chal.trimDb > 0 ? 'loud' : 'quiet'}; you ended at {fmt.db(gainDb)} gain.</span> : `${chal.progress.toFixed(1)} / ${GOAL_SECONDS} s in the zone · clips: ${chal.clips}`}
              </div>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}

export default function ClipMeter() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
