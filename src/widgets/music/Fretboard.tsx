import { useEffect, useMemo, useRef, useState } from 'react';
import * as Tone from 'tone';
import { Button, Panel, PowerGate, Segmented, Slider, Toggle } from '@/design-system';
import { createGuitar, drawAt, useAudioResource, type Guitar } from './lib';
import {
  CHORD_DEFS, INTERVAL_LONG, INTERVAL_NAMES, KEY_ROOTS_CHROMATIC, SCALES, TUNINGS, guitarVoicings, intervalColor, makeChord, midiName, pcName, pcOf,
  scaleNotes, usesFlats, type ChordQuality,
} from './theory';
import { ChordDiagram, Insight, Neck, Select, type NeckMark } from './ui';

type View = 'scale' | 'chord' | 'arpeggio';
const FRETS = 17;

function Inner({
  gtr,
  view: v0 = 'scale', root: r0 = 'A', scale: s0 = 'minor pentatonic', chord: c0 = 'm', tuning: t0 = 'standard',
}: { gtr: Guitar; view?: View; root?: string; scale?: string; chord?: string; tuning?: string }) {
  const [view, setView] = useState<View>(v0);
  const [root, setRoot] = useState(r0);
  const [scale, setScale] = useState(SCALES[s0] ? s0 : 'minor pentatonic');
  const [quality, setQuality] = useState<ChordQuality>((CHORD_DEFS[c0 as ChordQuality] ? c0 : 'm') as ChordQuality);
  const [tuningId, setTuningId] = useState(TUNINGS[t0] ? t0 : 'standard');
  const [labels, setLabels] = useState<'notes' | 'intervals'>('intervals');
  const [lefty, setLefty] = useState(false);
  const [boxOn, setBoxOn] = useState(false);
  const [boxFrom, setBoxFrom] = useState(5);
  const [voicingIdx, setVoicingIdx] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const [last, setLast] = useState<{ midi: number; semi: number; inSet: boolean } | null>(null);
  const [hunt, setHunt] = useState<{ pc: number; found: string[]; misses: number; t0: number } | null>(null);
  const [huntDone, setHuntDone] = useState<string | null>(null);

  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const tuning = TUNINGS[tuningId].midis;
  const rootPc = pcOf(root);
  const flats = usesFlats(root);
  const chord = makeChord(rootPc, quality, flats);
  const voicings = useMemo(() => (tuningId === 'standard' ? guitarVoicings(makeChord(rootPc, quality, flats)) : []), [rootPc, quality, flats, tuningId]);
  const voicing = voicings[Math.min(voicingIdx, voicings.length - 1)];
  useEffect(() => setVoicingIdx(0), [root, quality]);

  const setSemis = useMemo(() => {
    if (view === 'scale') return SCALES[scale].steps;
    return CHORD_DEFS[quality].iv.map((i) => i % 12);
  }, [view, scale, quality]);
  const spelled = useMemo(() => {
    const m: Record<number, string> = {};
    if (view === 'scale') scaleNotes(root, scale).forEach((n) => (m[pcOf(n)] = n));
    return m;
  }, [view, root, scale]);

  const marks = useMemo(() => {
    const out: Record<string, NeckMark> = {};
    tuning.forEach((open, s) => {
      for (let f = 0; f <= FRETS; f++) {
        const midi = open + f;
        const semi = (((midi - rootPc) % 12) + 12) % 12;
        const k = `${s}-${f}`;
        if (hunt) {
          if (hunt.found.includes(k)) out[k] = { color: '#5dff9e', label: pcName(midi % 12, flats) };
          continue;
        }
        if (!setSemis.includes(semi)) continue;
        const label = labels === 'notes' ? spelled[midi % 12] ?? pcName(midi % 12, flats) : INTERVAL_NAMES[semi];
        let dim = boxOn && (f < boxFrom || f > boxFrom + 4);
        if (view === 'chord' && voicing) dim = voicing.frets[s] !== f;
        out[k] = { color: intervalColor(semi), label, dim, ring: semi === 0 && view !== 'chord' ? false : undefined };
      }
    });
    return out;
  }, [tuning, rootPc, setSemis, labels, spelled, flats, boxOn, boxFrom, view, voicing, hunt]);

  const doFlash = (k: string) => {
    setFlash(k);
    timers.current.push(window.setTimeout(() => setFlash((x) => (x === k ? null : x)), 220));
  };

  const onFret = (s: number, f: number) => {
    const midi = tuning[s] + f;
    const k = `${s}-${f}`;
    gtr.pluck(midi, Tone.now(), 0.85);
    doFlash(k);
    const semi = (((midi - rootPc) % 12) + 12) % 12;
    setLast({ midi, semi, inSet: setSemis.includes(semi) });
    if (hunt) {
      if (midi % 12 === hunt.pc && f <= 12) {
        if (!hunt.found.includes(k)) {
          const found = [...hunt.found, k];
          const total = tuning.reduce((a, o) => a + Array.from({ length: 13 }, (_, ff) => ff).filter((ff) => (o + ff) % 12 === hunt.pc).length, 0);
          if (found.length >= total) {
            const secs = (performance.now() - hunt.t0) / 1000;
            setHuntDone(`Found all ${total} ${pcName(hunt.pc, flats)}s in ${secs.toFixed(1)} s with ${hunt.misses} miss${hunt.misses === 1 ? '' : 'es'}. ${secs < 20 ? 'Fretboard ninja.' : 'Run it again and beat that time.'}`);
            setHunt(null);
          } else setHunt({ ...hunt, found });
        }
      } else setHunt({ ...hunt, misses: hunt.misses + 1 });
    }
  };

  const playSet = () => {
    const pts: { s: number; f: number; midi: number }[] = [];
    const rootOnLowString = (((rootPc - tuning[0]) % 12) + 12) % 12;
    const lo = boxOn ? boxFrom : rootOnLowString;
    const hi = lo + 4;
    if (view === 'chord' && voicing) {
      const t = Tone.now() + 0.05;
      gtr.strum(voicing.midis, t, 0.9, 'down', 0.03);
      voicing.frets.forEach((f, s) => f !== null && drawAt(t + s * 0.03, () => doFlash(`${s}-${f}`)));
      return;
    }
    tuning.forEach((open, s) => {
      for (let f = lo; f <= Math.min(FRETS, hi); f++) {
        const semi = (((open + f - rootPc) % 12) + 12) % 12;
        if (setSemis.includes(semi)) pts.push({ s, f, midi: open + f });
      }
    });
    const seen = new Set<number>();
    const asc = pts.sort((a, b) => a.midi - b.midi).filter((p) => (seen.has(p.midi) ? false : (seen.add(p.midi), true)));
    const seq = [...asc, ...asc.slice(0, -1).reverse()];
    const t = Tone.now() + 0.05;
    const gap = view === 'arpeggio' ? 0.16 : 0.2;
    seq.forEach((p, i) => {
      gtr.pluck(p.midi, t + i * gap, 0.8);
      drawAt(t + i * gap, () => doFlash(`${p.s}-${p.f}`));
    });
  };

  const startHunt = () => {
    setHuntDone(null);
    setHunt({ pc: Math.floor(Math.random() * 12), found: [], misses: 0, t0: performance.now() });
  };

  const title = view === 'scale' ? `${spelled[rootPc] ?? root} ${SCALES[scale].label}` : `${chord.name} ${view === 'chord' ? 'chord' : 'arpeggio'}`;

  return (
    <Panel title="Fretboard Visualizer" accent="#34d399" right={<span className="font-display text-sm text-amber glow-amber">{title}</span>}>
      <div className="flex flex-wrap items-end gap-3 mb-3">
        <Segmented value={view} onChange={setView} options={[{ value: 'scale', label: 'Scale / Mode' }, { value: 'chord', label: 'Chord shape' }, { value: 'arpeggio', label: 'Arpeggio' }]} />
        <Select label="Root" value={root} onChange={setRoot} options={KEY_ROOTS_CHROMATIC.map((k) => ({ value: k, label: k }))} />
        {view === 'scale' ? (
          <Select label="Scale" value={scale} onChange={setScale} options={Object.entries(SCALES).map(([k, s]) => ({ value: k, label: s.label }))} />
        ) : (
          <Select label="Chord" value={quality} onChange={setQuality} options={Object.entries(CHORD_DEFS).map(([k, c]) => ({ value: k as ChordQuality, label: `${c.label} (${c.suffix || 'maj'})` }))} />
        )}
        <Select label="Tuning" value={tuningId} onChange={setTuningId} options={Object.entries(TUNINGS).map(([k, t]) => ({ value: k, label: t.label }))} />
      </div>

      <Neck tuning={tuning} frets={FRETS} marks={marks} onFret={onFret} leftHanded={lefty} range={boxOn && view !== 'chord' ? [boxFrom, boxFrom + 4] : null} flash={flash} />

      <div className="flex flex-wrap items-center gap-4 mt-3">
        <Segmented size="sm" value={labels} onChange={setLabels} options={[{ value: 'intervals', label: 'Intervals' }, { value: 'notes', label: 'Note names' }]} />
        <Toggle on={lefty} onChange={setLefty} label="Left-handed" />
        {view !== 'chord' && <Toggle on={boxOn} onChange={setBoxOn} label="Position box" color="var(--color-amber)" />}
        {boxOn && view !== 'chord' && <Slider className="min-w-[220px] flex-1" label="Box start" value={boxFrom} min={0} max={12} step={1} onChange={setBoxFrom} format={(v) => `fret ${v}`} />}
        <div className="flex gap-2 ml-auto">
          <Button size="sm" variant="primary" onClick={playSet}>{view === 'chord' ? 'Strum it' : 'Play it'}</Button>
          <Button size="sm" onClick={hunt ? () => setHunt(null) : startHunt} active={!!hunt}>{hunt ? 'Quit hunt' : 'Note hunt game'}</Button>
        </div>
      </div>

      {view === 'chord' && (
        <div className="mt-3 flex flex-wrap gap-2">
          {voicings.length ? (
            voicings.map((v, i) => (
              <button key={i} type="button" onClick={() => setVoicingIdx(i)} className={`rounded-xl border px-2 pt-1 pb-0.5 transition-all ${i === voicingIdx ? 'border-amber bg-amber/10 shadow-[0_0_14px_rgba(255,181,71,.25)]' : 'border-line hover:border-line-2'}`}>
                <ChordDiagram v={v} name={chord.name} active={i === voicingIdx} />
                <div className="text-[10px] text-dim text-center">{v.form}{v.form !== 'open' ? ` · fret ${v.baseFret}` : ''}</div>
              </button>
            ))
          ) : (
            <div className="text-sm text-dim">Chord shapes are drawn for standard tuning. In {TUNINGS[tuningId].label} the glowing dots still show every chord tone.</div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-3">
        {setSemis.map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-[11px]">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: intervalColor(s), boxShadow: `0 0 6px ${intervalColor(s)}` }} />
            <span className="font-mono text-text">{INTERVAL_NAMES[s]}</span>
            <span className="text-faint">{spelled[(rootPc + s) % 12] ?? pcName(rootPc + s, flats)}</span>
          </span>
        ))}
      </div>

      <Insight color="#34d399">
        {hunt ? (
          <>
            <b>Note hunt:</b> click every <b className="text-amber">{pcName(hunt.pc, flats)}</b> between the nut and fret 12 on all six strings. Found {hunt.found.length} · misses {hunt.misses}. Tip: octave shapes (2 strings + 2 frets) find them fast.
          </>
        ) : huntDone ? (
          huntDone
        ) : last ? (
          <>
            You played <b>{midiName(last.midi, flats)}</b>: the {INTERVAL_LONG[last.semi]} of {root}.{' '}
            {last.inSet ? 'It belongs to this set.' : <span className="text-red">Outside the set: that is a "color" or "wrong" note (great as a passing tone, risky to land on).</span>}
          </>
        ) : view === 'scale' ? (
          SCALES[scale].mood
        ) : (
          <>
            {CHORD_DEFS[quality].label}: {CHORD_DEFS[quality].feel} Built from {CHORD_DEFS[quality].iv.map((i) => INTERVAL_NAMES[i % 12]).join(' – ')}.
            {view === 'arpeggio' ? ' An arpeggio is a chord played one note at a time: solo with these tones and you will always sound "inside".' : ''}
          </>
        )}
      </Insight>
    </Panel>
  );
}

type FretProps = { view?: View; root?: string; scale?: string; chord?: string; tuning?: string };
function Ready(props: FretProps) {
  const gtr = useAudioResource(() => createGuitar(), (g) => g.dispose());
  return gtr ? <Inner gtr={gtr} {...props} /> : null;
}

export default function Fretboard(props: { view?: View; root?: string; scale?: string; chord?: string; tuning?: string }) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
