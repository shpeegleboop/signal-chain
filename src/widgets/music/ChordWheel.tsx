import { useEffect, useMemo, useState } from 'react';
import * as Tone from 'tone';
import { Button, Panel, PowerGate, Segmented, Toggle } from '@/design-system';
import { createGuitar, drawAt, useAudioResource, type Guitar } from './lib';
import { bestVoicing, diatonic, keySignature, makeChord, numeralFunction, pcOf, type ChordInfo } from './theory';
import { ChordDiagram, Insight } from './ui';

const MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
const MIN = ['A', 'E', 'B', 'F#', 'C#', 'G#', 'Eb', 'Bb', 'F', 'C', 'G', 'D'];
const DIM = ['B', 'F#', 'C#', 'G#', 'D#', 'A#', 'F', 'C', 'G', 'D', 'A', 'E'];

const C = 200;
function seg(r0: number, r1: number, i: number) {
  const a0 = ((i * 30 - 15 - 90) * Math.PI) / 180;
  const a1 = ((i * 30 + 15 - 90) * Math.PI) / 180;
  const p = (r: number, a: number) => `${C + r * Math.cos(a)} ${C + r * Math.sin(a)}`;
  return `M ${p(r1, a0)} A ${r1} ${r1} 0 0 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}
const at = (r: number, i: number) => {
  const a = ((i * 30 - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

/** Smallest capo that lets you play this key with friendly open shapes */
function capoTip(rootPc: number, minor: boolean) {
  const friendly = minor ? ['A', 'E', 'D'] : ['C', 'G', 'D', 'A', 'E'];
  for (let c = 0; c <= 7; c++) {
    const shape = friendly.find((f) => (pcOf(f) + c) % 12 === rootPc);
    if (shape) return { capo: c, shape: shape + (minor ? 'm' : '') };
  }
  return null;
}

function Inner({ gtr, root = 'C', minor: m0 = false }: { gtr: Guitar; root?: string; minor?: boolean }) {
  const startIdx = Math.max(0, (m0 ? MIN : MAJ).findIndex((k) => pcOf(k) === pcOf(root)));
  const [k, setK] = useState(startIdx);
  const [minor, setMinor] = useState(m0);
  const [rot, setRot] = useState(-startIdx * 30);
  const [sevenths, setSevenths] = useState(false);
  const [lit, setLit] = useState<string | null>(null);
  const [lastChord, setLastChord] = useState<{ c: ChordInfo; numeral?: string } | null>(null);

  const tonic = minor ? MIN[k] : MAJ[k];
  const tonicPc = pcOf(tonic);
  const chords = useMemo(() => diatonic(tonic, minor, sevenths), [tonic, minor, sevenths]);
  const sig = keySignature(minor ? MIN[k] : MAJ[k], minor);
  const capo = capoTip(tonicPc, minor);

  const select = (i: number, asMinor = minor) => {
    let d = (-i * 30 - rot) % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    setRot(rot + d);
    setK(i);
    setMinor(asMinor);
  };

  const strum = (c: ChordInfo, numeral?: string, id?: string) => {
    const v = bestVoicing(c);
    gtr.strum(v.midis, Tone.now() + 0.02, 0.85, 'down', 0.022);
    setLastChord({ c, numeral });
    if (id) {
      setLit(id);
      drawAt(Tone.now() + 0.5, () => setLit((x) => (x === id ? null : x)));
    }
  };

  // which ring cells are diatonic to the selected key
  const fits = (ring: 'maj' | 'min' | 'dim', i: number) => {
    const d = (i - k + 12) % 12;
    if (ring === 'dim') return d === 0;
    return d === 0 || d === 1 || d === 11;
  };
  const numeralAt = (ring: 'maj' | 'min' | 'dim', i: number) => {
    const d = (i - k + 12) % 12;
    if (!minor) {
      if (ring === 'maj') return d === 0 ? 'I' : d === 1 ? 'V' : d === 11 ? 'IV' : '';
      if (ring === 'min') return d === 0 ? 'vi' : d === 1 ? 'iii' : d === 11 ? 'ii' : '';
      return d === 0 ? 'vii°' : '';
    }
    if (ring === 'maj') return d === 0 ? 'III' : d === 1 ? 'VII' : d === 11 ? 'VI' : '';
    if (ring === 'min') return d === 0 ? 'i' : d === 1 ? 'v' : d === 11 ? 'iv' : '';
    return d === 0 ? 'ii°' : '';
  };

  const cadence = () => {
    const ids = [0, 3, 4, 0];
    const t = Tone.now() + 0.05;
    ids.forEach((d, n) => {
      const c = chords[d].chord;
      gtr.strum(bestVoicing(c).midis, t + n * 0.75, 0.85, 'down', 0.022);
      drawAt(t + n * 0.75, () => setLastChord({ c, numeral: chords[d].numeral }));
    });
  };

  const ring = (kind: 'maj' | 'min' | 'dim', r0: number, r1: number, names: string[]) =>
    names.map((n, i) => {
      const f = fits(kind, i);
      const isTonic = i === k && ((kind === 'maj' && !minor) || (kind === 'min' && minor));
      const id = `${kind}-${i}`;
      const color = kind === 'maj' ? '#ffb547' : kind === 'min' ? '#35e0ff' : '#ff3d8b';
      const [x, y] = at((r0 + r1) / 2, i);
      const label = kind === 'maj' ? n : kind === 'min' ? `${n}m` : `${n}°`;
      const num = numeralAt(kind, i);
      const chord = makeChord(pcOf(n), kind === 'maj' ? 'maj' : kind === 'min' ? 'm' : 'dim', /b/.test(n));
      return (
        <g
          key={id}
          className="cursor-pointer"
          onClick={() => {
            if (kind === 'maj' && !f) select(i, false);
            else if (kind === 'min' && !f) select(i, true);
            strum(chord, num || undefined, id);
          }}
        >
          <path
            d={seg(r0, r1, i)}
            fill={isTonic ? `${color}55` : f ? `${color}22` : '#10131b'}
            stroke={f ? color : '#262c3c'}
            strokeWidth={isTonic ? 2.5 : f ? 1.5 : 1}
            style={{ filter: f || lit === id ? `drop-shadow(0 0 ${lit === id ? 14 : 6}px ${color})` : undefined, transition: 'fill .3s, stroke .3s' }}
          />
          <g style={{ transform: `rotate(${-rot}deg)`, transformOrigin: `${x}px ${y}px`, transition: 'transform .7s cubic-bezier(.2,.8,.2,1)' }}>
            <text x={x} y={y + (num ? -1 : 4)} textAnchor="middle" fontSize={kind === 'maj' ? 15 : kind === 'min' ? 12 : 10} fontWeight={700} fill={f ? '#ece8e1' : '#5d6375'} fontFamily="Space Grotesk, Inter, sans-serif">
              {label}
            </text>
            {num && (
              <text x={x} y={y + 11} textAnchor="middle" fontSize={9} fontWeight={700} fill={color} fontFamily="JetBrains Mono, monospace">
                {num}
              </text>
            )}
          </g>
        </g>
      );
    });

  return (
    <Panel title="Circle of Fifths · Chord Wheel" accent="#ffb547" right={<Segmented size="sm" value={minor ? 'min' : 'maj'} onChange={(v) => setMinor(v === 'min')} options={[{ value: 'maj', label: 'Major key' }, { value: 'min', label: 'Minor key' }]} />}>
      <div className="grid md:grid-cols-[minmax(0,400px)_1fr] gap-5 items-start">
        <div className="mx-auto w-full max-w-[400px]">
          <svg viewBox="0 0 400 400" className="w-full block">
            <defs>
              <radialGradient id="cw-core" cx="50%" cy="45%" r="60%">
                <stop offset="0" stopColor="#1d2230" />
                <stop offset="1" stopColor="#06070b" />
              </radialGradient>
            </defs>
            <circle cx={C} cy={C} r={196} fill="#0b0d13" stroke="#262c3c" />
            <g style={{ transform: `rotate(${rot}deg)`, transformOrigin: '200px 200px', transition: 'transform .7s cubic-bezier(.2,.8,.2,1)' }}>
              {ring('maj', 140, 192, MAJ)}
              {ring('min', 100, 140, MIN)}
              {ring('dim', 70, 100, DIM)}
            </g>
            <circle cx={C} cy={C} r={68} fill="url(#cw-core)" stroke="#343b50" />
            <text x={C} y={C - 14} textAnchor="middle" fontSize={11} fill="#9096a6" letterSpacing={2}>
              KEY OF
            </text>
            <text x={C} y={C + 12} textAnchor="middle" fontSize={26} fontWeight={700} fill="#ffb547" style={{ filter: 'drop-shadow(0 0 6px #ffb547)' }} fontFamily="Space Grotesk, Inter, sans-serif">
              {tonic}
              {minor ? 'm' : ''}
            </text>
            <text x={C} y={C + 32} textAnchor="middle" fontSize={10} fill="#9096a6" fontFamily="JetBrains Mono, monospace">
              {sig.count === 0 ? 'no ♯/♭' : `${sig.count}${sig.kind === 'sharp' ? '♯' : '♭'}`}
            </text>
            <polygon points="200,2 193,14 207,14" fill="#ffb547" />
          </svg>
          <div className="text-center text-[11px] text-faint">Outer: major keys · middle: relative minors · inner: diminished. Click a key to spin.</div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <Toggle on={sevenths} onChange={setSevenths} label="7th chords" />
            <Button size="sm" onClick={cadence}>Play {minor ? 'i–iv–v–i' : 'I–IV–V–I'}</Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {chords.map(({ numeral, chord }, i) => {
              const isLast = lastChord?.c.name === chord.name;
              const col = chord.quality.startsWith('m') && chord.quality !== 'maj7' ? '#35e0ff' : chord.quality === 'dim' || chord.quality === 'm7b5' ? '#ff3d8b' : '#ffb547';
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => strum(chord, numeral)}
                  className={`rounded-xl border px-2 py-2 text-left transition-all ${isLast ? 'bg-white/5' : 'hover:bg-white/[0.03]'}`}
                  style={{ borderColor: isLast ? col : '#262c3c', boxShadow: isLast ? `0 0 16px ${col}55` : undefined }}
                >
                  <div className="font-mono text-xs" style={{ color: col }}>{numeral}</div>
                  <div className="font-display font-semibold text-lg leading-tight">{chord.name.replace('m7b5', 'ø7').replace(/^([A-G][#b]?)dim$/, '$1°')}</div>
                  <div className="text-[10px] text-faint leading-tight">{numeralFunction(numeral.replace(/^(III|VI|VII)/, 'b$1'))}</div>
                </button>
              );
            })}
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mt-3 text-sm">
            <div className="rounded-xl bg-black/50 border border-line p-3">
              <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold mb-1">Key signature</div>
              <div className="font-mono text-amber">{sig.text}</div>
              {sig.notes.length > 0 && <div className="text-xs text-dim mt-0.5">{sig.notes.join(' ')}</div>}
              <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold mt-2 mb-1">{minor ? 'Relative major' : 'Relative minor'}</div>
              <div className="font-mono text-cyan">{minor ? MAJ[k] : `${MIN[k]}m`}</div>
              <div className="text-xs text-dim">Same notes, different home. 3 frets down from the major root.</div>
            </div>
            {lastChord && (
              <div className="rounded-xl bg-black/50 border border-line p-3 flex gap-3 items-center">
                <ChordDiagram v={bestVoicing(lastChord.c)} name={lastChord.c.name} size={1.1} />
                <div className="text-xs text-dim">
                  {lastChord.numeral ? (
                    <>
                      <b className="text-text">{lastChord.numeral}</b> in {tonic}
                      {minor ? 'm' : ''}: {numeralFunction(minor ? lastChord.numeral.replace(/^(III|VI|VII)/, 'b$1') : lastChord.numeral)}.
                    </>
                  ) : (
                    <>Not diatonic to {tonic}{minor ? 'm' : ''}. Outside chords = borrowed color, or a new key.</>
                  )}
                  <div className="mt-1">{bestVoicing(lastChord.c).form} shape</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Insight color="#ffb547">
        Chords that fit {tonic}
        {minor ? ' minor' : ''} sit in a wedge: the key plus its neighbours on both rings.{' '}
        {capo && capo.capo > 0 ? (
          <>
            Guitar hack: <b>capo {capo.capo}</b> and play {capo.shape}-family open shapes to sound in {tonic}
            {minor ? 'm' : ''}.
          </>
        ) : (
          <>
            {tonic}
            {minor ? 'm' : ''} is already open-chord friendly on guitar: no capo needed.
          </>
        )}{' '}
        Each step clockwise adds a sharp (or removes a flat), and neighbouring keys share 6 of their 7 notes.
      </Insight>
    </Panel>
  );
}

function Ready(props: { root?: string; minor?: boolean }) {
  const gtr = useAudioResource(() => createGuitar(), (g) => g.dispose());
  return gtr ? <Inner gtr={gtr} {...props} /> : null;
}

export default function ChordWheel(props: { root?: string; minor?: boolean }) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
