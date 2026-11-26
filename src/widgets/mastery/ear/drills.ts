import { bandColor, bandFor, fmt } from '@/design-system';
import type { PlayApi } from './player';
import { applyComp, clickBuffer, makeIR, renderNotes, type CompSettings, type NoteEvent } from './synth';

export type DrillMode = 'frequency' | 'db' | 'compression' | 'reverb' | 'panning' | 'delay' | 'interval' | 'chord';
export type Difficulty = 1 | 2 | 3;
export type FreqSource = 'noise' | 'mix';

export interface SongAssets {
  mix: AudioBuffer;
  drums: AudioBuffer;
  /** RMS-matching makeup gain per compressor preset */
  makeup: Record<CompPreset, number>;
}
export interface Assets {
  noise: AudioBuffer;
  song: SongAssets | null;
}

export interface RoundButton {
  label: string;
  play: (p: PlayApi) => number;
  /** the "question" button (Space plays it, auto-played on Next) */
  primary?: boolean;
}
export interface Choice {
  label: string;
  sub?: string;
  color?: string;
}
export interface Round {
  prompt: string;
  buttons: RoundButton[];
  choices: Choice[];
  answer: number;
  /** explanation shown after answering */
  reveal: string;
}
export interface MakeOpts {
  difficulty: Difficulty;
  /** adaptive level within this session (correct +1, wrong -1) */
  level: number;
  assets: Assets;
  freqSource: FreqSource;
}
export interface DrillDef {
  id: DrillMode;
  /** key used for useProgress.recordEar */
  statId: string;
  name: string;
  icon: string;
  color: string;
  blurb: string;
  insight: string;
  diff: [string, string, string];
  needsSong: (o: { freqSource: FreqSource }) => boolean;
  make: (o: MakeOpts) => Round;
}

/* ------------------------------------------------------------------ */
const ri = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(a: readonly T[]) => a[ri(a.length)];
const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = ri(i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const dbG = (db: number) => Math.pow(10, db / 20);

function gainNode(p: PlayApi, g: number) {
  const n = p.keep(p.ctx.createGain());
  n.gain.value = g;
  return n;
}

/** A short strummed A-minor phrase used as a musical test source. */
function chordPhrase(ctx: BaseAudioContext): AudioBuffer {
  const notes: NoteEvent[] = [];
  const chord = [45, 52, 57, 60, 64];
  [0, 0.75].forEach((t, k) => chord.forEach((m, i) => notes.push({ midi: m, t: t + i * 0.022, dur: 1.6 - k * 0.5, gain: 0.8 })));
  return renderNotes(ctx, notes, 2.2, 0.55);
}

/* ------------------------------------------------------------------ */
/* Frequency boost ID                                                  */
/* ------------------------------------------------------------------ */
const OCTAVES = [63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const FREQ_ANCHORS: Record<number, string> = {
  63: 'sub/kick weight: felt in the chest more than heard; small speakers barely reproduce it',
  125: 'bass-guitar body and boom; the low E string fundamental (82 Hz) lives just below',
  250: 'mud and boxiness, or warmth if used gently; the classic "muddy mix" zone',
  500: 'honk and hollowness: cardboard, "playing through a tube"',
  1000: 'nasal, telephone-like bite; where a guitar\'s "nose" lives',
  2000: 'edge and pick attack; too much reads as harsh or tinny',
  4000: 'presence and bite; the ear is most sensitive around here, so boosts fatigue fast',
  8000: 'sizzle, sibilance ("ess"), cymbal shimmer',
  16000: 'air and sparkle; subtle, and older ears hear less of it',
};

const frequency: DrillDef = {
  id: 'frequency',
  statId: 'freq',
  name: 'Frequency ID',
  icon: '〰️',
  color: '#facc15',
  blurb: 'Which octave band got boosted?',
  insight:
    'Compare flat vs boosted and ask: did it get boomier, muddier, honkier, nastier, brighter or airier? Map that word to a band. Accuracy here is what lets you EQ fast.',
  diff: ['+12 dB boost', '+9 dB boost', '+6 dB boost'],
  needsSong: ({ freqSource }) => freqSource === 'mix',
  make: ({ difficulty, level, assets, freqSource }) => {
    const tier = Math.min(2, Math.floor(level / 4));
    const n = [3, 5, 9][tier];
    const answerF = pick(OCTAVES);
    const others = shuffle(OCTAVES.filter((f) => f !== answerF)).slice(0, n - 1);
    const opts = [...others, answerF].sort((a, b) => a - b);
    const boost = [12, 9, 6][difficulty - 1];
    // Level compensation: one boosted octave out of ~9 equal-energy octaves (pink noise)
    const comp = -10 * Math.log10((8 + Math.pow(10, boost / 10)) / 9);
    const useMix = freqSource === 'mix' && assets.song;
    const src = useMix ? assets.song!.mix : assets.noise;
    const dur = useMix ? 5 : 2.5;
    const gainBase = useMix ? 0.9 : 0.8;
    return {
      prompt: `A +${boost} dB peaking boost (Q 1.4) was applied to one octave band. Which one?`,
      buttons: [
        {
          label: 'Flat (reference)',
          play: (p) => {
            const g = gainNode(p, gainBase);
            g.connect(p.out);
            p.buffer(src, { dur, dest: g });
            return dur;
          },
        },
        {
          label: 'Boosted (question)',
          primary: true,
          play: (p) => {
            const eq = p.keep(p.ctx.createBiquadFilter());
            eq.type = 'peaking';
            eq.frequency.value = answerF;
            eq.Q.value = 1.4;
            eq.gain.value = boost;
            const g = gainNode(p, gainBase * dbG(comp));
            eq.connect(g).connect(p.out);
            p.buffer(src, { dur, dest: eq });
            return dur;
          },
        },
      ],
      choices: opts.map((f) => ({ label: fmt.hz(f), sub: bandFor(f).name, color: bandColor(f) })),
      answer: opts.indexOf(answerF),
      reveal: `It was **${fmt.hz(answerF)}** (${bandFor(answerF).name}): ${FREQ_ANCHORS[answerF]}.${
        tier < 2 ? ` Keep a streak going to unlock ${[5, 9][tier]} choices.` : ''
      }`,
    };
  },
};
/* ------------------------------------------------------------------ */
/* dB difference                                                       */
/* ------------------------------------------------------------------ */
const db: DrillDef = {
  id: 'db',
  statId: 'db',
  name: 'Level Difference',
  icon: '🔊',
  color: '#35e0ff',
  blurb: 'Which one is louder?',
  insight:
    'Louder almost always sounds "better" to our brains. Training this is how you stop fooling yourself with plugins that just add level. Listen to the sustain, not the first hit.',
  diff: ['6 dB apart', '3 dB apart', '1 dB apart'],
  needsSong: () => false,
  make: ({ difficulty, assets }) => {
    const delta = [6, 3, 1][difficulty - 1];
    const base = -4 + (Math.random() * 3 - 1.5);
    const aLouder = Math.random() < 0.5;
    const useNoise = Math.random() < 0.5;
    const src = useNoise ? assets.noise : null;
    let chord: AudioBuffer | null = null;
    const getSrc = (ctx: BaseAudioContext) => src ?? (chord ??= chordPhrase(ctx));
    const dur = useNoise ? 1.6 : 2.2;
    const lvl = (isA: boolean) => dbG(base + ((isA ? aLouder : !aLouder) ? delta : 0));
    const one = (p: PlayApi, isA: boolean, when = 0) => {
      const g = gainNode(p, lvl(isA));
      g.connect(p.out);
      p.buffer(getSrc(p.ctx), { when, dur, dest: g });
    };
    return {
      prompt: `A and B are the same ${useNoise ? 'pink noise' : 'guitar strum'}; one is ${delta} dB louder. Which?`,
      buttons: [
        { label: 'Play A', play: (p) => (one(p, true), dur) },
        { label: 'Play B', play: (p) => (one(p, false), dur) },
        { label: 'A then B', primary: true, play: (p) => (one(p, true), one(p, false, dur + 0.4), dur * 2 + 0.4) },
      ],
      choices: [{ label: 'A is louder' }, { label: 'B is louder' }],
      answer: aLouder ? 0 : 1,
      reveal: `${aLouder ? 'A' : 'B'} was ${delta} dB louder. ${
        delta >= 6
          ? '6 dB = double the voltage, roughly "noticeably louder" (10 dB ≈ perceived twice as loud).'
          : delta >= 3
            ? '3 dB = double the power: clear but not dramatic. Plugins that "improve" your sound by 3 dB are often just louder.'
            : '1 dB is near the limit most people reliably hear on music: exactly why you level-match before judging any processing.'
      }`,
    };
  },
};

/* ------------------------------------------------------------------ */
/* Compression                                                         */
/* ------------------------------------------------------------------ */
export type CompPreset = 'heavy' | 'medium' | 'subtle' | 'fast' | 'slow';
export const COMP_PRESETS: Record<CompPreset, CompSettings> = {
  heavy: { threshold: -34, ratio: 10, attack: 0.002, release: 0.08, knee: 2 },
  medium: { threshold: -28, ratio: 4, attack: 0.004, release: 0.1, knee: 6 },
  subtle: { threshold: -22, ratio: 2.5, attack: 0.008, release: 0.15, knee: 8 },
  fast: { threshold: -32, ratio: 6, attack: 0.001, release: 0.1, knee: 2 },
  slow: { threshold: -32, ratio: 6, attack: 0.04, release: 0.1, knee: 2 },
};

const compression: DrillDef = {
  id: 'compression',
  statId: 'comp',
  name: 'Compression',
  icon: '🗜️',
  color: '#ff3d8b',
  blurb: 'Hear squash, not volume.',
  insight:
    'Both versions are RMS level-matched, so loudness is not a clue. Listen to the snare crack vs its body, how hits "pump", and whether the space between hits rises up.',
  diff: ['Heavy (10:1)', 'Medium (4:1)', 'Subtle 2.5:1 + attack speed'],
  needsSong: () => true,
  make: ({ difficulty, assets }) => {
    const song = assets.song!;
    const src = song.drums;
    const dur = src.duration;
    const attackRound = difficulty === 3 && Math.random() < 0.5;
    const aIsTarget = Math.random() < 0.5;
    const through = (p: PlayApi, preset: CompPreset | null) => {
      if (!preset) {
        const g = gainNode(p, 1);
        g.connect(p.out);
        p.buffer(src, { dest: g });
        return;
      }
      const c = p.keep(p.ctx.createDynamicsCompressor());
      applyComp(c, COMP_PRESETS[preset]);
      const g = gainNode(p, Math.min(4, song.makeup[preset]));
      c.connect(g).connect(p.out);
      p.buffer(src, { dest: c });
    };
    if (attackRound) {
      const presetA: CompPreset = aIsTarget ? 'fast' : 'slow';
      const presetB: CompPreset = aIsTarget ? 'slow' : 'fast';
      return {
        prompt: 'Both are compressed 6:1 and level-matched. Which one has the FAST (1 ms) attack?',
        buttons: [
          { label: 'Play A', primary: true, play: (p) => (through(p, presetA), dur) },
          { label: 'Play B', play: (p) => (through(p, presetB), dur) },
        ],
        choices: [{ label: 'A: fast attack' }, { label: 'B: fast attack' }],
        answer: aIsTarget ? 0 : 1,
        reveal: `${aIsTarget ? 'A' : 'B'} had the 1 ms attack. A fast attack clamps down before the transient gets through: the snare and kick get duller and flatter. A slow (40 ms) attack lets the crack through first, so hits sound punchier, sometimes snappier than the dry track.`,
      };
    }
    const preset: CompPreset = (['heavy', 'medium', 'subtle'] as const)[difficulty - 1];
    return {
      prompt: `One of these drum loops is compressed (${COMP_PRESETS[preset].ratio}:1). Which one?`,
      buttons: [
        { label: 'Play A', primary: true, play: (p) => (through(p, aIsTarget ? preset : null), dur) },
        { label: 'Play B', play: (p) => (through(p, aIsTarget ? null : preset), dur) },
      ],
      choices: [{ label: 'A is compressed' }, { label: 'B is compressed' }],
      answer: aIsTarget ? 0 : 1,
      reveal: `${aIsTarget ? 'A' : 'B'} was compressed. Tells: smaller peak-to-body difference on snare and kick, hats and bass tails creeping up between hits, a slight pumping as the compressor releases. Because both were level-matched, any "it sounds bigger" impression came from density, not volume.`,
    };
  },
};

/* ------------------------------------------------------------------ */
/* Reverb size                                                         */
/* ------------------------------------------------------------------ */
const REVERB_SETS: { label: string; rt: number }[][] = [
  [{ label: 'Small', rt: 0.35 }, { label: 'Large', rt: 3.0 }],
  [{ label: 'Small', rt: 0.4 }, { label: 'Medium', rt: 1.2 }, { label: 'Large', rt: 2.8 }],
  [{ label: 'Small', rt: 0.6 }, { label: 'Medium', rt: 1.3 }, { label: 'Large', rt: 2.2 }],
];

const reverb: DrillDef = {
  id: 'reverb',
  statId: 'reverb',
  name: 'Reverb Size',
  icon: '🏛️',
  color: '#9b6bff',
  blurb: 'Closet, room or hall?',
  insight:
    'Ignore the notes and listen to the silence after the last one. How long does the tail hang? Small spaces mostly thicken the sound; big ones leave a trail in the gaps.',
  diff: ['Small vs large', 'Small / medium / large', 'Closer decay times'],
  needsSong: () => false,
  make: ({ difficulty }) => {
    const set = REVERB_SETS[difficulty - 1];
    const ans = ri(set.length);
    const rt = set[ans].rt;
    const root = 55 + ri(5);
    let dry: AudioBuffer | null = null;
    const getDry = (ctx: BaseAudioContext) =>
      (dry ??= renderNotes(
        ctx,
        [0, 7, 12, 15].map((iv, i) => ({ midi: root + iv, t: i * 0.24, dur: 0.6, damp: 0.18 })),
        1.0,
        0.5,
      ));
    return {
      prompt: `Same guitar phrase, different space. Which reverb size? (${set.map((s) => s.label).join(' / ')})`,
      buttons: [
        {
          label: 'Dry reference',
          play: (p) => {
            const g = gainNode(p, 0.9);
            g.connect(p.out);
            p.buffer(getDry(p.ctx), { dest: g });
            return 1.2;
          },
        },
        {
          label: 'With reverb',
          primary: true,
          play: (p) => {
            const d = getDry(p.ctx);
            const dryG = gainNode(p, 0.75);
            dryG.connect(p.out);
            const conv = p.keep(p.ctx.createConvolver());
            conv.buffer = makeIR(p.ctx, rt, 0.012);
            const wet = gainNode(p, 0.55);
            conv.connect(wet).connect(p.out);
            p.buffer(d, { dest: dryG });
            p.buffer(d, { dest: conv });
            return d.duration + rt * 1.1 + 0.2;
          },
        },
      ],
      choices: set.map((s) => ({ label: s.label, sub: `RT60 ≈ ${s.rt.toFixed(s.rt < 1 ? 2 : 1)} s` })),
      answer: ans,
      reveal: `That was **${set[ans].label}** (RT60 ≈ ${rt} s: the time for the tail to fall 60 dB). Small rooms (≈0.3–0.6 s) add body and closeness; medium rooms/plates (≈1–1.5 s) bloom between notes; halls (2–3 s+) leave a long trail and push sounds back in the mix.`,
    };
  },
};

/* ------------------------------------------------------------------ */
/* Panning                                                             */
/* ------------------------------------------------------------------ */
const PAN_SETS: { label: string; v: number }[][] = [
  [{ label: 'L100', v: -1 }, { label: 'C', v: 0 }, { label: 'R100', v: 1 }],
  [{ label: 'L100', v: -1 }, { label: 'L50', v: -0.5 }, { label: 'C', v: 0 }, { label: 'R50', v: 0.5 }, { label: 'R100', v: 1 }],
  [
    { label: 'L100', v: -1 }, { label: 'L66', v: -0.66 }, { label: 'L33', v: -0.33 }, { label: 'C', v: 0 },
    { label: 'R33', v: 0.33 }, { label: 'R66', v: 0.66 }, { label: 'R100', v: 1 },
  ],
];

const panning: DrillDef = {
  id: 'panning',
  statId: 'pan',
  name: 'Pan Position',
  icon: '↔️',
  color: '#5dff9e',
  blurb: 'Where in the stereo field?',
  insight:
    'Headphones make this easier (and exaggerate it). Compare to the centered reference: hard-panned sounds sit inside one ear; 50% sits roughly halfway between your nose and your ear.',
  diff: ['3 positions', '5 positions', '7 positions'],
  needsSong: () => false,
  make: ({ difficulty, assets }) => {
    const set = PAN_SETS[difficulty - 1];
    const ans = ri(set.length);
    const useNoise = Math.random() < 0.5;
    let chord: AudioBuffer | null = null;
    const play = (p: PlayApi, pan: number) => {
      const pn = p.keep(p.ctx.createStereoPanner());
      pn.pan.value = pan;
      const g = gainNode(p, 0.85);
      pn.connect(g).connect(p.out);
      if (useNoise) {
        [0, 0.4, 0.8].forEach((w) => p.buffer(assets.noise, { when: w, offset: w, dur: 0.25, dest: pn }));
        return 1.15;
      }
      const c = (chord ??= chordPhrase(p.ctx));
      p.buffer(c, { dest: pn });
      return c.duration;
    };
    return {
      prompt: `Where is this ${useNoise ? 'noise burst' : 'strum'} panned?`,
      buttons: [
        { label: 'Center reference', play: (p) => play(p, 0) },
        { label: 'Question', primary: true, play: (p) => play(p, set[ans].v) },
      ],
      choices: set.map((s) => ({ label: s.label })),
      answer: ans,
      reveal: `It was **${set[ans].label}**. Panners use a pan law (equal-power here) so a sound keeps roughly the same loudness as it moves. Tip: in a real mix, check pan decisions on speakers too; headphones exaggerate width.`,
    };
  },
};

/* ------------------------------------------------------------------ */
/* Delay note value                                                    */
/* ------------------------------------------------------------------ */
const NOTE_VALUES: Record<string, { label: string; beats: number }> = {
  half: { label: '1/2', beats: 2 },
  q: { label: '1/4', beats: 1 },
  qt: { label: '1/4 triplet', beats: 2 / 3 },
  de: { label: 'dotted 1/8', beats: 0.75 },
  e: { label: '1/8', beats: 0.5 },
  et: { label: '1/8 triplet', beats: 1 / 3 },
  s: { label: '1/16', beats: 0.25 },
};
const DELAY_SETS = [['half', 'q', 'e'], ['q', 'de', 'e', 's'], ['q', 'qt', 'de', 'e', 'et', 's']];

const delay: DrillDef = {
  id: 'delay',
  statId: 'delay',
  name: 'Delay Timing',
  icon: '⏱️',
  color: '#fb923c',
  blurb: 'Name the echo\'s note value.',
  insight:
    'Tap the beat along with the click, then count where the first echo lands. Quarter = on the next beat, 1/8 = "and", dotted 1/8 = the "a" of 1-e-and-a, triplets feel like a shuffle.',
  diff: ['1/2, 1/4, 1/8', '+ dotted 1/8, 1/16', '+ triplets'],
  needsSong: () => false,
  make: ({ difficulty }) => {
    const keys = DELAY_SETS[difficulty - 1];
    const ans = ri(keys.length);
    const nv = NOTE_VALUES[keys[ans]];
    const bpm = 85 + 5 * ri(8);
    const beat = 60 / bpm;
    const ms = nv.beats * beat * 1000;
    const root = 52 + ri(5);
    let hit: AudioBuffer | null = null;
    const clicks = (p: PlayApi, n: number, level: number) => {
      const acc = clickBuffer(p.ctx, true), norm = clickBuffer(p.ctx, false);
      const g = gainNode(p, level);
      g.connect(p.out);
      for (let i = 0; i < n; i++) p.buffer(i % 4 === 0 ? acc : norm, { when: i * beat, dest: g });
    };
    return {
      prompt: `Tempo: **${bpm} BPM**. One pluck on beat 1, then echoes. What note value is the delay?`,
      buttons: [
        { label: 'Tempo click', play: (p) => (clicks(p, 4, 0.5), beat * 4) },
        {
          label: 'Pluck + delay',
          primary: true,
          play: (p) => {
            clicks(p, 8, 0.22);
            const h = (hit ??= renderNotes(p.ctx, [{ midi: root + 12, t: 0, dur: 0.5, damp: 0.12 }], 0.5, 0.55));
            const dl = p.keep(p.ctx.createDelay(2.5));
            dl.delayTime.value = nv.beats * beat;
            const fb = gainNode(p, 0.5);
            const wet = gainNode(p, 0.7);
            const dry = gainNode(p, 0.9);
            dry.connect(p.out);
            dl.connect(fb).connect(dl);
            dl.connect(wet).connect(p.out);
            p.buffer(h, { dest: dry });
            p.buffer(h, { dest: dl });
            return beat * 8;
          },
        },
      ],
      choices: keys.map((k) => ({ label: NOTE_VALUES[k].label })),
      answer: ans,
      reveal: `**${nv.label}** at ${bpm} BPM = ${Math.round(ms)} ms. Formula: 60,000 ÷ BPM = one quarter note in ms (${Math.round(60000 / bpm)} ms here); halve for 1/8, ×0.75 for dotted 1/8, ×2/3 for triplets. Tempo-synced delays sit "inside" the groove instead of smearing it.`,
    };
  },
};

/* ------------------------------------------------------------------ */
/* Intervals                                                           */
/* ------------------------------------------------------------------ */
const INTERVALS = [
  { s: 1, short: 'm2', name: 'minor 2nd', anchor: 'one fret up: maximum tension, the "creeping shark" half-step' },
  { s: 2, short: 'M2', name: 'major 2nd', anchor: 'two frets: the first two notes of a major scale, do → re' },
  { s: 3, short: 'm3', name: 'minor 3rd', anchor: 'three frets: the dark color of a minor chord; the minor pentatonic\'s first jump' },
  { s: 4, short: 'M3', name: 'major 3rd', anchor: 'four frets: the bright color of a major chord (G to B string in standard tuning)' },
  { s: 5, short: 'P4', name: 'perfect 4th', anchor: 'same fret, next string up (E → A): open and "hymn-like"' },
  { s: 6, short: 'TT', name: 'tritone', anchor: 'six frets, half an octave: unstable, the flat-5 "blue note" of the blues scale' },
  { s: 7, short: 'P5', name: 'perfect 5th', anchor: 'the power chord: root + two frets up on the next string' },
  { s: 8, short: 'm6', name: 'minor 6th', anchor: 'eight frets: bittersweet; an inverted major 3rd' },
  { s: 9, short: 'M6', name: 'major 6th', anchor: 'nine frets: warm and sweet; an inverted minor 3rd' },
  { s: 10, short: 'm7', name: 'minor 7th', anchor: 'the bluesy 7th of a dominant chord; a whole step below the octave' },
  { s: 11, short: 'M7', name: 'major 7th', anchor: 'one fret below the octave: dreamy, almost-resolved tension' },
  { s: 12, short: 'P8', name: 'octave', anchor: 'same note name, 12th fret: the most consonant leap' },
];
const INTERVAL_SETS = [[3, 4, 5, 7, 12], INTERVALS.map((i) => i.s), INTERVALS.map((i) => i.s)];

const interval: DrillDef = {
  id: 'interval',
  statId: 'interval',
  name: 'Intervals',
  icon: '🎸',
  color: '#ffb547',
  blurb: 'Distance between two notes.',
  insight:
    'Sing or hum the two notes, then count frets in your head. Every interval has a fretboard shape you already play: the power chord IS a perfect 5th.',
  diff: ['Ascending, 5 intervals', 'Up or down, all 12', 'Up, down or together'],
  needsSong: () => false,
  make: ({ difficulty }) => {
    const set = INTERVAL_SETS[difficulty - 1];
    const s = pick(set);
    const info = INTERVALS.find((i) => i.s === s)!;
    const dirs = (['up', 'down', 'harmonic'] as const).slice(0, difficulty);
    const dir = pick(dirs);
    const root = dir === 'down' ? 57 + ri(6) : 48 + ri(7);
    const second = dir === 'down' ? root - s : root + s;
    let buf: AudioBuffer | null = null;
    let rootBuf: AudioBuffer | null = null;
    const get = (ctx: BaseAudioContext) =>
      (buf ??= renderNotes(
        ctx,
        dir === 'harmonic'
          ? [{ midi: root, t: 0, dur: 2.2 }, { midi: second, t: 0.015, dur: 2.2 }]
          : [{ midi: root, t: 0, dur: 1.2 }, { midi: second, t: 0.75, dur: 1.6 }],
        2.4,
        0.5,
      ));
    const play = (p: PlayApi, b: AudioBuffer) => {
      const g = gainNode(p, 0.9);
      g.connect(p.out);
      p.buffer(b, { dest: g });
      return b.duration;
    };
    return {
      prompt: `Name the interval (${dir === 'harmonic' ? 'both notes together' : dir === 'up' ? 'ascending' : 'descending'}).`,
      buttons: [
        { label: 'Play interval', primary: true, play: (p) => play(p, get(p.ctx)) },
        { label: 'First note', play: (p) => play(p, (rootBuf ??= renderNotes(p.ctx, [{ midi: root, t: 0, dur: 1.4 }], 1.5, 0.5))) },
      ],
      choices: set.map((v) => {
        const i = INTERVALS.find((x) => x.s === v)!;
        return { label: i.short, sub: i.name };
      }),
      answer: set.indexOf(s),
      reveal: `**${info.name}** (${s} semitone${s > 1 ? 's' : ''} = ${s} fret${s > 1 ? 's' : ''} on one string). Anchor: ${info.anchor}.`,
    };
  },
};

/* ------------------------------------------------------------------ */
/* Chord quality                                                       */
/* ------------------------------------------------------------------ */
const CHORDS = [
  { id: 'maj', label: 'Major', iv: [0, 4, 7], feel: 'bright, stable, resolved (1-3-5)' },
  { id: 'min', label: 'Minor', iv: [0, 3, 7], feel: 'darker, serious or sad: the 3rd drops one fret (1-♭3-5)' },
  { id: 'dim', label: 'Diminished', iv: [0, 3, 6], feel: 'tense and unstable, stacked minor 3rds (1-♭3-♭5)' },
  { id: 'aug', label: 'Augmented', iv: [0, 4, 8], feel: 'dreamy, unresolved, "rising question"; stacked major 3rds (1-3-♯5)' },
  { id: 'sus2', label: 'Sus2', iv: [0, 2, 7], feel: 'open and airy, neither major nor minor (1-2-5)' },
  { id: 'sus4', label: 'Sus4', iv: [0, 5, 7], feel: 'suspended, wants to fall back to the 3rd (1-4-5)' },
  { id: 'dom7', label: 'Dominant 7', iv: [0, 4, 7, 10], feel: 'bluesy and restless, wants to move (1-3-5-♭7)' },
  { id: 'maj7', label: 'Major 7', iv: [0, 4, 7, 11], feel: 'lush, jazzy, a little wistful (1-3-5-7)' },
  { id: 'm7', label: 'Minor 7', iv: [0, 3, 7, 10], feel: 'smooth, mellow, neo-soul (1-♭3-5-♭7)' },
];
const CHORD_SETS = [['maj', 'min'], ['maj', 'min', 'dim', 'aug', 'sus4'], CHORDS.map((c) => c.id)];

const chord: DrillDef = {
  id: 'chord',
  statId: 'chord',
  name: 'Chord Quality',
  icon: '🎼',
  color: '#22d3ee',
  blurb: 'Major, minor, or something spicier?',
  insight:
    'Focus on the emotional color first (bright, dark, tense, floaty, bluesy), then confirm with the arpeggio: the 3rd decides major vs minor, the 5th decides dim/aug, the top note decides 7ths.',
  diff: ['Major vs minor', '+ dim, aug, sus4', 'All 9 incl. 7ths & sus2'],
  needsSong: () => false,
  make: ({ difficulty }) => {
    const ids = CHORD_SETS[difficulty - 1];
    const c = CHORDS.find((x) => x.id === pick(ids))!;
    const root = 50 + ri(8);
    const voicing = [root - 12, ...c.iv.map((i) => root + i), ...(c.iv.length === 3 ? [root + 12] : [])];
    let strum: AudioBuffer | null = null;
    let arp: AudioBuffer | null = null;
    const play = (p: PlayApi, b: AudioBuffer) => {
      const g = gainNode(p, 0.9);
      g.connect(p.out);
      p.buffer(b, { dest: g });
      return b.duration;
    };
    return {
      prompt: 'Strummed chord: what quality is it?',
      buttons: [
        {
          label: 'Strum',
          primary: true,
          play: (p) => play(p, (strum ??= renderNotes(p.ctx, voicing.map((m, i) => ({ midi: m, t: i * 0.028, dur: 2.4, gain: 0.8 })), 2.6, 0.55))),
        },
        {
          label: 'Arpeggio',
          play: (p) => play(p, (arp ??= renderNotes(p.ctx, voicing.map((m, i) => ({ midi: m, t: i * 0.32, dur: 2.2 - i * 0.2, gain: 0.8 })), 2.8, 0.5))),
        },
      ],
      choices: ids.map((id) => ({ label: CHORDS.find((x) => x.id === id)!.label })),
      answer: ids.indexOf(c.id),
      reveal: `**${c.label}**: ${c.feel}.`,
    };
  },
};

export const DRILLS: DrillDef[] = [frequency, db, compression, reverb, panning, delay, interval, chord];
export const drillById = (id: DrillMode) => DRILLS.find((d) => d.id === id) ?? DRILLS[0];
