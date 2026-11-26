import { useEffect, useMemo, useRef, useState } from 'react';
import * as Tone from 'tone';
import { Button, Knob, Panel, PlayButton, PowerGate, Segmented, Toggle } from '@/design-system';
import { drawAt, exportMidi, usePlayback } from './lib';
import { barEvents, bandTracks, STYLE_INFO, type BandStyle } from './band';
import { playBar, useBand, type Band } from './useBand';
import { INTERVAL_NAMES, KEY_ROOTS_CHROMATIC, PROGRESSIONS, SCALES, STD, intervalColor, parseRoman, pcName, pcOf, progById, scaleNotes, usesFlats } from './theory';
import { Insight, Neck, Select, type NeckMark } from './ui';

type Mode = 'major' | 'minor' | 'dorian' | 'mixolydian' | 'blues';
const MODES: Record<Mode, { label: string; presets: string[]; scales: string[]; tip: string }> = {
  major: { label: 'Major', presets: ['axis', 'doowop', 'rock145', 'sensitive', 'borrowed', 'secondary', 'jazz251'], scales: ['major pentatonic', 'major'], tip: 'Major pentatonic is the safe, sweet choice. Add the 4th and 7th for the full major scale.' },
  minor: { label: 'Minor (Aeolian)', presets: ['epic', 'andalusian', 'minor145'], scales: ['minor pentatonic', 'minor'], tip: 'Minor pentatonic box 1 is home. Over a major V chord, the raised 7th (harmonic minor) nails the tension.' },
  dorian: { label: 'Dorian', presets: ['dorian'], scales: ['dorian', 'minor pentatonic'], tip: 'Minor pentatonic plus the natural 6th: that one note IS the Dorian sound. Lean on it over the IV chord.' },
  mixolydian: { label: 'Mixolydian', presets: ['mixo'], scales: ['mixolydian', 'major pentatonic'], tip: 'Major pentatonic plus the b7. Classic rock solos live here.' },
  blues: { label: 'Blues', presets: ['blues12', 'quickchange'], scales: ['blues', 'minor pentatonic', 'major pentatonic'], tip: 'Minor pentatonic/blues scale over the whole form; switch to major pentatonic over the I chord for that sweet BB King sound.' },
};
const STYLES: BandStyle[] = ['rock', 'blues', 'funk', 'ballad', 'metal', 'indie'];

function Inner({ band, root: r0 = 'A', mode: m0 = 'minor', preset, bpm: b0, style: s0 = 'rock' }: { band: Band; root?: string; mode?: Mode; preset?: string; bpm?: number; style?: BandStyle }) {
  const [root, setRoot] = useState(r0);
  const [mode, setMode] = useState<Mode>(MODES[m0] ? m0 : 'minor');
  const [presetId, setPresetId] = useState(preset && progById(preset) ? preset : MODES[MODES[m0] ? m0 : 'minor'].presets[0]);
  const [style, setStyle] = useState<BandStyle>(STYLES.includes(s0) ? s0 : 'rock');
  const [bpm, setBpm] = useState(b0 ?? STYLE_INFO[style].bpm);
  const [bpc, setBpc] = useState<1 | 2>(1);
  const [scaleId, setScaleId] = useState(MODES[mode].scales[0]);
  const [mute, setMute] = useState({ drums: false, bass: false, comp: false });
  const [pos, setPos] = useState({ chord: 0, beat: -1, bar: 0 });
  const { playing, start, stop } = usePlayback();

  const prog = progById(presetId) ?? PROGRESSIONS[0];
  const tonicPc = pcOf(root);
  const flats = usesFlats(root);
  const chords = useMemo(() => prog.numerals.map((n) => parseRoman(n, root)!), [prog, root]);
  const live = useRef({ chords, style, bpm, bpc, mute });
  live.current = { chords, style, bpm, bpc, mute };

  useEffect(() => {
    if (!MODES[mode].scales.includes(scaleId)) setScaleId(MODES[mode].scales[0]);
    if (!MODES[mode].presets.includes(presetId)) setPresetId(MODES[mode].presets[0]);
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => band.gtr.setDrive(STYLE_INFO[style].drive), [band, style]);
  useEffect(() => {
    if (playing) Tone.getTransport().bpm.value = bpm;
    else setPos({ chord: 0, beat: -1, bar: 0 });
  }, [bpm, playing]);

  const play = () => {
    if (playing) return stop();
    let beat = 0;
    start(bpm, (t) =>
      t.scheduleRepeat((time) => {
        const L = live.current;
        const n = L.chords.length;
        const barN = Math.floor(beat / 4);
        const ci = Math.floor(barN / L.bpc) % n;
        if (beat % 4 === 0) {
          const nextIdx = Math.floor((barN + 1) / L.bpc) % n;
          const next = L.chords[nextIdx];
          playBar(band, barEvents(L.chords[ci], next, L.style, barN % (n * L.bpc), n * L.bpc), time, 60 / L.bpm, L.style, L.mute);
        }
        const b = beat % 4;
        drawAt(time, () => setPos({ chord: ci, beat: b, bar: barN }));
        beat++;
      }, '4n'),
    );
  };

  const cur = chords[pos.chord] ?? chords[0];
  const next = chords[(pos.chord + 1) % chords.length];
  const notes = scaleNotes(root, scaleId);
  const scaleSemis = SCALES[scaleId].steps;

  const marks = useMemo(() => {
    const out: Record<string, NeckMark> = {};
    const chordPcs = cur.iv.map((i) => (cur.rootPc + i) % 12);
    STD.forEach((open, s) => {
      for (let f = 0; f <= 15; f++) {
        const pc = (open + f) % 12;
        const semi = (pc - tonicPc + 12) % 12;
        if (!scaleSemis.includes(semi)) continue;
        const isChordTone = chordPcs.includes(pc);
        out[`${s}-${f}`] = { color: isChordTone ? intervalColor((pc - cur.rootPc + 12) % 12) : '#5d6375', label: INTERVAL_NAMES[semi], dim: !isChordTone };
      }
    });
    return out;
  }, [cur, tonicPc, scaleSemis]);

  const exportMid = () => exportMidi(`backing-${root}-${presetId}-${style}-${bpm}bpm.mid`, bpm, bandTracks(bpc === 2 ? chords.flatMap((c) => [c, c]) : chords, style, 4));

  return (
    <Panel title="Jam Room · Backing Track Generator" accent="#5dff9e" right={<PlayButton playing={playing} onToggle={play} label={playing ? 'Stop' : 'Jam'} />}>
      <div className="flex flex-wrap items-end gap-3 mb-3">
        <Select label="Key" value={root} onChange={setRoot} options={KEY_ROOTS_CHROMATIC.map((k) => ({ value: k, label: k }))} />
        <Select label="Mode" value={mode} onChange={setMode} options={(Object.keys(MODES) as Mode[]).map((m) => ({ value: m, label: MODES[m].label }))} />
        <Select
          label="Progression"
          value={presetId}
          onChange={setPresetId}
          options={[...new Set([...MODES[mode].presets, presetId])].map((id) => ({ value: id, label: progById(id)?.name ?? id }))}
        />
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Bars per chord</span>
          <Segmented size="sm" value={String(bpc)} onChange={(v) => setBpc(v === '2' ? 2 : 1)} options={[{ value: '1', label: '1' }, { value: '2', label: '2' }]} />
        </div>
        <Knob label="Tempo" value={bpm} min={50} max={200} step={1} onChange={setBpm} format={(v) => `${Math.round(v)} BPM`} size={56} color="#5dff9e" defaultValue={STYLE_INFO[style].bpm} />
      </div>
      <div className="mb-4">
        <Segmented
          value={style}
          onChange={(s) => {
            setStyle(s);
            setBpm(STYLE_INFO[s].bpm);
          }}
          options={STYLES.map((s) => ({ value: s, label: STYLE_INFO[s].label }))}
        />
      </div>

      <div className="grid md:grid-cols-[1.1fr_1fr] gap-4 items-stretch">
        <div className="rounded-2xl bg-black/70 border border-line p-4 flex flex-col items-center justify-center scanlines relative overflow-hidden min-h-[190px]">
          <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(260px 140px at 50% 45%, ${intervalColor((cur.rootPc - tonicPc + 12) % 12)}22, transparent 70%)` }} />
          <div className="text-[10px] uppercase tracking-[0.2em] text-dim font-semibold">Now playing · {prog.numerals[pos.chord] ?? prog.numerals[0]}</div>
          <div
            key={`${pos.chord}-${pos.bar}`}
            className="font-display font-bold text-6xl md:text-7xl leading-none my-2 rise-in"
            style={{ color: '#ece8e1', textShadow: `0 0 18px ${intervalColor((cur.rootPc - tonicPc + 12) % 12)}, 0 0 40px ${intervalColor((cur.rootPc - tonicPc + 12) % 12)}66` }}
          >
            {cur.name}
          </div>
          <div className="flex gap-2 my-2">
            {[0, 1, 2, 3].map((b) => (
              <span key={b} className="w-3 h-3 rounded-full transition-all" style={{ background: pos.beat === b ? (b === 0 ? '#ffb547' : '#5dff9e') : '#232838', boxShadow: pos.beat === b ? `0 0 12px ${b === 0 ? '#ffb547' : '#5dff9e'}` : undefined }} />
            ))}
          </div>
          <div className="text-sm text-dim">
            next: <span className="font-display font-semibold text-text">{next.name}</span>
          </div>
        </div>
        <div className="rounded-2xl bg-black/50 border border-line p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Solo with</div>
            <Segmented size="sm" value={scaleId} onChange={setScaleId} options={MODES[mode].scales.map((s) => ({ value: s, label: SCALES[s].label.replace(' (Aeolian)', '').replace(' (Ionian)', '') }))} />
          </div>
          <div className="font-display text-xl text-green glow-green mb-2">
            {root} {SCALES[scaleId].label}
          </div>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {notes.map((n, i) => {
              const semi = scaleSemis[i];
              const inChord = cur.iv.some((iv) => (cur.rootPc + iv) % 12 === pcOf(n));
              return (
                <span key={n} className="rounded-md border px-2 py-0.5 font-mono text-sm" style={{ borderColor: inChord ? intervalColor((pcOf(n) - cur.rootPc + 12) % 12) : '#343b50', color: inChord ? '#ece8e1' : '#9096a6', boxShadow: inChord ? `0 0 10px ${intervalColor((pcOf(n) - cur.rootPc + 12) % 12)}55` : undefined }}>
                  {n}
                  <span className="text-[9px] ml-1 opacity-70">{INTERVAL_NAMES[semi]}</span>
                </span>
              );
            })}
          </div>
          <div className="text-xs text-dim leading-relaxed">{MODES[mode].tip}</div>
        </div>
      </div>

      <div className="mt-3">
        <Neck tuning={STD} frets={15} marks={marks} height={150} minWidth={560} />
        <div className="text-[11px] text-faint mt-1">Whole scale shown dimmed; the bright dots are the notes of <b className="text-dim">{cur.name}</b> right now. Land phrase endings on bright dots and you will always sound intentional.</div>
      </div>

      <div className="flex flex-wrap items-center gap-4 mt-3">
        <Toggle on={!mute.drums} onChange={(v) => setMute((m) => ({ ...m, drums: !v }))} label="Drums" />
        <Toggle on={!mute.bass} onChange={(v) => setMute((m) => ({ ...m, bass: !v }))} label="Bass" color="var(--color-cyan)" />
        <Toggle on={!mute.comp} onChange={(v) => setMute((m) => ({ ...m, comp: !v }))} label="Rhythm guitar" color="var(--color-amber)" />
        <Button size="sm" className="ml-auto" variant="primary" onClick={exportMid}>Export .mid</Button>
      </div>

      <Insight color="#5dff9e">
        <b>{STYLE_INFO[style].label}:</b> {STYLE_INFO[style].about} {prog.about}{' '}
        {mute.comp ? 'Rhythm guitar muted: now YOU are the rhythm section. Play the chords along with the bass.' : `Chords: ${chords.map((c) => c.name).join(' – ')}.`}{' '}
        <span className="text-faint">Tonic {pcName(tonicPc, flats)}.</span>
      </Insight>
    </Panel>
  );
}

type Props = { root?: string; mode?: Mode; preset?: string; bpm?: number; style?: BandStyle };
function Ready(props: Props) {
  const band = useBand();
  return band ? <Inner band={band} {...props} /> : null;
}

export default function BackingTrack(props: Props) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
