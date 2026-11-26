import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Knob, LevelMeter, Panel, PowerGate, Readout, Segmented, Toggle, fmt, useRaf, useThrottledState, useWidth } from '@/design-system';
import { useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, BAR_SEC, BEAT_SEC, SONG_BARS, STEM_INFO, safeDisconnect, type DemoSong } from './lib';

type Mode = 'bass' | 'pump';

/** Kick hits of the demo song (seconds from song start): beats 0, 1.5, 2 every bar, + 2.75 on odd bars. */
const KICK_HITS: number[] = [];
for (let bar = 0; bar < SONG_BARS; bar++) {
  [0, 1.5, 2, 2.75].forEach((b, i) => {
    if (i === 3 && bar % 2 === 0) return;
    KICK_HITS.push(bar * BAR_SEC + b * BEAT_SEC);
  });
}
/** EDM-style "ghost" four-on-the-floor trigger: every quarter note. */
const QUARTER_HITS: number[] = Array.from({ length: SONG_BARS * 4 }, (_, i) => i * BEAT_SEC);

function useHiDpi(w: number, h: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * dpr;
    c.height = h * dpr;
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [w, h]);
  return ref;
}

function holdParam(p: AudioParam, t: number) {
  if (typeof p.cancelAndHoldAtTime === 'function') p.cancelAndHoldAtTime(t);
  else p.cancelScheduledValues(t);
}

/** Simulate the ducking gain (linear) across `span` seconds starting at song time 0, sampled every `dt`. */
function simulate(hits: number[], duckLin: number, attackMs: number, releaseMs: number, span: number, dt = 0.002) {
  const out = new Float32Array(Math.ceil(span / dt));
  const a = Math.max(0.0003, attackMs / 3000);
  const r = Math.max(0.002, releaseMs / 4000);
  const atk = attackMs / 1000;
  let g = 1;
  // warm up one span so the start is steady-state
  for (let pass = 0; pass < 2; pass++) {
    let h = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i * dt;
      while (h + 1 < hits.length && hits[h + 1] <= t) h++;
      const last = hits[h] <= t ? hits[h] : hits[hits.length - 1] - span;
      const inAttack = t - last < atk;
      const target = inAttack ? duckLin : 1;
      g += (target - g) * (1 - Math.exp(-dt / (inAttack ? a : r)));
      out[i] = g;
    }
  }
  return out;
}

function Body({ song, mode: modeProp = 'bass' }: { song: DemoSong; mode?: string }) {
  const rig = useMultitrack(song);
  const [mode, setMode] = useState<Mode>(modeProp === 'pump' ? 'pump' : 'bass');
  const [on, setOn] = useState(true);
  const [depth, setDepth] = useState(mode === 'pump' ? 16 : 8);
  const [attack, setAttack] = useState(mode === 'pump' ? 3 : 2);
  const [release, setRelease] = useState(mode === 'pump' ? 260 : 110);
  const [read, setRead] = useThrottledState(0, 100);

  const changeMode = (m: Mode) => {
    setMode(m);
    setDepth(m === 'pump' ? 16 : 8);
    setRelease(m === 'pump' ? 260 : 110);
    setAttack(m === 'pump' ? 3 : 2);
  };

  const n = useMemo(() => ({ bassDuck: engine.ctx.createGain(), keysDuck: engine.ctx.createGain() }), []);

  // insert duck gains on bass & keys; set a mix that makes the effect audible
  useEffect(() => {
    const mt = rig.mt;
    if (!mt) return;
    const bass = mt.channels.find((c) => c.stem.id === 'bass');
    const keys = mt.channels.find((c) => c.stem.id === 'keys');
    bass?.setInsert(n.bassDuck, n.bassDuck);
    keys?.setInsert(n.keysDuck, n.keysDuck);
    return () => {
      try { bass?.setInsert(null, null); } catch { /* noop */ }
      try { keys?.setInsert(null, null); } catch { /* noop */ }
    };
  }, [rig.mt, n]);

  useEffect(() => {
    const mt = rig.mt;
    if (!mt) return;
    const lv: Record<string, [number, number]> =
      mode === 'pump'
        ? { kick: [0, 0], snare: [-6, 0], hats: [-10, 0.3], bass: [-2, 0], gtrL: [-60, 0], gtrR: [-60, 0], keys: [9, 0], vox: [-60, 0] }
        : { kick: [0, 0], snare: [-5, 0], hats: [-12, 0.3], bass: [2, 0], gtrL: [-14, -0.8], gtrR: [-14, 0.8], keys: [-12, 0.3], vox: [-8, 0] };
    mt.channels.forEach((c) => {
      const [db, pan] = lv[c.stem.id] ?? [0, 0];
      c.setFaderDb(db);
      c.setPan(pan);
    });
  }, [rig.mt, mode]);

  const hits = mode === 'pump' ? QUARTER_HITS : KICK_HITS;
  const targets = useMemo(() => (mode === 'pump' ? [n.keysDuck, n.bassDuck] : [n.bassDuck]), [mode, n]);

  // scheduler: look ahead and schedule the ducking envelope on each trigger
  useEffect(() => {
    const all = [n.bassDuck, n.keysDuck];
    const now = engine.now;
    all.forEach((g) => {
      holdParam(g.gain, now);
      g.gain.setTargetAtTime(1, now, 0.02);
    });
    const mt = rig.mt;
    if (!mt || !rig.playing || !on) return;
    const duck = dbToGain(-depth);
    const atk = attack / 1000;
    let scheduledTo = engine.now;
    const tick = () => {
      if (!mt.playing) return;
      const t0 = engine.now;
      const origin = t0 - mt.position; // song start (mod duration)
      const horizon = t0 + 0.2;
      const dur = mt.duration;
      const k0 = Math.floor((scheduledTo - origin) / dur);
      for (let k = k0; k <= k0 + 1; k++) {
        for (const h of hits) {
          const t = origin + k * dur + h;
          if (t <= scheduledTo || t > horizon) continue;
          targets.forEach((g) => {
            g.gain.setTargetAtTime(duck, t, Math.max(0.0003, atk / 3));
            g.gain.setTargetAtTime(1, t + atk, Math.max(0.002, release / 4000));
          });
        }
      }
      scheduledTo = horizon;
    };
    tick();
    const id = window.setInterval(tick, 40);
    return () => {
      window.clearInterval(id);
      const t = engine.now;
      all.forEach((g) => {
        holdParam(g.gain, t);
        g.gain.setTargetAtTime(1, t, 0.03);
      });
    };
  }, [rig.mt, rig.playing, on, depth, attack, release, hits, targets, n]);

  useEffect(() => () => safeDisconnect(n.bassDuck, n.keysDuck), [n]);

  // envelope visual (2 bars, the kick pattern repeats every 2 bars)
  const SPAN = BAR_SEC * 2;
  const env = useMemo(() => simulate(hits.filter((h) => h < SPAN), dbToGain(-depth), attack, release, SPAN), [hits, depth, attack, release, SPAN]);
  const [wrap, w] = useWidth<HTMLDivElement>(520);
  const H = 170;
  const cv = useHiDpi(w, H);
  const tgt = mode === 'pump' ? 'keys' : 'bass';
  const tColor = STEM_INFO[tgt].color;

  useRaf(() => {
    const live = targets[0].gain.value;
    setRead(live > 0 ? -20 * Math.log10(live) : 60);
    const c = cv.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, w, H);
    g.fillStyle = '#05060a';
    g.fillRect(0, 0, w, H);
    const top = 18, bot = H - 22;
    const yOf = (lin: number) => {
      const db = lin > 0 ? 20 * Math.log10(lin) : -30;
      return top + (Math.min(24, -db) / 24) * (bot - top);
    };
    // beat grid
    for (let b = 0; b <= 8; b++) {
      const x = (b / 8) * w;
      g.strokeStyle = b % 4 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)';
      g.beginPath(); g.moveTo(x, top - 6); g.lineTo(x, bot); g.stroke();
      if (b < 8) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.font = '9px "JetBrains Mono", monospace'; g.fillText(`${Math.floor(b / 4) + 1}.${(b % 4) + 1}`, x + 3, H - 6); }
    }
    // dB guides
    [6, 12, 18].forEach((d) => {
      const y = top + (d / 24) * (bot - top);
      g.strokeStyle = 'rgba(255,255,255,0.05)';
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.3)';
      g.fillText(`-${d}`, w - 22, y - 2);
    });
    // trigger markers
    hits.filter((h) => h < SPAN).forEach((h) => {
      const x = (h / SPAN) * w;
      g.fillStyle = mode === 'pump' ? '#9b6bff88' : '#8b5cf6';
      g.shadowColor = '#8b5cf6';
      g.shadowBlur = 8;
      g.fillRect(x - 2, 2, 4, 10);
      g.shadowBlur = 0;
    });
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.font = '600 9px Inter, sans-serif';
    g.fillText(mode === 'pump' ? 'GHOST 4-ON-THE-FLOOR TRIGGER' : 'KICK HITS (SIDECHAIN INPUT)', 8, 11);
    // envelope
    if (on) {
      g.beginPath();
      g.moveTo(0, top);
      for (let x = 0; x <= w; x++) {
        const i = Math.min(env.length - 1, Math.floor((x / w) * env.length));
        g.lineTo(x, yOf(env[i]));
      }
      g.lineTo(w, top);
      g.closePath();
      g.fillStyle = `${tColor}22`;
      g.fill();
      g.beginPath();
      for (let x = 0; x <= w; x++) {
        const i = Math.min(env.length - 1, Math.floor((x / w) * env.length));
        x ? g.lineTo(x, yOf(env[i])) : g.moveTo(x, yOf(env[i]));
      }
      g.strokeStyle = tColor;
      g.lineWidth = 2.2;
      g.shadowColor = tColor;
      g.shadowBlur = 10;
      g.stroke();
      g.shadowBlur = 0;
    } else {
      g.strokeStyle = `${tColor}88`;
      g.beginPath(); g.moveTo(0, top); g.lineTo(w, top); g.stroke();
    }
    // playhead + live dot
    const mt = rig.mt;
    if (mt && mt.playing) {
      const ph = (mt.position % SPAN) / SPAN;
      const x = ph * w;
      g.fillStyle = '#ffb547';
      g.shadowColor = '#ffb547';
      g.shadowBlur = 8;
      g.fillRect(x - 1, top - 6, 2, bot - top + 6);
      g.beginPath(); g.arc(x, yOf(live), 5, 0, Math.PI * 2); g.fill();
      g.shadowBlur = 0;
    }
  });

  const beatMs = BEAT_SEC * 1000;
  let msg: string;
  if (!rig.playing) msg = mode === 'pump' ? 'EDM pump: the keys (and bass) get ducked on every beat by a "ghost" kick trigger, so the whole track breathes. Press play.' : 'Kick vs bass: both live around 50–100 Hz. Sidechaining the bass to the kick gets it out of the way for a split second on every hit. Press play.';
  else if (!on) msg = 'Sidechain off: kick and bass pile up in the low end on every hit. Flip it back on and listen to the kick punch through.';
  else if (mode === 'bass') {
    msg = depth > 12 ? `${depth} dB of ducking is a lot: the bass audibly drops out on every kick. For a "felt, not heard" duck, 3–8 dB is typical.` : `The bass dips ${depth} dB for each kick and recovers with a ${fmt.ms(release)} release. `;
    if (release > beatMs * 0.7) msg += ` That release is longer than the gap between some kicks (${Math.round(BEAT_SEC * 500)} ms at the 1.5/2 pair), so the bass never fully comes back.`;
    else if (depth <= 12) msg += 'The kick owns the attack, the bass owns the sustain: the low end gets clearer without anybody noticing a "pump".';
  } else {
    msg = `Every beat (${Math.round(beatMs)} ms apart at 96 BPM) the keys duck ${depth} dB. `;
    msg += release < 120 ? 'Short release: a choppy, gated feel.' : release > beatMs * 0.8 ? 'Release almost as long as a beat: the keys never fully recover. Classic French-house "breathing".' : 'Release tuned so the swell lands just before the next beat: that\'s the pump.';
  }

  return (
    <Panel title="Sidechain Ducking" accent="var(--color-violet)" right={<Toggle on={on} onChange={setOn} label={on ? 'Sidechain on' : 'Off'} color="var(--color-violet)" />}>
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <Segmented<Mode> value={mode} onChange={changeMode} options={[{ value: 'bass', label: 'Kick → Bass' }, { value: 'pump', label: 'EDM pump → Keys' }]} />
      </div>
      <Transport rig={rig} />
      <div className="grid md:grid-cols-[1fr_auto] gap-4 mt-4 items-stretch">
        <div ref={wrap} className="rounded-xl overflow-hidden border border-line min-w-0">
          <canvas ref={cv} className="block" />
        </div>
        <div className="flex md:flex-col gap-3 items-center justify-center">
          <div className="flex flex-col items-center gap-1">
            <Label>Kick</Label>
            <LevelMeter analyser={rig.chan('kick')?.analyser ?? null} height={110} width={10} showScale={false} />
          </div>
          <div className="flex flex-col items-center gap-1">
            <Label>{STEM_INFO[tgt].name}</Label>
            <LevelMeter analyser={rig.chan(tgt)?.analyser ?? null} height={110} width={10} showScale={false} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-4 items-center justify-center md:justify-start">
        <Knob label="Depth" value={depth} min={0} max={24} step={0.5} onChange={setDepth} format={(v) => `-${v.toFixed(1)} dB`} size={64} color="#9b6bff" defaultValue={8} />
        <Knob label="Attack" value={attack} min={0.5} max={40} scale="log" onChange={setAttack} format={fmt.ms} size={64} color="#35e0ff" defaultValue={2} />
        <Knob label="Release" value={release} min={20} max={800} scale="log" onChange={setRelease} format={fmt.ms} size={64} color="#ff3d8b" defaultValue={110} />
        <Readout label="Ducking now" value={`-${Math.min(60, read).toFixed(1)} dB`} color={tColor} />
        <Readout label="1 beat" value={`${Math.round(beatMs)} ms`} color="#ffb547" />
      </div>
      <Insight color="var(--color-violet)">{msg}</Insight>
    </Panel>
  );
}

function Inner(props: { mode?: string }) {
  const song = useDemoSong();
  if (!song) return <SongLoading />;
  return <Body song={song} {...props} />;
}

export default function Sidechain(props: { mode?: string }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
