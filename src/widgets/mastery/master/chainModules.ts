import { buildLimiter } from './limiter';

export type ModId = 'eq' | 'comp' | 'sat' | 'imager' | 'limiter' | 'dither';

export interface ParamDef {
  key: string;
  label: string;
  min: number;
  max: number;
  def: number;
  step?: number;
  scale?: 'linear' | 'log';
  fmt: (v: number) => string;
  bipolar?: boolean;
}

export interface ModDef {
  id: ModId;
  name: string;
  short: string;
  color: string;
  icon: string;
  what: string;
  why: string;
  params: ParamDef[];
  toggles?: { key: string; label: string; def: boolean }[];
}

const db = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)} dB`;
const hz = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)} kHz` : `${Math.round(v)} Hz`);

export const MOD_DEFS: Record<ModId, ModDef> = {
  eq: {
    id: 'eq', name: 'Corrective EQ', short: 'EQ', color: '#34d399', icon: '〰',
    what: 'Broad, gentle tonal moves: a touch of low shelf, a small dip in the 300 Hz "mud" zone, a little air.',
    why: 'First, so everything after it (the compressor especially) reacts to a balanced signal instead of fighting a boomy low end. Moves over ~3 dB mean the mix needs fixing, not the master.',
    params: [
      { key: 'low', label: 'Low 100 Hz', min: -6, max: 6, def: 1, step: 0.1, fmt: db, bipolar: true },
      { key: 'mud', label: 'Mud 300 Hz', min: -6, max: 3, def: -1.5, step: 0.1, fmt: db, bipolar: true },
      { key: 'air', label: 'Air 10 kHz', min: -3, max: 6, def: 1.5, step: 0.1, fmt: db, bipolar: true },
    ],
  },
  comp: {
    id: 'comp', name: 'Glue Compressor', short: 'Glue', color: '#35e0ff', icon: '◐',
    what: 'Low ratio (2:1), slow-ish attack (30 ms) so transients pass, auto-ish release. Aim for 1–2 dB of gain reduction.',
    why: 'Before the limiter, so it gently rides the overall level and the limiter only has to shave the last peaks. After the limiter it would just be squashing an already flat signal.',
    params: [
      { key: 'thresh', label: 'Threshold', min: -36, max: 0, def: -20, step: 0.5, fmt: db },
      { key: 'makeup', label: 'Makeup', min: 0, max: 6, def: 1, step: 0.1, fmt: db },
    ],
  },
  sat: {
    id: 'sat', name: 'Tape Saturation', short: 'Sat', color: '#fb923c', icon: '∿',
    what: 'A soft tanh curve that rounds peaks and adds low-order harmonics: perceived density without more limiting.',
    why: 'Before the limiter: saturation raises peaks and adds harmonics, which the limiter then catches. After the limiter it would push you over the ceiling.',
    params: [{ key: 'drive', label: 'Drive', min: 0, max: 1, def: 0.3, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` }],
  },
  imager: {
    id: 'imager', name: 'Stereo Imager', short: 'Width', color: '#9b6bff', icon: '⇔',
    what: 'Mid/Side width control, with everything below the crossover summed to mono.',
    why: 'Mono lows keep the kick and bass solid on club systems, phones and vinyl. Width changes peak levels, so do it before the limiter.',
    params: [
      { key: 'width', label: 'Width', min: 0, max: 2, def: 1.15, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'mono', label: 'Mono below', min: 20, max: 300, def: 120, scale: 'log', fmt: hz },
    ],
  },
  limiter: {
    id: 'limiter', name: 'Brickwall Limiter', short: 'Limit', color: '#ff3d8b', icon: '▮',
    what: 'Fast limiter with a −1 dBFS ceiling. Gain pushes level into it.',
    why: 'Last processor in the chain: its job is to guarantee nothing after it exceeds the ceiling. Anything after it (EQ boosts, saturation, width) can push peaks back over.',
    params: [{ key: 'gain', label: 'Gain', min: 0, max: 12, def: 3, step: 0.1, fmt: db }],
  },
  dither: {
    id: 'dither', name: 'Dither (16-bit)', short: 'Dither', color: '#ffe45c', icon: '░',
    what: 'TPDF noise at ±1 LSB before reducing word length. At 16-bit it sits near −96 dBFS: inaudible at sane levels.',
    why: 'Always the very final step, and only when going to a lower bit depth (e.g. 24 → 16-bit CD/WAV). Any processing after dither re-quantizes and undoes it. Turn on "8-bit magnify" to hear what it does.',
    params: [],
    toggles: [
      { key: 'noise', label: 'Dither noise', def: true },
      { key: 'magnify', label: '8-bit magnify', def: false },
    ],
  },
};

export interface ChainModule {
  id: ModId;
  input: AudioNode;
  output: GainNode;
  set: (key: string, v: number | boolean) => void;
  /** gain reduction (dB, ≤ 0) where meaningful */
  reduction?: () => number;
  dispose: () => void;
}

function tanhCurve(k: number) {
  const n = 4096;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = ((i / (n - 1)) * 2 - 1) * 2; // input pre-scaled by 0.5 → domain ±2
    c[i] = Math.tanh(k * a) / k;
  }
  return c;
}

export function buildModule(ctx: AudioContext, id: ModId): ChainModule {
  const now = () => ctx.currentTime;
  const ramp = (p: AudioParam, v: number) => p.setTargetAtTime(v, now(), 0.03);
  const g = (v: number) => Math.pow(10, v / 20);
  const defs = Object.fromEntries(MOD_DEFS[id].params.map((p) => [p.key, p.def])) as Record<string, number>;

  if (id === 'eq') {
    const low = ctx.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 100; low.gain.value = defs.low;
    const mud = ctx.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 300; mud.Q.value = 1; mud.gain.value = defs.mud;
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 10000; air.gain.value = defs.air;
    const out = ctx.createGain();
    low.connect(mud).connect(air).connect(out);
    return {
      id, input: low, output: out,
      set: (k, v) => { const f = k === 'low' ? low : k === 'mud' ? mud : air; ramp(f.gain, v as number); },
      dispose: () => [low, mud, air, out].forEach((n) => n.disconnect()),
    };
  }
  if (id === 'comp') {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = defs.thresh; c.ratio.value = 2; c.attack.value = 0.03; c.release.value = 0.2; c.knee.value = 6;
    const mk = ctx.createGain(); mk.gain.value = g(defs.makeup);
    c.connect(mk);
    return {
      id, input: c, output: mk,
      set: (k, v) => (k === 'thresh' ? ramp(c.threshold, v as number) : ramp(mk.gain, g(v as number))),
      reduction: () => c.reduction,
      dispose: () => [c, mk].forEach((n) => n.disconnect()),
    };
  }
  if (id === 'sat') {
    const pre = ctx.createGain(); pre.gain.value = 0.5;
    const sh = ctx.createWaveShaper(); sh.oversample = '4x'; sh.curve = tanhCurve(1 + defs.drive * 2.5);
    const out = ctx.createGain();
    pre.connect(sh).connect(out);
    return {
      id, input: pre, output: out,
      set: (_k, v) => { sh.curve = tanhCurve(1 + (v as number) * 2.5); },
      dispose: () => [pre, sh, out].forEach((n) => n.disconnect()),
    };
  }
  if (id === 'imager') {
    const inp = ctx.createGain();
    inp.channelCount = 2; inp.channelCountMode = 'explicit';
    const split = ctx.createChannelSplitter(2);
    const mid = ctx.createGain(), side = ctx.createGain();
    const mL = ctx.createGain(), mR = ctx.createGain(), sL = ctx.createGain(), sR = ctx.createGain();
    mL.gain.value = 0.5; mR.gain.value = 0.5; sL.gain.value = 0.5; sR.gain.value = -0.5;
    const hp1 = ctx.createBiquadFilter(), hp2 = ctx.createBiquadFilter();
    [hp1, hp2].forEach((f) => { f.type = 'highpass'; f.frequency.value = defs.mono; f.Q.value = 0.707; });
    const width = ctx.createGain(); width.gain.value = defs.width;
    const inv = ctx.createGain(); inv.gain.value = -1;
    const merge = ctx.createChannelMerger(2);
    const out = ctx.createGain();
    inp.connect(split);
    split.connect(mL, 0); split.connect(mR, 1); split.connect(sL, 0); split.connect(sR, 1);
    mL.connect(mid); mR.connect(mid); sL.connect(side); sR.connect(side);
    side.connect(hp1).connect(hp2).connect(width);
    mid.connect(merge, 0, 0); mid.connect(merge, 0, 1);
    width.connect(merge, 0, 0); width.connect(inv).connect(merge, 0, 1);
    merge.connect(out);
    return {
      id, input: inp, output: out,
      set: (k, v) => {
        if (k === 'width') ramp(width.gain, v as number);
        else [hp1, hp2].forEach((f) => ramp(f.frequency, v as number));
      },
      dispose: () => [inp, split, mid, side, mL, mR, sL, sR, hp1, hp2, width, inv, merge, out].forEach((n) => n.disconnect()),
    };
  }
  if (id === 'limiter') {
    const lim = buildLimiter(ctx, defs.gain, -1);
    return {
      id, input: lim.input, output: lim.output,
      set: (_k, v) => lim.setDrive(v as number),
      reduction: () => lim.comp.reduction,
      dispose: () => lim.dispose(),
    };
  }
  // dither
  const sum = ctx.createGain();
  const out = ctx.createGain();
  const noiseBuf = ctx.createBuffer(2, ctx.sampleRate * 2, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = noiseBuf.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() - Math.random(); // TPDF, ±1 (in LSB units)
  }
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const ng = ctx.createGain();
  const quant = ctx.createWaveShaper();
  const qn = 65537;
  const qc = new Float32Array(qn);
  for (let i = 0; i < qn; i++) { const x = (i / (qn - 1)) * 2 - 1; qc[i] = Math.round(x * 128) / 128; }
  quant.curve = qc;
  src.connect(ng).connect(sum);
  src.start();
  let noise = true, magnify = false;
  const lsb = () => (magnify ? 1 / 128 : 1 / 32768);
  ng.gain.value = lsb();
  const wire = () => {
    sum.disconnect(); quant.disconnect();
    if (magnify) sum.connect(quant).connect(out);
    else sum.connect(out);
    ng.gain.setTargetAtTime(noise ? lsb() : 0, now(), 0.01);
  };
  wire();
  return {
    id, input: sum, output: out,
    set: (k, v) => { if (k === 'noise') noise = !!v; else magnify = !!v; wire(); },
    dispose: () => { try { src.stop(); } catch { /* */ } [src, ng, sum, quant, out].forEach((n) => n.disconnect()); },
  };
}

export const IDEAL: ModId[] = ['eq', 'comp', 'sat', 'imager', 'limiter', 'dither'];

/** Order rules, each with feedback */
export function checkOrder(order: ModId[]): { ok: boolean; text: string }[] {
  const i = (m: ModId) => order.indexOf(m);
  return [
    { ok: i('dither') === order.length - 1, text: 'Dither is the very last step (anything after it re-quantizes and undoes it).' },
    { ok: i('limiter') === order.length - 2, text: 'The limiter is the last processor before dither, so nothing can push peaks back over the ceiling.' },
    { ok: i('eq') < i('comp'), text: 'Corrective EQ comes before the glue comp, so the comp reacts to a balanced signal (convention, not law).' },
    { ok: i('sat') < i('limiter') && i('imager') < i('limiter'), text: 'Saturation and width happen before the limiter (both change peak levels).' },
  ];
}
