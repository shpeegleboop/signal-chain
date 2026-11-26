import { useEffect, useMemo, useRef, useState } from 'react';
import * as Tone from 'tone';
import { Button, Knob, Panel, PlayButton, PowerGate, Segmented } from '@/design-system';
import { createDrumKit, DRUM_LANES, drawAt, exportMidi, rng, useAudioResource, usePlayback, type DrumKit, type DrumLane, type KitFlavor, type MidiNoteSpec } from './lib';
import { Insight, Select } from './ui';

type Grid = Record<DrumLane, number[]>; // velocity 0..127 per step (0 = off)
type Rat = Record<DrumLane, number[]>; // ratchet count per step (1..3)
type SwingRes = '8' | '16';

interface Preset {
  id: string;
  name: string;
  bpm: number;
  swing: number;
  res: SwingRes;
  kit: KitFlavor;
  about: string;
  rows: Partial<Record<DrumLane, string>>;
}

/** Pattern strings: . off · x 100 · X 127 · o 70 · g 38 (ghost) · 2/3 = 90 with a 2x/3x ratchet roll */
const PRESETS: Preset[] = [
  {
    id: 'rock', name: 'Rock backbeat', bpm: 104, swing: 50, res: '16', kit: 'studio',
    about: 'Kick on 1 and 3 (plus the "and" of 3), snare cracks on 2 and 4: the backbeat. Hats in 8ths with accents on the beat.',
    rows: { kick: 'x.......x.x.....', snare: '....X.......X...', chh: 'x.o.x.o.x.o.x.o.', crash: 'X...............' },
  },
  {
    id: 'halftime', name: 'Half-time', bpm: 140, swing: 50, res: '16', kit: 'studio',
    about: 'Same tempo, but the snare moves to beat 3 only. The song suddenly feels twice as heavy and slow: the classic chorus/breakdown trick.',
    rows: { kick: 'x.........x.....', snare: '........X.....g.', chh: 'x.o.x.o.x.o.x.o.', crash: 'X...............' },
  },
  {
    id: 'house', name: 'Four-on-the-floor', bpm: 124, swing: 54, res: '16', kit: '808',
    about: 'Kick on every quarter note, clap on 2 and 4, open hat on every offbeat "and". House, disco and dance-pop live at 118–128 BPM.',
    rows: { kick: 'x...x...x...x...', clap: '....x.......x...', chh: 'gg.ggg.ggg.ggg.g', ohh: '..x...x...x...x.' },
  },
  {
    id: 'boombap', name: 'Boom bap', bpm: 90, swing: 60, res: '16', kit: 'studio',
    about: 'Lazy, swung 16ths around 85–95 BPM. The kick dances (1, the "a" of 2, the "and" of 3), snare stays on 2 and 4. The swing is the whole vibe.',
    rows: { kick: 'x......x..x.....', snare: '....X.......X..g', chh: 'x.o.x.o.x.ooxgo.', rim: '..............g.' },
  },
  {
    id: 'trap', name: 'Trap', bpm: 140, swing: 50, res: '16', kit: '808',
    about: 'Written at 130–150 BPM but felt in half-time: clap on beat 3. Hats are 8ths broken up by 16th and triplet-ish rolls (the ratchet dots). The long 808 kick doubles as the bass.',
    rows: { kick: 'x......x..x..x..', clap: '........X.......', snare: '........x.......', chh: 'x.x.x.x.x.x.x232', ohh: '.............x..' },
  },
  {
    id: 'dembow', name: 'Reggaeton dembow', bpm: 95, swing: 50, res: '16', kit: '808',
    about: 'Four-on-the-floor kick under the 3+3+2 "boom-ch-boom-chick" snare. The snare lands on the 4th and 7th sixteenth of every half bar.',
    rows: { kick: 'x...x...x...x...', snare: '...x..x....x..x.', chh: 'o.o.o.o.o.o.o.o.' },
  },
  {
    id: 'dnb', name: "Drum 'n' bass", bpm: 174, swing: 50, res: '16', kit: 'studio',
    about: 'The two-step at 170–175 BPM: kick on 1 and the "and" of 3, snare on 2 and 4, ghost notes in between keep it rolling.',
    rows: { kick: 'x.........x.....', snare: '....X..g....X..g', chh: 'x.o.x.o.x.o.x.o.', ohh: '..............x.' },
  },
  {
    id: 'shuffle', name: 'Blues shuffle', bpm: 96, swing: 67, res: '8', kit: 'studio',
    about: '8th-note swing at ~67% turns straight 8ths into a triplet "long-short" shuffle. Ghost snare on the swung "and" of 3 makes it shuffle harder.',
    rows: { kick: 'x.......x.......', snare: '....X.....g.X...', chh: 'x.o.x.o.x.o.x.o.' },
  },
  {
    id: 'punk', name: 'Punk two-beat', bpm: 184, swing: 50, res: '16', kit: 'studio',
    about: 'The skate-punk "oom-pah": kick on the 8th-note downbeats, snare on every offbeat, crash/ride riding quarters. Fast, simple, relentless.',
    rows: { kick: 'x...x...x...x...', snare: '..x...x...x...x.', crash: 'x...x...x...x...' },
  },
  {
    id: 'metal', name: 'Metal double kick', bpm: 160, swing: 50, res: '16', kit: 'studio',
    about: 'Continuous 16th-note double kick (two feet, two pedals), snare on 2 and 4, crash on quarters. Lock palm-muted guitar chugs to the kick.',
    rows: { kick: 'xxxxxxxxxxxxxxxx', snare: '....X.......X...', crash: 'X...x...x...x...' },
  },
  { id: 'empty', name: 'Empty grid', bpm: 100, swing: 50, res: '16', kit: 'studio', about: 'A blank grid. Start with kick on 1, snare on 2 and 4, and build from there.', rows: {} },
];

const CH: Record<string, [number, number]> = { '.': [0, 1], x: [100, 1], X: [127, 1], o: [70, 1], g: [38, 1], '2': [90, 2], '3': [90, 3] };

function build(p: Preset): { grid: Grid; rat: Rat } {
  const grid = {} as Grid, rat = {} as Rat;
  DRUM_LANES.forEach(({ id }) => {
    const s = (p.rows[id] ?? '').padEnd(16, '.');
    grid[id] = [...s].slice(0, 16).map((c) => (CH[c] ?? CH['.'])[0]);
    rat[id] = [...s].slice(0, 16).map((c) => (CH[c] ?? CH['.'])[1]);
  });
  return { grid, rat };
}

/** Position (in 16ths) of step i after swing. sw 0.5 = straight, 0.667 = triplet swing */
function swungPos(i: number, sw: number, res: SwingRes) {
  const unit = res === '8' ? 2 : 1; // swing pairs of 8ths (unit=2 sixteenths) or 16ths
  const pair = unit * 2;
  const base = Math.floor(i / pair) * pair;
  const p = (i - base) / unit; // 0..2 within the pair
  const q = p < 1 ? p * 2 * sw : 2 * sw + (p - 1) * (2 - 2 * sw);
  return base + q * unit;
}

function limbCheck(grid: Grid, rat: Rat, bpm: number) {
  const bad = new Set<number>();
  const msgs: string[] = [];
  const handLanes = DRUM_LANES.filter((l) => l.limb === 'hand').map((l) => l.id);
  for (let i = 0; i < 16; i++) {
    const hands = handLanes.filter((l) => grid[l][i] > 0);
    if (hands.length > 2) {
      bad.add(i);
      msgs.push(`Step ${i + 1}: ${hands.length} hand hits at once (${hands.map((h) => DRUM_LANES.find((d) => d.id === h)!.name).join(' + ')}). Drummers have two hands.`);
    }
    if (grid.chh[i] > 0 && grid.ohh[i] > 0) {
      bad.add(i);
      msgs.push(`Step ${i + 1}: open AND closed hi-hat together. It's one cymbal: it can't be both.`);
    }
    if (grid.snare[i] > 0 && grid.rim[i] > 0) {
      bad.add(i);
      msgs.push(`Step ${i + 1}: snare and side-stick on the same drum at once. Pick one (or call it a rimshot).`);
    }
    const rolling = handLanes.filter((l) => grid[l][i] > 0 && rat[l][i] > 1);
    if (rolling.length && hands.length > 1) {
      bad.add(i);
      msgs.push(`Step ${i + 1}: a roll on ${rolling.join('/')} while the other hand plays too. Rolls take both hands (or a very busy one).`);
    }
  }
  const sixteenthsPerSec = (bpm / 60) * 4;
  let run = 0, maxRun = 0;
  for (let i = 0; i < 32; i++) {
    if (grid.kick[i % 16] > 0) run++;
    else run = 0;
    maxRun = Math.max(maxRun, run);
  }
  if (maxRun >= 3 && sixteenthsPerSec > 7) msgs.push(`Kick: ${Math.min(maxRun, 16)} 16ths in a row at ${bpm} BPM = ${sixteenthsPerSec.toFixed(1)} hits/s. That needs a double pedal (two feet). Fine for metal, impossible on a single pedal.`);
  const hat16 = grid.chh.filter((v) => v > 0).length >= 14;
  if (hat16 && bpm > 132) msgs.push(`One-handed 16th hats above ~130 BPM are brutal. Real drummers switch to two hands, which frees nothing for the snare. Try 8ths.`);
  return { bad, msgs };
}

const VEL_CYCLE = [127, 100, 70, 38];

function Inner({ kit, preset: initialPreset = 'rock', bpm: initialBpm }: { kit: DrumKit; preset?: string; bpm?: number }) {
  const startP = PRESETS.find((p) => p.id === initialPreset) ?? PRESETS[0];
  const [presetId, setPresetId] = useState(startP.id);
  const [{ grid, rat }, setPattern] = useState(() => build(startP));
  const [bpm, setBpm] = useState(initialBpm ?? startP.bpm);
  const [swing, setSwing] = useState(startP.swing);
  const [res, setRes] = useState<SwingRes>(startP.res);
  const [human, setHuman] = useState(0.15);
  const [kitF, setKitF] = useState<KitFlavor>(startP.kit);
  const [lane, setLane] = useState<DrumLane>('chh');
  const [step, setStep] = useState(-1);
  const [mutes, setMutes] = useState<Partial<Record<DrumLane, boolean>>>({});

  useEffect(() => kit.setFlavor(kitF), [kit, kitF]);

  const { playing, start, stop } = usePlayback();
  const live = useRef({ grid, rat, swing, res, human, bpm, mutes });
  live.current = { grid, rat, swing, res, human, bpm, mutes };

  useEffect(() => {
    if (playing) {
      Tone.getTransport().bpm.value = bpm;
    }
  }, [bpm, playing]);
  useEffect(() => {
    if (!playing) setStep(-1);
  }, [playing]);

  const play = () => {
    if (playing) return stop();
    let i = 0;
    const r = rng(1234);
    start(bpm, (t) => {
      t.scheduleRepeat((time) => {
        const L = live.current;
        const s = i % 16;
        i++;
        const s16 = 60 / L.bpm / 4;
        const off = (swungPos(s, L.swing / 100, L.res) - s) * s16;
        DRUM_LANES.forEach(({ id }) => {
          const v = L.grid[id][s];
          if (!v || L.mutes[id]) return;
          const n = L.rat[id][s];
          const jitter = (r() - 0.5) * L.human * (id === 'kick' ? 0.01 : 0.022);
          const vj = 1 + (r() - 0.5) * L.human * 0.35;
          for (let k = 0; k < n; k++) {
            kit.trigger(id, time + off + jitter + (k * s16) / n, (v / 127) * vj * (k ? 0.85 : 1));
          }
        });
        drawAt(time + off, () => setStep(s));
      }, '16n');
    });
  };

  const loadPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id) ?? PRESETS[0];
    setPresetId(p.id);
    setPattern(build(p));
    setBpm(p.bpm);
    setSwing(p.swing);
    setRes(p.res);
    setKitF(p.kit);
  };

  const setCell = (l: DrumLane, i: number, v: number, r?: number) =>
    setPattern((pt) => {
      const g = { ...pt.grid, [l]: pt.grid[l].map((x, j) => (j === i ? v : x)) };
      const ra = r === undefined ? pt.rat : { ...pt.rat, [l]: pt.rat[l].map((x, j) => (j === i ? r : x)) };
      return { grid: g, rat: ra };
    });

  const onPad = (e: React.MouseEvent, l: DrumLane, i: number) => {
    e.preventDefault();
    const v = grid[l][i];
    setLane(l);
    if (e.shiftKey) {
      const idx = VEL_CYCLE.indexOf(v);
      setCell(l, i, v === 0 ? 127 : VEL_CYCLE[(idx + 1) % VEL_CYCLE.length]);
    } else if (e.altKey || e.type === 'contextmenu') {
      if (v === 0) setCell(l, i, 90, 2);
      else setCell(l, i, v, (rat[l][i] % 3) + 1);
    } else {
      setCell(l, i, v ? 0 : 100, 1);
      if (!v && !playing) kit.trigger(l, Tone.now(), 0.8);
    }
  };

  // velocity lane painting
  const velRef = useRef<HTMLDivElement>(null);
  const painting = useRef(false);
  const paint = (e: React.PointerEvent) => {
    const el = velRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * 16);
    if (i < 0 || i > 15) return;
    const v = Math.round(Math.max(1, Math.min(127, (1 - (e.clientY - r.top) / r.height) * 127)));
    if (grid[lane][i] > 0) setCell(lane, i, v);
  };

  const { bad, msgs } = useMemo(() => limbCheck(grid, rat, bpm), [grid, rat, bpm]);
  const preset = PRESETS.find((p) => p.id === presetId)!;
  const laneInfo = DRUM_LANES.find((d) => d.id === lane)!;
  const hits = DRUM_LANES.reduce((a, l) => a + grid[l.id].filter((v) => v > 0).length, 0);
  const laneVels = grid[lane].filter((v) => v > 0);
  const spread = laneVels.length ? Math.max(...laneVels) - Math.min(...laneVels) : 0;

  const exportMid = () => {
    const r = rng(99);
    const notes: MidiNoteSpec[] = [];
    for (let bar = 0; bar < 4; bar++)
      DRUM_LANES.forEach(({ id, gm }) => {
        if (mutes[id]) return;
        grid[id].forEach((v, s) => {
          if (!v) return;
          const n = rat[id][s];
          const pos = swungPos(s, swing / 100, res) / 4; // beats
          for (let k = 0; k < n; k++) {
            const jitter = (r() - 0.5) * human * 0.04;
            notes.push({ midi: gm, beat: Math.max(0, bar * 4 + pos + k / (4 * n) + jitter), dur: 0.125 / n, vel: Math.min(1, (v / 127) * (1 + (r() - 0.5) * human * 0.3)) });
          }
        });
      });
    exportMidi(`signal-path-${presetId}-${bpm}bpm.mid`, bpm, [{ name: `Drums (${preset.name})`, drums: true, notes }]);
  };

  return (
    <Panel title="Beat Lab · 16-Step Drum Machine" accent="#8b5cf6" right={<PlayButton playing={playing} onToggle={play} />}>
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <Select label="Genre preset" value={presetId} onChange={loadPreset} options={PRESETS.map((p) => ({ value: p.id, label: p.name }))} />
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Kit</span>
          <Segmented size="sm" value={kitF} onChange={setKitF} options={[{ value: 'studio', label: 'Studio' }, { value: '808', label: '808' }]} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Swing grid</span>
          <Segmented size="sm" value={res} onChange={setRes} options={[{ value: '8', label: '1/8' }, { value: '16', label: '1/16' }]} />
        </div>
        <div className="flex gap-2 ml-auto">
          <Button size="sm" onClick={() => setPattern(build(PRESETS.find((p) => p.id === 'empty')!))}>Clear</Button>
          <Button size="sm" variant="primary" onClick={exportMid}>Export .mid</Button>
        </div>
      </div>

      <div className="grid grid-cols-[1fr] md:grid-cols-[1fr_auto] gap-4">
        <div className="min-w-0">
          {/* step numbers */}
          <div className="grid gap-[3px] mb-1" style={{ gridTemplateColumns: '52px repeat(16, minmax(0, 1fr))' }}>
            <div />
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} className={`text-center font-mono text-[9px] ${i % 4 === 0 ? 'text-amber' : 'text-faint'} ${bad.has(i) ? '!text-red' : ''}`}>
                {i % 4 === 0 ? i / 4 + 1 : i % 4 === 2 ? '&' : '·'}
              </div>
            ))}
          </div>
          {DRUM_LANES.map((l) => (
            <div key={l.id} className="grid gap-[3px] mb-[3px]" style={{ gridTemplateColumns: '52px repeat(16, minmax(0, 1fr))' }}>
              <button
                type="button"
                onClick={() => setLane(l.id)}
                onDoubleClick={() => setMutes((m) => ({ ...m, [l.id]: !m[l.id] }))}
                title={`GM note ${l.gm} (${l.gmName}). Click: edit velocity lane · double-click: mute`}
                className={`text-left text-[10px] font-bold tracking-wider rounded px-1.5 truncate transition-colors ${lane === l.id ? 'bg-white/10' : ''} ${mutes[l.id] ? 'opacity-35 line-through' : ''}`}
                style={{ color: l.color }}
              >
                {l.short}
              </button>
              {grid[l.id].map((v, i) => {
                const on = v > 0;
                const isNow = i === step;
                const a = v / 127;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`${l.name} step ${i + 1}${on ? ` velocity ${v}` : ''}`}
                    onClick={(e) => onPad(e, l.id, i)}
                    onContextMenu={(e) => onPad(e, l.id, i)}
                    className="relative h-7 md:h-8 rounded-[5px] border transition-all duration-75"
                    style={{
                      borderColor: bad.has(i) && on ? '#ff4d5e' : isNow ? 'rgba(255,255,255,.55)' : on ? l.color : i % 8 < 4 ? '#2b3142' : '#232838',
                      background: on ? `color-mix(in srgb, ${l.color} ${Math.round(25 + a * 70)}%, #06070b)` : isNow ? 'rgba(255,255,255,.07)' : i % 8 < 4 ? '#141824' : '#10131b',
                      boxShadow: on ? `0 0 ${isNow ? 18 : 4 + a * 10}px ${l.color}${isNow ? '' : '88'}` : 'inset 0 1px 2px rgba(0,0,0,.6)',
                      transform: on && isNow ? 'scale(1.08)' : undefined,
                    }}
                  >
                    {on && rat[l.id][i] > 1 && (
                      <span className="absolute inset-x-0 bottom-0.5 flex justify-center gap-[2px]">
                        {Array.from({ length: rat[l.id][i] }, (_, k) => (
                          <span key={k} className="w-1 h-1 rounded-full bg-white/90" />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
          {/* velocity lane */}
          <div className="grid gap-[3px] mt-2" style={{ gridTemplateColumns: '52px 1fr' }}>
            <div className="text-[9px] uppercase tracking-wider text-dim font-semibold leading-tight pt-1">
              VEL
              <br />
              <span style={{ color: laneInfo.color }}>{laneInfo.short}</span>
            </div>
            <div
              ref={velRef}
              className="relative h-16 rounded-md bg-black/60 border border-line grid gap-[3px] px-0 touch-none cursor-ns-resize"
              style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
              onPointerDown={(e) => {
                painting.current = true;
                (e.currentTarget as Element).setPointerCapture(e.pointerId);
                paint(e);
              }}
              onPointerMove={(e) => painting.current && paint(e)}
              onPointerUp={() => (painting.current = false)}
            >
              {grid[lane].map((v, i) => (
                <div key={i} className="relative h-full">
                  {v > 0 && (
                    <div
                      className="absolute bottom-0 inset-x-[2px] rounded-t-sm"
                      style={{ height: `${(v / 127) * 100}%`, background: laneInfo.color, boxShadow: `0 0 8px ${laneInfo.color}`, opacity: 0.85 }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="text-[11px] text-faint mt-2 leading-relaxed">
            Click a pad to toggle · <b className="text-dim">Shift-click</b> cycles velocity (127 / 100 / 70 / 38 ghost) · <b className="text-dim">Right- or Alt-click</b> adds a 2x/3x roll ·
            drag the velocity lane to paint dynamics · double-click a lane name to mute it.
          </div>
        </div>

        <div className="flex md:flex-col flex-wrap gap-3 justify-center md:justify-start">
          <Knob label="Tempo" value={bpm} min={60} max={200} step={1} onChange={setBpm} format={(v) => `${Math.round(v)} BPM`} defaultValue={startP.bpm} size={60} color="#8b5cf6" />
          <Knob label="Swing" value={swing} min={50} max={75} step={1} onChange={setSwing} format={(v) => `${Math.round(v)}%`} defaultValue={50} size={60} color="#22d3ee" />
          <Knob label="Humanize" value={human} min={0} max={1} onChange={setHuman} format={(v) => `${Math.round(v * 100)}%`} defaultValue={0.15} size={60} color="#5dff9e" />
        </div>
      </div>

      <div className={`mt-3 rounded-lg border px-3 py-2 text-sm ${msgs.length ? 'border-red/50 bg-red/5' : 'border-green/40 bg-green/5'}`}>
        <div className={`font-mono text-[10px] uppercase tracking-[0.18em] mb-1 ${msgs.length ? 'text-red' : 'text-green'}`}>
          limb check {msgs.length ? `· ${msgs.length} issue${msgs.length > 1 ? 's' : ''}` : '· a human could play this'}
        </div>
        {msgs.length ? (
          <ul className="space-y-0.5 text-text/90">
            {msgs.slice(0, 4).map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : (
          <div className="text-text/80">Two hands (snare, hats, toms, cymbals), two feet (kick, hi-hat pedal). Every hit here fits on four limbs.</div>
        )}
      </div>

      <Insight color="#8b5cf6">
        <b>{preset.name}:</b> {preset.about}{' '}
        {swing > 52 && <>Swing {swing}% on {res === '8' ? '8ths' : '16ths'}{swing >= 65 ? ' is close to a full triplet feel.' : ' is a subtle push-pull.'} </>}
        {laneVels.length > 1 && (
          <>
            {laneInfo.name} velocity spread: <span className="font-mono">{spread}</span>
            {spread < 10 ? ' (machine-flat: try accents and ghosts).' : spread > 50 ? ' (big dynamics: very human).' : ' (nice, natural variation).'}
          </>
        )}{' '}
        <span className="text-faint">{hits} hits/bar.</span>
      </Insight>
    </Panel>
  );
}

function Ready(props: { preset?: string; bpm?: number }) {
  const kit = useAudioResource(() => createDrumKit(), (k) => k.dispose());
  return kit ? <Inner kit={kit} {...props} /> : null;
}

export default function StepSequencer(props: { preset?: string; bpm?: number }) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
