/**
 * Guitar-first theory helpers for the music wing: spelling, scales, chords, Roman numerals,
 * movable guitar shapes, and the shared progression library.
 */
import { Note, Scale, Key } from 'tonal';

export const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
/** Keys offered in pickers (common guitar-friendly spellings) */
export const KEY_ROOTS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
export const KEY_ROOTS_CHROMATIC = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

export const pcOf = (name: string) => {
  const c = Note.chroma(name);
  return typeof c === 'number' && !isNaN(c) ? c : 0;
};
/** Prefer flats for flat keys */
export const usesFlats = (root: string) => /b/.test(root) || root === 'F';
export const pcName = (pc: number, flats = false) => (flats ? FLATS : SHARPS)[((pc % 12) + 12) % 12];
export const midiName = (m: number, flats = false) => `${pcName(m % 12, flats)}${Math.floor(m / 12) - 1}`;

/* ------------------------------------------------------------------ */
/* Intervals & scales                                                  */
/* ------------------------------------------------------------------ */
export const INTERVAL_NAMES = ['R', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
export const INTERVAL_LONG = [
  'Root', 'minor 2nd', 'major 2nd', 'minor 3rd', 'major 3rd', 'perfect 4th', 'tritone', 'perfect 5th', 'minor 6th', 'major 6th', 'minor 7th', 'major 7th',
];
/** interval color language: root amber, 3rds cyan, 5ths green, 7ths pink, others violet */
export function intervalColor(semi: number) {
  const s = ((semi % 12) + 12) % 12;
  if (s === 0) return '#ffb547';
  if (s === 3 || s === 4) return '#35e0ff';
  if (s === 7) return '#5dff9e';
  if (s === 10 || s === 11) return '#ff3d8b';
  if (s === 6) return '#ff4d5e';
  return '#9b6bff';
}

export const SCALES: Record<string, { label: string; steps: number[]; mood: string }> = {
  major: { label: 'Major (Ionian)', steps: [0, 2, 4, 5, 7, 9, 11], mood: 'Bright, resolved, "home". W W H W W W H.' },
  minor: { label: 'Natural minor (Aeolian)', steps: [0, 2, 3, 5, 7, 8, 10], mood: 'Sad, serious, epic. W H W W H W W.' },
  'major pentatonic': { label: 'Major pentatonic', steps: [0, 2, 4, 7, 9], mood: 'Sweet, country, open. No half steps, so no wrong notes.' },
  'minor pentatonic': { label: 'Minor pentatonic', steps: [0, 3, 5, 7, 10], mood: "Rock and blues home base. Box 1 is the guitarist's first language." },
  blues: { label: 'Blues scale', steps: [0, 3, 5, 6, 7, 10], mood: 'Minor pentatonic + the b5 "blue note". Bend into it, do not sit on it.' },
  dorian: { label: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10], mood: 'Minor with a hopeful raised 6th. Funk, Santana, jam bands.' },
  mixolydian: { label: 'Mixolydian', steps: [0, 2, 4, 5, 7, 9, 10], mood: 'Major with a bluesy b7. Classic rock riffs and jam vamps.' },
  phrygian: { label: 'Phrygian', steps: [0, 1, 3, 5, 7, 8, 10], mood: 'Dark and tense thanks to the b2. Metal and flamenco flavor.' },
  lydian: { label: 'Lydian', steps: [0, 2, 4, 6, 7, 9, 11], mood: 'Dreamy, floating, "film score" major with a #4.' },
  locrian: { label: 'Locrian', steps: [0, 1, 3, 5, 6, 8, 10], mood: 'Unstable: the diminished 5th means the tonic chord never feels like home.' },
  'harmonic minor': { label: 'Harmonic minor', steps: [0, 2, 3, 5, 7, 8, 11], mood: 'Minor with a raised 7th: that exotic 1.5-step gap. Neoclassical shred.' },
};
export type ScaleId = keyof typeof SCALES;

/** Correctly spelled scale notes via Tonal (falls back to sharps) */
export function scaleNotes(root: string, scale: string): string[] {
  const s = Scale.get(`${root} ${scale === 'minor' ? 'aeolian' : scale}`);
  if (s.notes.length) return s.notes;
  const def = SCALES[scale] ?? SCALES.major;
  return def.steps.map((st) => pcName(pcOf(root) + st, usesFlats(root)));
}

/* ------------------------------------------------------------------ */
/* Chords                                                              */
/* ------------------------------------------------------------------ */
export type ChordQuality = 'maj' | 'm' | 'dim' | 'aug' | '5' | '7' | 'maj7' | 'm7' | 'm7b5' | 'sus2' | 'sus4' | 'add9';
export const CHORD_DEFS: Record<ChordQuality, { label: string; suffix: string; iv: number[]; feel: string }> = {
  maj: { label: 'Major', suffix: '', iv: [0, 4, 7], feel: 'Stable, bright.' },
  m: { label: 'Minor', suffix: 'm', iv: [0, 3, 7], feel: 'Darker, introspective.' },
  dim: { label: 'Diminished', suffix: 'dim', iv: [0, 3, 6], feel: 'Tense, wants to move.' },
  aug: { label: 'Augmented', suffix: 'aug', iv: [0, 4, 8], feel: 'Unsettled, dreamy, "rising".' },
  '5': { label: 'Power chord', suffix: '5', iv: [0, 7, 12], feel: 'No 3rd: neither major nor minor. Loves distortion.' },
  '7': { label: 'Dominant 7', suffix: '7', iv: [0, 4, 7, 10], feel: 'Bluesy, pulls hard to the chord a 4th up.' },
  maj7: { label: 'Major 7', suffix: 'maj7', iv: [0, 4, 7, 11], feel: 'Lush, jazzy, bittersweet.' },
  m7: { label: 'Minor 7', suffix: 'm7', iv: [0, 3, 7, 10], feel: 'Smooth, soulful minor.' },
  m7b5: { label: 'Half-diminished', suffix: 'm7b5', iv: [0, 3, 6, 10], feel: 'The ii chord of minor keys. Moody.' },
  sus2: { label: 'Sus2', suffix: 'sus2', iv: [0, 2, 7], feel: 'Open, ambiguous, shimmery.' },
  sus4: { label: 'Sus4', suffix: 'sus4', iv: [0, 5, 7], feel: 'Suspended tension that wants to fall to the 3rd.' },
  add9: { label: 'Add9', suffix: 'add9', iv: [0, 4, 7, 14], feel: 'Major with sparkle. Singer-songwriter favorite.' },
};

export interface ChordInfo {
  rootPc: number;
  root: string;
  quality: ChordQuality;
  name: string;
  /** semitone intervals above root */
  iv: number[];
}
export function makeChord(rootPc: number, quality: ChordQuality, flats = false): ChordInfo {
  const root = pcName(rootPc, flats);
  return { rootPc: ((rootPc % 12) + 12) % 12, root, quality, name: root + CHORD_DEFS[quality].suffix, iv: CHORD_DEFS[quality].iv };
}

/** A keyboard-style voicing around a target octave (for pads/keys) */
export function chordMidis(c: ChordInfo, baseOctave = 4): number[] {
  const rootMidi = 12 * (baseOctave + 1) + c.rootPc;
  const r = rootMidi > 64 + 5 ? rootMidi - 12 : rootMidi; // keep chords around middle C
  return c.iv.map((i) => r + i);
}

/* ------------------------------------------------------------------ */
/* Roman numerals (always relative to the tonic's MAJOR scale, with b/# */
/* for borrowed degrees: i–bVI–bIII–bVII is "i–VI–III–VII" in minor)   */
/* ------------------------------------------------------------------ */
const DEG = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];

const DEG_IV = ['1P', '2M', '3M', '4P', '5P', '6M', '7M'];

/** Spell a note name cleanly (no double accidentals, no E#/B#/Cb/Fb) */
function cleanName(n: string) {
  const simple = Note.simplify(n);
  const fix: Record<string, string> = { 'E#': 'F', 'B#': 'C', Cb: 'B', Fb: 'E' };
  return fix[simple] ?? simple;
}

/**
 * Parse a Roman numeral relative to a tonic (name like "Bb", or a pitch class number).
 * Spelling follows the interval from the tonic, so bVII of C is Bb and bVII of G# is F#.
 */
export function parseRoman(rn: string, tonic: string | number, _flats?: boolean): ChordInfo | null {
  const tonicName = typeof tonic === 'number' ? pcName(tonic, false) : tonic;
  const [main, target] = rn.split('/');
  let baseName = tonicName;
  if (target) {
    const t = parseRoman(target, tonicName);
    if (!t) return null;
    baseName = t.root;
  }
  const m = /^(b|#)?(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°|ø|\+)?(maj7|7|sus2|sus4|add9|5)?$/.exec(main);
  if (!m) return null;
  const [, acc, numeral, mod, ext] = m;
  const deg = DEG.indexOf(numeral.toUpperCase());
  const upper = numeral === numeral.toUpperCase();
  let name = Note.transpose(baseName, DEG_IV[deg]);
  if (acc === 'b') name = Note.transpose(name, '-1A');
  if (acc === '#') name = Note.transpose(name, '1A');
  name = cleanName(name) || pcName(pcOf(baseName) + MAJOR_STEPS[deg] + (acc === 'b' ? -1 : acc === '#' ? 1 : 0));
  let q: ChordQuality = upper ? 'maj' : 'm';
  if (mod === '°') q = 'dim';
  if (mod === 'ø') q = 'm7b5';
  if (mod === '+') q = 'aug';
  if (ext === '7') q = mod === '°' || mod === 'ø' ? 'm7b5' : upper ? '7' : 'm7';
  if (ext === 'maj7') q = 'maj7';
  if (ext === 'sus2') q = 'sus2';
  if (ext === 'sus4') q = 'sus4';
  if (ext === 'add9') q = 'add9';
  if (ext === '5') q = '5';
  if (target && upper && !ext) q = '7'; // secondary dominants are V7 by default
  const pc = pcOf(name);
  return { rootPc: pc, root: name, quality: q, name: name + CHORD_DEFS[q].suffix, iv: CHORD_DEFS[q].iv };
}

/** Diatonic triads of a major key (or natural minor when minor=true) */
export function diatonic(tonic: string | number, minor = false, sevenths = false) {
  const nums = minor
    ? sevenths
      ? ['i7', 'iiø7', 'bIIImaj7', 'iv7', 'v7', 'bVImaj7', 'bVII7']
      : ['i', 'ii°', 'bIII', 'iv', 'v', 'bVI', 'bVII']
    : sevenths
      ? ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7']
      : ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const display = minor
    ? sevenths ? ['i7', 'iiø7', 'IIImaj7', 'iv7', 'v7', 'VImaj7', 'VII7'] : ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']
    : nums;
  return nums.map((n, i) => ({ numeral: display[i], chord: parseRoman(n, tonic)! }));
}

/** Key signature info from Tonal */
export function keySignature(root: string, minor = false) {
  const sig = minor ? Key.minorKey(root).keySignature : Key.majorKey(root).keySignature; // e.g. "###" or "bb"
  const n = sig.length;
  const kind = sig.startsWith('#') ? 'sharp' : sig.startsWith('b') ? 'flat' : 'none';
  return { count: n, kind, text: n === 0 ? 'No sharps or flats' : `${n} ${kind}${n > 1 ? 's' : ''}`, notes: kind === 'none' ? [] : alteredNotes(kind, n) };
}
function alteredNotes(kind: string, n: number) {
  const order = kind === 'sharp' ? ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'] : ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb'];
  return order.slice(0, n);
}

/* ------------------------------------------------------------------ */
/* Guitar                                                              */
/* ------------------------------------------------------------------ */
export const TUNINGS: Record<string, { label: string; midis: number[] }> = {
  standard: { label: 'Standard (E A D G B E)', midis: [40, 45, 50, 55, 59, 64] },
  dropD: { label: 'Drop D (D A D G B E)', midis: [38, 45, 50, 55, 59, 64] },
  dadgad: { label: 'DADGAD', midis: [38, 45, 50, 55, 57, 62] },
  openG: { label: 'Open G (D G D G B D)', midis: [38, 43, 50, 55, 59, 62] },
};
export const STD = TUNINGS.standard.midis;

/** frets low E → high e; null = muted */
export type Shape = (number | null)[];

// E-form (root on 6th string) and A-form (root on 5th string), offsets from the root fret
const E_FORM: Partial<Record<ChordQuality, Shape>> = {
  maj: [0, 2, 2, 1, 0, 0], m: [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], maj7: [0, null, 1, 1, 0, null], m7: [0, 2, 0, 0, 0, 0],
  sus4: [0, 2, 2, 2, 0, 0], '5': [0, 2, 2, null, null, null], dim: [0, 1, 2, 0, null, null], aug: [0, null, 2, 1, 1, null],
  m7b5: [0, null, 0, 0, -1, null], add9: [0, 2, 2, 1, 0, 2],
};
const A_FORM: Partial<Record<ChordQuality, Shape>> = {
  maj: [null, 0, 2, 2, 2, 0], m: [null, 0, 2, 2, 1, 0], '7': [null, 0, 2, 0, 2, 0], maj7: [null, 0, 2, 1, 2, 0], m7: [null, 0, 2, 0, 1, 0],
  sus2: [null, 0, 2, 2, 0, 0], sus4: [null, 0, 2, 2, 3, 0], '5': [null, 0, 2, 2, null, null], dim: [null, 0, 1, 2, 1, null],
  m7b5: [null, 0, 1, 0, 1, null], aug: [null, 0, 3, 2, 2, 1], add9: [null, 0, 2, 4, 2, 0],
};
// Classic open chords (absolute frets)
const OPEN: Record<string, Shape> = {
  C: [null, 3, 2, 0, 1, 0], A: [null, 0, 2, 2, 2, 0], G: [3, 2, 0, 0, 0, 3], E: [0, 2, 2, 1, 0, 0], D: [null, null, 0, 2, 3, 2],
  Am: [null, 0, 2, 2, 1, 0], Em: [0, 2, 2, 0, 0, 0], Dm: [null, null, 0, 2, 3, 1],
  C7: [null, 3, 2, 3, 1, 0], A7: [null, 0, 2, 0, 2, 0], G7: [3, 2, 0, 0, 0, 1], E7: [0, 2, 0, 1, 0, 0], D7: [null, null, 0, 2, 1, 2], B7: [null, 2, 1, 2, 0, 2],
  Cmaj7: [null, 3, 2, 0, 0, 0], Fmaj7: [null, null, 3, 2, 1, 0], Amaj7: [null, 0, 2, 1, 2, 0], Dmaj7: [null, null, 0, 2, 2, 2], Gmaj7: [3, 2, 0, 0, 0, 2],
  Am7: [null, 0, 2, 0, 1, 0], Em7: [0, 2, 0, 0, 0, 0], Dm7: [null, null, 0, 2, 1, 1],
  Dsus2: [null, null, 0, 2, 3, 0], Dsus4: [null, null, 0, 2, 3, 3], Asus2: [null, 0, 2, 2, 0, 0], Asus4: [null, 0, 2, 2, 3, 0], Esus4: [0, 2, 2, 2, 0, 0],
  Cadd9: [null, 3, 2, 0, 3, 0], Gadd9: [3, 0, 0, 2, 0, 3],
  E5: [0, 2, 2, null, null, null], A5: [null, 0, 2, 2, null, null], D5: [null, null, 0, 2, 3, null],
};

export interface GuitarVoicing {
  frets: Shape;
  /** lowest fretted position for the diagram */
  baseFret: number;
  form: 'open' | 'E-shape' | 'A-shape';
  midis: number[];
}

function enharmonicKey(c: ChordInfo) {
  const s = pcName(c.rootPc, false) + CHORD_DEFS[c.quality].suffix;
  const f = pcName(c.rootPc, true) + CHORD_DEFS[c.quality].suffix;
  return OPEN[s] ? s : OPEN[f] ? f : null;
}

export function shapeMidis(frets: Shape, tuning = STD) {
  return frets.flatMap((f, i) => (f === null ? [] : [tuning[i] + f]));
}

/** All voicings (open + E-form + A-form) for a chord in standard tuning, best first */
export function guitarVoicings(c: ChordInfo): GuitarVoicing[] {
  const out: GuitarVoicing[] = [];
  const ok = enharmonicKey(c);
  if (ok) out.push({ frets: OPEN[ok], baseFret: 1, form: 'open', midis: shapeMidis(OPEN[ok]) });
  const forms: [Partial<Record<ChordQuality, Shape>>, number, 'E-shape' | 'A-shape'][] = [
    [E_FORM, (c.rootPc - 4 + 12) % 12, 'E-shape'],
    [A_FORM, (c.rootPc - 9 + 12) % 12, 'A-shape'],
  ];
  for (const [table, r0, form] of forms) {
    const sh = table[c.quality];
    if (!sh) continue;
    let r = r0;
    if (sh.some((o) => o !== null && r + o < 0)) r += 12;
    if (r > 12 && sh.every((o) => o === null || r - 12 + o >= 0)) r -= 12;
    const frets = sh.map((o) => (o === null ? null : r + o));
    if (ok && r === 0) continue; // duplicate of the open chord
    const fretted = frets.filter((f): f is number => f !== null && f > 0);
    const baseFret = fretted.length ? Math.min(...fretted) : 1;
    out.push({ frets, baseFret, form, midis: shapeMidis(frets) });
  }
  return out.sort((a, b) => (a.form === 'open' ? -1 : b.form === 'open' ? 1 : a.baseFret - b.baseFret));
}

export function bestVoicing(c: ChordInfo): GuitarVoicing {
  const v = guitarVoicings(c);
  if (v.length) return v[0];
  const midis = chordMidis(c, 3);
  return { frets: [null, null, null, null, null, null], baseFret: 1, form: 'open', midis };
}

/* ------------------------------------------------------------------ */
/* Progression library (shared by builder & backing track)            */
/* ------------------------------------------------------------------ */
export interface ProgressionPreset {
  id: string;
  name: string;
  numerals: string[];
  minor?: boolean;
  /** conventional notation shown to the learner */
  alt?: string;
  about: string;
}

export const PROGRESSIONS: ProgressionPreset[] = [
  { id: 'axis', name: 'Axis  I–V–vi–IV', numerals: ['I', 'V', 'vi', 'IV'], about: 'The most-used pop progression of the last 40 years. Home, lift, ache, release.' },
  { id: 'sensitive', name: 'Sensitive  vi–IV–I–V', numerals: ['vi', 'IV', 'I', 'V'], about: 'Same four chords as Axis, started on the minor: instantly more emotional and anthemic.' },
  { id: 'doowop', name: '50s / Doo-wop  I–vi–IV–V', numerals: ['I', 'vi', 'IV', 'V'], about: 'The 1950s ballad engine. V at the end launches you back to I.' },
  { id: 'rock145', name: 'Rock  I–IV–V', numerals: ['I', 'IV', 'I', 'V'], about: 'Three chords and the truth. The backbone of blues, rock & roll, punk and country.' },
  { id: 'jazz251', name: 'Jazz  ii–V–I', numerals: ['ii7', 'V7', 'Imaj7', 'Imaj7'], about: 'The jazz cadence: each chord root falls a 5th. Learn it and half the Real Book opens up.' },
  { id: 'epic', name: 'Epic minor  i–VI–III–VII', numerals: ['i', 'bVI', 'bIII', 'bVII'], minor: true, alt: 'i–VI–III–VII', about: 'Minor-key anthem: soundtracks, power ballads, emo, EDM drops.' },
  { id: 'andalusian', name: 'Andalusian  i–VII–VI–V', numerals: ['i', 'bVII', 'bVI', 'V'], minor: true, alt: 'i–VII–VI–V', about: 'A descending bass line with a MAJOR V borrowed from harmonic minor. Flamenco, surf, classic rock.' },
  { id: 'minor145', name: 'Minor blues  i–iv–v', numerals: ['i', 'iv', 'i', 'v'], minor: true, alt: 'i–iv–i–v', about: 'Moody minor I–IV–V. Swap v for V7 for extra pull.' },
  { id: 'borrowed', name: 'Borrowed  I–bVII–IV–iv', numerals: ['I', 'bVII', 'IV', 'iv'], about: 'bVII (from Mixolydian) and iv (from the parallel minor) add instant cinematic color to a major key.' },
  { id: 'secondary', name: 'Secondary dominants', numerals: ['I', 'V/vi', 'vi', 'IV', 'I', 'V/V', 'V', 'I'], about: 'V/vi and V/V are borrowed dominant 7ths that point at a chord other than I. Instant forward motion.' },
  { id: 'mixo', name: 'Mixolydian vamp  I–bVII–IV–I', numerals: ['I', 'bVII', 'IV', 'I'], about: 'The classic rock jam vamp. Solo with Mixolydian or major pentatonic + b7.' },
  { id: 'dorian', name: 'Dorian vamp  i–IV', numerals: ['i', 'IV', 'i', 'IV'], minor: true, about: 'Minor i with a MAJOR IV is the Dorian fingerprint. Funk and Latin rock live here.' },
  {
    id: 'blues12', name: '12-bar blues', numerals: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
    about: 'Twelve bars: 4 of I, 2 of IV, 2 of I, then V–IV–I–V (the turnaround). The form behind blues, early rock and countless jams.',
  },
  {
    id: 'quickchange', name: 'Quick-change blues', numerals: ['I7', 'IV7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
    about: 'Same 12 bars, but bar 2 jumps to IV and back. Very common in Chicago and Texas blues.',
  },
];
export const progById = (id?: string) => PROGRESSIONS.find((p) => p.id === id);

/** Palette of Roman-numeral blocks for drag & drop */
export const NUMERAL_PALETTE: { rn: string; group: 'diatonic' | 'borrowed' | 'color' }[] = [
  { rn: 'I', group: 'diatonic' }, { rn: 'ii', group: 'diatonic' }, { rn: 'iii', group: 'diatonic' }, { rn: 'IV', group: 'diatonic' },
  { rn: 'V', group: 'diatonic' }, { rn: 'vi', group: 'diatonic' }, { rn: 'vii°', group: 'diatonic' },
  { rn: 'i', group: 'borrowed' }, { rn: 'iv', group: 'borrowed' }, { rn: 'bIII', group: 'borrowed' }, { rn: 'bVI', group: 'borrowed' }, { rn: 'bVII', group: 'borrowed' },
  { rn: 'V7', group: 'color' }, { rn: 'V/V', group: 'color' }, { rn: 'V/vi', group: 'color' }, { rn: 'Imaj7', group: 'color' }, { rn: 'ii7', group: 'color' },
  { rn: 'IVmaj7', group: 'color' }, { rn: 'vi7', group: 'color' }, { rn: 'Isus4', group: 'color' }, { rn: 'Iadd9', group: 'color' }, { rn: 'I7', group: 'color' }, { rn: 'IV7', group: 'color' },
];

/** What a numeral does, for insight text */
export function numeralFunction(rn: string): string {
  const base = rn.split('/')[0].replace(/(maj7|7|sus2|sus4|add9|5|°|ø|\+)$/g, '');
  if (rn.includes('/')) return 'secondary dominant: tonicizes the chord after the slash';
  const map: Record<string, string> = {
    I: 'tonic (home)', i: 'minor tonic (home), or borrowed i', ii: 'pre-dominant', iii: 'tonic substitute', IV: 'pre-dominant (lift)',
    iv: 'borrowed minor iv: bittersweet', V: 'dominant (tension, pulls home)', v: 'minor v: softer pull', vi: 'relative minor (tonic substitute)',
    vii: 'leading-tone chord (dominant function)', bVII: 'borrowed from Mixolydian: rock swagger', bVI: 'borrowed from minor: epic, cinematic',
    bIII: 'borrowed from minor: heroic lift',
  };
  return map[base] ?? 'color chord';
}
