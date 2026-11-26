import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PowerGate, PlayButton, Readout, Segmented, Spectrum, Toggle, fmt, freqToX, useRaf, useThrottledState } from '@/design-system';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, StemPicker, makeSatCurve, SAT_INFO, analyserRmsDb,
  safeDisconnect, ramp, dbToGain, type SatMode, type DemoSong, type DemoStemId,
} from './lib';

const SRC_STEMS: DemoStemId[] = ['bass', 'vox', 'gtrL', 'snare', 'keys'];
const MODES = Object.keys(SAT_INFO) as SatMode[];

function buildSat() {
  const ctx = engine.ctx;
  const inp = ctx.createGain();
  const out = ctx.createGain();
  const dry = ctx.createGain();
  const shaper = ctx.createWaveShaper();
  shaper.oversample = '4x';
  const comp = ctx.createGain();
  const wet = ctx.createGain();
  const preAn = ctx.createAnalyser();
  const wetAn = ctx.createAnalyser();
  const outAn = ctx.createAnalyser();
  preAn.fftSize = 2048;
  wetAn.fftSize = 2048;
  outAn.fftSize = 8192;
  inp.connect(dry).connect(out);
  inp.connect(shaper);
  shaper.connect(wetAn);
  shaper.connect(comp).connect(wet).connect(out);
  inp.connect(preAn);
  out.connect(outAn);
  dry.gain.value = 0;
  const osc = ctx.createOscillator();
  const oscG = ctx.createGain();
  oscG.gain.value = 0;
  osc.connect(oscG).connect(inp);
  osc.start();
  return {
    inp, out, dry, shaper, comp, wet, preAn, wetAn, outAn, osc, oscG,
    dispose: () => {
      try { osc.stop(); } catch { /* noop */ }
      safeDisconnect(osc, oscG, inp, out, dry, shaper, comp, wet, preAn, wetAn, outAn);
    },
  };
}
type SatNodes = ReturnType<typeof buildSat>;

function Inner(props: { stem?: DemoStemId; mode?: SatMode }) {
  const song = useDemoSong();
  if (!song) return <SongLoading />;
  return <Main song={song} {...props} />;
}

function Main({ song, stem: startStem = 'bass', mode: startMode = 'tape' }: { song: DemoSong; stem?: DemoStemId; mode?: SatMode }) {
  const rig = useMultitrack(song);
  const { mt } = rig;
  const [nodes, setNodes] = useState<SatNodes | null>(null);
  const [stem, setStem] = useState<DemoStemId>(SRC_STEMS.includes(startStem) ? startStem : 'bass');
  const [mode, setMode] = useState<SatMode>(startMode);
  const [drive, setDrive] = useState(0.4);
  const [mix, setMix] = useState(1);
  const [ab, setAb] = useState<'a' | 'b'>('b');
  const [match, setMatch] = useState(true);
  const [sine, setSine] = useState(false);
  const [sineOn, setSineOn] = useState(false);
  const [sineHz, setSineHz] = useState(110);
  const [diff, setDiff] = useThrottledState(0, 150);
  const [harm, setHarm] = useThrottledState({ even: -120, odd: -120 }, 200);

  useEffect(() => {
    const n = buildSat();
    setNodes(n);
    return () => {
      n.dispose();
      setNodes(null);
    };
  }, []);

  useEffect(() => {
    mt?.channels.forEach((c) => c.setFaderDb(-3));
  }, [mt]);

  useEffect(() => {
    if (!mt || !nodes) return;
    const ch = mt.channels.find((c) => c.stem.id === stem);
    if (!ch) return;
    ch.setInsert(nodes.inp, nodes.out);
    mt.channels.forEach((c) => (c.soloed = c === ch));
    mt.updateMuteSolo();
    return () => {
      try { ch.setInsert(null, null); } catch { /* noop */ }
    };
  }, [mt, nodes, stem]);

  useEffect(() => {
    if (nodes) nodes.shaper.curve = makeSatCurve(mode, drive) as Float32Array<ArrayBuffer>;
  }, [nodes, mode, drive]);

  useEffect(() => {
    if (!nodes) return;
    ramp(nodes.dry.gain, ab === 'a' ? 1 : 1 - mix, 0.015);
    ramp(nodes.wet.gain, ab === 'a' ? 0 : mix, 0.015);
  }, [nodes, ab, mix]);

  // sine test mode
  useEffect(() => {
    if (!nodes) return;
    if (sine) rig.stop();
    ramp(nodes.oscG.gain, sine && sineOn ? 0.5 : 0, 0.03);
    ramp(nodes.osc.frequency, sineHz, 0.01);
  }, [nodes, sine, sineOn, sineHz]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const off = engine.onStopAll(() => setSineOn(false));
    return () => {
      off();
    };
  }, []);

  // live level matching
  const pw = useRef({ pre: -60, wet: -60, comp: 0 });
  const buf = useRef(new Float32Array(2048));
  const fbuf = useRef<Float32Array | null>(null);
  useRaf((dt) => {
    if (!nodes) return;
    const pre = analyserRmsDb(nodes.preAn, buf.current);
    const wet = analyserRmsDb(nodes.wetAn, buf.current);
    const p = pw.current;
    if (pre > -70) {
      const k = Math.min(1, dt * 3);
      p.pre += (pre - p.pre) * k;
      p.wet += (wet - p.wet) * k;
    }
    const matchComp = Math.max(-30, Math.min(6, p.pre - p.wet));
    const target = match ? matchComp : Math.min(0, matchComp + 6);
    p.comp += (target - p.comp) * Math.min(1, dt * 4);
    nodes.comp.gain.setTargetAtTime(dbToGain(p.comp), engine.now, 0.05);
    // how much louder B is than A (approx: wet path level after comp vs dry)
    setDiff(ab === 'b' ? (p.wet + p.comp - p.pre) * mix : 0);
    if (sine && sineOn) {
      const an = nodes.outAn;
      if (!fbuf.current || fbuf.current.length !== an.frequencyBinCount) fbuf.current = new Float32Array(an.frequencyBinCount);
      an.getFloatFrequencyData(fbuf.current);
      const d = fbuf.current;
      const binHz = an.context.sampleRate / an.fftSize;
      const at = (f: number) => {
        const b = Math.round(f / binHz);
        let m = -200;
        for (let i = b - 2; i <= b + 2; i++) if (i > 0 && i < d.length) m = Math.max(m, d[i]);
        return m;
      };
      const f0 = at(sineHz);
      let ev = 0, od = 0;
      for (let n = 2; n <= 10; n++) {
        const lin = Math.pow(10, (at(sineHz * n) - f0) / 10);
        if (n % 2) od += lin; else ev += lin;
      }
      setHarm({ even: 10 * Math.log10(ev + 1e-12), odd: 10 * Math.log10(od + 1e-12) });
    }
  });

  const overlay = (g: CanvasRenderingContext2D, w: number, h: number) => {
    if (!sine) return;
    for (let n = 1; n <= 12; n++) {
      const f = sineHz * n;
      if (f > 20000) break;
      const x = freqToX(f, w);
      const col = n === 1 ? '#ece8e1' : n % 2 ? '#35e0ff' : '#ffb547';
      g.strokeStyle = col + '55';
      g.setLineDash([2, 4]);
      g.beginPath(); g.moveTo(x, 18); g.lineTo(x, h - 16); g.stroke();
      g.setLineDash([]);
      g.fillStyle = col;
      g.font = '700 9px "JetBrains Mono", monospace';
      g.textAlign = 'center';
      g.fillText(n === 1 ? 'F' : `${n}`, x, 26);
      g.textAlign = 'start';
    }
  };

  const curvePath = useMemo(() => {
    const c = makeSatCurve(mode, drive, 200);
    return Array.from(c, (y, i) => `${i ? 'L' : 'M'} ${((i / 199) * 100).toFixed(1)} ${(50 - y * 45).toFixed(1)}`).join(' ');
  }, [mode, drive]);

  const info = SAT_INFO[mode];
  let insight: string;
  let icol = info.color;
  if (ab === 'a') insight = 'A = dry, untouched. Flip to B and listen for tone, not volume.';
  else if (!match && diff > 1) {
    insight = `B is ${diff.toFixed(1)} dB louder than A, and you probably prefer it. That's the loudness trap: our ears hear "louder" as "better", every time. Turn level matching back on and judge again.`;
    icol = 'var(--color-red)';
  } else if (sine) {
    insight = sineOn
      ? `A pure sine is one spike (F). ${mode === 'tube' ? 'Tube asymmetry adds EVEN harmonics (amber: 2, 4, 6…) that sound warm and octave-like.' : mode === 'clipper' ? 'Hard clipping throws a long ladder of ODD harmonics (cyan: 3, 5, 7…) up the spectrum: buzzy and harsh when pushed.' : 'Symmetric curves add mostly ODD harmonics (cyan: 3, 5, 7…).'} Even ${harm.even > -100 ? harm.even.toFixed(0) : '−∞'} dB, odd ${harm.odd > -100 ? harm.odd.toFixed(0) : '−∞'} dB vs the fundamental.`
      : 'Press Play on the test tone, then push Drive and watch harmonics grow out of a single pure frequency.';
  } else if (drive < 0.1) insight = 'Barely any drive: this is "seasoning" territory. Often that’s exactly right on a mix bus or console emulation.';
  else if (stem === 'bass') insight = `${info.name} on bass: the harmonics of a 55 Hz note land at 110, 165, 220 Hz… frequencies phone speakers CAN play. That's why saturated bass "translates" to small speakers.`;
  else if (drive > 0.75 && mode === 'clipper') insight = 'Heavy clipping: loud, flat-topped and fizzy. A touch on drums adds punch; this much is a special effect.';
  else insight = `${info.blurb} Level-matched, so what you hear now is tone and density, not just volume.`;

  return (
    <Panel
      title="Saturation & Color"
      accent={info.color}
      right={
        <Segmented
          size="sm"
          value={ab}
          onChange={(v) => setAb(v)}
          options={[{ value: 'a', label: 'A · Dry' }, { value: 'b', label: 'B · Saturated' }]}
        />
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Toggle on={sine} onChange={(v) => { setSine(v); if (!v) setSineOn(false); }} label="Sine test mode" color="var(--color-cyan)" />
          {sine ? (
            <>
              <PlayButton playing={sineOn} onToggle={() => setSineOn(!sineOn)} label={sineOn ? 'Stop tone' : 'Play tone'} />
              <Segmented size="sm" value={String(sineHz)} onChange={(v) => setSineHz(Number(v))} options={[55, 110, 220, 440].map((f) => ({ value: String(f), label: `${f} Hz` }))} />
            </>
          ) : (
            <StemPicker value={stem} onChange={setStem} options={SRC_STEMS} />
          )}
        </div>
        {!sine && <Transport rig={rig} />}
        <Spectrum analyser={nodes?.outAn ?? null} height={210} overlay={overlay} minDb={-110} maxDb={-10} smoothing={sine ? 0.5 : 0.8} />
        <div className="grid md:grid-cols-[1fr_auto] gap-4 items-center">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-black/30 p-3">
            <div>
              <Label className="mb-1">Character</Label>
              <Segmented<SatMode> size="sm" value={mode} onChange={setMode} options={MODES.map((m) => ({ value: m, label: SAT_INFO[m].name }))} />
              <div className="mt-2"><Toggle on={match} onChange={setMatch} label="Auto level-match" color="var(--color-green)" /></div>
            </div>
            <Knob label="Drive" value={drive} min={0} max={1} onChange={setDrive} format={fmt.pct} color={info.color} size={64} defaultValue={0.4} />
            <Knob label="Mix" value={mix} min={0} max={1} onChange={setMix} format={fmt.pct} color={info.color} size={52} defaultValue={1} />
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-line bg-black/70 p-1.5">
              <svg viewBox="0 0 100 100" width="96" height="96">
                <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,.1)" />
                <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,.1)" />
                <line x1="0" y1="95" x2="100" y2="5" stroke="rgba(255,255,255,.18)" strokeDasharray="3 3" />
                <path d={curvePath} fill="none" stroke={info.color} strokeWidth="2.5" style={{ filter: `drop-shadow(0 0 4px ${info.color})` }} />
              </svg>
              <div className="text-[8px] uppercase tracking-[0.16em] text-faint text-center">in → out</div>
            </div>
            <div className="space-y-2">
              <Readout label="B vs A" value={ab === 'a' ? 'A' : Math.abs(diff) < 0.5 ? 'matched' : `${diff > 0 ? '+' : ''}${diff.toFixed(1)} dB`} color={Math.abs(diff) < 0.75 || ab === 'a' ? 'var(--color-green)' : 'var(--color-red)'} />
              {sine && <Readout label="Even / odd" value={`${harm.even > -100 ? harm.even.toFixed(0) : '−∞'} / ${harm.odd > -100 ? harm.odd.toFixed(0) : '−∞'}`} color="var(--color-cyan)" />}
            </div>
          </div>
        </div>
      </div>
      <Insight color={icol}>{insight}</Insight>
    </Panel>
  );
}

export default function Saturation(props: { stem?: DemoStemId; mode?: SatMode }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
