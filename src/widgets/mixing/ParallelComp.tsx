import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Knob, Panel, PowerGate, Readout, Toggle, fmt, useRaf, useThrottledState, useWidth } from '@/design-system';
import { useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, compCurve, makeSatCurve, safeDisconnect, type DemoSong } from './lib';

const DRUMS = ['kick', 'snare', 'hats'];
const N = 420;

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

function blockStats(an: AnalyserNode, buf: Float32Array) {
  an.getFloatTimeDomainData(buf);
  let p = 0, s = 0;
  for (let i = 0; i < buf.length; i++) {
    const a = Math.abs(buf[i]);
    if (a > p) p = a;
    s += buf[i] * buf[i];
  }
  return { peak: p, ms: s / buf.length };
}

/** Tracks peak-hold & mean-square over ~1.5 s to give a crest factor (peak-to-RMS) in dB. */
class Crest {
  peak = 0;
  ms = 0;
  update(peak: number, ms: number, dt: number) {
    this.peak = Math.max(peak, this.peak * Math.exp(-dt / 1.5));
    this.ms += (ms - this.ms) * Math.min(1, dt / 1.5);
  }
  get db() {
    const rms = Math.sqrt(this.ms);
    return rms > 1e-5 && this.peak > 0 ? 20 * Math.log10(this.peak / rms) : 0;
  }
  get rmsDb() {
    const rms = Math.sqrt(this.ms);
    return rms > 1e-6 ? 20 * Math.log10(rms) : -100;
  }
}

function Body({ song, blend: blendProp = -14 }: { song: DemoSong; blend?: number }) {
  const rig = useMultitrack(song);
  const [blend, setBlend] = useState(blendProp); // crushed level in dB (≤ -40 = off)
  const [crush, setCrush] = useState(-48); // threshold of the smash comp
  const [slowAttack, setSlowAttack] = useState(false);
  const [grit, setGrit] = useState(0.3);
  const [soloCrushed, setSoloCrushed] = useState(false);
  const [band, setBand] = useState(false);
  const [match, setMatch] = useState(false);
  const [read, setRead] = useThrottledState({ dryCrest: 0, mixCrest: 0, gr: 0, trim: 0 }, 200);

  const n = useMemo(() => {
    const ctx = engine.ctx;
    const x = {
      dry: ctx.createGain(), comp: ctx.createDynamicsCompressor(), make: ctx.createGain(), shaper: ctx.createWaveShaper(),
      wet: ctx.createGain(), sum: ctx.createGain(), trim: ctx.createGain(), out: ctx.createGain(),
      dryAn: ctx.createAnalyser(), crushAn: ctx.createAnalyser(), sumAn: ctx.createAnalyser(), bandG: ctx.createGain(),
    };
    [x.dryAn, x.crushAn, x.sumAn].forEach((a) => (a.fftSize = 1024));
    x.comp.ratio.value = 20;
    x.comp.knee.value = 0;
    x.comp.release.value = 0.08;
    x.shaper.oversample = '4x';
    x.bandG.gain.value = 0;
    return x;
  }, []);

  // wire: bus → dry ─┐
  //       bus → comp → makeup → shaper → wet ─┴→ sum → trim → out → engine
  useEffect(() => {
    const mt = rig.mt;
    if (!mt) return;
    const src = mt.busAnalyser;
    safeDisconnect(src);
    src.connect(n.dry).connect(n.sum);
    src.connect(n.dryAn);
    src.connect(n.comp).connect(n.make).connect(n.shaper).connect(n.wet).connect(n.sum);
    n.shaper.connect(n.crushAn);
    n.sum.connect(n.sumAn);
    n.sum.connect(n.trim).connect(n.out).connect(engine.input);
    n.bandG.connect(engine.input);
    // the rest of the band bypasses the parallel processing entirely
    const others = mt.channels.filter((c) => !DRUMS.includes(c.stem.id));
    others.forEach((c) => {
      safeDisconnect(c.analyser);
      c.analyser.connect(n.bandG);
    });
    const lv: Record<string, [number, number]> = { bass: [-3, 0], gtrL: [-9, -0.8], gtrR: [-9, 0.8], keys: [-8, 0.3], vox: [-2, 0] };
    others.forEach((c) => {
      const [db, pan] = lv[c.stem.id] ?? [-6, 0];
      c.setFaderDb(db);
      c.setPan(pan);
    });
    return () => {
      safeDisconnect(src, n.dry, n.comp, n.make, n.shaper, n.wet, n.sum, n.trim, n.out, n.bandG);
      others.forEach((c) => safeDisconnect(c.analyser));
    };
  }, [rig.mt, n]);

  useEffect(() => {
    const t = engine.now;
    n.comp.threshold.setTargetAtTime(crush, t, 0.03);
    n.comp.attack.setTargetAtTime(slowAttack ? 0.012 : 0.001, t, 0.02);
    // undo the node's automatic makeup, then add our own: bring the squashed signal back near the dry peak level
    const auto = -0.6 * compCurve(0, crush, 20, 0);
    const want = Math.min(30, -crush * 0.55);
    n.make.gain.setTargetAtTime(dbToGain(want - auto), t, 0.03);
  }, [crush, slowAttack, n]);

  useEffect(() => {
    n.shaper.curve = makeSatCurve('tape', grit);
  }, [grit, n]);

  useEffect(() => {
    n.wet.gain.setTargetAtTime(blend <= -40 ? 0 : dbToGain(blend), engine.now, 0.03);
    n.dry.gain.setTargetAtTime(soloCrushed ? 0 : 1, engine.now, 0.03);
  }, [blend, soloCrushed, n]);

  useEffect(() => {
    n.bandG.gain.setTargetAtTime(band ? 1 : 0, engine.now, 0.05);
  }, [band, n]);

  useEffect(() => {
    if (!match) n.trim.gain.setTargetAtTime(1, engine.now, 0.1);
  }, [match, n]);

  // visuals
  const [wrap, w] = useWidth<HTMLDivElement>(520);
  const H = 190;
  const cv = useHiDpi(w, H);
  const ring = useRef({ dry: new Float32Array(N), crush: new Float32Array(N), i: 0 });
  const bufs = useMemo(() => ({ a: new Float32Array(1024), b: new Float32Array(1024), c: new Float32Array(1024) }), []);
  const crest = useRef({ dry: new Crest(), mix: new Crest(), t: 0 });
  const blendRef = useRef(blend);
  blendRef.current = blend;
  const matchRef = useRef(match);
  matchRef.current = match;

  useRaf((dt) => {
    const d = blockStats(n.dryAn, bufs.a);
    const c = blockStats(n.crushAn, bufs.b);
    const s = blockStats(n.sumAn, bufs.c);
    const cr = crest.current;
    cr.dry.update(d.peak, d.ms, dt);
    cr.mix.update(s.peak, s.ms, dt);
    cr.t += dt;
    let trimDb = 0;
    if (matchRef.current && cr.dry.rmsDb > -70 && cr.mix.rmsDb > -70) {
      trimDb = Math.max(-18, Math.min(0, cr.dry.rmsDb - cr.mix.rmsDb));
      if (cr.t > 0.25) {
        cr.t = 0;
        n.trim.gain.setTargetAtTime(dbToGain(trimDb), engine.now, 0.2);
      }
    }
    setRead({ dryCrest: cr.dry.db, mixCrest: cr.mix.db, gr: Math.max(0, -n.comp.reduction), trim: trimDb });
    const r = ring.current;
    r.dry[r.i] = d.peak;
    r.crush[r.i] = c.peak;
    r.i = (r.i + 1) % N;

    const cnv = cv.current;
    if (!cnv) return;
    const g = cnv.getContext('2d')!;
    g.clearRect(0, 0, w, H);
    g.fillStyle = '#05060a';
    g.fillRect(0, 0, w, H);
    const lane = H / 2;
    const colW = w / N;
    const wetA = blendRef.current <= -40 ? 0.15 : 0.35 + 0.65 * Math.min(1, (blendRef.current + 40) / 40);
    [
      { arr: r.dry, y: lane / 2, color: '#35e0ff', label: 'DRY DRUMS', alpha: soloCrushed ? 0.25 : 1 },
      { arr: r.crush, y: lane + lane / 2, color: '#ff3d8b', label: 'CRUSHED COPY (−∞ GR → flat as a brick)', alpha: wetA },
    ].forEach((L) => {
      g.globalAlpha = L.alpha;
      g.fillStyle = L.color;
      g.shadowColor = L.color;
      g.shadowBlur = 6;
      for (let k = 0; k < N; k++) {
        const idx = (r.i + k) % N;
        const a = Math.min(1, L.arr[idx]) * (lane / 2 - 6);
        g.fillRect(k * colW, L.y - a, Math.ceil(colW), Math.max(1, a * 2));
      }
      g.shadowBlur = 0;
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.font = '600 9px Inter, sans-serif';
      g.fillText(L.label, 8, L.y - lane / 2 + 12);
    });
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.beginPath(); g.moveTo(0, lane); g.lineTo(w, lane); g.stroke();
  });

  const on = blend > -40;
  let msg: string;
  if (!rig.playing) msg = 'Press play. Top lane: the dry drum bus, all spiky transients. Bottom lane: a copy run through a compressor set to destroy.';
  else if (soloCrushed) msg = `This is the crushed copy alone: ${read.gr.toFixed(0)} dB of gain reduction, room and sustain dragged up to the same level as the hits. Horrible on its own, which is exactly why you blend it in underneath.`;
  else if (!on) msg = 'Crushed path is off: you are hearing the dry drums only. Bring the Blend up slowly from the bottom and listen for the kit getting thicker without losing its snap.';
  else if (blend > -4) msg = `Blend at ${fmt.db(blend)}: the crushed copy is nearly as loud as the dry kit. It's getting smeared and roomy now. Most engineers sit the parallel bus 6–15 dB under the dry.`;
  else msg = `Crushed copy at ${fmt.db(blend)} under the dry kit. The transients (and their punch) still come from the dry path, but the quiet stuff between hits is lifted: crest factor ${read.dryCrest.toFixed(1)} → ${read.mixCrest.toFixed(1)} dB. That's New York compression: density without killing the attack.`;
  if (match && on && !soloCrushed && rig.playing) msg += ` Level-matched (${fmt.db(read.trim)} trim), so you're judging density, not just "louder".`;

  return (
    <Panel title="Parallel (New York) Compression" accent="var(--color-pink)" right={<Toggle on={band} onChange={setBand} label="Add the band" color="var(--color-green)" />}>
      <Transport rig={rig} />
      <div ref={wrap} className="mt-4 rounded-xl overflow-hidden border border-line">
        <canvas ref={cv} className="block" />
      </div>
      <div className="grid md:grid-cols-[1fr_auto] gap-4 mt-4 items-center">
        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
          <Knob label="Blend (crushed)" value={blend} min={-40} max={0} step={0.5} onChange={setBlend} format={(v) => (v <= -40 ? 'off' : fmt.db(v))} size={76} color="#ff3d8b" defaultValue={-14} />
          <Knob label="Crush amount" value={crush} min={-60} max={-20} step={1} onChange={setCrush} format={(v) => `thr ${v} dB`} size={60} color="#ff4d5e" defaultValue={-48} />
          <Knob label="Grit (tape)" value={grit} min={0} max={1} onChange={setGrit} format={fmt.pct} size={60} color="#fb923c" defaultValue={0.3} />
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          <Readout label="Crush GR" value={`-${read.gr.toFixed(0)} dB`} color="#ff3d8b" />
          <Readout label="Dry crest" value={`${read.dryCrest.toFixed(1)} dB`} color="#35e0ff" />
          <Readout label="Mix crest" value={`${read.mixCrest.toFixed(1)} dB`} color="#5dff9e" />
        </div>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3">
        <Toggle on={soloCrushed} onChange={setSoloCrushed} label="Solo crushed" color="var(--color-pink)" />
        <Toggle on={slowAttack} onChange={setSlowAttack} label="Slow attack (12 ms)" color="var(--color-cyan)" />
        <Toggle on={match} onChange={setMatch} label="Level-match" color="var(--color-amber)" />
      </div>
      <Label className="mt-3">Crest factor = peak ÷ RMS. Lower = denser. Parallel comp lowers it while keeping the peaks.</Label>
      <Insight color="var(--color-pink)">{msg}</Insight>
    </Panel>
  );
}

function Inner(props: { blend?: number }) {
  const song = useDemoSong();
  if (!song) return <SongLoading />;
  return <Body song={song} {...props} />;
}

export default function ParallelComp(props: { blend?: number }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
