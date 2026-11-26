import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Button, Panel, PowerGate, Readout, Segmented, useRaf, useThrottledState, useWidth } from '@/design-system';
import { useProgress } from '@/state/progress';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, safeDisconnect, analyserRmsDb,
  STEM_IDS, STEM_INFO, SECTIONS, VOX_PHRASES, BAR_SEC, BEAT_SEC, SONG_BARS,
  type DemoStemId, type DemoSong, type MultitrackRig,
} from './lib';

const TARGET_RMS: Record<DemoStemId, number> = {
  kick: -19, snare: -21, hats: -31, bass: -20, gtrL: -25, gtrR: -25, keys: -29, vox: -19.5,
};
const PAN: Record<DemoStemId, number> = { kick: 0, snare: 0, hats: 0.35, bass: 0, gtrL: -0.9, gtrR: 0.9, keys: -0.35, vox: 0 };
/** In the chorus the band "opens up": these stems get louder, so the vocal needs a ride. */
const CHORUS_LIFT: Partial<Record<DemoStemId, number>> = { gtrL: 4.5, gtrR: 4.5, keys: 5, hats: 3, snare: 1.5 };

const N = 64; // automation points (8 per bar)
type Lane = 'volume' | 'send';
type AutoMode = 'read' | 'touch' | 'latch' | 'write';
const RANGE: Record<Lane, [number, number]> = { volume: [-12, 12], send: [-40, 0] };
const OFF_SEND = -39.5;

function bufferRmsDb(b: AudioBuffer) {
  const d = b.getChannelData(0);
  let s = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { s += d[i] * d[i]; n++; }
  return 10 * Math.log10(s / Math.max(1, n) + 1e-12);
}

const valueAt = (c: Float32Array, frac: number) => {
  const p = Math.max(0, Math.min(0.99999, frac)) * N - 0.5;
  const i = Math.floor(p);
  const t = p - i;
  const a = c[Math.max(0, i)], b = c[Math.min(N - 1, i + 1)];
  return a + (b - a) * t;
};

/** Static check of the send lane: throws on the last phrase of each 4-bar section only. */
function scoreThrows(c: Float32Array) {
  const inThrow = (i: number) => (i >= 3 * 8 + 4 && i < 4 * 8) || (i >= 7 * 8 + 4 && i < 8 * 8);
  let hit = 0, hits = 0, spill = 0, rest = 0;
  for (let i = 0; i < N; i++) {
    if (inThrow(i)) { hits++; if (c[i] > -14) hit++; }
    else { rest++; if (c[i] > -24) spill++; }
  }
  return { hitFrac: hit / hits, spillFrac: spill / rest };
}

function buildGraph() {
  const ctx = engine.ctx;
  const voxAuto = ctx.createGain();
  const delayIn = ctx.createGain();
  const delay = ctx.createDelay(2);
  delay.delayTime.value = BEAT_SEC; // 1/4 note at 96 BPM = 625 ms
  const fb = ctx.createGain();
  fb.gain.value = 0.42;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 350;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3800;
  const ret = ctx.createGain();
  ret.gain.value = 0.85;
  delayIn.connect(delay).connect(hp).connect(lp).connect(ret);
  lp.connect(fb).connect(delay);
  const lifts = Object.fromEntries(Object.keys(CHORUS_LIFT).map((id) => [id, ctx.createGain()])) as Record<string, GainNode>;
  return { voxAuto, delayIn, delay, fb, hp, lp, ret, lifts };
}
type Graph = ReturnType<typeof buildGraph>;

function AutomationBody({ song, rig, initialLane }: { song: DemoSong; rig: MultitrackRig; initialLane: Lane }) {
  const mt = rig.mt!;
  const [lane, setLane] = useState<Lane>(initialLane);
  const [mode, setMode] = useState<AutoMode>('read');
  const [ver, setVer] = useState(0); // bumps when the curve is edited (for static checks)
  const curves = useRef<Record<Lane, Float32Array>>({ volume: new Float32Array(N).fill(0), send: new Float32Array(N).fill(-40) });
  const [graph, setGraph] = useState<Graph | null>(null);
  const [live, setLive] = useThrottledState({ ratio: 0, cur: 0 }, 150);
  const [result, setResult] = useState<{ verse: number; chorus: number } | null>(null);
  const setWidgetData = useProgress((s) => s.setWidgetData);

  const base = useMemo(() => Object.fromEntries(STEM_IDS.map((id) => [id, Math.max(-40, Math.min(6, TARGET_RMS[id] - bufferRmsDb(song.byId[id].buffer)))])) as Record<DemoStemId, number>, [song]);

  useEffect(() => {
    const g = buildGraph();
    setGraph(g);
    return () => {
      safeDisconnect(g.voxAuto, g.delayIn, g.delay, g.fb, g.hp, g.lp, g.ret, ...Object.values(g.lifts));
      setGraph(null);
    };
  }, []);

  // wire: static balance, vox automation gain insert, chorus lift inserts, vox delay send
  const voxSend = useRef<GainNode | null>(null);
  useEffect(() => {
    if (!graph) return;
    graph.ret.connect(mt.bus);
    const inserted: (typeof mt.channels)[number][] = [];
    mt.channels.forEach((ch) => {
      const id = ch.stem.id as DemoStemId;
      ch.setFaderDb(base[id]);
      ch.setPan(PAN[id]);
      if (id === 'vox') {
        ch.setInsert(graph.voxAuto, graph.voxAuto);
        inserted.push(ch);
        const s = ch.addSend(graph.delayIn);
        voxSend.current = s;
      } else if (graph.lifts[id]) {
        ch.setInsert(graph.lifts[id], graph.lifts[id]);
        inserted.push(ch);
      }
    });
    return () => {
      inserted.forEach((ch) => { try { ch.setInsert(null, null); } catch { /* gone */ } });
      safeDisconnect(voxSend.current);
      voxSend.current = null;
      try { graph.ret.disconnect(mt.bus); } catch { /* noop */ }
    };
  }, [mt, graph, base]);

  // ---------------- per-frame automation playback + measurement ----------------
  const holding = useRef(false);
  const latched = useRef(false);
  const ride = useRef(0);
  const cap = useRef<HTMLDivElement>(null);
  const capVal = useRef<HTMLSpanElement>(null);
  const meas = useRef({ last: 0, v: { s: 0, n: 0 }, c: { s: 0, n: 0 } });
  const voxBuf = useMemo(() => new Float32Array(1024), []);
  const busBuf = useMemo(() => new Float32Array(2048), []);
  const curVoxDb = useRef(0);

  useEffect(() => {
    if (!rig.playing) latched.current = false;
  }, [rig.playing]);

  useRaf(() => {
    if (!graph) return;
    const playing = rig.playing;
    const pos = playing ? mt.position : 0;
    const frac = pos / mt.duration;
    const idx = Math.min(N - 1, Math.floor(frac * N));
    const inChorus = pos >= 4 * BAR_SEC;
    const c = curves.current[lane];
    let v = valueAt(c, frac);
    // write behaviour
    if (playing && mode !== 'read') {
      const writing = mode === 'write' || (mode === 'touch' && holding.current) || (mode === 'latch' && (holding.current || latched.current));
      if (holding.current && mode === 'latch') latched.current = true;
      if (writing) {
        c[idx] = ride.current;
        v = ride.current;
      }
    }
    const keepRide = holding.current || (playing && mode === 'write') || (playing && mode === 'latch' && latched.current);
    if (!keepRide) ride.current = v;
    const shown = keepRide ? ride.current : v;

    // apply both lanes
    const volDb = lane === 'volume' ? shown : valueAt(curves.current.volume, frac);
    const sendDb = lane === 'send' ? shown : valueAt(curves.current.send, frac);
    curVoxDb.current = volDb;
    graph.voxAuto.gain.setTargetAtTime(dbToGain(volDb), engine.now, 0.02);
    voxSend.current?.gain.setTargetAtTime(sendDb <= OFF_SEND ? 0 : dbToGain(sendDb), engine.now, 0.02);
    Object.entries(CHORUS_LIFT).forEach(([id, db]) => graph.lifts[id].gain.setTargetAtTime(playing && inChorus ? dbToGain(db!) : 1, engine.now, 0.08));

    // fader cap
    const [lo, hi] = RANGE[lane];
    if (cap.current) cap.current.style.bottom = `calc(${((shown - lo) / (hi - lo)) * 100}% - 9px)`;
    if (capVal.current) capVal.current.textContent = lane === 'send' && shown <= OFF_SEND ? 'off' : `${shown > 0 ? '+' : ''}${shown.toFixed(1)}`;

    // vox-to-mix measurement
    if (playing) {
      const vox = mt.channels.find((ch) => ch.stem.id === 'vox')!;
      const vd = analyserRmsDb(vox.analyser, voxBuf);
      const md = analyserRmsDb(mt.busAnalyser, busBuf);
      const m = meas.current;
      if (pos < m.last - 1) {
        if (m.v.n > 20 && m.c.n > 20) setResult({ verse: m.v.s / m.v.n, chorus: m.c.s / m.c.n });
        m.v = { s: 0, n: 0 };
        m.c = { s: 0, n: 0 };
      }
      m.last = pos;
      if (vd > -45 && md > -60) {
        const r = vd - md;
        const acc = inChorus ? m.c : m.v;
        acc.s += r;
        acc.n++;
        setLive({ ratio: r, cur: volDb });
      }
    } else {
      meas.current.last = 0;
    }
  });

  // save success
  const sits = result && Math.abs(result.chorus - result.verse) <= 1.5;
  useEffect(() => {
    if (sits) setWidgetData('mix-automation', { solved: true, at: Date.now() });
  }, [sits, setWidgetData]);

  // ---------------- fader interaction ----------------
  const track = useRef<HTMLDivElement>(null);
  const faderFromEvent = (e: React.PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    const n = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
    const [lo, hi] = RANGE[lane];
    ride.current = Math.round((lo + n * (hi - lo)) * 2) / 2;
  };

  // ---------------- curve drawing ----------------
  const [wrap, width] = useWidth<HTMLDivElement>(700);
  const H = 210;
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = width * dpr;
    c.height = H * dpr;
    c.style.width = `${width}px`;
    c.style.height = `${H}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [width]);
  const peaks = useMemo(() => {
    const d = song.byId.vox.buffer.getChannelData(0);
    const cols = 400;
    const out = new Float32Array(cols);
    const step = Math.floor(d.length / cols);
    for (let i = 0; i < cols; i++) {
      let m = 0;
      for (let j = i * step; j < (i + 1) * step; j += 8) m = Math.max(m, Math.abs(d[j]));
      out[i] = m;
    }
    const mx = Math.max(...out) || 1;
    return out.map((v) => v / mx);
  }, [song]);

  const dbToY = (db: number) => {
    const [lo, hi] = RANGE[lane];
    return 12 + (1 - (db - lo) / (hi - lo)) * (H - 30);
  };
  const yToDb = (y: number) => {
    const [lo, hi] = RANGE[lane];
    const n = 1 - (y - 12) / (H - 30);
    return Math.round(Math.max(lo, Math.min(hi, lo + n * (hi - lo))) * 2) / 2;
  };

  useRaf(() => {
    const cv = canvas.current;
    if (!cv) return;
    const g = cv.getContext('2d')!;
    const w = width;
    g.clearRect(0, 0, w, H);
    // sections
    SECTIONS.forEach((s) => {
      g.fillStyle = s.color + '0f';
      g.fillRect((s.from / SONG_BARS) * w, 0, ((s.to - s.from) / SONG_BARS) * w, H);
      g.fillStyle = s.color + 'aa';
      g.font = '700 9px Inter, sans-serif';
      g.fillText(s.label.toUpperCase(), (s.from / SONG_BARS) * w + 6, 11);
    });
    // throw targets (send lane)
    if (lane === 'send') {
      [[3.5, 4], [7.5, 8]].forEach(([a, b]) => {
        g.fillStyle = 'rgba(155,107,255,0.14)';
        g.fillRect((a / SONG_BARS) * w, 0, ((b - a) / SONG_BARS) * w, H);
        g.fillStyle = 'rgba(155,107,255,0.8)';
        g.font = '600 9px Inter, sans-serif';
        g.fillText('THROW', (a / SONG_BARS) * w + 4, H - 22);
      });
    }
    // bar lines
    for (let i = 0; i <= SONG_BARS; i++) {
      const x = (i / SONG_BARS) * w;
      g.strokeStyle = 'rgba(255,255,255,0.08)';
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
      if (i < SONG_BARS) { g.fillStyle = 'rgba(255,255,255,0.3)'; g.font = '9px "JetBrains Mono", monospace'; g.fillText(String(i + 1), x + 3, H - 4); }
    }
    // vox phrases + waveform
    const dur = mt.duration;
    VOX_PHRASES.forEach((p) => {
      g.fillStyle = 'rgba(250,204,21,0.07)';
      g.fillRect((p.start / dur) * w, H - 16, ((p.end - p.start) / dur) * w, 10);
    });
    g.fillStyle = 'rgba(250,204,21,0.22)';
    const mid = H / 2 + 6;
    for (let i = 0; i < peaks.length; i++) {
      const x = (i / peaks.length) * w;
      const h = peaks[i] * (H * 0.32);
      g.fillRect(x, mid - h, Math.max(1, w / peaks.length), h * 2);
    }
    // unity / off line
    const [lo, hi] = RANGE[lane];
    const ref = lane === 'volume' ? 0 : -20;
    g.setLineDash([4, 4]);
    g.strokeStyle = 'rgba(255,181,71,0.25)';
    g.beginPath(); g.moveTo(0, dbToY(ref)); g.lineTo(w, dbToY(ref)); g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.font = '9px "JetBrains Mono", monospace';
    g.fillText(`${hi > 0 ? '+' : ''}${hi} dB`, w - 40, 20);
    g.fillText(lane === 'volume' ? '0 dB' : '-20 dB', w - 40, dbToY(ref) - 3);
    g.fillText(lane === 'volume' ? `${lo} dB` : 'off', w - 40, H - 22);
    // curve
    const c = curves.current[lane];
    const col = lane === 'volume' ? '#ffb547' : '#9b6bff';
    g.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const y = dbToY(valueAt(c, x / w));
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokeStyle = col;
    g.lineWidth = 2.5;
    g.shadowColor = col;
    g.shadowBlur = 12;
    g.stroke();
    g.shadowBlur = 0;
    g.lineTo(w, H); g.lineTo(0, H); g.closePath();
    g.fillStyle = col + '14';
    g.fill();
    // nodes
    g.fillStyle = col;
    for (let i = 0; i < N; i++) {
      const x = ((i + 0.5) / N) * w;
      g.beginPath(); g.arc(x, dbToY(c[i]), 1.8, 0, Math.PI * 2); g.fill();
    }
    // playhead
    if (rig.playing) {
      const x = (mt.position / dur) * w;
      g.fillStyle = '#ffffff';
      g.shadowColor = col;
      g.shadowBlur = 10;
      g.fillRect(x - 1, 0, 2, H);
      g.shadowBlur = 0;
      g.beginPath(); g.arc(x, dbToY(lane === 'volume' ? curVoxDb.current : valueAt(c, x / w)), 5, 0, Math.PI * 2); g.fillStyle = col; g.fill();
    }
  });

  const lastDraw = useRef<{ i: number; v: number } | null>(null);
  const drawAt = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const i = Math.max(0, Math.min(N - 1, Math.floor(((e.clientX - r.left) / r.width) * N)));
    const v = yToDb(e.clientY - r.top);
    const c = curves.current[lane];
    const prev = lastDraw.current;
    if (prev && prev.i !== i) {
      const step = i > prev.i ? 1 : -1;
      for (let k = prev.i; k !== i; k += step) c[k] = prev.v + ((v - prev.v) * (k - prev.i)) / (i - prev.i);
    }
    c[i] = v;
    lastDraw.current = { i, v };
  };

  // ---------------- curve tools ----------------
  const setCurve = (fn: (i: number) => number) => {
    const c = curves.current[lane];
    for (let i = 0; i < N; i++) c[i] = fn(i);
    setVer((x) => x + 1);
  };
  const reset = () => setCurve(() => (lane === 'volume' ? 0 : -40));
  const smooth = () => {
    const c = curves.current[lane];
    const s = Array.from(c);
    setCurve((i) => (s[Math.max(0, i - 1)] + 2 * s[i] + s[Math.min(N - 1, i + 1)]) / 4);
  };
  const suggest = () =>
    lane === 'volume'
      ? setCurve((i) => (i < 31 ? 0 : i < 33 ? 2 : 3.5))
      : setCurve((i) => ((i >= 28 && i < 32) || (i >= 60 && i < 64) ? -6 : -40));

  // ---------------- insight ----------------
  void ver;
  const throws = scoreThrows(curves.current.send);
  let insight: string;
  let good = false;
  if (lane === 'send') {
    if (throws.hitFrac > 0.75 && throws.spillFrac < 0.12) {
      good = true;
      insight = 'Perfect throws: the delay only catches the last word of each section and repeats into the gap, then gets out of the way. That is a send throw: the classic "echo on the last word" move.';
    } else if (throws.spillFrac > 0.4) insight = 'Your delay send is up almost everywhere: that is just a wet vocal, not a throw. Keep the send off (bottom) and only lift it on the last phrase of bar 4 and bar 8 (purple zones).';
    else if (throws.hitFrac < 0.5) insight = 'Draw the send up in the purple THROW zones (end of bars 4 and 8) so the last word echoes into the space before the next section.';
    else insight = `Close! Throws catch ${Math.round(throws.hitFrac * 100)}% of the target, with ${Math.round(throws.spillFrac * 100)}% spill elsewhere. Tighten it up.`;
  } else if (result) {
    const d = result.chorus - result.verse;
    if (Math.abs(d) <= 1.5) {
      good = true;
      insight = `It sits! Vocal-to-mix: verse ${result.verse.toFixed(1)} dB, chorus ${result.chorus.toFixed(1)} dB (${d >= 0 ? '+' : ''}${d.toFixed(1)}). The band got bigger and you rode the vocal with it: that's what pros mean by "a mix is a performance".`;
    } else if (d < 0) insight = `Chorus vocal is buried ${Math.abs(d).toFixed(1)} dB deeper than in the verse (the guitars and keys open up at bar 5). Draw the vox lane up through bars 5–8, or switch to Touch and ride the fader live.`;
    else insight = `Now the chorus vocal is ${d.toFixed(1)} dB more forward than the verse: it's riding on top of the band. Pull it back a little so it stays consistent.`;
  } else
    insight = rig.playing
      ? `Listening… vocal is ${live.ratio.toFixed(1)} dB under the mix right now. Let it loop once through the chorus (bars 5–8) to get a verdict.`
      : 'Challenge: the band opens up in the chorus (bars 5–8). Draw a volume ride on the vocal so it sits at the same level against the band in both sections. Press play and let it loop.';

  return (
    <Panel
      title="Automation lane · Lead vox"
      right={<Segmented<Lane> size="sm" value={lane} onChange={(l) => { setLane(l); lastDraw.current = null; }} options={[{ value: 'volume', label: 'Volume' }, { value: 'send', label: 'Delay send' }]} />}
    >
      <div className="space-y-4">
        <Transport rig={rig} />
        <div className="grid grid-cols-[1fr_auto] gap-3 items-stretch">
          <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line min-w-0 touch-none cursor-crosshair"
            onPointerDown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); lastDraw.current = null; drawAt(e); }}
            onPointerMove={(e) => { if (e.buttons & 1) drawAt(e); }}
            onPointerUp={() => { lastDraw.current = null; setVer((x) => x + 1); }}
          >
            <canvas ref={canvas} className="block" />
          </div>
          <div className="flex flex-col items-center gap-2 w-[64px]">
            <Label>{lane === 'volume' ? 'Vox' : 'Send'}</Label>
            <div
              ref={track}
              className={`relative touch-none ${mode === 'read' ? 'cursor-not-allowed' : 'cursor-grab'}`}
              style={{ height: 160, width: 36 }}
              onPointerDown={(e) => { if (mode === 'read') return; (e.currentTarget as Element).setPointerCapture(e.pointerId); holding.current = true; faderFromEvent(e); }}
              onPointerMove={(e) => { if (holding.current) faderFromEvent(e); }}
              onPointerUp={() => { holding.current = false; setVer((x) => x + 1); }}
              onPointerCancel={() => { holding.current = false; }}
            >
              <div className="absolute rounded-full bg-black/70 border border-line" style={{ left: 15, width: 6, top: 0, bottom: 0 }} />
              <div
                ref={cap}
                className="absolute rounded-[4px]"
                style={{
                  left: 2, width: 32, height: 18, bottom: 'calc(50% - 9px)',
                  background: 'linear-gradient(180deg,#4a5168,#20242f 45%,#14171f 55%,#30364a)', border: '1px solid #000',
                  boxShadow: `0 4px 10px rgba(0,0,0,.7), 0 0 14px ${lane === 'volume' ? '#ffb54788' : '#9b6bff88'}`,
                }}
              >
                <div className="absolute bg-white/80" style={{ left: 4, right: 4, top: 8, height: 1.5 }} />
              </div>
            </div>
            <span ref={capVal} className="font-mono text-[11px] tabular-nums text-text">0.0</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Label>Mode</Label>
          <Segmented<AutoMode>
            size="sm"
            value={mode}
            onChange={setMode}
            options={[{ value: 'read', label: 'Read' }, { value: 'touch', label: 'Touch' }, { value: 'latch', label: 'Latch' }, { value: 'write', label: 'Write' }]}
          />
          <div className="flex-1" />
          <Button size="sm" onClick={smooth}>Smooth</Button>
          <Button size="sm" onClick={reset}>Reset lane</Button>
          <Button size="sm" variant="subtle" onClick={suggest}>Show me</Button>
          {lane === 'volume' && <Readout label="Vox vs mix" value={rig.playing ? `${live.ratio.toFixed(1)} dB` : '—'} color="var(--color-yellow)" />}
        </div>
        <div className="text-xs text-dim leading-relaxed">
          {mode === 'read' && 'READ: the lane plays back what you drew. Draw directly on the lane with the mouse.'}
          {mode === 'touch' && 'TOUCH: while playing, grab the fader to overwrite; let go and it snaps back to the existing curve.'}
          {mode === 'latch' && 'LATCH: like touch, but after you let go it keeps writing your last fader value until you stop playback.'}
          {mode === 'write' && 'WRITE: overwrites the whole lane from the moment playback starts, even if you never touch the fader. Dangerous: use it once, then go back to Read.'}
        </div>
        <Insight color={good ? 'var(--color-green)' : lane === 'send' ? 'var(--color-violet)' : 'var(--color-amber)'} icon={good ? '✓' : '◆'}>{insight}</Insight>
        <div className="text-[10px] text-faint font-mono">Delay: 1/4 note = 60,000 / 96 BPM = {Math.round(BEAT_SEC * 1000)} ms · {STEM_INFO.vox.name} automation runs pre-fader</div>
      </div>
    </Panel>
  );
}

function Inner({ lane = 'volume' }: { lane?: Lane }) {
  const song = useDemoSong();
  const rig = useMultitrack(song);
  if (!song || !rig.mt)
    return (
      <Panel title="Automation lane · Lead vox">
        <SongLoading />
      </Panel>
    );
  return <AutomationBody song={song} rig={rig} initialLane={lane === 'send' ? 'send' : 'volume'} />;
}

export default function Automation(props: { lane?: Lane }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
