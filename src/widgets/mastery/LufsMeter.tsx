import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { LoopPlayer, decodeFile } from '@/audio/sources';
import { Panel, PowerGate, PlayButton, Readout, Segmented, useRaf, useWidth, useThrottledState } from '@/design-system';
import { analyzeLoudness, LiveLoudness, PLATFORMS, normalizationGain, verdict, fmtLu, type LoudnessStats } from './loudness';
import { getDemoMix } from './master/demoMix';
import { renderLimited } from './master/limiter';

type Source = 'demo' | 'loud' | 'file';
const LO = -40, HI = 0;

/** Short-term / momentary history graph with platform reference lines and a playhead */
function HistoryGraph({ stats, playhead }: { stats: LoudnessStats; playhead: () => number }) {
  const [wrap, width] = useWidth<HTMLDivElement>(700);
  const H = 170;
  const ref = useRef<HTMLCanvasElement>(null);
  useRaf(() => {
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
    const y = (v: number) => H - ((Math.max(LO, Math.min(HI, v)) - LO) / (HI - LO)) * H;
    g.font = '9px "JetBrains Mono", monospace';
    for (let v = -35; v <= -5; v += 5) {
      g.strokeStyle = 'rgba(255,255,255,0.05)';
      g.beginPath(); g.moveTo(0, y(v)); g.lineTo(width, y(v)); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillText(String(v), 3, y(v) - 2);
    }
    [[-14, '#5dff9e', 'Spotify/YouTube −14'], [-16, '#ff3d8b', 'Apple −16']].forEach(([v, col, lab]) => {
      g.strokeStyle = col as string; g.globalAlpha = 0.55; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(0, y(v as number)); g.lineTo(width, y(v as number)); g.stroke();
      g.setLineDash([]); g.fillStyle = col as string; g.fillText(lab as string, width - 120, y(v as number) - 3); g.globalAlpha = 1;
    });
    const n = stats.shortTerm.length;
    if (n > 1) {
      const xs = (i: number) => (i / (n - 1)) * width;
      // momentary (thin violet)
      g.strokeStyle = 'rgba(155,107,255,.55)'; g.lineWidth = 1;
      g.beginPath();
      stats.momentary.forEach((v, i) => (i ? g.lineTo(xs(i), y(v)) : g.moveTo(0, y(v))));
      g.stroke();
      // short-term (cyan glow, filled)
      g.beginPath(); g.moveTo(0, H);
      stats.shortTerm.forEach((v, i) => g.lineTo(xs(i), y(v)));
      g.lineTo(width, H); g.closePath();
      g.fillStyle = 'rgba(53,224,255,.08)'; g.fill();
      g.beginPath();
      stats.shortTerm.forEach((v, i) => (i ? g.lineTo(xs(i), y(v)) : g.moveTo(0, y(v))));
      g.strokeStyle = '#35e0ff'; g.lineWidth = 2; g.shadowColor = '#35e0ff'; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0;
    }
    if (isFinite(stats.integrated)) {
      g.strokeStyle = '#ffb547'; g.lineWidth = 1.5; g.setLineDash([2, 3]);
      g.beginPath(); g.moveTo(0, y(stats.integrated)); g.lineTo(width, y(stats.integrated)); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#ffb547'; g.fillText(`Integrated ${fmtLu(stats.integrated)}`, 30, y(stats.integrated) - 3);
    }
    const x = playhead() * width;
    if (x > 0) { g.fillStyle = '#ffb547'; g.shadowColor = '#ffb547'; g.shadowBlur = 8; g.fillRect(x - 1, 0, 2, H); g.shadowBlur = 0; }
  });
  return (
    <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line scanlines">
      <canvas ref={ref} className="block" />
      <div className="absolute left-12 top-2 flex gap-3 text-[9px] uppercase tracking-[0.16em] font-semibold">
        <span className="text-cyan">short-term (3 s)</span>
        <span className="text-violet">momentary (400 ms)</span>
      </div>
    </div>
  );
}

/** Live needle-style bar for momentary / short-term */
function LiveBar({ label, v, color }: { label: string; v: number; color: string }) {
  const pct = ((Math.max(LO, Math.min(HI, v)) - LO) / (HI - LO)) * 100;
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold w-24 shrink-0">{label}</span>
      <div className="relative flex-1 h-3 rounded-full bg-black/70 border border-line overflow-hidden">
        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 12px ${color}`, transition: 'width 120ms linear' }} />
        <div className="absolute inset-y-0 w-px bg-white/70" style={{ left: `${((-14 - LO) / (HI - LO)) * 100}%` }} />
      </div>
      <span className="font-mono text-xs w-16 text-right tabular-nums" style={{ color }}>{fmtLu(v)}</span>
    </div>
  );
}

function Inner({ allowUpload = true }: { allowUpload?: boolean }) {
  const [source, setSource] = useState<Source>('demo');
  const [buf, setBuf] = useState<AudioBuffer | null>(null);
  const [name, setName] = useState('');
  const [stats, setStats] = useState<LoudnessStats | null>(null);
  const [status, setStatus] = useState<'loading' | 'analyzing' | 'ready' | 'error' | 'empty'>('loading');
  const [err, setErr] = useState('');
  const [playing, setPlaying] = useState(false);
  const [nodes, setNodes] = useState<{ player: LoopPlayer; mon: GainNode; live: LiveLoudness } | null>(null);
  const [live, setLive] = useThrottledState({ m: -Infinity, s: -Infinity, max: -Infinity }, 100);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploading = useRef(false);

  const analyze = (b: AudioBuffer, label: string) => {
    setBuf(b); setName(label); setStatus('analyzing'); setStats(null);
    // yield so the "analyzing" state paints before the synchronous crunch
    setTimeout(() => {
      try { setStats(analyzeLoudness(b)); setStatus('ready'); }
      catch (e) { setErr(String(e)); setStatus('error'); }
    }, 30);
  };

  useEffect(() => {
    if (source === 'file') { if (!uploading.current && (!buf || name.startsWith('Demo'))) { setBuf(null); setStats(null); setStatus('empty'); } return; }
    let alive = true;
    setStatus('loading');
    getDemoMix()
      .then((mix) => (source === 'loud' ? renderLimited(mix, 12) : mix))
      .then((b) => alive && analyze(b, source === 'loud' ? 'Demo master, slammed +12 dB' : 'Demo master, dynamic'));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  useEffect(() => {
    if (!buf) return;
    const ctx = engine.ctx;
    const player = new LoopPlayer(buf);
    const mon = ctx.createGain();
    mon.gain.value = 0.6;
    const lv = new LiveLoudness(ctx);
    player.out.connect(mon).connect(engine.input);
    player.out.connect(lv.input);
    setNodes({ player, mon, live: lv });
    setPlaying(false);
    const off = engine.onStopAll(() => { player.stop(); setPlaying(false); });
    return () => { off(); player.dispose(); mon.disconnect(); lv.dispose(); setNodes(null); };
  }, [buf]);

  useRaf(() => {
    if (!nodes) return;
    const r = nodes.live.update();
    setLive({ m: r.momentary, s: r.shortTerm, max: nodes.live.maxMomentary });
  }, playing);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    uploading.current = true;
    setSource('file');
    setStatus('loading');
    try {
      const b = await decodeFile(f);
      analyze(b, f.name);
    } catch {
      setErr("Couldn't decode that file. Try WAV, MP3, FLAC or AAC/M4A.");
      setStatus('error');
    } finally {
      uploading.current = false;
    }
  };

  const toggle = () => {
    if (!nodes) return;
    if (playing) { nodes.player.stop(); setPlaying(false); }
    else { nodes.live.reset(); nodes.player.start(); setPlaying(true); }
  };

  const s = stats;
  const spotify = s ? normalizationGain(PLATFORMS[0], s) : 0;
  let insight = '';
  if (s) {
    if (s.truePeak > -1) insight = `True peak ${fmtLu(s.truePeak)} dBTP is above −1: lossy encoding (AAC/Ogg/MP3) may clip on playback. Lower the limiter ceiling.`;
    else if (s.plr < 7) insight = `PLR ${s.plr.toFixed(1)} dB: heavily limited. Spotify will play it ${(-spotify).toFixed(1)} dB quieter anyway, so that crushed punch buys nothing.`;
    else if (s.integrated < -18) insight = `${fmtLu(s.integrated)} LUFS is on the quiet side for a finished master. Fine for a pre-master mix (that's what you send to mastering), quiet for release.`;
    else insight = `${fmtLu(s.integrated)} LUFS integrated, PLR ${s.plr.toFixed(1)} dB, LRA ${s.lra.toFixed(1)} LU: healthy dynamics with release-ready loudness.`;
  }

  return (
    <Panel
      title="LUFS & True-Peak Meter"
      accent="#35e0ff"
      right={<PlayButton playing={playing} onToggle={toggle} />}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <Segmented
            value={source}
            onChange={(v) => setSource(v)}
            options={[
              { value: 'demo', label: 'Demo (dynamic)' },
              { value: 'loud', label: 'Demo (slammed)' },
              ...(allowUpload ? [{ value: 'file' as Source, label: 'Your file' }] : []),
            ]}
          />
          {allowUpload && (
            <>
              <input ref={fileRef} type="file" accept="audio/*,.wav,.mp3,.flac,.m4a,.aac,.ogg" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="rounded-lg border border-dashed border-cyan/60 text-cyan text-xs font-semibold px-3 py-1.5 hover:bg-cyan/10 hover:shadow-[0_0_16px_rgba(53,224,255,.3)] transition-all"
              >
                ⇪ Upload a mix or master
              </button>
            </>
          )}
        </div>
        <div className="text-xs text-faint font-mono truncate">{name ? `▸ ${name}${buf ? ` · ${buf.duration.toFixed(1)} s · ${buf.sampleRate} Hz · ${buf.numberOfChannels} ch` : ''}` : ''}</div>

        {status === 'empty' && <div className="h-40 rounded-xl border border-dashed border-line-2 flex items-center justify-center text-dim text-sm text-center px-4">Pick an audio file (your phone/BandLab export works). It's analyzed locally in your browser; nothing is uploaded anywhere.</div>}
        {(status === 'loading' || status === 'analyzing') && (
          <div className="h-40 flex flex-col items-center justify-center gap-3 text-dim text-sm">
            <div className="w-10 h-10 rounded-full border-2 border-cyan/30 border-t-cyan animate-spin" />
            {status === 'loading' ? 'Loading audio…' : 'Measuring: K-weighting, gating, 4× true-peak…'}
          </div>
        )}
        {status === 'error' && <div className="rounded-xl border border-red/40 bg-red/5 p-4 text-sm text-red">{err}</div>}

        {s && status === 'ready' && buf && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Readout big label="Integrated LUFS" value={fmtLu(s.integrated)} color="#ffb547" />
              <Readout label="Max momentary" value={fmtLu(s.maxMomentary)} color="#9b6bff" />
              <Readout label="Max short-term" value={fmtLu(s.maxShortTerm)} color="#35e0ff" />
              <Readout label="LRA (LU)" value={s.lra.toFixed(1)} color="#5dff9e" />
              <Readout label="Sample peak dBFS" value={fmtLu(s.samplePeak)} color={s.samplePeak > -0.1 ? '#ff4d5e' : '#ece8e1'} />
              <Readout label="True peak dBTP (4×)" value={fmtLu(s.truePeak)} color={s.truePeak > -1 ? '#ff4d5e' : '#ece8e1'} />
              <Readout label="Crest factor dB" value={isFinite(s.crest) ? s.crest.toFixed(1) : '—'} color="#fb923c" />
              <Readout label="PLR dB" value={isFinite(s.plr) ? s.plr.toFixed(1) : '—'} color={s.plr < 8 ? '#ff4d5e' : '#5dff9e'} />
            </div>
            <HistoryGraph stats={s} playhead={() => (nodes && playing ? nodes.player.position / buf.duration : 0)} />
            <div className="rounded-xl border border-line bg-black/40 p-3 space-y-2">
              <div className="text-[10px] uppercase tracking-[0.16em] text-faint font-semibold">Live {playing ? '' : '(press play)'}</div>
              <LiveBar label="Momentary" v={playing ? live.m : -Infinity} color="#9b6bff" />
              <LiveBar label="Short-term" v={playing ? live.s : -Infinity} color="#35e0ff" />
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {PLATFORMS.map((p) => {
                const g = normalizationGain(p, s);
                return (
                  <div key={p.id} className="rounded-xl border border-line bg-black/40 px-3 py-2 flex items-start gap-3">
                    <span className="mt-1 w-2 h-2 rounded-full shrink-0" style={{ background: p.color, boxShadow: `0 0 8px ${p.color}` }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2 text-xs font-semibold">
                        <span>{p.name} <span className="text-faint font-mono">≈{p.target}</span></span>
                        <span className="font-mono" style={{ color: g < -0.4 ? '#ff4d5e' : g > 0.4 ? '#5dff9e' : '#9096a6' }}>{g > 0 ? '+' : ''}{g.toFixed(1)} dB</span>
                      </div>
                      <div className="text-[11px] text-dim leading-snug">{verdict(p, s)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-[10px] text-faint">Platform references are approximate and change; check each service's current documentation. Values here follow ITU-R BS.1770 / EBU R128.</div>
            <div className="text-sm text-dim leading-relaxed"><span className="text-cyan font-semibold">▸ </span>{insight}</div>
          </>
        )}
      </div>
    </Panel>
  );
}

export default function LufsMeter(props: { allowUpload?: boolean }) {
  return <PowerGate label="Power on the meter bridge"><Inner {...props} /></PowerGate>;
}
