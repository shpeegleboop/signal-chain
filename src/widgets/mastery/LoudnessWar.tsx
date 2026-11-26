import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { LoopPlayer } from '@/audio/sources';
import { Panel, PowerGate, PlayButton, Readout, Segmented, Toggle, Fader, useRaf, useWidth, useThrottledState } from '@/design-system';
import { useProgress } from '@/state/progress';
import { analyzeLoudness, normalizationGain, LiveLoudness, PLATFORMS, fmtLu, type LoudnessStats } from './loudness';
import { getDemoMix } from './master/demoMix';
import { buildLimiter, renderLimited, peaksOf, type LimiterChain } from './master/limiter';

type Rendered = { buf: AudioBuffer; stats: LoudnessStats };
const WAR_PLATFORMS = PLATFORMS.filter((p) => ['spotify', 'apple', 'youtube'].includes(p.id));
const MONITOR = 0.45; // keep the un-normalized squashed version from blasting

const driveColor = (d: number) => `hsl(${Math.round(190 - (Math.min(18, d) / 18) * 190)}, 100%, 60%)`;

function Loading({ text }: { text: string }) {
  return (
    <div className="h-56 flex flex-col items-center justify-center gap-3 text-dim text-sm">
      <div className="w-10 h-10 rounded-full border-2 border-pink/30 border-t-pink animate-spin" />
      {text}
    </div>
  );
}

/** Waveform of the dynamic master (outline) vs the limited master (filled), scaled by playback gain. */
function BrickView({ orig, proc, gOrig, gProc, color, playhead }: {
  orig: AudioBuffer | null; proc: AudioBuffer | null; gOrig: number; gProc: number; color: string; playhead: () => number;
}) {
  const [wrap, width] = useWidth<HTMLDivElement>(700);
  const H = 180;
  const ref = useRef<HTMLCanvasElement>(null);
  const cols = Math.max(50, Math.floor(width / 2));
  const pO = useMemo(() => (orig ? peaksOf(orig, cols) : null), [orig, cols]);
  const pP = useMemo(() => (proc ? peaksOf(proc, cols) : null), [proc, cols]);
  const disp = useRef({ gO: gOrig, gP: gProc });
  useRaf((dt) => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(width * dpr) || c.height !== H * dpr) {
      c.width = Math.round(width * dpr); c.height = H * dpr;
      c.style.width = `${width}px`; c.style.height = `${H}px`;
    }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, H);
    // animate scale changes (normalization "turning it down")
    const k = Math.min(1, dt * 6);
    disp.current.gO += (gOrig - disp.current.gO) * k;
    disp.current.gP += (gProc - disp.current.gP) * k;
    const mid = H / 2, amp = H / 2 - 6;
    // 0 dBFS and −1 dBTP guide lines
    [[1, 'rgba(255,77,94,.45)', '0 dBFS'], [0.891, 'rgba(255,181,71,.3)', '−1']].forEach(([v, col, lab]) => {
      g.strokeStyle = col as string; g.setLineDash([4, 4]);
      [mid - (v as number) * amp, mid + (v as number) * amp].forEach((y) => { g.beginPath(); g.moveTo(0, y); g.lineTo(width, y); g.stroke(); });
      g.setLineDash([]);
      g.fillStyle = col as string; g.font = '9px "JetBrains Mono", monospace';
      g.fillText(lab as string, 4, mid - (v as number) * amp - 3);
    });
    const colW = width / cols;
    if (pP) {
      g.fillStyle = color;
      g.shadowColor = color; g.shadowBlur = 10; g.globalAlpha = 0.85;
      for (let i = 0; i < cols; i++) {
        const y0 = mid - pP.max[i] * disp.current.gP * amp, y1 = mid - pP.min[i] * disp.current.gP * amp;
        g.fillRect(i * colW, y0, Math.max(1, colW - 0.5), Math.max(1, y1 - y0));
      }
      g.globalAlpha = 1; g.shadowBlur = 0;
    }
    if (pO) {
      g.strokeStyle = 'rgba(53,224,255,.9)'; g.lineWidth = 1.2;
      g.beginPath();
      for (let i = 0; i < cols; i++) { const y = mid - pO.max[i] * disp.current.gO * amp; i ? g.lineTo(i * colW, y) : g.moveTo(0, y); }
      g.stroke();
      g.beginPath();
      for (let i = 0; i < cols; i++) { const y = mid - pO.min[i] * disp.current.gO * amp; i ? g.lineTo(i * colW, y) : g.moveTo(0, y); }
      g.stroke();
    }
    const x = playhead() * width;
    if (x > 0) { g.fillStyle = '#ffb547'; g.shadowColor = '#ffb547'; g.shadowBlur = 8; g.fillRect(x - 1, 0, 2, H); g.shadowBlur = 0; }
  });
  return (
    <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line scanlines">
      <canvas ref={ref} className="block" />
      <div className="absolute right-3 top-2 flex gap-3 text-[9px] uppercase tracking-[0.16em] font-semibold">
        <span className="text-cyan">— dynamic master</span>
        <span style={{ color }}>■ limited master</span>
      </div>
    </div>
  );
}

/** Horizontal LUFS bar: raw loudness vs what the listener actually hears after normalization */
function LufsBar({ label, raw, played, color, target }: { label: string; raw: number; played: number | null; color: string; target: number | null }) {
  const lo = -30, hi = -4;
  const pos = (v: number) => `${((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * 100}%`;
  return (
    <div>
      <div className="flex justify-between text-[10px] uppercase tracking-[0.14em] font-semibold text-dim mb-1">
        <span>{label}</span>
        <span className="font-mono normal-case tracking-normal">
          {fmtLu(raw)} LUFS{played !== null && <span className="text-text"> → plays at {fmtLu(played)}</span>}
        </span>
      </div>
      <div className="relative h-4 rounded-full bg-black/70 border border-line overflow-hidden">
        <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-500" style={{ width: pos(raw), background: color, opacity: played !== null ? 0.25 : 0.85, boxShadow: `0 0 14px ${color}` }} />
        {played !== null && <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-700" style={{ width: pos(played), background: color, boxShadow: `0 0 14px ${color}` }} />}
        {target !== null && <div className="absolute inset-y-[-2px] w-0.5 bg-white/80" style={{ left: pos(target) }} />}
      </div>
    </div>
  );
}

function Stage({ mix }: { mix: AudioBuffer }) {
  const [nodes, setNodes] = useState<{ player: LoopPlayer; lim: LimiterChain; norm: GainNode; mon: GainNode; live: LiveLoudness } | null>(null);
  const [drive, setDrive] = useState(0);
  const [ab, setAb] = useState<'squashed' | 'original'>('squashed');
  const [norm, setNorm] = useState(false);
  const [platformId, setPlatformId] = useState('spotify');
  const [playing, setPlaying] = useState(false);
  const [orig, setOrig] = useState<Rendered | null>(null);
  const [proc, setProc] = useState<Rendered | null>(null);
  const [busy, setBusy] = useState(false);
  const [liveSt, setLiveSt] = useThrottledState(-Infinity, 150);
  const [sawReveal, setSawReveal] = useState(false);
  const widgetData = useProgress((s) => s.widgetData['mastery-loudness-war'] as { revealed?: boolean } | undefined);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const platform = WAR_PLATFORMS.find((p) => p.id === platformId)!;

  // live graph: player → limiter → normalization gain → monitor → engine
  useEffect(() => {
    const ctx = engine.ctx;
    const player = new LoopPlayer(mix);
    const lim = buildLimiter(ctx, 0);
    const norm = ctx.createGain();
    const mon = ctx.createGain();
    mon.gain.value = MONITOR;
    const live = new LiveLoudness(ctx);
    player.out.connect(lim.input);
    lim.output.connect(norm).connect(mon).connect(engine.input);
    norm.connect(live.input);
    setNodes({ player, lim, norm, mon, live });
    const off = engine.onStopAll(() => { player.stop(); setPlaying(false); });
    return () => {
      off();
      player.dispose(); lim.dispose(); norm.disconnect(); mon.disconnect(); live.dispose();
      setNodes(null);
    };
  }, [mix]);

  // the dynamic reference, rendered once
  useEffect(() => {
    let alive = true;
    renderLimited(mix, 0).then((buf) => alive && setOrig({ buf, stats: analyzeLoudness(buf) }));
    return () => { alive = false; };
  }, [mix]);

  // accurate offline render of the current drive (debounced)
  useEffect(() => {
    let alive = true;
    setBusy(true);
    const t = setTimeout(() => {
      renderLimited(mix, drive).then((buf) => {
        if (!alive) return;
        setProc({ buf, stats: analyzeLoudness(buf) });
        setBusy(false);
      });
    }, 220);
    return () => { alive = false; clearTimeout(t); };
  }, [mix, drive]);

  const gOrigDb = norm && orig ? normalizationGain(platform, orig.stats) : 0;
  const gProcDb = norm && proc ? normalizationGain(platform, proc.stats) : 0;
  const heardDb = ab === 'original' ? gOrigDb : gProcDb;

  useEffect(() => {
    if (!nodes) return;
    nodes.lim.setDrive(ab === 'original' ? 0 : drive);
    nodes.norm.gain.setTargetAtTime(Math.pow(10, heardDb / 20), engine.now, 0.08);
  }, [nodes, drive, ab, heardDb]);

  useRaf(() => {
    if (!nodes || !playing) return;
    nodes.live.update();
    // display loudness as delivered by the "platform" (monitor gain is just your listening level)
    setLiveSt(nodes.live.shortTerm);
  }, playing);

  const toggle = () => {
    if (!nodes) return;
    if (playing) { nodes.player.stop(); setPlaying(false); }
    else { nodes.live.reset(); nodes.player.start(); setPlaying(true); }
  };

  const s = proc?.stats;
  const o = orig?.stats;
  const color = driveColor(drive);
  const plrLost = s && o ? o.plr - s.plr : 0;
  const reveal = norm && drive >= 6 && !!s && !!o && plrLost > 3;
  useEffect(() => {
    if (reveal && !sawReveal) {
      setSawReveal(true);
      if (!widgetData?.revealed) setWidgetData('mastery-loudness-war', { revealed: true });
    }
  }, [reveal, sawReveal, widgetData, setWidgetData]);

  let insight = 'Press play, then push the Drive fader. Watch the waveform and the meters.';
  if (s && o) {
    if (norm) {
      insight = drive < 3
        ? `Normalization on: ${platform.name} plays both versions at about ${platform.target} LUFS. With little limiting they sound nearly the same.`
        : `${platform.name} turns your +${drive.toFixed(1)} dB master down ${(-gProcDb).toFixed(1)} dB. Same loudness as the dynamic one, but its peaks (PLR ${s.plr.toFixed(1)} dB vs ${o.plr.toFixed(1)} dB) are gone. Switch A/B and listen to the snare.`;
    } else if (drive < 2) insight = `The dynamic master: ${fmtLu(o.integrated)} LUFS integrated, PLR ${o.plr.toFixed(1)} dB. Transients stick out of the waveform like fence posts.`;
    else if (drive < 7) insight = `+${drive.toFixed(1)} dB of drive: ${fmtLu(s.integrated)} LUFS. Louder, and still mostly healthy. This is where a lot of modern masters live.`;
    else if (drive < 12) insight = `Now ${(s.integrated - o.integrated).toFixed(1)} LU louder than the original. The peaks are shaved flat: the waveform is becoming a sausage. Kick and snare are losing their snap.`;
    else insight = `Brickwall! ${fmtLu(s.integrated)} LUFS with PLR ${s.plr.toFixed(1)} dB. It sounds LOUDER, which our ears confuse with "better"... now flip on Streaming normalization.`;
  }

  if (!o) return <Loading text="Rendering the dynamic master…" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <PlayButton playing={playing} onToggle={toggle} />
        <Segmented
          value={ab}
          onChange={setAb}
          options={[
            { value: 'original', label: 'A · Original dynamic' },
            { value: 'squashed', label: `B · Limited +${drive.toFixed(1)} dB` },
          ]}
        />
      </div>

      <div className="grid md:grid-cols-[auto_1fr] gap-4 items-stretch">
        <div className="flex md:flex-col items-center justify-center gap-2 rounded-xl border border-line bg-black/40 px-3 py-3">
          <Fader
            label="Drive"
            value={drive}
            onChange={setDrive}
            min={0}
            max={18}
            step={0.5}
            length={150}
            color={color}
            defaultValue={0}
            format={(v) => `+${v.toFixed(1)} dB`}
          />
          <div className="text-[10px] text-faint text-center max-w-[110px] leading-snug">into a limiter · ceiling −1 dBFS</div>
        </div>
        <div className="min-w-0 space-y-3">
          <BrickView
            orig={orig?.buf ?? null}
            proc={proc?.buf ?? null}
            gOrig={Math.pow(10, gOrigDb / 20)}
            gProc={Math.pow(10, gProcDb / 20)}
            color={color}
            playhead={() => (nodes && playing ? nodes.player.position / mix.duration : 0)}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            <Readout label="Integrated" value={s ? `${fmtLu(s.integrated)}` : '…'} color={color} />
            <Readout label="Short-term max" value={s ? fmtLu(s.maxShortTerm) : '…'} color={color} />
            <Readout label="True peak dBTP" value={s ? fmtLu(s.truePeak) : '…'} color={s && s.truePeak > -1 ? '#ff4d5e' : '#ffb547'} />
            <Readout label="PLR dB" value={s ? s.plr.toFixed(1) : '…'} color={s && s.plr < 8 ? '#ff4d5e' : '#5dff9e'} />
            <Readout label="LRA LU" value={s ? s.lra.toFixed(1) : '…'} color="#9b6bff" />
            <Readout label="Live short-term" value={playing ? fmtLu(liveSt) : '—'} color="#35e0ff" />
          </div>
          <div className="text-[10px] text-faint font-mono h-3">{busy ? 'measuring (offline BS.1770 render)…' : 'measured offline: ITU-R BS.1770 K-weighted, gated'}</div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-black/40 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-4 justify-between">
          <Toggle on={norm} onChange={setNorm} label="Streaming normalization" color="#5dff9e" />
          <Segmented size="sm" value={platformId} onChange={setPlatformId} options={WAR_PLATFORMS.map((p) => ({ value: p.id, label: `${p.name} ${p.target}` }))} />
        </div>
        <LufsBar label="A · Dynamic master" raw={o.integrated} played={norm ? o.integrated + gOrigDb : null} color="#35e0ff" target={norm ? platform.target : null} />
        <LufsBar label={`B · Limited +${drive.toFixed(1)} dB`} raw={s?.integrated ?? o.integrated} played={norm && s ? s.integrated + gProcDb : null} color={color} target={norm ? platform.target : null} />
        <div className="text-[10px] text-faint">Targets are approximate and change over time. {platform.note}</div>
      </div>

      {reveal && s && (
        <div className="rounded-xl border border-green/60 bg-green/10 px-4 py-3 rise-in shadow-[0_0_30px_rgba(93,255,158,.25)]">
          <div className="font-display font-semibold text-green glow-green">Whoa: the loudness war, lost.</div>
          <div className="text-sm text-text/90 mt-1">
            At equal loudness the squashed master has <b>{plrLost.toFixed(1)} dB less punch</b> (PLR {s.plr.toFixed(1)} vs {o.plr.toFixed(1)} dB) and gains nothing in level. The listener's volume knob and the platform already decide how loud it plays. You only decide how <i>dynamic</i> it sounds.
          </div>
        </div>
      )}
      <div className="text-sm text-dim leading-relaxed min-h-[2.5rem]"><span className="text-amber font-semibold">▸ </span>{insight}</div>
    </div>
  );
}

function Inner() {
  const [mix, setMix] = useState<AudioBuffer | null>(null);
  useEffect(() => {
    let alive = true;
    getDemoMix().then((b) => alive && setMix(b));
    return () => { alive = false; };
  }, []);
  return (
    <Panel title="Loudness War Simulator" accent="#ff3d8b">
      {mix ? <Stage mix={mix} /> : <Loading text="Mixing down the demo song…" />}
    </Panel>
  );
}

export default function LoudnessWar() {
  return <PowerGate label="Power on the mastering suite"><Inner /></PowerGate>;
}
