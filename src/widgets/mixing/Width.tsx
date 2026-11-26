import { useEffect, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Knob, Panel, PowerGate, Readout, Segmented, Toggle, fmt, useRaf, useThrottledState, useWidth } from '@/design-system';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, makeStereoTap, correlation, safeDisconnect,
  type DemoStemId,
} from './lib';

const STATIC_MIX: Record<DemoStemId, { db: number; pan: number }> = {
  kick: { db: -3, pan: 0 },
  snare: { db: -4, pan: 0 },
  hats: { db: -12, pan: 0.4 },
  bass: { db: -6, pan: 0 },
  gtrL: { db: -7, pan: -1 },
  gtrR: { db: -7, pan: 1 },
  keys: { db: -14, pan: -0.35 },
  vox: { db: -3, pan: 0 },
};

type GtrMode = 'double' | 'trap';

interface Net {
  split: ChannelSplitterNode;
  sideHp1: BiquadFilterNode;
  sideHp2: BiquadFilterNode;
  width: GainNode;
  monoG: GainNode;
  out: GainNode;
  tap: ReturnType<typeof makeStereoTap>;
  inv: GainNode;
  copyFader: GainNode;
  copyPan: StereoPannerNode;
  midAn: AnalyserNode;
  sideAn: AnalyserNode;
}

function useHiDpiCanvas(width: number, height: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = width * dpr;
    c.height = height * dpr;
    c.style.width = `${width}px`;
    c.style.height = `${height}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [width, height]);
  return ref;
}

const corrColor = (c: number) => (c < 0 ? '#ff4d5e' : c < 0.3 ? '#ffb547' : '#5dff9e');

function Inner({ trap: startTrap = false }: { trap?: boolean }) {
  const song = useDemoSong();
  const rig = useMultitrack(song);
  const { mt } = rig;
  const [net, setNet] = useState<Net | null>(null);
  const [mode, setMode] = useState<GtrMode>(startTrap ? 'trap' : 'double');
  const [mono, setMono] = useState(false);
  const [widthPct, setWidthPct] = useState(100);
  const [monoHz, setMonoHz] = useState(20);

  useEffect(() => {
    if (!mt) return;
    const ctx = engine.ctx;
    // ---- M/S matrix on the mix bus ----
    mt.busAnalyser.disconnect();
    const split = ctx.createChannelSplitter(2);
    mt.busAnalyser.connect(split);
    const g = (v: number) => {
      const n = ctx.createGain();
      n.gain.value = v;
      return n;
    };
    const lToM = g(0.5), rToM = g(0.5), lToS = g(0.5), rToS = g(-0.5);
    const mid = g(1), side = g(1);
    split.connect(lToM, 0);
    split.connect(lToS, 0);
    split.connect(rToM, 1);
    split.connect(rToS, 1);
    lToM.connect(mid);
    rToM.connect(mid);
    lToS.connect(side);
    rToS.connect(side);
    const sideHp1 = ctx.createBiquadFilter();
    const sideHp2 = ctx.createBiquadFilter();
    [sideHp1, sideHp2].forEach((f) => {
      f.type = 'highpass';
      f.Q.value = -3.01;
      f.frequency.value = 10;
    });
    const width = g(1), monoG = g(1), inv = g(-1);
    side.connect(sideHp1).connect(sideHp2).connect(width).connect(monoG);
    const merger = ctx.createChannelMerger(2);
    mid.connect(merger, 0, 0);
    mid.connect(merger, 0, 1);
    monoG.connect(merger, 0, 0);
    monoG.connect(inv).connect(merger, 0, 1);
    const out = g(1);
    merger.connect(out).connect(engine.input);
    const tap = makeStereoTap(out, 1024);
    const midAn = ctx.createAnalyser();
    const sideAn = ctx.createAnalyser();
    midAn.fftSize = 1024;
    sideAn.fftSize = 1024;
    mid.connect(midAn);
    monoG.connect(sideAn);

    // ---- the trap: polarity-inverted copy of gtrL, panned hard right ----
    const gl = mt.channels.find((c) => c.stem.id === 'gtrL');
    const trapInv = g(0);
    const copyFader = g(1);
    const copyPan = ctx.createStereoPanner();
    copyPan.channelCount = 1;
    copyPan.channelCountMode = 'explicit';
    copyPan.pan.value = 1;
    if (gl) gl.clipGain.connect(trapInv);
    trapInv.connect(copyFader).connect(copyPan).connect(mt.bus);

    setNet({ split, sideHp1, sideHp2, width, monoG, out, tap, inv: trapInv, copyFader, copyPan, midAn, sideAn });
    return () => {
      if (gl) {
        try {
          gl.clipGain.disconnect(trapInv);
        } catch {
          /* noop */
        }
      }
      try {
        mt.busAnalyser.disconnect(split);
      } catch {
        /* noop */
      }
      tap.dispose();
      safeDisconnect(split, lToM, rToM, lToS, rToS, mid, side, sideHp1, sideHp2, width, monoG, inv, merger, out, midAn, sideAn, trapInv, copyFader, copyPan);
      setNet(null);
    };
  }, [mt]);

  // static mix + trap routing
  useEffect(() => {
    if (!mt || !net) return;
    const trap = mode === 'trap';
    mt.channels.forEach((ch) => {
      const m = STATIC_MIX[ch.stem.id as DemoStemId];
      if (!m) return;
      ch.setFaderDb(m.db);
      ch.setPan(m.pan);
      if (ch.stem.id === 'gtrR') ch.muted = trap;
    });
    mt.updateMuteSolo();
    net.copyFader.gain.setTargetAtTime(dbToGain(STATIC_MIX.gtrL.db), engine.now, 0.02);
    net.inv.gain.setTargetAtTime(trap ? -1 : 0, engine.now, 0.02);
  }, [mt, net, mode]);

  useEffect(() => { net?.width.gain.setTargetAtTime(widthPct / 100, engine.now, 0.03); }, [net, widthPct]);
  useEffect(() => { net?.monoG.gain.setTargetAtTime(mono ? 0 : 1, engine.now, 0.02); }, [net, mono]);
  useEffect(() => {
    if (!net) return;
    const f = monoHz <= 21 ? 10 : monoHz;
    net.sideHp1.frequency.setTargetAtTime(f, engine.now, 0.03);
    net.sideHp2.frequency.setTargetAtTime(f, engine.now, 0.03);
  }, [net, monoHz]);

  // ---- visuals ----
  const [wrap, boxW] = useWidth<HTMLDivElement>(300);
  const S = Math.max(180, Math.min(300, boxW));
  const scope = useHiDpiCanvas(S, S);
  const corrRef = useRef(1);
  const gainRef = useRef(2);
  const needle = useRef<HTMLDivElement>(null);
  const corrTxt = useRef<HTMLSpanElement>(null);
  const [stats, setStats] = useThrottledState({ corr: 1, mid: -100, side: -100 }, 180);
  const mBuf = useRef(new Float32Array(1024));
  const sBuf = useRef(new Float32Array(1024));

  useRaf(() => {
    if (!net || !mt) return;
    const { l, r, bufL, bufR } = net.tap;
    l.getFloatTimeDomainData(bufL);
    r.getFloatTimeDomainData(bufR);
    let energy = 0, peak = 0;
    for (let i = 0; i < bufL.length; i++) {
      energy += bufL[i] * bufL[i] + bufR[i] * bufR[i];
      peak = Math.max(peak, Math.abs(bufL[i]), Math.abs(bufR[i]));
    }
    const silent = energy < 1e-6;
    const c = silent ? corrRef.current : correlation(bufL, bufR);
    corrRef.current = corrRef.current * 0.88 + c * 0.12;
    const cv = corrRef.current;
    if (needle.current) {
      needle.current.style.left = `${((cv + 1) / 2) * 100}%`;
      needle.current.style.background = corrColor(cv);
      needle.current.style.boxShadow = `0 0 12px ${corrColor(cv)}`;
    }
    if (corrTxt.current) {
      corrTxt.current.textContent = `${cv >= 0 ? '+' : ''}${cv.toFixed(2)}`;
      corrTxt.current.style.color = corrColor(cv);
    }
    let ms = 0, ss = 0;
    net.midAn.getFloatTimeDomainData(mBuf.current);
    net.sideAn.getFloatTimeDomainData(sBuf.current);
    for (let i = 0; i < mBuf.current.length; i++) { ms += mBuf.current[i] ** 2; ss += sBuf.current[i] ** 2; }
    const toDb = (e: number) => (e > 1e-10 ? 10 * Math.log10(e / mBuf.current.length) : -100);
    setStats({ corr: cv, mid: toDb(ms), side: toDb(ss) });

    // goniometer
    const cnv = scope.current;
    if (!cnv) return;
    const g = cnv.getContext('2d')!;
    g.fillStyle = 'rgba(3,4,8,0.32)';
    g.fillRect(0, 0, S, S);
    const cx = S / 2, cy = S / 2, R = S / 2 - 12;
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.lineWidth = 1;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.stroke();
    g.setLineDash([3, 4]);
    const d = R * 0.7071;
    g.beginPath(); g.moveTo(cx - d, cy - d); g.lineTo(cx + d, cy + d); g.moveTo(cx + d, cy - d); g.lineTo(cx - d, cy + d); g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,0.4)';
    g.font = '600 9px Inter, sans-serif';
    g.fillText('M', cx + 4, 12);
    g.fillText('+S', S - 18, cy - 4);
    g.fillText('−S', 4, cy - 4);
    g.fillText('L', cx - d - 10, cy - d);
    g.fillText('R', cx + d + 4, cy - d);
    if (silent) return;
    // auto-gain
    const target = peak > 1e-4 ? 0.9 / peak : 2;
    gainRef.current = gainRef.current * 0.95 + Math.min(12, target) * 0.05;
    const k = gainRef.current * R * 0.5;
    const col = corrColor(cv);
    g.fillStyle = col;
    g.shadowColor = col;
    g.shadowBlur = 4;
    for (let i = 0; i < bufL.length; i += 2) {
      const L = bufL[i], Rr = bufR[i];
      const x = cx + (Rr - L) * k;
      const y = cy - (L + Rr) * k;
      g.fillRect(x, y, 1.4, 1.4);
    }
    g.shadowBlur = 0;
  });

  if (!song || !mt) return <SongLoading />;

  const trap = mode === 'trap';
  const sideRel = stats.side - stats.mid;
  let insight: string;
  let tone = 'var(--color-cyan)';
  if (trap && mono) {
    insight = 'Gone! In mono, L + (−L) = 0: the "wide" guitar cancelled completely. That is what a phone speaker, a Bluetooth box or a club PA in mono would play. Never fake width with a polarity-flipped copy.';
    tone = 'var(--color-red)';
  } else if (trap && stats.corr < 0.2) {
    insight = `⚠ Correlation ${stats.corr.toFixed(2)}: the guitar on the right is a polarity-inverted copy of the left. It sounds impossibly wide in headphones… now hit Mono and listen to it disappear.`;
    tone = 'var(--color-red)';
  } else if (trap) {
    insight = 'Trap armed: one guitar take, copied, polarity-flipped and panned opposite. Watch the correlation needle and the scope go horizontal, then try Mono.';
    tone = 'var(--color-amber)';
  } else if (mono) {
    insight = 'Mono: the real double-tracked guitars survive (just quieter and narrower) because two different performances never cancel. This is why forum wisdom says: double-track, never copy-paste.';
    tone = 'var(--color-green)';
  } else if (widthPct > 140) {
    insight = `Width ${widthPct}%: the sides are pushed up ${fmt.db(20 * Math.log10(widthPct / 100))}. The mix feels huge, but the center (vocal, kick, bass) gets relatively weaker and correlation drops. Wideners on the mix bus are a classic overdo.`;
    tone = 'var(--color-amber)';
  } else if (widthPct < 60) {
    insight = `Width ${widthPct}%: you're folding the mix toward mono. The scope collapses to a vertical line (M only). Useful as a check, rarely as a setting.`;
  } else if (monoHz >= 80) {
    insight = `Everything below ${fmt.hz(monoHz)} is now mono (side signal high-passed). Kick and bass stay locked in the center, which is what you want on every system: low end should almost always be mono below ~100–150 Hz.`;
    tone = 'var(--color-green)';
  } else {
    insight = 'Real width comes from different sources on each side: here two separate guitar takes panned hard L/R. The scope is a fuzzy vertical blob and correlation stays positive (≈ +0.3 to +0.9): wide AND mono-safe.';
  }

  return (
    <Panel
      title="Mono · Phase · Width Checker"
      accent={trap ? 'var(--color-red)' : 'var(--color-cyan)'}
      right={<Segmented<GtrMode> size="sm" value={mode} onChange={setMode} options={[{ value: 'double', label: 'Real double' }, { value: 'trap', label: 'Fake-wide trap' }]} />}
    >
      <Transport rig={rig} right={<Toggle on={mono} onChange={setMono} label="Mono" color="var(--color-red)" />} />
      <div className="mt-4 grid gap-5 md:grid-cols-[auto_1fr] items-start">
        <div ref={wrap} className="mx-auto w-full max-w-[300px]">
          <div className="rounded-full overflow-hidden bg-black border border-line mx-auto shadow-[inset_0_0_40px_rgba(0,0,0,.9)]" style={{ width: S, height: S }}>
            <canvas ref={scope} className="block" />
          </div>
          <div className="text-center text-[10px] uppercase tracking-[0.16em] text-faint mt-2">Goniometer / vectorscope</div>
        </div>
        <div className="min-w-0">
          <Label className="mb-2">Correlation meter</Label>
          <div className="relative h-7 rounded-lg border border-line overflow-hidden" style={{ background: 'linear-gradient(90deg, rgba(255,77,94,.35), rgba(255,181,71,.25) 50%, rgba(93,255,158,.3))' }}>
            {[-1, -0.5, 0, 0.5, 1].map((v) => (
              <div key={v} className="absolute top-0 bottom-0 border-l border-white/15" style={{ left: `${((v + 1) / 2) * 100}%` }}>
                <span className="absolute top-0.5 left-1 font-mono text-[9px] text-white/50">{v > 0 ? `+${v}` : v}</span>
              </div>
            ))}
            <div ref={needle} className="absolute top-0 bottom-0 w-[3px] -ml-[1.5px]" style={{ left: '100%', background: '#5dff9e' }} />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-faint">
            <span>−1 out of phase</span>
            <span>0 wide / unrelated</span>
            <span>+1 mono</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Readout label="Correlation" value={<span ref={corrTxt}>+1.00</span>} color={corrColor(stats.corr)} />
            <Readout label="Mid level" value={stats.mid > -90 ? `${stats.mid.toFixed(1)} dB` : '–'} color="var(--color-text)" />
            <Readout label="Side vs mid" value={stats.mid > -90 && stats.side > -90 ? fmt.db(sideRel) : '–'} color="var(--color-cyan)" />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-3">
            <Knob label="Width (S gain)" value={widthPct} min={0} max={200} step={1} onChange={setWidthPct} format={(v) => `${Math.round(v)}%`} color="var(--color-cyan)" defaultValue={100} size={70} />
            <Knob label="Mono below" value={monoHz} min={20} max={300} scale="log" onChange={(v) => setMonoHz(Math.round(v))} format={(v) => (v <= 21 ? 'off' : fmt.hz(v))} color="#3b82f6" defaultValue={20} size={70} />
          </div>
          <div className="mt-3 text-xs text-dim leading-relaxed">
            <span className="text-cyan font-semibold">M/S math:</span> <span className="font-mono">M = (L+R)/2, S = (L−R)/2</span>, then <span className="font-mono">L = M+S, R = M−S</span>. Mono = S muted. Width scales S. "Mono below" high-passes S, so the lows become pure M.
          </div>
        </div>
      </div>
      <Insight color={tone}>{insight}</Insight>
    </Panel>
  );
}

export default function Width(props: { trap?: boolean }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
