/**
 * A tiny "session band": given one chord per bar and a style, it writes drums, bass and comping
 * as beat-relative events. Used for live playback (progression builder, backing track) and .mid export.
 */
import type { DrumLane, MidiTrackSpec } from './lib';
import { bestVoicing, chordMidis, type ChordInfo } from './theory';

export type BandStyle = 'rock' | 'blues' | 'funk' | 'ballad' | 'metal' | 'indie' | 'strum' | 'pad' | 'piano';

export interface CompEvent {
  midis: number[];
  beat: number;
  dur: number;
  vel: number;
  dir?: 'down' | 'up';
  /** pluck one at a time (arpeggio) instead of strumming */
  single?: boolean;
}
export interface BarEvents {
  drums: [DrumLane, number, number][];
  bass: [number, number, number, number][]; // midi, beat, dur, vel
  comp: CompEvent[];
  pad: CompEvent[];
}

export const STYLE_INFO: Record<BandStyle, { label: string; bpm: number; comp: 'guitar' | 'pad' | 'keys'; drive: number; about: string; program: number }> = {
  rock: { label: 'Rock', bpm: 112, comp: 'guitar', drive: 0.55, program: 29, about: 'Straight 8ths, power chords, root-note 8th bass locked to the kick.' },
  blues: { label: 'Blues shuffle', bpm: 92, comp: 'guitar', drive: 0.25, program: 26, about: 'Triplet-swung 8ths, a walking boogie bass (R-3-5-6-b7-6-5-3), chord stabs on 2 and 4.' },
  funk: { label: 'Funk', bpm: 100, comp: 'guitar', drive: 0, program: 28, about: '16th-note hats, ghost-note snare, short "chicken-scratch" chord stabs, syncopated octave bass.' },
  ballad: { label: 'Ballad', bpm: 72, comp: 'guitar', drive: 0, program: 25, about: 'Slow and wide: sustained pad, fingerpicked arpeggios, a cross-stick snare and whole-note bass.' },
  metal: { label: 'Metal', bpm: 150, comp: 'guitar', drive: 0.9, program: 30, about: 'Double-kick 16ths, palm-muted power-chord chugs on the low strings, bass doubling the riff.' },
  indie: { label: 'Indie', bpm: 120, comp: 'guitar', drive: 0.1, program: 25, about: 'Four-on-the-floor kick, open-hat offbeats, driving D-D-U-U-D-U strums and 8th-note bass.' },
  strum: { label: 'Strummed guitar', bpm: 96, comp: 'guitar', drive: 0, program: 25, about: 'Acoustic-style strumming with a simple pop beat and root-note bass.' },
  pad: { label: 'Synth pads', bpm: 90, comp: 'pad', drive: 0, program: 89, about: 'Sustained pads: hear the pure harmony and the voice-leading between chords.' },
  piano: { label: 'Piano', bpm: 96, comp: 'keys', drive: 0, program: 4, about: 'Electric-piano chords on every beat: clear, rhythmic, easy to sing over.' },
};

/** Bass root between E1 (28) and D#2 (39), like a 4-string bass */
export const bassRoot = (pc: number) => 28 + ((pc - 4 + 12) % 12);

/** Power chord (root, 5th, octave) on the low strings */
export function powerChord(pc: number) {
  const r6 = (pc - 4 + 12) % 12;
  if (r6 <= 7) return [40 + r6, 47 + r6, 52 + r6];
  const r5 = (pc - 9 + 12) % 12;
  return [45 + r5, 52 + r5, 57 + r5];
}

const third = (c: ChordInfo) => (c.iv.includes(3) ? 3 : 4);
const seventh = (c: ChordInfo) => (c.iv.includes(11) ? 11 : 10);

export function barEvents(chord: ChordInfo, next: ChordInfo, style: BandStyle, bar: number, totalBars: number): BarEvents {
  const drums: BarEvents['drums'] = [];
  const bass: BarEvents['bass'] = [];
  const comp: CompEvent[] = [];
  const pad: CompEvent[] = [];
  const R = bassRoot(chord.rootPc);
  const nextR = bassRoot(next.rootPc);
  const approach = nextR === R ? R + 7 : nextR > R ? nextR - 1 : nextR + 1;
  const gv = bestVoicing(chord).midis;
  const firstOfPhrase = bar % 4 === 0;
  const lastBar = bar === totalBars - 1;
  const hats8 = (lane: DrumLane = 'chh', accent = 0.75, off = 0.45) => {
    for (let e = 0; e < 8; e++) drums.push([lane, e / 2, e % 2 ? off : accent]);
  };

  switch (style) {
    case 'rock': {
      drums.push(['kick', 0, 1], ['kick', 2, 0.9], ['kick', 2.5, 0.8], ['snare', 1, 0.95], ['snare', 3, 0.95]);
      if (firstOfPhrase) drums.push(['crash', 0, 0.8]);
      else drums.push(['chh', 0, 0.75]);
      for (let e = 1; e < 8; e++) drums.push(['chh', e / 2, e % 2 ? 0.45 : 0.75]);
      if (lastBar) drums.push(['tom', 3.5, 0.8], ['snare', 3.75, 0.7]);
      for (let e = 0; e < 8; e++) bass.push([e === 7 ? approach : R, e / 2, 0.42, e % 2 ? 0.7 : 0.85]);
      const pc = powerChord(chord.rootPc);
      [0, 1.5, 2, 2.5, 3, 3.5].forEach((b, i) => comp.push({ midis: pc, beat: b, dur: 0.4, vel: i % 2 ? 0.75 : 0.95, dir: 'down' }));
      break;
    }
    case 'blues': {
      const sw = (b: number) => Math.floor(b) + (b % 1 ? 0.667 : 0);
      drums.push(['kick', 0, 0.95], ['kick', 2, 0.85], ['snare', 1, 0.9], ['snare', 3, 0.9]);
      for (let e = 0; e < 8; e++) drums.push(['chh', sw(e / 2), e % 2 ? 0.4 : 0.75]);
      drums.push(['snare', 2.667, 0.22]);
      const t3 = third(chord);
      const walk = [0, t3, 7, 9, 10, 9, 7, t3];
      walk.forEach((iv, e) => bass.push([R + iv, sw(e / 2), 0.3, e % 2 ? 0.7 : 0.85]));
      const v7 = [R + 12 + 0, R + 12 + 4, R + 12 + 10, R + 24 + 2].map((m) => m + 12);
      comp.push({ midis: gv.length >= 4 ? gv : v7, beat: 1, dur: 0.3, vel: 0.85 }, { midis: gv.length >= 4 ? gv : v7, beat: 3, dur: 0.3, vel: 0.85 });
      comp.push({ midis: (gv.length >= 4 ? gv : v7).slice(-3), beat: 3.667, dur: 0.2, vel: 0.6, dir: 'up' });
      break;
    }
    case 'funk': {
      drums.push(['kick', 0, 1], ['kick', 0.75, 0.7], ['kick', 2.5, 0.9], ['snare', 1, 0.95], ['snare', 3, 0.95]);
      drums.push(['snare', 1.75, 0.22], ['snare', 2.25, 0.2], ['snare', 3.75, 0.25]);
      for (let s = 0; s < 16; s++) if (s !== 14) drums.push(['chh', s / 4, s % 4 === 0 ? 0.8 : s % 2 ? 0.35 : 0.55]);
      drums.push(['ohh', 3.5, 0.5]);
      const b7 = chord.iv.includes(3) ? 10 : 9;
      [[0, 0, 0.2], [0.75, 12, 0.15], [1.5, 0, 0.2], [2.25, 7, 0.15], [2.5, 0, 0.2], [3, 12, 0.15], [3.5, b7, 0.2]].forEach(([b, iv, d]) => bass.push([R + iv, b, d, 0.85]));
      const top = gv.slice(-4);
      [0.5, 1.25, 1.75, 2.5, 3.25, 3.75].forEach((b, i) => comp.push({ midis: top, beat: b, dur: 0.1, vel: i % 2 ? 0.65 : 0.9, dir: i % 2 ? 'up' : 'down' }));
      break;
    }
    case 'ballad': {
      drums.push(['kick', 0, 0.75], ['kick', 2.5, 0.55], ['rim', 1, 0.65], ['rim', 3, 0.65]);
      hats8('chh', 0.4, 0.25);
      if (firstOfPhrase) drums.push(['crash', 0, 0.4]);
      bass.push([R, 0, 1.9, 0.75], [R + 7, 2, 1.4, 0.65], [approach, 3.5, 0.45, 0.55]);
      pad.push({ midis: chordMidis(chord, 4), beat: 0, dur: 3.9, vel: 0.5 });
      const order = [0, 2, 1, 3, 2, 4, 3, 1].map((i) => gv[Math.min(gv.length - 1, i + (gv.length > 5 ? 1 : 0))]);
      order.forEach((m, e) => comp.push({ midis: [m], beat: e / 2, dur: 0.9, vel: e === 0 ? 0.8 : 0.6, single: true }));
      break;
    }
    case 'metal': {
      for (let s = 0; s < 16; s++) drums.push(['kick', s / 4, s % 4 === 0 ? 1 : 0.8]);
      drums.push(['snare', 1, 1], ['snare', 3, 1], ['crash', 0, firstOfPhrase ? 0.9 : 0.6], ['crash', 2, 0.6]);
      const pc = powerChord(chord.rootPc).slice(0, 2);
      for (let s = 0; s < 16; s++) {
        const accent = s === 0 || s === 6 || s === 12;
        comp.push({ midis: accent ? powerChord(chord.rootPc) : pc, beat: s / 4, dur: accent ? 0.35 : 0.12, vel: accent ? 1 : 0.7 });
      }
      for (let e = 0; e < 8; e++) bass.push([R, e / 2, 0.3, 0.9]);
      break;
    }
    case 'indie': {
      drums.push(['kick', 0, 0.95], ['kick', 1, 0.85], ['kick', 2, 0.9], ['kick', 3, 0.85], ['snare', 1, 0.9], ['snare', 3, 0.9]);
      [0.5, 1.5, 2.5, 3.5].forEach((b) => drums.push(['ohh', b, 0.55]));
      [0, 1, 2, 3].forEach((b) => drums.push(['chh', b, 0.5]));
      if (firstOfPhrase) drums.push(['crash', 0, 0.7]);
      for (let e = 0; e < 8; e++) bass.push([e === 7 ? approach : e === 3 ? R + 12 : R, e / 2, 0.4, 0.8]);
      ([[0, 'down'], [1, 'down'], [1.5, 'up'], [2.5, 'up'], [3, 'down'], [3.5, 'up']] as const).forEach(([b, d]) => comp.push({ midis: gv, beat: b, dur: 0.45, vel: d === 'down' ? 0.85 : 0.6, dir: d }));
      break;
    }
    default: {
      // builder styles: strum / pad / piano over a simple pop beat
      drums.push(['kick', 0, 0.95], ['kick', 1.75, 0.6], ['kick', 2, 0.85], ['snare', 1, 0.85], ['snare', 3, 0.85]);
      hats8('chh', 0.6, 0.35);
      if (firstOfPhrase) drums.push(['crash', 0, 0.55]);
      bass.push([R, 0, 1.4, 0.85], [R, 1.5, 0.45, 0.65], [R, 2, 1.2, 0.8], [approach, 3.5, 0.45, 0.65]);
      if (style === 'strum') {
        ([[0, 'down'], [1, 'down'], [1.5, 'up'], [2.5, 'up'], [3, 'down'], [3.5, 'up']] as const).forEach(([b, d]) => comp.push({ midis: gv, beat: b, dur: 0.45, vel: d === 'down' ? 0.85 : 0.6, dir: d }));
      } else if (style === 'pad') {
        pad.push({ midis: chordMidis(chord, 4), beat: 0, dur: 3.95, vel: 0.65 });
      } else {
        [0, 1, 2, 3].forEach((b) => comp.push({ midis: chordMidis(chord, 4), beat: b, dur: 0.8, vel: b % 2 ? 0.6 : 0.8 }));
      }
    }
  }
  return { drums, bass, comp, pad };
}

const GM: Record<DrumLane, number> = { kick: 36, snare: 38, clap: 39, chh: 42, ohh: 46, tom: 45, rim: 37, crash: 49 };

/** Build Type 1 MIDI tracks (Chords / Bass / Drums) for a progression */
export function bandTracks(chords: ChordInfo[], style: BandStyle, loops = 1): MidiTrackSpec[] {
  const comp: MidiTrackSpec = { name: `Chords (${STYLE_INFO[style].label})`, program: STYLE_INFO[style].program, notes: [] };
  const padT: MidiTrackSpec = { name: 'Pad', program: 89, notes: [] };
  const bass: MidiTrackSpec = { name: 'Bass', program: 33, notes: [] };
  const drums: MidiTrackSpec = { name: 'Drums', drums: true, notes: [] };
  const n = chords.length;
  for (let L = 0; L < loops; L++)
    chords.forEach((c, i) => {
      const bar = L * n + i;
      const ev = barEvents(c, chords[(i + 1) % n], style, bar, n * loops);
      const o = bar * 4;
      ev.drums.forEach(([lane, b, v]) => drums.notes.push({ midi: GM[lane], beat: o + b, dur: 0.125, vel: v }));
      ev.bass.forEach(([m, b, d, v]) => bass.notes.push({ midi: m, beat: o + b, dur: d, vel: v }));
      ev.comp.forEach((e) => e.midis.forEach((m, k) => comp.notes.push({ midi: m, beat: o + e.beat + (e.single || e.midis.length < 3 ? 0 : k * 0.02), dur: e.dur, vel: e.vel })));
      ev.pad.forEach((e) => e.midis.forEach((m) => padT.notes.push({ midi: m, beat: o + e.beat, dur: e.dur, vel: e.vel })));
    });
  return [comp, padT, bass, drums].filter((t) => t.notes.length);
}

export { third, seventh };
