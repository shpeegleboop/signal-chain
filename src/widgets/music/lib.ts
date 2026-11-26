/**
 * Shared audio + MIDI helpers for the music wing (drum kit, instruments, transport ownership, .mid export).
 * Everything connects to engine.input. Only call these inside a PowerGate'd component.
 */
import * as Tone from 'tone';
import * as MidiPkg from '@tonejs/midi';
// CJS interop: named export in the browser bundle, default.Midi under Node
const Midi: typeof MidiPkg.Midi = (MidiPkg as unknown as { Midi?: typeof MidiPkg.Midi; default?: { Midi: typeof MidiPkg.Midi } }).Midi ?? (MidiPkg as unknown as { default: { Midi: typeof MidiPkg.Midi } }).default.Midi;
import { useCallback, useEffect, useMemo, useState } from 'react';
import { engine } from '@/audio/engine';
import { downloadBlob } from '@/audio/sources';

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ------------------------------------------------------------------ */
/* Drum kit                                                            */
/* ------------------------------------------------------------------ */
export type DrumLane = 'kick' | 'snare' | 'clap' | 'chh' | 'ohh' | 'tom' | 'rim' | 'crash';

export const DRUM_LANES: { id: DrumLane; name: string; short: string; gm: number; gmName: string; color: string; limb: 'foot' | 'hand' }[] = [
  { id: 'kick', name: 'Kick', short: 'KCK', gm: 36, gmName: 'C1 Bass Drum 1', color: '#8b5cf6', limb: 'foot' },
  { id: 'snare', name: 'Snare', short: 'SNR', gm: 38, gmName: 'D1 Acoustic Snare', color: '#3b82f6', limb: 'hand' },
  { id: 'clap', name: 'Clap', short: 'CLP', gm: 39, gmName: 'D#1 Hand Clap', color: '#22d3ee', limb: 'hand' },
  { id: 'chh', name: 'Closed Hat', short: 'CHH', gm: 42, gmName: 'F#1 Closed Hi-Hat', color: '#f472b6', limb: 'hand' },
  { id: 'ohh', name: 'Open Hat', short: 'OHH', gm: 46, gmName: 'A#1 Open Hi-Hat', color: '#fb923c', limb: 'hand' },
  { id: 'tom', name: 'Low Tom', short: 'TOM', gm: 45, gmName: 'A1 Low Tom', color: '#34d399', limb: 'hand' },
  { id: 'rim', name: 'Rim / Stick', short: 'RIM', gm: 37, gmName: 'C#1 Side Stick', color: '#facc15', limb: 'hand' },
  { id: 'crash', name: 'Crash', short: 'CRS', gm: 49, gmName: 'C#2 Crash Cymbal 1', color: '#ffe45c', limb: 'hand' },
];

export type KitFlavor = 'studio' | '808';

export interface DrumKit {
  trigger: (lane: DrumLane, time: number, vel: number) => void;
  setFlavor: (f: KitFlavor) => void;
  output: Tone.Gain;
  dispose: () => void;
}

/** A fully synthesized 8-piece kit. vel is 0..1. */
export function createDrumKit(out: AudioNode = engine.input, level = 0.85): DrumKit {
  const bus = new Tone.Gain(level);
  bus.connect(out);
  const nodes: { dispose: () => unknown }[] = [bus];
  const keep = <T extends { dispose: () => unknown }>(n: T) => (nodes.push(n), n);

  const kick = keep(new Tone.MembraneSynth({ pitchDecay: 0.045, octaves: 6, envelope: { attack: 0.001, decay: 0.38, sustain: 0, release: 0.05 } }));
  kick.volume.value = -3;
  kick.connect(bus);
  let kickNote = 'B0';

  const snBody = keep(new Tone.MembraneSynth({ pitchDecay: 0.012, octaves: 2, envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.02 } }));
  snBody.volume.value = -9;
  snBody.connect(bus);
  const snHp = keep(new Tone.Filter(1400, 'highpass'));
  snHp.connect(bus);
  const snNoise = keep(new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.17, sustain: 0, release: 0.03 } }));
  snNoise.volume.value = -9;
  snNoise.connect(snHp);

  const clapBp = keep(new Tone.Filter({ type: 'bandpass', frequency: 1300, Q: 1.2 }));
  clapBp.connect(bus);
  const clap = keep(new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.09, sustain: 0, release: 0.08 } }));
  clap.volume.value = -1;
  clap.connect(clapBp);

  const hatHp = keep(new Tone.Filter(7500, 'highpass'));
  hatHp.connect(bus);
  const chh = keep(new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.035, sustain: 0, release: 0.02 } }));
  chh.volume.value = -13;
  chh.connect(hatHp);
  const ohhHp = keep(new Tone.Filter(6500, 'highpass'));
  ohhHp.connect(bus);
  const ohh = keep(new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.002, decay: 0.42, sustain: 0, release: 0.04 } }));
  ohh.volume.value = -15;
  ohh.connect(ohhHp);

  const tom = keep(new Tone.MembraneSynth({ pitchDecay: 0.07, octaves: 2.2, envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.05 } }));
  tom.volume.value = -7;
  tom.connect(bus);

  const rimBp = keep(new Tone.Filter({ type: 'bandpass', frequency: 1900, Q: 3 }));
  rimBp.connect(bus);
  const rim = keep(new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.0005, decay: 0.035, sustain: 0, release: 0.01 } }));
  rim.volume.value = -6;
  rim.connect(rimBp);

  const crashHp = keep(new Tone.Filter(4500, 'highpass'));
  crashHp.connect(bus);
  const crash = keep(new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.002, decay: 1.6, sustain: 0, release: 0.3 } }));
  crash.volume.value = -14;
  crash.connect(crashHp);
  const crashMetal = keep(new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 1.2, release: 0.2 }, harmonicity: 5.1, modulationIndex: 32, resonance: 5000, octaves: 1.5 }));
  crashMetal.volume.value = -26;
  crashMetal.connect(crashHp);

  const safe = (fn: () => void) => {
    try {
      fn();
    } catch {
      /* a voice collided in time; skip this hit */
    }
  };

  const setFlavor = (f: KitFlavor) => {
    if (f === '808') {
      kick.set({ pitchDecay: 0.09, octaves: 4, envelope: { decay: 1.1 } });
      kickNote = 'A0';
      snNoise.set({ envelope: { decay: 0.12 } });
      chh.set({ envelope: { decay: 0.025 } });
    } else {
      kick.set({ pitchDecay: 0.045, octaves: 6, envelope: { decay: 0.38 } });
      kickNote = 'B0';
      snNoise.set({ envelope: { decay: 0.17 } });
      chh.set({ envelope: { decay: 0.035 } });
    }
  };

  const trigger = (lane: DrumLane, time: number, vel: number) => {
    const v = clamp(vel, 0.02, 1);
    switch (lane) {
      case 'kick':
        safe(() => kick.triggerAttackRelease(kickNote, 0.5, time, v));
        break;
      case 'snare':
        safe(() => snBody.triggerAttackRelease('E2', 0.08, time, v));
        safe(() => snNoise.triggerAttackRelease(0.12, time, v));
        break;
      case 'clap':
        // three fast noise bursts = the "flam" that makes a clap sound like a clap
        safe(() => clap.triggerAttackRelease(0.01, time, v * 0.7));
        safe(() => clap.triggerAttackRelease(0.01, time + 0.011, v * 0.8));
        safe(() => clap.triggerAttackRelease(0.06, time + 0.023, v));
        break;
      case 'chh':
        safe(() => ohh.triggerRelease(time)); // choke the open hat, like a real hi-hat
        safe(() => chh.triggerAttackRelease(0.03, time, v));
        // harder hits are brighter (real cymbals behave this way)
        hatHp.frequency.setValueAtTime(9000 - v * 2500, time);
        break;
      case 'ohh':
        safe(() => ohh.triggerAttackRelease(0.35, time, v));
        break;
      case 'tom':
        safe(() => tom.triggerAttackRelease('G2', 0.25, time, v));
        break;
      case 'rim':
        safe(() => rim.triggerAttackRelease('C#6', 0.02, time, v));
        break;
      case 'crash':
        safe(() => crash.triggerAttackRelease(1.2, time, v));
        safe(() => crashMetal.triggerAttackRelease('C4', 1, time, v * 0.6));
        break;
    }
  };

  return {
    trigger,
    setFlavor,
    output: bus,
    dispose: () => nodes.forEach((n) => n.dispose()),
  };
}

/* ------------------------------------------------------------------ */
/* Guitar-ish plucked instrument (Karplus-Strong voices) with strums  */
/* ------------------------------------------------------------------ */
export interface Guitar {
  pluck: (midi: number, time?: number, vel?: number) => void;
  /** notes low→high; dir 'down' plays low→high, 'up' plays high→low */
  strum: (midis: number[], time?: number, vel?: number, dir?: 'down' | 'up', spread?: number) => void;
  setDrive: (amount: number) => void;
  output: Tone.Gain;
  dispose: () => void;
}

export function createGuitar(out: AudioNode = engine.input, voices = 8): Guitar {
  const bus = new Tone.Gain(0.8);
  const tone = new Tone.Filter({ type: 'lowpass', frequency: 5200, rolloff: -12 });
  const body = new Tone.Filter({ type: 'peaking', frequency: 220, Q: 1, gain: 3 });
  const drive = new Tone.Distortion({ distortion: 0, wet: 0 });
  const cab = new Tone.Filter({ type: 'lowpass', frequency: 4200, rolloff: -24 });
  const verb = new Tone.Freeverb({ roomSize: 0.6, dampening: 3000, wet: 0.12 });
  bus.chain(body, drive, cab, tone, verb);
  verb.connect(out);
  const pool = Array.from({ length: voices }, () => {
    const p = new Tone.PluckSynth({ attackNoise: 1.4, dampening: 4200, resonance: 0.96, release: 0.6 });
    const g = new Tone.Gain(0.6);
    p.connect(g);
    g.connect(bus);
    return { p, g, last: -1 };
  });
  let rr = 0;
  const pluck = (midi: number, time = Tone.now(), vel = 0.8) => {
    // pick the next voice whose last start is strictly before this time
    for (let k = 0; k < pool.length; k++) {
      const v = pool[(rr + k) % pool.length];
      if (v.last < time - 0.001) {
        rr = (rr + k + 1) % pool.length;
        v.last = time;
        try {
          v.g.gain.setValueAtTime(0.25 + vel * 0.55, time);
          v.p.triggerAttack(Tone.Frequency(midi, 'midi').toFrequency(), time);
        } catch {
          /* ignore */
        }
        return;
      }
    }
  };
  const strum = (midis: number[], time = Tone.now(), vel = 0.8, dir: 'down' | 'up' = 'down', spread = 0.018) => {
    const ordered = dir === 'down' ? midis : [...midis].reverse();
    ordered.slice(0, voices).forEach((m, i) => pluck(m, time + i * spread, vel * (dir === 'up' ? 0.8 : 1)));
  };
  const setDrive = (amount: number) => {
    drive.distortion = clamp(amount, 0, 1);
    drive.wet.value = amount > 0 ? 1 : 0;
    bus.gain.value = amount > 0 ? 0.45 : 0.8;
  };
  return {
    pluck,
    strum,
    setDrive,
    output: bus,
    dispose: () => {
      pool.forEach((v) => {
        v.p.dispose();
        v.g.dispose();
      });
      [bus, tone, body, drive, cab, verb].forEach((n) => n.dispose());
    },
  };
}

/* ------------------------------------------------------------------ */
/* Polyphonic keys / pad / lead / bass                                */
/* ------------------------------------------------------------------ */
export type PolyKind = 'keys' | 'pad' | 'lead' | 'bass' | 'organ';

export interface Poly {
  play: (midis: number[], dur: number, time?: number, vel?: number) => void;
  output: Tone.Gain;
  dispose: () => void;
}

export function createPoly(kind: PolyKind, out: AudioNode = engine.input): Poly {
  const bus = new Tone.Gain(0.7);
  bus.connect(out);
  const extra: { dispose: () => unknown }[] = [];
  let synth: Tone.PolySynth;
  if (kind === 'keys') {
    synth = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 3,
      modulationIndex: 2.5,
      envelope: { attack: 0.005, decay: 1.4, sustain: 0.25, release: 0.9 },
      modulationEnvelope: { attack: 0.005, decay: 0.4, sustain: 0.1, release: 0.5 },
    });
    synth.volume.value = -12;
    synth.connect(bus);
  } else if (kind === 'pad') {
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth', count: 3, spread: 24 },
      envelope: { attack: 0.35, decay: 0.5, sustain: 0.8, release: 1.4 },
    });
    synth.volume.value = -20;
    const f = new Tone.Filter({ type: 'lowpass', frequency: 1500, Q: 0.7 });
    const ch = new Tone.Chorus(0.6, 3, 0.4).start();
    synth.chain(f, ch, bus);
    extra.push(f, ch);
  } else if (kind === 'lead') {
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'square8' },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.25 },
    });
    synth.volume.value = -18;
    const f = new Tone.Filter({ type: 'lowpass', frequency: 3200, Q: 1 });
    synth.chain(f, bus);
    extra.push(f);
  } else if (kind === 'organ') {
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine4' } as Tone.OmniOscillatorOptions,
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.9, release: 0.1 },
    });
    synth.volume.value = -16;
    synth.connect(bus);
  } else {
    synth = new Tone.PolySynth(Tone.MonoSynth, {
      oscillator: { type: 'sawtooth' },
      filter: { Q: 2, type: 'lowpass', rolloff: -24 },
      envelope: { attack: 0.004, decay: 0.25, sustain: 0.55, release: 0.08 },
      filterEnvelope: { attack: 0.004, decay: 0.18, sustain: 0.25, baseFrequency: 110, octaves: 2.6 },
    });
    synth.volume.value = -10;
    synth.connect(bus);
  }
  synth.maxPolyphony = 24;
  return {
    play: (midis, dur, time = Tone.now(), vel = 0.8) => {
      try {
        synth.triggerAttackRelease(
          midis.map((m) => Tone.Frequency(m, 'midi').toFrequency()),
          dur,
          time,
          vel,
        );
      } catch {
        /* ignore */
      }
    },
    output: bus,
    dispose: () => {
      synth.dispose();
      extra.forEach((n) => n.dispose());
      bus.dispose();
    },
  };
}

/* ------------------------------------------------------------------ */
/* Transport ownership: one music widget drives Tone's Transport      */
/* ------------------------------------------------------------------ */
let owner: { id: symbol; lose: () => void } | null = null;

function haltTransport() {
  const t = Tone.getTransport();
  t.stop();
  t.cancel(0);
  t.loop = false;
  t.swing = 0;
  t.position = 0;
}

/**
 * usePlayback: start(bpm, setup) claims the shared transport (stopping any other music widget),
 * clears it, lets you schedule events, then starts it. Auto-stops on unmount / global stop.
 */
export function usePlayback() {
  const id = useMemo(() => Symbol('music-widget'), []);
  const [playing, setPlaying] = useState(false);
  const stop = useCallback(() => {
    if (owner?.id === id) {
      owner = null;
      haltTransport();
    }
    setPlaying(false);
  }, [id]);
  const start = useCallback(
    (bpm: number, setup: (t: ReturnType<typeof Tone.getTransport>) => void) => {
      if (owner && owner.id !== id) owner.lose();
      owner = { id, lose: () => setPlaying(false) };
      haltTransport();
      const t = Tone.getTransport();
      t.bpm.value = bpm;
      setup(t);
      t.start('+0.06');
      setPlaying(true);
    },
    [id],
  );
  useEffect(() => {
    const off = engine.onStopAll(() => stop());
    return () => {
      off();
      if (owner?.id === id) {
        owner = null;
        haltTransport();
      }
    };
  }, [id, stop]);
  return { playing, start, stop };
}

/**
 * Create an audio resource inside an effect (StrictMode-safe: the dev double mount disposes the first
 * instance and creates a fresh one). Returns null until ready, so render a child only when non-null.
 */
export function useAudioResource<T>(make: () => T, dispose: (t: T) => void): T | null {
  const [v, setV] = useState<T | null>(null);
  useEffect(() => {
    const x = make();
    setV(x);
    return () => {
      dispose(x);
      setV(null);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
}

/** Schedule a UI callback in sync with audio time. */
export const drawAt = (time: number, fn: () => void) => Tone.getDraw().schedule(fn, time);

/* ------------------------------------------------------------------ */
/* MIDI export                                                         */
/* ------------------------------------------------------------------ */
export interface MidiNoteSpec {
  midi: number;
  /** start in beats (quarter notes) */
  beat: number;
  /** length in beats */
  dur: number;
  /** 0..1 */
  vel: number;
}
export interface MidiTrackSpec {
  name: string;
  notes: MidiNoteSpec[];
  drums?: boolean;
  /** GM program number 0-127 */
  program?: number;
}

/** Builds a Type 1 Standard MIDI File (one track per part, drums on channel 10) and downloads it. */
export function exportMidi(filename: string, bpm: number, tracks: MidiTrackSpec[]) {
  const m = new Midi();
  m.header.setTempo(bpm);
  m.header.name = filename.replace(/\.mid$/, '');
  const ppq = m.header.ppq;
  let ch = 0;
  tracks.forEach((tr) => {
    const t = m.addTrack();
    t.name = tr.name;
    if (tr.drums) t.channel = 9;
    else {
      if (ch === 9) ch++;
      t.channel = ch++;
    }
    if (tr.program !== undefined && !tr.drums) t.instrument.number = tr.program;
    tr.notes.forEach((n) =>
      t.addNote({
        midi: clamp(Math.round(n.midi), 0, 127),
        ticks: Math.max(0, Math.round(n.beat * ppq)),
        durationTicks: Math.max(1, Math.round(n.dur * ppq)),
        velocity: clamp(n.vel, 0.01, 1),
      }),
    );
  });
  const bytes = new Uint8Array(m.toArray());
  downloadBlob(new Blob([bytes], { type: 'audio/midi' }), filename);
}

/** Tiny seeded RNG for deterministic "humanize" */
export function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
