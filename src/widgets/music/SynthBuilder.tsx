import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Button, Knob, Panel, PowerGate, Scope, Segmented, Toggle, fmt } from '@/design-system';
import { useAudioResource } from './lib';
import { Insight } from './ui';
import { midiName } from './theory';

/* ------------------------------------------------------------------ */
/* Engine                                                              */
/* ------------------------------------------------------------------ */
type Wave = 'sawtooth' | 'square' | 'triangle' | 'sine';
type FType = 'lowpass' | 'highpass' | 'bandpass';
type LfoTarget = 'off' | 'pitch' | 'filter' | 'amp';
export interface SynthParams {
  wave: Wave;
  unison: number;
  detune: number;
  octave: number;
  ftype: FType;
  cutoff: number;
  res: number;
  envAmt: number;
  fDecay: number;
  a: number;
  d: number;
  s: number;
  r: number;
  lfoTarget: LfoTarget;
  lfoRate: number;
  lfoDepth: number;
  mono: boolean;
  glide: number;
}

const INIT: SynthParams = {
  wave: 'sawtooth', unison: 1, detune: 0, octave: 0, ftype: 'lowpass', cutoff: 2400, res: 1, envAmt: 0, fDecay: 0.3,
  a: 0.01, d: 0.3, s: 0.7, r: 0.3, lfoTarget: 'off', lfoRate: 5, lfoDepth: 0.3, mono: false, glide: 0,
};
const PRESETS: Record<string, { name: string; p: Partial<SynthParams>; about: string }> = {
  init: { name: 'Init', p: {}, about: 'A raw sawtooth through an open filter: the blank canvas every synth patch starts from.' },
  bass: { name: 'Bass', p: { wave: 'sawtooth', unison: 1, octave: -1, cutoff: 260, res: 5, envAmt: 0.55, fDecay: 0.22, a: 0.003, d: 0.35, s: 0.6, r: 0.08, mono: true, glide: 0.04 }, about: 'Low cutoff + a snappy filter envelope = the "wow" at the start of each note. Mono with a touch of glide, like a real bass player sliding.' },
  lead: { name: 'Lead', p: { wave: 'square', unison: 2, detune: 10, cutoff: 3200, res: 3, envAmt: 0.2, fDecay: 0.4, a: 0.01, d: 0.2, s: 0.8, r: 0.25, lfoTarget: 'pitch', lfoRate: 5.5, lfoDepth: 0.18, mono: true, glide: 0.06 }, about: 'Square wave, slight unison, and a pitch LFO at ~5.5 Hz: that is vibrato, exactly what your fretting hand does on a held note.' },
  pad: { name: 'Pad', p: { wave: 'sawtooth', unison: 4, detune: 22, cutoff: 1100, res: 1.5, envAmt: 0.1, fDecay: 1.2, a: 0.9, d: 1, s: 0.85, r: 1.8, lfoTarget: 'filter', lfoRate: 0.25, lfoDepth: 0.35 }, about: 'Detuned unison saws, slow attack and release, and a slow LFO sweeping the filter: a pad "breathes" behind everything.' },
  pluck: { name: 'Pluck', p: { wave: 'sawtooth', unison: 2, detune: 8, cutoff: 500, res: 4, envAmt: 0.7, fDecay: 0.18, a: 0.002, d: 0.35, s: 0, r: 0.3 }, about: 'Sustain at zero + a fast filter envelope: bright at the start, dark a moment later. That is how a plucked string behaves too.' },
  brass: { name: 'Brass', p: { wave: 'sawtooth', unison: 3, detune: 7, cutoff: 700, res: 1.2, envAmt: 0.5, fDecay: 0.5, a: 0.07, d: 0.4, s: 0.75, r: 0.2 }, about: 'The filter opens a little slower than instantly (attack ~70 ms): that "bwaah" swell is the brass trick from the Moog era.' },
};

interface Voice {
  oscs: OscillatorNode[];
  pans: StereoPannerNode[];
  filter: BiquadFilterNode;
  amp: GainNode;
  midi: number;
}

class SubSynth {
  readonly out: GainNode;
  readonly trem: GainNode;
  readonly analyser: AnalyserNode;
  private lfo: OscillatorNode;
  private lfoPitch: GainNode;
  private lfoFilter: GainNode;
  private lfoAmp: GainNode;
  private voices = new Map<number, Voice>();
  private monoVoice: Voice | null = null;
  private monoHeld: number[] = [];
  p: SynthParams = { ...INIT };
  onActivity?: (n: number) => void;

  constructor() {
    const ctx = engine.ctx;
    this.trem = ctx.createGain();
    this.out = ctx.createGain();
    this.out.gain.value = 0.8;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.trem.connect(this.out).connect(this.analyser).connect(engine.input);
    this.lfo = ctx.createOscillator();
    this.lfoPitch = ctx.createGain();
    this.lfoFilter = ctx.createGain();
    this.lfoAmp = ctx.createGain();
    this.lfo.connect(this.lfoPitch);
    this.lfo.connect(this.lfoFilter);
    this.lfo.connect(this.lfoAmp).connect(this.trem.gain);
    this.lfo.start();
    this.apply(this.p);
  }

  get active() {
    return this.voices.size + (this.monoVoice ? 1 : 0);
  }

  apply(p: SynthParams) {
    this.p = p;
    const t = engine.now;
    this.lfo.frequency.setTargetAtTime(p.lfoRate, t, 0.02);
    this.lfoPitch.gain.setTargetAtTime(p.lfoTarget === 'pitch' ? p.lfoDepth * 100 : 0, t, 0.02);
    this.lfoFilter.gain.setTargetAtTime(p.lfoTarget === 'filter' ? p.lfoDepth * 2400 : 0, t, 0.02);
    const ampD = p.lfoTarget === 'amp' ? p.lfoDepth * 0.5 : 0;
    this.lfoAmp.gain.setTargetAtTime(ampD, t, 0.02);
    this.trem.gain.setTargetAtTime(1 - ampD, t, 0.02);
    const all = [...this.voices.values(), ...(this.monoVoice ? [this.monoVoice] : [])];
    all.forEach((v) => {
      v.filter.type = p.ftype;
      v.filter.Q.setTargetAtTime(p.res, t, 0.02);
      v.filter.frequency.setTargetAtTime(p.cutoff, t, 0.03);
      v.oscs.forEach((o, i) => {
        o.type = p.wave;
        o.detune.setTargetAtTime(this.spread(i, v.oscs.length), t, 0.02);
      });
    });
  }

  private spread(i: number, n: number) {
    return n === 1 ? 0 : (i / (n - 1) - 0.5) * 2 * this.p.detune;
  }
  private freq(midi: number) {
    return 440 * Math.pow(2, (midi + this.p.octave * 12 - 69) / 12);
  }

  private makeVoice(midi: number, vel: number): Voice {
    const ctx = engine.ctx;
    const p = this.p;
    const t = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = p.ftype;
    filter.Q.value = p.res;
    const amp = ctx.createGain();
    amp.gain.value = 0;
    filter.connect(amp).connect(this.trem);
    this.lfoFilter.connect(filter.detune);
    const n = Math.max(1, Math.round(p.unison));
    const oscs: OscillatorNode[] = [], pans: StereoPannerNode[] = [];
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator();
      o.type = p.wave;
      o.frequency.value = this.freq(midi);
      o.detune.value = this.spread(i, n);
      this.lfoPitch.connect(o.detune);
      const g = ctx.createGain();
      g.gain.value = 0.2 / Math.sqrt(n);
      const pan = ctx.createStereoPanner();
      pan.pan.value = n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.2;
      o.connect(g).connect(pan).connect(filter);
      o.start(t);
      oscs.push(o);
      pans.push(pan);
    }
    const v: Voice = { oscs, pans, filter, amp, midi };
    this.envOn(v, vel, t);
    return v;
  }

  private envOn(v: Voice, vel: number, t: number) {
    const p = this.p;
    const peak = 0.35 + vel * 0.65;
    v.amp.gain.cancelScheduledValues(t);
    v.amp.gain.setValueAtTime(v.amp.gain.value, t);
    v.amp.gain.linearRampToValueAtTime(peak, t + Math.max(0.002, p.a));
    v.amp.gain.setTargetAtTime(peak * p.s, t + Math.max(0.002, p.a), Math.max(0.005, p.d / 3));
    const c = p.cutoff;
    const target = Math.max(30, Math.min(18000, c * Math.pow(2, p.envAmt * 5)));
    v.filter.frequency.cancelScheduledValues(t);
    v.filter.frequency.setValueAtTime(c, t);
    if (Math.abs(p.envAmt) > 0.01) {
      v.filter.frequency.exponentialRampToValueAtTime(target, t + Math.max(0.003, p.a * 0.8));
      v.filter.frequency.setTargetAtTime(c, t + Math.max(0.003, p.a * 0.8), Math.max(0.01, p.fDecay / 3));
    }
  }

  private release(v: Voice) {
    const t = engine.now;
    const r = Math.max(0.01, this.p.r);
    v.amp.gain.cancelScheduledValues(t);
    v.amp.gain.setValueAtTime(v.amp.gain.value, t);
    v.amp.gain.setTargetAtTime(0, t, r / 4);
    const end = t + r * 1.6 + 0.05;
    v.oscs.forEach((o) => o.stop(end));
    v.oscs[0].onended = () => {
      v.oscs.forEach((o) => o.disconnect());
      v.pans.forEach((p) => p.disconnect());
      try {
        this.lfoFilter.disconnect(v.filter.detune);
      } catch {
        /* noop */
      }
      v.filter.disconnect();
      v.amp.disconnect();
    };
  }

  noteOn(midi: number, vel = 0.8) {
    if (this.p.mono) {
      this.monoHeld = [...this.monoHeld.filter((m) => m !== midi), midi];
      if (this.monoVoice) {
        const t = engine.now;
        const g = Math.max(0.001, this.p.glide);
        this.monoVoice.oscs.forEach((o) => o.frequency.setTargetAtTime(this.freq(midi), t, g / 3));
        this.monoVoice.midi = midi;
        if (this.p.glide < 0.005) this.envOn(this.monoVoice, vel, t);
      } else this.monoVoice = this.makeVoice(midi, vel);
    } else {
      const old = this.voices.get(midi);
      if (old) this.release(old);
      this.voices.set(midi, this.makeVoice(midi, vel));
    }
    this.onActivity?.(this.active);
  }

  noteOff(midi: number) {
    if (this.p.mono) {
      this.monoHeld = this.monoHeld.filter((m) => m !== midi);
      if (!this.monoVoice) return;
      if (this.monoHeld.length) {
        const back = this.monoHeld[this.monoHeld.length - 1];
        const t = engine.now;
        this.monoVoice.oscs.forEach((o) => o.frequency.setTargetAtTime(this.freq(back), t, Math.max(0.001, this.p.glide) / 3));
        this.monoVoice.midi = back;
      } else {
        this.release(this.monoVoice);
        this.monoVoice = null;
      }
    } else {
      const v = this.voices.get(midi);
      if (v) {
        this.release(v);
        this.voices.delete(midi);
      }
    }
    this.onActivity?.(this.active);
  }

  allOff() {
    [...this.voices.keys()].forEach((m) => this.noteOff(m));
    this.monoHeld = [];
    if (this.monoVoice) {
      this.release(this.monoVoice);
      this.monoVoice = null;
    }
    this.onActivity?.(0);
  }

  dispose() {
    this.allOff();
    this.lfo.stop();
    [this.lfo, this.lfoPitch, this.lfoFilter, this.lfoAmp, this.trem, this.out, this.analyser].forEach((n) => n.disconnect());
  }
}

/* ------------------------------------------------------------------ */
/* Challenge                                                           */
/* ------------------------------------------------------------------ */
function makeTarget(): SynthParams {
  const keys = ['bass', 'lead', 'pad', 'pluck', 'brass'];
  const base = { ...INIT, ...PRESETS[keys[Math.floor(Math.random() * keys.length)]].p };
  const j = (v: number, f: number) => v * (1 + (Math.random() - 0.5) * f);
  return {
    ...base,
    wave: Math.random() < 0.3 ? (['sawtooth', 'square', 'triangle'] as Wave[])[Math.floor(Math.random() * 3)] : base.wave,
    cutoff: Math.max(150, Math.min(8000, j(base.cutoff, 1))),
    res: Math.max(0.5, j(base.res, 0.6)),
    a: Math.max(0.002, j(base.a, 0.8)),
    r: Math.max(0.05, j(base.r, 0.8)),
  };
}
function compare(me: SynthParams, t: SynthParams) {
  const parts: { name: string; score: number; max: number; hint: string }[] = [];
  const oct = Math.abs(Math.log2(me.cutoff / t.cutoff));
  parts.push({ name: 'Waveform', max: 20, score: me.wave === t.wave ? 20 : 0, hint: 'The basic tone color is off: try a different oscillator wave (buzzy saw, hollow square, soft triangle, pure sine).' });
  parts.push({ name: 'Cutoff', max: 20, score: Math.max(0, 20 - oct * 14), hint: me.cutoff > t.cutoff ? 'Yours is brighter than the target: lower the filter cutoff.' : 'Yours is darker than the target: open the filter cutoff.' });
  parts.push({ name: 'Resonance', max: 10, score: Math.max(0, 10 - Math.abs(me.res - t.res) * 2), hint: me.res > t.res ? 'Too much resonance: the target has less of that whistly peak.' : 'The target has more resonance: a sharper peak at the cutoff.' });
  parts.push({ name: 'Filter env', max: 15, score: Math.max(0, 15 - Math.abs(me.envAmt - t.envAmt) * 25), hint: me.envAmt > t.envAmt ? 'Your notes "wow" open more than the target: reduce env amount.' : 'The target has more filter movement at note start: raise env amount.' });
  parts.push({ name: 'Attack', max: 10, score: Math.max(0, 10 - Math.abs(Math.log2(me.a / t.a)) * 3), hint: me.a > t.a ? 'Your notes fade in too slowly: shorten the attack.' : 'The target swells in more slowly: lengthen the attack.' });
  parts.push({ name: 'Sustain/Release', max: 15, score: Math.max(0, 7.5 - Math.abs(me.s - t.s) * 10) + Math.max(0, 7.5 - Math.abs(Math.log2(me.r / t.r)) * 2.5), hint: me.s > t.s ? 'Your held notes stay louder: lower sustain.' : me.r > t.r ? 'Your notes ring on after release longer than the target.' : 'The target holds/rings longer: raise sustain or release.' });
  parts.push({ name: 'LFO', max: 10, score: me.lfoTarget === t.lfoTarget ? 10 : 0, hint: t.lfoTarget === 'off' ? 'The target has no LFO wobble: switch it off.' : `Something in the target is moving periodically: try the LFO on ${t.lfoTarget === 'pitch' ? 'pitch (vibrato)' : t.lfoTarget === 'filter' ? 'the filter (wah-like sweep)' : 'amp (tremolo)'}.` });
  const total = Math.round(parts.reduce((a, p) => a + p.score, 0));
  const worst = [...parts].sort((a, b) => b.max - b.score - (a.max - a.score))[0];
  return { total, hint: worst.score < worst.max * 0.8 ? worst.hint : 'Every module is close. Fine-tune by ear!' };
}

/* ------------------------------------------------------------------ */
/* UI                                                                  */
/* ------------------------------------------------------------------ */
const KEYMAP: Record<string, number> = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16 };
const WAVE_PATHS: Record<Wave, string> = {
  sawtooth: 'M0 14 L10 2 L10 14 L20 2 L20 14 L30 2 L30 14',
  square: 'M0 14 L0 2 L8 2 L8 14 L16 14 L16 2 L24 2 L24 14 L30 14',
  triangle: 'M0 14 L7.5 2 L15 14 L22.5 2 L30 14',
  sine: 'M0 8 C4 -2 7 -2 11 8 C15 18 18 18 22 8 C25 0 28 0 30 4',
};

function Module({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-black/40 p-3 relative" style={{ borderColor: `${color}55`, boxShadow: `inset 0 0 30px ${color}0d` }}>
      <div className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2" style={{ color }}>{title}</div>
      <div className="flex flex-wrap gap-x-1 gap-y-2 justify-center">{children}</div>
    </div>
  );
}

function Flow({ p, active }: { p: SynthParams; active: boolean }) {
  const boxes = [
    { x: 10, label: 'OSC', c: '#ffb547', sub: `${p.wave.slice(0, 3)} ×${p.unison}` },
    { x: 220, label: 'FILTER', c: '#35e0ff', sub: `${p.ftype.replace('pass', '')} ${fmt.hz(p.cutoff)}` },
    { x: 430, label: 'AMP', c: '#5dff9e', sub: `A${fmt.ms(p.a * 1000)} R${fmt.ms(p.r * 1000)}` },
    { x: 640, label: 'OUT', c: '#ff3d8b', sub: active ? 'sound!' : 'silent' },
  ];
  const lfoX = 220, lfoY = 104;
  const tgtX = p.lfoTarget === 'pitch' ? 105 : p.lfoTarget === 'filter' ? 315 : 525;
  const cables = [
    { d: 'M 200 40 C 210 40 210 40 220 40', c: '#ffb547' },
    { d: 'M 410 40 C 420 40 420 40 430 40', c: '#35e0ff' },
    { d: 'M 620 40 C 630 40 630 40 640 40', c: '#5dff9e' },
  ];
  const lfoD = `M ${lfoX + 95} ${lfoY} C ${lfoX + 95} ${lfoY - 30}, ${tgtX} ${lfoY - 20}, ${tgtX} 66`;
  return (
    <svg viewBox="0 0 840 140" className="w-full block" style={{ minWidth: 520 }}>
      <style>{'@keyframes spflow{to{stroke-dashoffset:-32}}.sp-flow{animation:spflow .5s linear infinite}'}</style>
      <defs>
        <filter id="sb-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* main bus cable behind boxes */}
      <path id="sb-bus" d="M 100 40 L 730 40" stroke="#343b50" strokeWidth={4} fill="none" />
      {active && <path d="M 100 40 L 730 40" stroke="#ffb547" strokeWidth={2} fill="none" strokeDasharray="6 10" filter="url(#sb-glow)" className="sp-flow" />}
      {active &&
        [0, 1, 2].map((i) => (
          <circle key={i} r={5} fill="#fff" filter="url(#sb-glow)">
            <animateMotion dur="1.2s" begin={`${i * 0.4}s`} repeatCount="indefinite" path="M 100 40 L 730 40" />
          </circle>
        ))}
      {cables.map((c, i) => (
        <path key={i} d={c.d} stroke={c.c} strokeWidth={3} fill="none" />
      ))}
      {boxes.map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={14} width={190} height={52} rx={10} fill="#0b0d13" stroke={b.c} strokeWidth={active ? 2 : 1.2} filter={active ? 'url(#sb-glow)' : undefined} />
          <text x={b.x + 14} y={36} fontSize={13} fontWeight={700} fill={b.c} fontFamily="Space Grotesk, Inter, sans-serif" letterSpacing={2}>
            {b.label}
          </text>
          <text x={b.x + 14} y={54} fontSize={10} fill="#9096a6" fontFamily="JetBrains Mono, monospace">
            {b.sub}
          </text>
          {b.label === 'OSC' && <path d={WAVE_PATHS[p.wave]} transform={`translate(${b.x + 140} 24)`} stroke="#ffb547" strokeWidth={1.8} fill="none" />}
          {b.label === 'FILTER' && (
            <path
              d={p.ftype === 'lowpass' ? `M0 6 L${18 + p.res} 6 Q${24 + p.res} ${2 - p.res * 0.6} 30 16 L36 26` : p.ftype === 'highpass' ? 'M0 26 L6 16 Q12 2 18 6 L36 6' : 'M0 26 Q12 26 18 4 Q24 26 36 26'}
              transform={`translate(${b.x + 140} 22)`}
              stroke="#35e0ff"
              strokeWidth={1.8}
              fill="none"
            />
          )}
          {b.label === 'AMP' && (
            <path
              d={`M0 28 L${4 + p.a * 8} 4 L${10 + p.a * 8 + p.d * 4} ${28 - 24 * p.s} L${26} ${28 - 24 * p.s} L${30 + p.r * 4} 28`}
              transform={`translate(${b.x + 140} 22)`}
              stroke="#5dff9e"
              strokeWidth={1.8}
              fill="none"
            />
          )}
        </g>
      ))}
      {/* LFO */}
      <g opacity={p.lfoTarget === 'off' ? 0.35 : 1}>
        <rect x={lfoX} y={lfoY - 18} width={190} height={36} rx={10} fill="#0b0d13" stroke="#9b6bff" strokeWidth={1.4} />
        <text x={lfoX + 14} y={lfoY + 5} fontSize={12} fontWeight={700} fill="#9b6bff" fontFamily="Space Grotesk, Inter, sans-serif" letterSpacing={2}>
          LFO
        </text>
        <text x={lfoX + 60} y={lfoY + 5} fontSize={10} fill="#9096a6" fontFamily="JetBrains Mono, monospace">
          {p.lfoRate.toFixed(1)} Hz → {p.lfoTarget}
        </text>
        {p.lfoTarget !== 'off' && (
          <>
            <path d={lfoD} stroke="#9b6bff" strokeWidth={2.5} fill="none" strokeDasharray="5 6" filter="url(#sb-glow)" />
            <circle r={4} fill="#d8c6ff" filter="url(#sb-glow)">
              <animateMotion dur={`${Math.max(0.15, Math.min(4, 1 / p.lfoRate)) * 2}s`} repeatCount="indefinite" path={lfoD} />
            </circle>
          </>
        )}
      </g>
    </svg>
  );
}

function Inner({ synth, target, preset = 'init', challenge: ch0 = false }: { synth: SubSynth; target: SubSynth; preset?: string; challenge?: boolean }) {
  const [p, setP] = useState<SynthParams>({ ...INIT, ...(PRESETS[preset]?.p ?? {}) });
  const [presetId, setPresetId] = useState(PRESETS[preset] ? preset : 'init');
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState<number[]>([]);
  const [base, setBase] = useState(48);
  const [armed, setArmed] = useState(false);
  const [challenge, setChallenge] = useState(ch0);
  const [tgt, setTgt] = useState<SynthParams>(() => makeTarget());
  const [result, setResult] = useState<{ total: number; hint: string } | null>(null);
  const [tries, setTries] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => synth.apply(p), [p, synth]);
  useEffect(() => target.apply(tgt), [tgt, target]);
  useEffect(() => {
    synth.onActivity = setActive;
    const off = engine.onStopAll(() => {
      synth.allOff();
      target.allOff();
      setHeld([]);
    });
    return () => {
      off();
      synth.onActivity = undefined;
      timers.current.forEach(clearTimeout);
    };
  }, [synth, target]);

  const set = <K extends keyof SynthParams>(k: K, v: SynthParams[K]) => {
    setP((x) => ({ ...x, [k]: v }));
    setPresetId('custom');
  };
  const on = (m: number) => {
    synth.noteOn(m, 0.85);
    setHeld((h) => [...h.filter((x) => x !== m), m]);
  };
  const off = (m: number) => {
    synth.noteOff(m);
    setHeld((h) => h.filter((x) => x !== m));
  };

  // computer keyboard
  useEffect(() => {
    if (!armed) return;
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey) return;
      const k = e.key.toLowerCase();
      if (k === 'z') return setBase((b) => Math.max(24, b - 12));
      if (k === 'x') return setBase((b) => Math.min(72, b + 12));
      if (k in KEYMAP) {
        e.preventDefault();
        if (!e.repeat) on(base + KEYMAP[k]);
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k in KEYMAP) off(base + KEYMAP[k]);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      synth.allOff();
    };
  }, [armed, base]); // eslint-disable-line react-hooks/exhaustive-deps

  const riff = (s: SubSynth) => {
    const notes = [45, 52, 57, 60];
    notes.forEach((m, i) => {
      timers.current.push(window.setTimeout(() => s.noteOn(m, 0.85), i * 420));
      timers.current.push(window.setTimeout(() => s.noteOff(m), i * 420 + 300));
    });
    timers.current.push(window.setTimeout(() => s.noteOn(57, 0.85), notes.length * 420));
    timers.current.push(window.setTimeout(() => s.noteOff(57), notes.length * 420 + 900));
  };

  const keys = Array.from({ length: 25 }, (_, i) => base + i);
  const whites = keys.filter((m) => ![1, 3, 6, 8, 10].includes(m % 12));
  const keyLabel = (m: number) => Object.entries(KEYMAP).find(([, v]) => base + v === m)?.[0]?.toUpperCase();

  const insight = (() => {
    if (challenge && result) return `${result.total}/100. ${result.total >= 85 ? 'Nailed it! Your ears just reverse-engineered a patch.' : result.hint}`;
    if (challenge) return 'Press "Hear target", then shape your patch until "Hear mine" sounds the same. Check your score any time.';
    if (presetId !== 'custom' && PRESETS[presetId]) return PRESETS[presetId].about;
    const bits: string[] = [];
    bits.push(p.cutoff < 400 ? `Cutoff ${fmt.hz(p.cutoff)}: dark and muffled, only the low harmonics survive.` : p.cutoff > 6000 ? `Cutoff ${fmt.hz(p.cutoff)}: wide open, all the buzz of the ${p.wave}.` : `Cutoff ${fmt.hz(p.cutoff)}: the filter is shaving the top harmonics.`);
    if (p.res > 8) bits.push('High resonance: that whistle is the filter feeding back at the cutoff.');
    if (p.envAmt > 0.3) bits.push('Big filter envelope: each note starts bright and closes ("wow").');
    if (p.unison > 1 && p.detune > 12) bits.push(`${p.unison} detuned voices beating against each other = width and "supersaw" thickness.`);
    if (p.a > 0.4) bits.push('Slow attack: notes swell in like a bowed string.');
    if (p.lfoTarget !== 'off') bits.push(`LFO on ${p.lfoTarget} at ${p.lfoRate.toFixed(1)} Hz = ${p.lfoTarget === 'pitch' ? 'vibrato' : p.lfoTarget === 'amp' ? 'tremolo (like your amp’s trem channel)' : 'auto-wah sweep'}.`);
    return bits.join(' ');
  })();

  return (
    <Panel
      title="Synth Builder · Subtractive"
      accent="#ffb547"
      right={
        <div className="flex gap-1.5 items-center">
          <Toggle on={challenge} onChange={(v) => { setChallenge(v); setResult(null); }} label="Challenge" color="var(--color-pink)" />
        </div>
      }
    >
      <div className="overflow-x-auto rounded-xl bg-black/60 border border-line mb-3">
        <Flow p={p} active={active > 0} />
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {Object.entries(PRESETS).map(([id, pr]) => (
          <Button key={id} size="sm" active={presetId === id} onClick={() => { setP({ ...INIT, ...pr.p }); setPresetId(id); }}>
            {pr.name}
          </Button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Module title="1 · Oscillator" color="#ffb547">
          <div className="w-full flex justify-center mb-1">
            <Segmented size="sm" value={p.wave} onChange={(v) => set('wave', v)} options={(['sawtooth', 'square', 'triangle', 'sine'] as Wave[]).map((w) => ({ value: w, label: w.slice(0, 3) }))} />
          </div>
          <Knob label="Voices" value={p.unison} min={1} max={5} step={1} onChange={(v) => set('unison', v)} format={(v) => `×${v}`} size={52} defaultValue={1} />
          <Knob label="Detune" value={p.detune} min={0} max={50} step={1} onChange={(v) => set('detune', v)} format={(v) => `${Math.round(v)} ct`} size={52} defaultValue={0} />
          <Knob label="Octave" value={p.octave} min={-2} max={1} step={1} onChange={(v) => set('octave', v)} format={(v) => (v > 0 ? `+${v}` : `${v}`)} size={52} defaultValue={0} />
        </Module>
        <Module title="2 · Filter" color="#35e0ff">
          <div className="w-full flex justify-center mb-1">
            <Segmented size="sm" value={p.ftype} onChange={(v) => set('ftype', v)} options={[{ value: 'lowpass', label: 'LP' }, { value: 'highpass', label: 'HP' }, { value: 'bandpass', label: 'BP' }]} />
          </div>
          <Knob label="Cutoff" value={p.cutoff} min={40} max={16000} scale="log" onChange={(v) => set('cutoff', v)} format={fmt.hz} size={52} color="#35e0ff" defaultValue={2400} />
          <Knob label="Reso" value={p.res} min={0.3} max={20} scale="log" onChange={(v) => set('res', v)} format={(v) => v.toFixed(1)} size={52} color="#35e0ff" defaultValue={1} />
          <Knob label="Env amt" value={p.envAmt} min={-1} max={1} onChange={(v) => set('envAmt', v)} format={(v) => `${v > 0 ? '+' : ''}${(v * 5).toFixed(1)} oct`} size={52} color="#35e0ff" bipolar defaultValue={0} />
          <Knob label="Env decay" value={p.fDecay} min={0.02} max={2.5} scale="log" onChange={(v) => set('fDecay', v)} format={(v) => fmt.ms(v * 1000)} size={52} color="#35e0ff" defaultValue={0.3} />
        </Module>
        <Module title="3 · Amp envelope" color="#5dff9e">
          <Knob label="Attack" value={p.a} min={0.001} max={3} scale="log" onChange={(v) => set('a', v)} format={(v) => fmt.ms(v * 1000)} size={52} color="#5dff9e" defaultValue={0.01} />
          <Knob label="Decay" value={p.d} min={0.01} max={3} scale="log" onChange={(v) => set('d', v)} format={(v) => fmt.ms(v * 1000)} size={52} color="#5dff9e" defaultValue={0.3} />
          <Knob label="Sustain" value={p.s} min={0} max={1} onChange={(v) => set('s', v)} format={fmt.pct} size={52} color="#5dff9e" defaultValue={0.7} />
          <Knob label="Release" value={p.r} min={0.01} max={4} scale="log" onChange={(v) => set('r', v)} format={(v) => fmt.ms(v * 1000)} size={52} color="#5dff9e" defaultValue={0.3} />
        </Module>
        <Module title="4 · LFO + glide" color="#9b6bff">
          <div className="w-full flex justify-center mb-1">
            <Segmented size="sm" value={p.lfoTarget} onChange={(v) => set('lfoTarget', v)} options={[{ value: 'off', label: 'off' }, { value: 'pitch', label: 'pitch' }, { value: 'filter', label: 'filt' }, { value: 'amp', label: 'amp' }]} />
          </div>
          <Knob label="Rate" value={p.lfoRate} min={0.1} max={20} scale="log" onChange={(v) => set('lfoRate', v)} format={(v) => `${v.toFixed(1)} Hz`} size={52} color="#9b6bff" defaultValue={5} />
          <Knob label="Depth" value={p.lfoDepth} min={0} max={1} onChange={(v) => set('lfoDepth', v)} format={fmt.pct} size={52} color="#9b6bff" defaultValue={0.3} />
          <Knob label="Glide" value={p.glide} min={0} max={0.5} onChange={(v) => set('glide', v)} format={(v) => fmt.ms(v * 1000)} size={52} color="#9b6bff" defaultValue={0} />
          <div className="w-full flex justify-center">
            <Toggle on={p.mono} onChange={(v) => set('mono', v)} label="Mono / legato" color="var(--color-violet)" />
          </div>
        </Module>
      </div>

      {challenge && (
        <div className="mt-3 rounded-xl border border-pink/40 bg-pink/5 p-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-pink mr-2">Recreate this sound</span>
          <Button size="sm" onClick={() => riff(target)}>Hear target</Button>
          <Button size="sm" onClick={() => riff(synth)}>Hear mine</Button>
          <Button size="sm" variant="primary" onClick={() => { setResult(compare(p, tgt)); setTries((t) => t + 1); }}>Check match</Button>
          <Button size="sm" variant="subtle" onClick={() => { setTgt(makeTarget()); setResult(null); setTries(0); }}>New target</Button>
          {result && (
            <span className="ml-auto font-mono text-lg" style={{ color: result.total >= 85 ? '#5dff9e' : result.total >= 60 ? '#ffe45c' : '#ff4d5e', textShadow: '0 0 10px currentColor' }}>
              {result.total}/100 <span className="text-xs text-dim">try {tries}</span>
            </span>
          )}
        </div>
      )}

      <div className="grid md:grid-cols-[1fr_220px] gap-3 mt-3 items-stretch">
        <div
          tabIndex={0}
          onFocus={() => setArmed(true)}
          onBlur={() => setArmed(false)}
          onPointerEnter={() => setArmed(true)}
          className="rounded-xl border border-line bg-black/60 p-2 outline-none focus-visible:ring-2 focus-visible:ring-amber/50"
        >
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">
              {armed ? 'Computer keys live: A W S E D F T G Y H U J K · Z/X octave' : 'Hover or click here to play with your computer keyboard'}
            </span>
            <span className="font-mono text-[11px] text-amber">{held.length ? held.map((m) => midiName(m)).join(' ') : midiName(base)}</span>
          </div>
          <div className="relative h-28 select-none touch-none">
            <div className="absolute inset-0 flex">
              {whites.map((m) => {
                const down = held.includes(m);
                return (
                  <div
                    key={m}
                    onPointerDown={(e) => { (e.target as Element).releasePointerCapture?.(e.pointerId); on(m); }}
                    onPointerUp={() => off(m)}
                    onPointerLeave={() => held.includes(m) && off(m)}
                    className="flex-1 border border-black/80 rounded-b-md flex items-end justify-center pb-1 text-[9px] font-mono cursor-pointer"
                    style={{ background: down ? 'linear-gradient(#ffd38a,#ffb547)' : 'linear-gradient(#f4efe6,#cfc8bb)', color: '#06070b', boxShadow: down ? '0 0 18px #ffb547' : undefined }}
                  >
                    {keyLabel(m) ?? (m % 12 === 0 ? midiName(m) : '')}
                  </div>
                );
              })}
            </div>
            {keys.map((m) => {
              if (![1, 3, 6, 8, 10].includes(m % 12)) return null;
              const whiteIdx = whites.filter((w) => w < m).length;
              const down = held.includes(m);
              return (
                <div
                  key={m}
                  onPointerDown={(e) => { (e.target as Element).releasePointerCapture?.(e.pointerId); on(m); }}
                  onPointerUp={() => off(m)}
                  onPointerLeave={() => held.includes(m) && off(m)}
                  className="absolute top-0 h-[60%] rounded-b-md flex items-end justify-center pb-1 text-[8px] font-mono cursor-pointer z-10"
                  style={{ left: `calc(${(whiteIdx / whites.length) * 100}% - ${(0.6 / whites.length) * 50}%)`, width: `${(0.6 / whites.length) * 100}%`, background: down ? '#ffb547' : 'linear-gradient(#2b3142,#0b0d13)', color: down ? '#06070b' : '#9096a6', boxShadow: down ? '0 0 14px #ffb547' : '0 3px 5px rgba(0,0,0,.6)' }}
                >
                  {keyLabel(m) ?? ''}
                </div>
              );
            })}
          </div>
        </div>
        <Scope analyser={synth.analyser} height={150} color="#ffb547" gain={2.5} label="Output" />
      </div>

      <Insight color="#ffb547">{insight}</Insight>
    </Panel>
  );
}

function Ready(props: { preset?: string; challenge?: boolean }) {
  const synth = useAudioResource(() => new SubSynth(), (s) => s.dispose());
  const target = useAudioResource(() => new SubSynth(), (s) => s.dispose());
  return synth && target ? <Inner synth={synth} target={target} {...props} /> : null;
}

export default function SynthBuilder(props: { preset?: string; challenge?: boolean }) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
