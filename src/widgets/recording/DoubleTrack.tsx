import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Panel, PlayButton, PowerGate, Readout, Segmented, Toggle, useRaf, useThrottledState } from '@/design-system';
import { Insight, Loading, SyncLoop, ampify, renderDiGuitar, stereoStats, toBuffer, useCached, useDemoSong, useGraph, type InsightTone } from './lib';

type Mode = 'single' | 'copy' | 'real' | 'quad';

const MODES: { value: Mode; label: string }[] = [
  { value: 'single', label: 'Single take' },
  { value: 'copy', label: 'Copy-paste "double"' },
  { value: 'real', label: 'Real double' },
  { value: 'quad', label: 'Quad-track' },
];

/** voices: 0 = gtrL, 1 = gtrL (the copy), 2 = gtrR (2nd real take), 3/4 = extra takes on a second amp */
function voiceSettings(mode: Mode, copyPanned: boolean): { g: number; pan: number }[] {
  const off = { g: 0, pan: 0 };
  switch (mode) {
    case 'single':
      return [{ g: 1, pan: 0 }, off, off, off, off];
    case 'copy':
      return [{ g: 1, pan: copyPanned ? -1 : 0 }, { g: 1, pan: copyPanned ? 1 : 0 }, off, off, off];
    case 'real':
      return [{ g: 1, pan: -1 }, off, { g: 1, pan: 1 }, off, off];
    case 'quad':
      return [{ g: 0.85, pan: -1 }, off, { g: 0.85, pan: 1 }, { g: 0.7, pan: -0.85 }, { g: 0.7, pan: 0.85 }];
  }
}

function insight(mode: Mode, copyPanned: boolean, nudge: boolean, mono: boolean, corr: number): { t: string; tone: InsightTone } {
  if (mono && (mode === 'real' || mode === 'quad'))
    return { t: 'Mono check: the real doubles fold down into one thick, slightly chorused guitar. That\'s healthy: two performances never cancel each other out completely.', tone: 'good' };
  if (mode === 'single') return { t: 'One take, dead center. Fine for a sparse song, but the guitar is fighting the vocal and the snare for the same spot.', tone: 'info' };
  if (mode === 'copy') {
    if (nudge)
      return { t: 'The copy is nudged 15 ms: now it\'s the Haas effect plus comb filtering. It sounds "wide" in headphones but hollow and phasey, and it collapses badly in mono. Still not a double.', tone: 'warn' };
    return {
      t: copyPanned
        ? `Identical audio hard left and hard right = a phantom MONO guitar in the middle (correlation ${corr.toFixed(2)}). It's just louder, not wider.`
        : 'Two identical copies at center: exactly +6 dB louder and nothing else. Copy-paste can\'t create width because width comes from the differences between takes.',
      tone: 'bad',
    };
  }
  if (mode === 'real')
    return { t: `Two separate performances, hard L/R: tiny timing, pitch and pick-attack differences decorrelate the sides (correlation ${corr.toFixed(2)}), and your brain hears a WIDE wall of guitar. This is the sound of rock records.`, tone: 'good' };
  return { t: 'Quad-tracking: four takes, the second pair on a different amp tone, tucked just inside the first pair. Thicker and denser: the classic metal wall. Watch the low-mids, though: four guitars eat a lot of space.', tone: 'good' };
}

function Inner() {
  const song = useDemoSong();
  const extras = useCached('rec-double-extras', () => [ampify(renderDiGuitar(41), 9, 3800, 110), ampify(renderDiGuitar(77), 14, 5200, 80)]);
  const [mode, setMode] = useState<Mode>('copy');
  const [copyPanned, setCopyPanned] = useState(true);
  const [nudge, setNudge] = useState(false);
  const [mono, setMono] = useState(false);
  const [drums, setDrums] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [stats, setStats] = useThrottledState({ corr: 1, width: 0 }, 150);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bufs = useRef<{ L: Float32Array; R: Float32Array } | null>(null);

  const g = useGraph(() => {
    if (!song || !extras) return null;
    const ctx = engine.ctx;
    const b = song.byId;
    const loop = new SyncLoop([b.kick.buffer, b.snare.buffer, b.hats.buffer, b.bass.buffer, b.gtrL.buffer, b.gtrL.buffer, b.gtrR.buffer, toBuffer([extras[0]]), toBuffer([extras[1]])]);
    const backing = ctx.createGain();
    backing.gain.value = 0.9;
    loop.outs.slice(0, 4).forEach((o) => o.connect(backing));
    const master = ctx.createGain();
    master.gain.value = 0;
    backing.connect(master);
    const gtrBus = ctx.createGain();
    const voices = loop.outs.slice(4).map((o, i) => {
      const vg = ctx.createGain();
      vg.channelCount = 1;
      vg.channelCountMode = 'explicit';
      vg.channelInterpretation = 'speakers';
      vg.gain.value = 0;
      const pan = ctx.createStereoPanner();
      let src: AudioNode = o;
      let delay: DelayNode | null = null;
      if (i === 1) {
        delay = ctx.createDelay(0.05);
        delay.delayTime.value = 0;
        o.connect(delay);
        src = delay;
      }
      src.connect(vg).connect(pan).connect(gtrBus);
      return { vg, pan, delay };
    });
    const stereoPath = ctx.createGain();
    const monoPath = ctx.createGain();
    monoPath.channelCount = 1;
    monoPath.channelCountMode = 'explicit';
    monoPath.gain.value = 0;
    const gtrOut = ctx.createGain();
    gtrBus.connect(stereoPath).connect(gtrOut);
    gtrBus.connect(monoPath).connect(gtrOut);
    gtrOut.connect(master);
    const split = ctx.createChannelSplitter(2);
    const anL = ctx.createAnalyser(), anR = ctx.createAnalyser();
    anL.fftSize = anR.fftSize = 1024;
    gtrOut.connect(split);
    split.connect(anL, 0);
    split.connect(anR, 1);
    master.connect(engine.input);
    const nodes = voices.flatMap((v) => [v.vg, v.pan, ...(v.delay ? [v.delay] : [])]);
    return { loop, backing, master, gtrBus, stereoPath, monoPath, gtrOut, split, anL, anR, voices, nodes };
  }, [song, extras]);

  useEffect(() => {
    if (!g) return;
    const t = engine.now;
    voiceSettings(mode, copyPanned).forEach((v, i) => {
      g.voices[i].vg.gain.setTargetAtTime(v.g, t, 0.02);
      g.voices[i].pan.pan.setTargetAtTime(v.pan, t, 0.02);
    });
    g.voices[1].delay?.delayTime.setTargetAtTime(nudge ? 0.015 : 0, t, 0.01);
    g.stereoPath.gain.setTargetAtTime(mono ? 0 : 1, t, 0.02);
    g.monoPath.gain.setTargetAtTime(mono ? 1 : 0, t, 0.02);
    g.backing.gain.setTargetAtTime(drums ? 0.9 : 0, t, 0.02);
  }, [g, mode, copyPanned, nudge, mono, drums]);

  useEffect(() => {
    if (!g) return;
    g.master.gain.setTargetAtTime(playing ? 0.8 : 0, engine.now, 0.03);
    if (playing && !g.loop.playing) g.loop.start();
    if (!playing) {
      const id = setTimeout(() => g.loop.stop(), 150);
      return () => clearTimeout(id);
    }
  }, [playing, g]);
  useEffect(() => engine.onStopAll(() => setPlaying(false)), []);

  useRaf(() => {
    const c = canvasRef.current;
    if (!c || !g) return;
    const W = 220, H = 220;
    if (c.width !== W * 2) {
      c.width = W * 2;
      c.height = H * 2;
      c.getContext('2d')!.setTransform(2, 0, 0, 2, 0, 0);
    }
    const x = c.getContext('2d')!;
    if (!bufs.current) bufs.current = { L: new Float32Array(1024), R: new Float32Array(1024) };
    const { L, R } = bufs.current;
    g.anL.getFloatTimeDomainData(L);
    g.anR.getFloatTimeDomainData(R);
    // persistence
    x.fillStyle = 'rgba(4,5,9,0.28)';
    x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,0.08)';
    x.beginPath();
    x.moveTo(W / 2, 8); x.lineTo(W / 2, H - 8);
    x.moveTo(8, H / 2); x.lineTo(W - 8, H / 2);
    x.moveTo(20, 20); x.lineTo(W - 20, H - 20);
    x.moveTo(W - 20, 20); x.lineTo(20, H - 20);
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.35)';
    x.font = '9px "JetBrains Mono", monospace';
    x.fillText('L', 22, 30);
    x.fillText('R', W - 30, 30);
    x.fillText('MONO', W / 2 + 4, 14);
    const k = 3.2;
    x.fillStyle = '#ffb547';
    x.shadowColor = '#ff8a1f';
    x.shadowBlur = 6;
    for (let i = 0; i < L.length; i += 2) {
      const px = W / 2 + ((R[i] - L[i]) / Math.SQRT2) * k * (W / 2);
      const py = H / 2 - ((L[i] + R[i]) / Math.SQRT2) * k * (H / 2);
      x.fillRect(px, py, 1.6, 1.6);
    }
    x.shadowBlur = 0;
    const st = stereoStats(L, R);
    if (st.energy > 1e-5) setStats({ corr: st.corr, width: st.width });
  }, playing);

  if (!g) return <Loading label="Tracking the guitars…" />;
  const info = insight(mode, copyPanned, nudge, mono, stats.corr);
  const corrPct = ((stats.corr + 1) / 2) * 100;
  return (
    <Panel title="Double-Track Lab" accent="#ffb547" right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />}>
      <div className="mb-4 overflow-x-auto">
        <Segmented options={MODES} value={mode} onChange={setMode} />
      </div>
      <div className="grid md:grid-cols-[220px_1fr] gap-5 items-start">
        <div className="mx-auto">
          <canvas ref={canvasRef} className="block rounded-xl border border-line bg-black" style={{ width: 220, height: 220 }} />
          <div className="text-[10px] uppercase tracking-[0.14em] text-faint text-center mt-1">Goniometer · guitars only</div>
        </div>
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap gap-x-5 gap-y-3">
            {mode === 'copy' && <Toggle on={copyPanned} onChange={setCopyPanned} label="Pan copies hard L/R" />}
            {mode === 'copy' && <Toggle on={nudge} onChange={setNudge} label="Nudge copy 15 ms" color="var(--color-amber)" />}
            <Toggle on={mono} onChange={setMono} label="Mono check" color="var(--color-violet)" />
            <Toggle on={drums} onChange={setDrums} label="Drums + bass" color="var(--color-cyan)" />
          </div>
          <div>
            <div className="flex justify-between text-[10px] uppercase tracking-[0.14em] text-dim font-semibold mb-1">
              <span>−1 out of phase</span><span>0 wide</span><span>+1 mono</span>
            </div>
            <div className="relative h-4 rounded-full bg-black/70 border border-line overflow-hidden">
              <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-red/40 via-green/30 to-cyan/30" style={{ width: '100%' }} />
              <div
                className="absolute top-0 bottom-0 w-1.5 rounded-full bg-white transition-[left] duration-150"
                style={{ left: `calc(${corrPct}% - 3px)`, boxShadow: '0 0 10px #fff' }}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Readout label="Correlation" value={playing ? stats.corr.toFixed(2) : '—'} color={stats.corr > 0.9 ? '#ff4d5e' : '#5dff9e'} />
            <Readout label="Width (side energy)" value={playing ? `${Math.round(stats.width * 100)}%` : '—'} color="#ffb547" />
            <Readout label="Takes" value={{ single: 1, copy: 1, real: 2, quad: 4 }[mode]} color="#35e0ff" />
          </div>
        </div>
      </div>
      <div className="mt-4">
        <Insight tone={info.tone}>{playing ? info.t : 'Press play, then flip between the modes. Watch the dot cloud: a vertical line is mono, a fat blob is wide.'}</Insight>
      </div>
    </Panel>
  );
}

export default function DoubleTrack() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
