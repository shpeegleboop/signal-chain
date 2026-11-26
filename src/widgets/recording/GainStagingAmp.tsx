import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PlayButton, PowerGate, Readout, Segmented, Spectrum, Toggle, useRaf, useThrottledState } from '@/design-system';
import { Insight, Loading, SyncLoop, driveCurve, renderDiGuitar, toBuffer, useCached, useDemoSong, useGraph, type InsightTone } from './lib';

/** Amp gain knob 0..10 → effective drive factor (k in tanh(k·x)) */
const driveOf = (g: number) => 0.6 * Math.pow(10, (g / 10) * 2); // 0.6 … 60
const CURVE_K = 8;

/** Loudness-match: RMS of the shaped DI so every gain setting plays back at the same level. */
function rmsAfterDrive(di: Float32Array, k: number, boost: boolean) {
  const pre = (k * (boost ? 1.8 : 1)) / CURVE_K;
  const norm = Math.tanh(CURVE_K);
  let s = 0, n = 0;
  for (let i = 0; i < di.length; i += 7) {
    const x = Math.max(-1, Math.min(1, di[i] * pre));
    const y = Math.tanh(CURVE_K * (x + 0.12 * x * x)) / norm;
    s += y * y;
    n++;
  }
  return Math.sqrt(s / n);
}

function verdict(gain: number, inMix: boolean): { t: string; tone: InsightTone } {
  if (gain < 2.5) return { t: 'Barely breaking up: every pick attack is clear, but in a rock mix it may sound thin and polite. Edge-of-breakup tones love compression and a room mic.', tone: 'info' };
  if (gain < 5.5)
    return { t: inMix ? 'The sweet spot: chunky AND articulate. Pick attacks still punch through the drums, and the chords stay readable. This sounds BIG in the mix.' : 'Solo it sounds a bit tame. Now switch to "In the mix" and listen again: this is the setting that sounds biggest with the band.', tone: 'good' };
  if (gain < 7.5)
    return { t: 'High gain: still usable for heavy rhythm, but transients are getting squashed and the low end is starting to blur with the bass.', tone: 'warn' };
  return {
    t: inMix
      ? 'Fizzy, flat and SMALLER in the mix: the distortion has crushed the dynamics (look at the crest factor), smeared the spectrum into noise and masked the cymbals and vocal. Back off 20–30%.'
      : 'Soloed, this feels huge, which is the trap. Flip to "In the mix" and hear it turn into a fuzzy blanket.',
    tone: 'bad',
  };
}

function Inner({ startGain = 8 }: { startGain?: number }) {
  const song = useDemoSong();
  const di = useCached('rec-di-pair', () => [renderDiGuitar(5), renderDiGuitar(23)]);
  const [gain, setGain] = useState(startGain);
  const [boost, setBoost] = useState(false);
  const [view, setView] = useState<'mix' | 'solo'>('mix');
  const [playing, setPlaying] = useState(false);
  const [crest, setCrest] = useThrottledState(0, 200);
  const frame = useRef<Float32Array | null>(null);
  const crestAvg = useRef(0);

  const curve = useMemo(() => driveCurve(CURVE_K, 0.12), []);
  const g = useGraph(() => {
    if (!song || !di) return null;
    const ctx = engine.ctx;
    const b = song.byId;
    const loop = new SyncLoop([b.kick.buffer, b.snare.buffer, b.hats.buffer, b.bass.buffer, b.keys.buffer, b.vox.buffer, toBuffer([di[0]]), toBuffer([di[1]])]);
    const backing = ctx.createGain();
    loop.outs.slice(0, 6).forEach((o) => o.connect(backing));
    const gtrBus = ctx.createGain();
    const amps = loop.outs.slice(6).map((o, i) => {
      const tsHp = ctx.createBiquadFilter();
      tsHp.type = 'highpass';
      tsHp.frequency.value = 20;
      const tsMid = ctx.createBiquadFilter();
      tsMid.type = 'peaking';
      tsMid.frequency.value = 720;
      tsMid.Q.value = 0.8;
      tsMid.gain.value = 0;
      const pre = ctx.createGain();
      const sh = ctx.createWaveShaper();
      sh.curve = curve;
      sh.oversample = '4x';
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 90;
      const mid = ctx.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 1600;
      mid.Q.value = 0.7;
      mid.gain.value = 2;
      const cab = ctx.createBiquadFilter();
      cab.type = 'lowpass';
      cab.frequency.value = 5200;
      cab.Q.value = 0.9;
      const cab2 = ctx.createBiquadFilter();
      cab2.type = 'lowpass';
      cab2.frequency.value = 7000;
      const make = ctx.createGain();
      const pan = ctx.createStereoPanner();
      pan.pan.value = i === 0 ? -0.9 : 0.9;
      o.connect(tsHp).connect(tsMid).connect(pre).connect(sh).connect(hp).connect(mid).connect(cab).connect(cab2).connect(make).connect(pan).connect(gtrBus);
      return { tsHp, tsMid, pre, sh, hp, mid, cab, cab2, make, pan };
    });
    const gtrAn = ctx.createAnalyser();
    gtrAn.fftSize = 2048;
    gtrBus.connect(gtrAn);
    const mix = ctx.createGain();
    backing.connect(mix);
    gtrBus.connect(mix);
    const mixAn = ctx.createAnalyser();
    mixAn.fftSize = 4096;
    const out = ctx.createGain();
    out.gain.value = 0;
    mix.connect(mixAn);
    mix.connect(out).connect(engine.input);
    const nodes = amps.flatMap((a) => Object.values(a));
    return { loop, backing, gtrBus, amps, gtrAn, mix, mixAn, out, nodes };
  }, [song, di]);

  // gain + loudness matching
  useEffect(() => {
    if (!g || !di) return;
    const k = driveOf(gain);
    const rms = rmsAfterDrive(di[0], k, boost);
    const makeup = Math.min(4, 0.085 / Math.max(1e-4, rms));
    const t = engine.now;
    g.amps.forEach((a) => {
      a.pre.gain.setTargetAtTime((k * (boost ? 1.8 : 1)) / CURVE_K, t, 0.03);
      a.make.gain.setTargetAtTime(makeup, t, 0.03);
      a.tsHp.frequency.setTargetAtTime(boost ? 320 : 20, t, 0.03);
      a.tsMid.gain.setTargetAtTime(boost ? 6 : 0, t, 0.03);
    });
  }, [g, di, gain, boost]);

  useEffect(() => {
    if (!g) return;
    g.backing.gain.setTargetAtTime(view === 'mix' ? 0.9 : 0, engine.now, 0.03);
  }, [g, view]);

  useEffect(() => {
    if (!g) return;
    g.out.gain.setTargetAtTime(playing ? 0.8 : 0, engine.now, 0.03);
    if (playing && !g.loop.playing) g.loop.start();
    if (!playing) {
      const id = setTimeout(() => g.loop.stop(), 150);
      return () => clearTimeout(id);
    }
  }, [playing, g]);
  useEffect(() => engine.onStopAll(() => setPlaying(false)), []);

  useRaf(() => {
    if (!g) return;
    if (!frame.current) frame.current = new Float32Array(2048);
    g.gtrAn.getFloatTimeDomainData(frame.current);
    let pk = 0, s = 0;
    for (const v of frame.current) {
      const a = Math.abs(v);
      if (a > pk) pk = a;
      s += v * v;
    }
    const rms = Math.sqrt(s / frame.current.length);
    if (rms > 1e-4) {
      const c = 20 * Math.log10(pk / rms);
      crestAvg.current += (c - crestAvg.current) * 0.08;
      setCrest(crestAvg.current);
    }
  }, playing);

  if (!g) return <Loading label="Plugging into the amp…" />;
  const v = verdict(gain, view === 'mix');
  const gainColor = gain < 5.5 ? '#5dff9e' : gain < 7.5 ? '#ffb547' : '#ff4d5e';
  return (
    <Panel title="Gain Is Less Than You Think" accent="#ff4d5e" right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />}>
      <div className="grid md:grid-cols-[auto_1fr] gap-6 items-start">
        <div className="flex flex-col items-center gap-4">
          {/* amp faceplate */}
          <div
            className="rounded-xl border border-[#4a3a28] px-5 py-4 flex flex-col items-center gap-3"
            style={{ background: 'linear-gradient(180deg,#2a2118,#15110c)', boxShadow: `inset 0 1px 0 rgba(255,255,255,.08), 0 0 ${8 + gain * 3}px ${gainColor}44` }}
          >
            <div className="font-display text-[11px] tracking-[0.3em] text-[#e9c98f] uppercase">Signal 100</div>
            <Knob label="Gain" value={gain} min={0} max={10} step={0.1} onChange={setGain} format={(x) => x.toFixed(1)} defaultValue={5} size={92} color={gainColor} />
            <Toggle on={boost} onChange={setBoost} label="TS boost" color="#5dff9e" />
          </div>
          <Segmented options={[{ value: 'mix', label: 'In the mix' }, { value: 'solo', label: 'Guitars solo' }]} value={view} onChange={setView} />
        </div>
        <div className="space-y-3 min-w-0">
          <Spectrum analyser={view === 'mix' ? g.mixAn : g.gtrAn} height={170} active={playing} />
          <div className="flex flex-wrap gap-3">
            <Readout label="Drive" value={`×${driveOf(gain).toFixed(1)}`} color={gainColor} />
            <Readout label="Crest factor (gtr)" value={playing ? `${crest.toFixed(1)} dB` : '—'} color={crest > 9 ? '#5dff9e' : crest > 6 ? '#ffb547' : '#ff4d5e'} />
            <Readout label="Level" value="matched" color="#35e0ff" />
          </div>
          <div className="text-xs text-dim leading-relaxed">
            Levels are loudness-matched, so you are hearing <b className="text-text">tone, not volume</b>. Crest factor = peak vs average: high means punchy
            transients, low means a squashed wall. <b className="text-text">TS boost</b> = a Tube Screamer-style pedal (cut lows, +mids) in front of the amp: tighter palm mutes.
          </div>
        </div>
      </div>
      <div className="mt-4">
        <Insight tone={v.tone}>{playing ? v.t : 'Press play. Start at gain 8 in the mix, then slowly back it down to 4–5. Which one sounds bigger with the band?'}</Insight>
      </div>
    </Panel>
  );
}

export default function GainStagingAmp(props: { startGain?: number }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
