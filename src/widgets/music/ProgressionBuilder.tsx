import { useEffect, useRef, useState } from 'react';
import * as Tone from 'tone';
import { Button, Knob, Panel, PlayButton, PowerGate, Segmented, Toggle } from '@/design-system';
import { drawAt, exportMidi, usePlayback } from './lib';
import { barEvents, bandTracks, STYLE_INFO, type BandStyle } from './band';
import { playBar, useBand, type Band } from './useBand';
import { KEY_ROOTS_CHROMATIC, NUMERAL_PALETTE, PROGRESSIONS, bestVoicing, numeralFunction, parseRoman, pcOf, progById, usesFlats, type ChordInfo } from './theory';
import { ChordDiagram, Insight, Select } from './ui';

type Slot = string | null;
const GROUP_COLOR = { diatonic: '#ffb547', borrowed: '#9b6bff', color: '#35e0ff' } as const;
const colorFor = (rn: string) => NUMERAL_PALETTE.find((p) => p.rn === rn) ? GROUP_COLOR[NUMERAL_PALETTE.find((p) => p.rn === rn)!.group] : rn.includes('/') ? '#35e0ff' : /^b|^i$|^iv$/.test(rn) ? '#9b6bff' : '#ffb547';

function analyse(slots: Slot[], chords: (ChordInfo | null)[]) {
  const filled = slots.filter(Boolean) as string[];
  if (!filled.length) return 'Drag Roman-numeral blocks into the slots (or click a block to drop it into the next empty slot).';
  const notes: string[] = [];
  const n = slots.length;
  for (let i = 0; i < n; i++) {
    const a = slots[i], b = slots[(i + 1) % n];
    if (!a || !b) continue;
    const ra = a.replace(/(maj7|7|sus4|add9)$/, ''), rb = b.replace(/(maj7|7|sus4|add9)$/, '');
    if (ra === 'V' && (rb === 'I' || rb === 'i')) notes.push(`${a}→${b} (slots ${i + 1}→${((i + 1) % n) + 1}) is an authentic cadence: the strongest "home" pull in music.`);
    else if (ra === 'IV' && rb === 'I') notes.push(`${a}→${b} is a plagal "amen" cadence: gentle, churchy resolution.`);
    else if (ra === 'V' && rb === 'vi') notes.push(`${a}→${b} is a deceptive cadence: the ear expects I and gets heartbreak.`);
    else if (a.includes('/')) {
      const target = a.split('/')[1];
      if (rb === target) notes.push(`${a} resolves to ${b} exactly as a secondary dominant should.`);
      else notes.push(`${a} wants to resolve to ${target}, but goes to ${b}: a surprise.`);
    }
  }
  const borrowed = filled.filter((r) => /^b|^iv$|^i$/.test(r));
  if (borrowed.length && !filled.includes('i')) notes.push(`Borrowed color: ${[...new Set(borrowed)].join(', ')} come${borrowed.length === 1 ? 's' : ''} from the parallel minor/Mixolydian.`);
  const last = slots[n - 1];
  if (last && /^V/.test(last)) notes.push('Ending on V is a half cadence: it leaves the loop hanging, so it begs to repeat.');
  const distinct = new Set(chords.filter(Boolean).map((c) => c!.name)).size;
  notes.push(`${distinct} distinct chord${distinct === 1 ? '' : 's'}.`);
  return notes.slice(0, 3).join(' ');
}

function Inner({ band, root: r0 = 'G', preset = 'axis', bpm: b0, style: s0 = 'strum' }: { band: Band; root?: string; preset?: string; bpm?: number; style?: BandStyle }) {
  const p0 = progById(preset) ?? PROGRESSIONS[0];
  const [root, setRoot] = useState(r0);
  const [style, setStyle] = useState<BandStyle>(['strum', 'pad', 'piano'].includes(s0) ? s0 : 'strum');
  const [bpm, setBpm] = useState(b0 ?? STYLE_INFO[style].bpm);
  const [presetId, setPresetId] = useState(p0.id);
  const [slots, setSlots] = useState<Slot[]>(() => {
    const n = p0.numerals.length;
    const size = n <= 4 ? 4 : n <= 6 ? 6 : n <= 8 ? 8 : 12;
    return Array.from({ length: size }, (_, i) => p0.numerals[i] ?? null);
  });
  const [sel, setSel] = useState<number | null>(null);
  const [bar, setBar] = useState(-1);
  const [drums, setDrums] = useState(true);
  const [bassOn, setBassOn] = useState(true);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const { playing, start, stop } = usePlayback();

  const tonicPc = pcOf(root);
  const flats = usesFlats(root);
  const chords = slots.map((s) => (s ? parseRoman(s, root) : null));
  const live = useRef({ chords, style, drums, bassOn, bpm });
  live.current = { chords, style, drums, bassOn, bpm };
  useEffect(() => {
    if (playing) Tone.getTransport().bpm.value = bpm;
    else setBar(-1);
  }, [bpm, playing]);
  useEffect(() => band.gtr.setDrive(0), [band]);

  const play = () => {
    if (playing) return stop();
    let i = 0;
    start(bpm, (t) =>
      t.scheduleRepeat((time) => {
        const L = live.current;
        const n = L.chords.length;
        const b = i++ % n;
        const c = L.chords[b];
        const spb = 60 / L.bpm;
        if (c) {
          const next = L.chords.slice(b + 1).concat(L.chords).find(Boolean) ?? c;
          playBar(band, barEvents(c, next, L.style, b, n), time, spb, L.style, { drums: !L.drums, bass: !L.bassOn });
        } else if (L.drums) {
          // empty slot: drums keep the groove going
          const ev = barEvents(parseRoman('I', 0)!, parseRoman('I', 0)!, L.style, b, n);
          playBar(band, ev, time, spb, L.style, { bass: true, comp: true });
        }
        drawAt(time, () => setBar(b));
      }, '1m'),
    );
  };

  const loadPreset = (id: string) => {
    const p = progById(id);
    if (!p) return;
    setPresetId(id);
    const n = p.numerals.length;
    const size = n <= 4 ? 4 : n <= 6 ? 6 : n <= 8 ? 8 : 12;
    setSlots(Array.from({ length: size }, (_, i) => p.numerals[i] ?? null));
  };
  const resize = (n: number) => setSlots((s) => Array.from({ length: n }, (_, i) => s[i] ?? null));
  const put = (i: number, rn: string | null) => {
    setSlots((s) => s.map((x, k) => (k === i ? rn : x)));
    setPresetId('custom');
  };
  const audition = (rn: string) => {
    const c = parseRoman(rn, root);
    if (c) band.gtr.strum(bestVoicing(c).midis, Tone.now() + 0.02, 0.8, 'down', 0.02);
  };
  const clickBlock = (rn: string) => {
    audition(rn);
    const target = sel ?? slots.findIndex((s) => !s);
    if (target >= 0) {
      put(target, rn);
      setSel(sel !== null && sel < slots.length - 1 ? sel + 1 : null);
    }
  };

  const exportMid = () => {
    const filled = chords.filter(Boolean) as ChordInfo[];
    if (!filled.length) return;
    exportMidi(`progression-${root}-${presetId}-${bpm}bpm.mid`, bpm, bandTracks(filled, style, 2));
  };

  const preset0 = progById(presetId);

  return (
    <Panel title="Progression Builder" accent="#9b6bff" right={<PlayButton playing={playing} onToggle={play} />}>
      <div className="flex flex-wrap items-end gap-3 mb-3">
        <Select label="Famous progressions" value={presetId} onChange={loadPreset} options={[...(presetId === 'custom' ? [{ value: 'custom', label: 'Your progression' }] : []), ...PROGRESSIONS.map((p) => ({ value: p.id, label: p.name }))]} />
        <Select label="Key" value={root} onChange={setRoot} options={KEY_ROOTS_CHROMATIC.map((k) => ({ value: k, label: k }))} />
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Sound</span>
          <Segmented size="sm" value={style} onChange={setStyle} options={[{ value: 'strum', label: 'Strummed' }, { value: 'pad', label: 'Pads' }, { value: 'piano', label: 'Piano' }]} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Bars</span>
          <Segmented size="sm" value={String(slots.length)} onChange={(v) => resize(Number(v))} options={['4', '6', '8', '12'].map((v) => ({ value: v, label: v }))} />
        </div>
        <Knob label="Tempo" value={bpm} min={50} max={180} step={1} onChange={setBpm} format={(v) => `${Math.round(v)} BPM`} size={56} color="#9b6bff" defaultValue={96} />
      </div>

      {/* palette */}
      <div className="rounded-xl bg-black/50 border border-line p-2.5 mb-3">
        <div className="flex flex-wrap gap-1.5">
          {NUMERAL_PALETTE.map(({ rn, group }) => {
            const c = parseRoman(rn, root);
            return (
              <button
                key={rn}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', rn);
                  setDragFrom(null);
                }}
                onClick={() => clickBlock(rn)}
                title={`${rn} = ${c?.name} · ${numeralFunction(rn)}`}
                className="rounded-lg border px-2.5 py-1 text-left cursor-grab active:cursor-grabbing transition-all hover:-translate-y-0.5"
                style={{ borderColor: `${GROUP_COLOR[group]}88`, background: `${GROUP_COLOR[group]}14`, boxShadow: `0 0 10px ${GROUP_COLOR[group]}22` }}
              >
                <div className="font-mono text-[13px] font-bold leading-none" style={{ color: GROUP_COLOR[group] }}>{rn}</div>
                <div className="text-[10px] text-dim leading-tight mt-0.5">{c?.name}</div>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3 mt-2 text-[10px] uppercase tracking-wider font-semibold">
          <span style={{ color: GROUP_COLOR.diatonic }}>● diatonic</span>
          <span style={{ color: GROUP_COLOR.borrowed }}>● borrowed (modal mixture)</span>
          <span style={{ color: GROUP_COLOR.color }}>● 7ths, sus & secondary dominants</span>
        </div>
      </div>

      {/* slots */}
      <div className={`grid gap-2 ${slots.length > 8 ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6' : slots.length > 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {slots.map((rn, i) => {
          const c = chords[i];
          const now = i === bar;
          const col = rn ? colorFor(rn) : '#343b50';
          return (
            <div
              key={i}
              role="button"
              tabIndex={0}
              draggable={!!rn}
              onDragStart={(e) => {
                if (!rn) return;
                e.dataTransfer.setData('text/plain', rn);
                setDragFrom(i);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const v = e.dataTransfer.getData('text/plain');
                if (!v) return;
                if (dragFrom !== null && dragFrom !== i) {
                  setSlots((s) => s.map((x, k) => (k === i ? s[dragFrom] : k === dragFrom ? s[i] : x)));
                  setPresetId('custom');
                } else put(i, v);
                setDragFrom(null);
              }}
              onClick={() => {
                if (rn) audition(rn);
                setSel(sel === i ? null : i);
              }}
              className="relative rounded-xl border-2 p-2 min-h-[132px] flex flex-col items-center transition-all select-none"
              style={{
                borderColor: now ? '#fff' : sel === i ? '#ffb547' : rn ? `${col}aa` : '#262c3c',
                borderStyle: rn ? 'solid' : 'dashed',
                background: now ? `${col}30` : rn ? `${col}10` : 'transparent',
                boxShadow: now ? `0 0 26px ${col}` : rn ? `0 0 10px ${col}22` : undefined,
                transform: now ? 'translateY(-2px)' : undefined,
              }}
            >
              <div className="absolute left-2 top-1 font-mono text-[9px] text-faint">{i + 1}</div>
              {rn && (
                <button
                  type="button"
                  aria-label="Clear slot"
                  onClick={(e) => {
                    e.stopPropagation();
                    put(i, null);
                  }}
                  className="absolute right-1.5 top-0.5 text-faint hover:text-red text-sm"
                >
                  ×
                </button>
              )}
              {rn && c ? (
                <>
                  <div className="font-mono font-bold text-lg leading-none mt-1" style={{ color: col }}>{rn}</div>
                  <ChordDiagram v={bestVoicing(c)} name={c.name} size={0.9} active={now} color={col} />
                </>
              ) : (
                <div className="m-auto text-[11px] text-faint text-center">{sel === i ? 'selected: click a block' : 'drop a chord'}</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 mt-3">
        <Toggle on={drums} onChange={setDrums} label="Drums" />
        <Toggle on={bassOn} onChange={setBassOn} label="Bass" color="var(--color-cyan)" />
        <div className="flex gap-2 ml-auto">
          <Button size="sm" onClick={() => setSlots((s) => s.map(() => null))}>Clear</Button>
          <Button size="sm" variant="primary" onClick={exportMid}>Export .mid (chords + bass + drums)</Button>
        </div>
      </div>

      <Insight color="#9b6bff">
        {preset0 && presetId !== 'custom' ? (
          <>
            <b>{preset0.name.split('  ')[0]}:</b> {preset0.about}
            {preset0.alt ? <> In minor-key notation: <span className="font-mono">{preset0.alt}</span>.</> : null}{' '}
          </>
        ) : null}
        In {root}: <span className="font-mono text-text">{chords.map((c) => c?.name ?? '–').join('  ')}</span>. {analyse(slots, chords)}
      </Insight>
    </Panel>
  );
}

type Props = { root?: string; preset?: string; bpm?: number; style?: BandStyle };
function Ready(props: Props) {
  const band = useBand();
  return band ? <Inner band={band} {...props} /> : null;
}

export default function ProgressionBuilder(props: Props) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
