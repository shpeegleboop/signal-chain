import * as Tone from 'tone';
import type { StemDef } from './multitrack';

/**
 * "Night Drive" — an original, fully synthesized demo song used by mixing/recording widgets.
 * 8 bars at 96 BPM in A minor (Am – F – C – G), rendered offline to separate stems.
 *
 *   import { getDemoSong } from '@/audio/demoSong';
 *   const song = await getDemoSong();          // cached after first render (~1–2 s)
 *   song.stems → StemDef[] (kick, snare, hats, bass, gtrL, gtrR, keys, vox)
 *
 * Also exported: renderStem(id) style helpers via getDemoSong().byId[id].
 * All stems are mono-ish sources rendered as stereo buffers, NOT pre-panned/pre-mixed,
 * so lessons can teach balance and panning from scratch. Levels are intentionally
 * uneven (like real raw tracks).
 */

export const DEMO_BPM = 96;
export const DEMO_BARS = 8;
const BEAT = 60 / DEMO_BPM;
const BAR = BEAT * 4;
export const DEMO_DURATION = BAR * DEMO_BARS;

// Chords per bar (two passes of Am F C G)
const CHORDS: string[][] = [
  ['A3', 'C4', 'E4'],
  ['F3', 'A3', 'C4'],
  ['C3', 'E3', 'G3'],
  ['G3', 'B3', 'D4'],
];
const BASS_ROOTS = ['A1', 'F1', 'C2', 'G1'];
const POWER = [
  ['A2', 'E3', 'A3'],
  ['F2', 'C3', 'F3'],
  ['C3', 'G3', 'C4'],
  ['G2', 'D3', 'G3'],
];

// Melody: [bar, beatOffset, note, lengthBeats]
const MELODY: [number, number, string, number][] = [
  [0, 0.5, 'E4', 0.5], [0, 1, 'A4', 1], [0, 2, 'G4', 0.5], [0, 2.5, 'E4', 1.5],
  [1, 0.5, 'F4', 0.5], [1, 1, 'A4', 1], [1, 2, 'C5', 1], [1, 3, 'A4', 1],
  [2, 0, 'G4', 1.5], [2, 1.5, 'E4', 0.5], [2, 2, 'C4', 1], [2, 3, 'D4', 1],
  [3, 0, 'B3', 1], [3, 1, 'D4', 1], [3, 2, 'G4', 2],
  [4, 0.5, 'E4', 0.5], [4, 1, 'A4', 1], [4, 2, 'B4', 0.5], [4, 2.5, 'C5', 1.5],
  [5, 0, 'C5', 1], [5, 1, 'A4', 1], [5, 2, 'F4', 1], [5, 3, 'A4', 1],
  [6, 0, 'G4', 1], [6, 1, 'E4', 1], [6, 2, 'G4', 1], [6, 3, 'C5', 1],
  [7, 0, 'B4', 1.5], [7, 1.5, 'A4', 0.5], [7, 2, 'A4', 2],
];

export type DemoStemId = 'kick' | 'snare' | 'hats' | 'bass' | 'gtrL' | 'gtrR' | 'keys' | 'vox';

export const DEMO_STEM_INFO: Record<DemoStemId, { name: string; color: string }> = {
  kick: { name: 'Kick', color: '#8b5cf6' },
  snare: { name: 'Snare', color: '#3b82f6' },
  hats: { name: 'Hi-Hats', color: '#f472b6' },
  bass: { name: 'Bass', color: '#22d3ee' },
  gtrL: { name: 'Guitar L', color: '#fb923c' },
  gtrR: { name: 'Guitar R', color: '#ffb547' },
  keys: { name: 'Keys', color: '#34d399' },
  vox: { name: 'Lead "Vox"', color: '#facc15' },
};

const rnd = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

type Renderer = () => void; // runs inside Tone.Offline (global Tone context is the offline one)

const renderers: Record<DemoStemId, Renderer> = {
  kick: () => {
    const k = new Tone.MembraneSynth({ pitchDecay: 0.04, octaves: 6, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.1 } }).toDestination();
    k.volume.value = -4;
    for (let bar = 0; bar < DEMO_BARS; bar++) {
      const t = bar * BAR;
      [0, 1.5, 2, 2.75].forEach((b, i) => {
        if (i === 3 && bar % 2 === 0) return;
        k.triggerAttackRelease('A0', 0.3, t + b * BEAT, i === 0 ? 1 : 0.85);
      });
    }
  },
  snare: () => {
    const body = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 2, envelope: { attack: 0.001, decay: 0.12, sustain: 0 } });
    const noise = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.18, sustain: 0 } });
    const hp = new Tone.Filter(1200, 'highpass').toDestination();
    noise.connect(hp);
    body.toDestination();
    body.volume.value = -10;
    noise.volume.value = -8;
    for (let bar = 0; bar < DEMO_BARS; bar++) {
      [1, 3].forEach((b) => {
        const t = bar * BAR + b * BEAT;
        body.triggerAttackRelease('E2', 0.1, t);
        noise.triggerAttackRelease(0.15, t);
      });
      if (bar === DEMO_BARS - 1) {
        [3.5, 3.75].forEach((b) => noise.triggerAttackRelease(0.1, bar * BAR + b * BEAT, 0.6));
      }
    }
  },
  hats: () => {
    const r = rnd(7);
    const noise = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.04, sustain: 0 } });
    const hp = new Tone.Filter(7000, 'highpass').toDestination();
    noise.connect(hp);
    noise.volume.value = -14;
    for (let bar = 0; bar < DEMO_BARS; bar++) {
      for (let e = 0; e < 8; e++) {
        const t = bar * BAR + e * (BEAT / 2);
        noise.triggerAttackRelease(0.03, t, e % 2 === 0 ? 0.9 : 0.45 + r() * 0.2);
      }
    }
  },
  bass: () => {
    const b = new Tone.MonoSynth({
      oscillator: { type: 'sawtooth' },
      filter: { Q: 1, type: 'lowpass' },
      envelope: { attack: 0.005, decay: 0.2, sustain: 0.6, release: 0.1 },
      filterEnvelope: { attack: 0.005, decay: 0.15, sustain: 0.3, baseFrequency: 120, octaves: 2.5 },
    }).toDestination();
    b.volume.value = -9;
    for (let bar = 0; bar < DEMO_BARS; bar++) {
      const root = BASS_ROOTS[bar % 4];
      const t = bar * BAR;
      b.triggerAttackRelease(root, BEAT * 1.4, t);
      b.triggerAttackRelease(root, BEAT * 0.4, t + 1.5 * BEAT);
      b.triggerAttackRelease(root, BEAT * 1.4, t + 2 * BEAT);
      b.triggerAttackRelease(Tone.Frequency(root).transpose(12).toNote(), BEAT * 0.4, t + 3.5 * BEAT);
    }
  },
  gtrL: () => renderGuitar(11, -0.004),
  gtrR: () => renderGuitar(29, 0.006),
  keys: () => {
    const p = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 2,
      modulationIndex: 1.5,
      envelope: { attack: 0.01, decay: 1.2, sustain: 0.3, release: 1.2 },
      modulationEnvelope: { attack: 0.01, decay: 0.5, sustain: 0.2, release: 0.5 },
    });
    const trem = new Tone.Tremolo(5, 0.25).toDestination().start();
    p.connect(trem);
    p.volume.value = -16;
    for (let bar = 0; bar < DEMO_BARS; bar++) {
      const ch = CHORDS[bar % 4].map((n) => Tone.Frequency(n).transpose(12).toNote());
      p.triggerAttackRelease(ch, BEAT * 1.8, bar * BAR);
      p.triggerAttackRelease(ch, BEAT * 1.8, bar * BAR + 2 * BEAT, 0.7);
    }
  },
  vox: () => {
    // A vowel-ish synth lead: saw → formant band-passes ("ah") + vibrato. Stands in for a vocal.
    const s = new Tone.MonoSynth({
      oscillator: { type: 'sawtooth' },
      portamento: 0.04,
      envelope: { attack: 0.04, decay: 0.2, sustain: 0.8, release: 0.25 },
      filter: { type: 'lowpass', Q: 0.5 },
      filterEnvelope: { baseFrequency: 3500, octaves: 0, attack: 0.01, decay: 0.1, sustain: 1 },
    });
    const vib = new Tone.Vibrato(5.5, 0.08);
    const out = new Tone.Gain(1).toDestination();
    const f1 = new Tone.Filter({ type: 'bandpass', frequency: 800, Q: 6 });
    const f2 = new Tone.Filter({ type: 'bandpass', frequency: 1150, Q: 8 });
    const f3 = new Tone.Filter({ type: 'bandpass', frequency: 2900, Q: 10 });
    const g1 = new Tone.Gain(1.0), g2 = new Tone.Gain(0.6), g3 = new Tone.Gain(0.35);
    s.connect(vib);
    vib.fan(f1, f2, f3);
    f1.connect(g1); f2.connect(g2); f3.connect(g3);
    g1.connect(out); g2.connect(out); g3.connect(out);
    s.volume.value = 4;
    MELODY.forEach(([bar, beat, note, len]) => {
      s.triggerAttackRelease(note, len * BEAT * 0.95, bar * BAR + beat * BEAT, 0.9);
    });
  },
};

function renderGuitar(seed: number, timingBias: number) {
  // Distorted Karplus-Strong-ish power chords, 8th-note chugs. Two different seeds = a real "double".
  const r = rnd(seed);
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth', count: 2, spread: 12 },
    envelope: { attack: 0.003, decay: 0.25, sustain: 0.35, release: 0.08 },
  });
  const drive = new Tone.Distortion({ distortion: 0.75, oversample: '4x' });
  const cab = new Tone.Filter({ type: 'lowpass', frequency: 4200, rolloff: -24 });
  const hp = new Tone.Filter({ type: 'highpass', frequency: 90 });
  const mid = new Tone.EQ3({ low: -2, mid: 2, high: -3, lowFrequency: 250, highFrequency: 3000 });
  synth.chain(drive, hp, mid, cab, Tone.getDestination());
  synth.volume.value = -14;
  for (let bar = 0; bar < DEMO_BARS; bar++) {
    const chord = POWER[bar % 4];
    for (let e = 0; e < 8; e++) {
      const jitter = timingBias + (r() - 0.5) * 0.012;
      const t = Math.max(0, bar * BAR + e * (BEAT / 2) + jitter);
      const accent = e === 0 || e === 3 || e === 6;
      const detuned = chord.map((n) => Tone.Frequency(n).toFrequency() * (1 + (r() - 0.5) * 0.004));
      synth.triggerAttackRelease(detuned, BEAT * (accent ? 0.45 : 0.3), t, accent ? 0.95 : 0.6 + r() * 0.15);
    }
  }
}

export interface DemoSong {
  bpm: number;
  bars: number;
  duration: number;
  stems: StemDef[];
  byId: Record<DemoStemId, StemDef>;
}

let cache: Promise<DemoSong> | null = null;

/** Renders (once) and returns the demo song stems. Requires the engine to be started. */
export function getDemoSong(): Promise<DemoSong> {
  if (!cache) cache = renderAll();
  return cache;
}

async function renderAll(): Promise<DemoSong> {
  const ids = Object.keys(renderers) as DemoStemId[];
  const stems: StemDef[] = [];
  for (const id of ids) {
    const tb = await Tone.Offline(() => renderers[id](), DEMO_DURATION, 2, 44100);
    const buffer = tb.get() as AudioBuffer;
    stems.push({ id, name: DEMO_STEM_INFO[id].name, color: DEMO_STEM_INFO[id].color, buffer });
  }
  const byId = Object.fromEntries(stems.map((s) => [s.id, s])) as Record<DemoStemId, StemDef>;
  return { bpm: DEMO_BPM, bars: DEMO_BARS, duration: DEMO_DURATION, stems, byId };
}
