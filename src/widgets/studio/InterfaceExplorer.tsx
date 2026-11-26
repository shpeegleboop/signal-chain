import { useMemo, useState } from 'react';
import { Panel, Segmented, Button, Slider, Readout } from '@/design-system';
import { Insight, Label, Chip } from './lib';

type Side = 'front' | 'back';
type HotId =
  | 'in1' | 'in2' | 'gain1' | 'gain2' | 'inst1' | 'inst2' | 'p48' | 'direct' | 'monitor' | 'phones' | 'phonesvol'
  | 'usb' | 'outL' | 'outR' | 'lock';

interface Hot {
  id: HotId;
  side: Side;
  x: number;
  y: number;
  r: number;
  title: string;
  body: string;
  tip?: string;
}

const HOTS: Hot[] = [
  { id: 'in1', side: 'front', x: 92, y: 122, r: 40, title: 'Input 1: combo jack (XLR + 1/4")',
    body: 'One hole, two connectors. The outer 3-pin socket takes an XLR mic cable (balanced, mic level). The center hole takes a 1/4" jack: a TS guitar cable (instrument level, with INST on) or a TRS line-level cable from a synth or pedal.',
    tip: 'Mic in the XLR part, guitar in the middle. Same input, different jobs.' },
  { id: 'in2', side: 'front', x: 196, y: 122, r: 40, title: 'Input 2: combo jack (XLR + 1/4")',
    body: 'Identical to Input 1. On a 2-in interface you can record a vocal mic on 1 and a DI guitar on 2 at the same time, each to its own DAW track.',
    tip: 'Guitar + vocal at once is exactly why 2 inputs is the sweet spot for you.' },
  { id: 'gain1', side: 'front', x: 300, y: 98, r: 32, title: 'Gain 1 with halo meter',
    body: 'The preamp gain: how much the tiny mic or guitar signal is amplified before the converter. The ring of light around it is a level meter: green is healthy, amber is getting hot, red means you are clipping the converter. Set gain while performing at your LOUDEST.',
    tip: 'Aim for peaks around -12 to -6 dBFS. On the halo: mostly green, the occasional amber flash, never red.' },
  { id: 'gain2', side: 'front', x: 394, y: 98, r: 32, title: 'Gain 2 with halo meter',
    body: 'Same as Gain 1, for Input 2. Dynamic mics (SM57, SM7B, podcast dynamics) need a lot of gain, often 50-60 dB. Condensers need far less. A guitar DI usually needs a moderate amount.',
    tip: 'If you max this out and it is still quiet, your mic needs more gain than this preamp has. That is the SM7B problem.' },
  { id: 'inst1', side: 'front', x: 300, y: 178, r: 20, title: 'INST / Hi-Z switch (Input 1)',
    body: 'Switches the 1/4" input to high impedance (around 1 MΩ). Passive guitar pickups need a high-impedance load; plug into a low-impedance line input and you lose highs and level: thin, dull, quiet guitar.',
    tip: 'Guitar straight in? INST on. Synth or pedal with a line out? INST off.' },
  { id: 'inst2', side: 'front', x: 394, y: 178, r: 20, title: 'INST / Hi-Z switch (Input 2)',
    body: 'Same as INST 1, for Input 2. On many interfaces only certain inputs have Hi-Z: check which before you buy.',
  },
  { id: 'p48', side: 'front', x: 486, y: 98, r: 22, title: '+48V phantom power',
    body: 'Sends 48 volts up the XLR cable to power condenser mics (and active DIs, inline boosters like Cloudlifter/FetHead). Dynamic mics ignore it. On budget interfaces it is often one switch for both inputs.',
    tip: 'Turn 48V on/off with the monitors muted (it thumps). Be careful with vintage ribbon mics: a miswired cable plus phantom can damage the ribbon.' },
  { id: 'direct', side: 'front', x: 486, y: 178, r: 22, title: 'Direct monitor',
    body: 'Routes the inputs straight to your headphones inside the interface, before the computer. Zero-latency monitoring. The catch: you hear the dry signal, not your DAW plugins, and if the DAW is also monitoring the track you hear a doubled, flangey echo.',
    tip: 'Direct monitor ON = turn track monitoring OFF in the DAW (or vice versa).' },
  { id: 'monitor', side: 'front', x: 606, y: 122, r: 50, title: 'Monitor (main) level',
    body: 'The big knob controls the level of the rear line outputs that feed your studio monitors. It is a volume control only: it does not change what gets recorded.',
    tip: 'Mark your calibrated listening position on this knob with a dot of tape.' },
  { id: 'phonesvol', side: 'front', x: 728, y: 82, r: 24, title: 'Headphone level',
    body: 'Separate volume for the headphone amp. High-impedance cans (250 Ω DT 770, 300 Ω HD 600) need more drive; cheap interface headphone amps can run out of steam.',
  },
  { id: 'phones', side: 'front', x: 728, y: 168, r: 24, title: 'Headphone output (1/4" TRS)',
    body: 'Stereo headphone jack. TRS because it carries Left (Tip) + Right (Ring) + ground (Sleeve). Use a 3.5 mm to 1/4" adapter for earbuds.',
    tip: 'Turn the headphone level down BEFORE plugging in. Ears are not replaceable.' },
  { id: 'usb', side: 'back', x: 140, y: 122, r: 34, title: 'USB-C port',
    body: 'Audio, control and (on most 2-in boxes) power, all over one cable. Plug straight into the computer, not a cheap unpowered hub. A flaky cable or hub is the #1 cause of dropouts and "device not found".',
    tip: 'Use the cable that came in the box, or a known-good data cable (some USB-C cables are charge-only).' },
  { id: 'outR', side: 'back', x: 330, y: 122, r: 30, title: 'Line out R (balanced 1/4" TRS)',
    body: 'Feeds your right studio monitor. Balanced TRS: two copies of the signal, one inverted, so noise picked up along the cable cancels out at the speaker. Use TRS-to-TRS or TRS-to-XLR cables.',
  },
  { id: 'outL', side: 'back', x: 430, y: 122, r: 30, title: 'Line out L (balanced 1/4" TRS)',
    body: 'Feeds your left monitor. Using TS (guitar) cables here works but is unbalanced: more hum and buzz on longer runs.',
    tip: 'Monitors buzzing? Check for TS cables on balanced outs, then for a ground loop.' },
  { id: 'lock', side: 'back', x: 700, y: 122, r: 22, title: 'Kensington lock slot',
    body: 'A security slot for a laptop-style cable lock. Not exciting, but this is where your interface stays put at a shared rehearsal space.',
  },
];

const QUIZ: { q: string; answers: HotId[]; why: string }[] = [
  { q: 'Plug in your electric guitar (passive pickups).', answers: ['in1', 'in2'], why: 'The center 1/4" of either combo jack. Then press INST.' },
  { q: 'Your condenser mic is plugged in but totally silent.', answers: ['p48'], why: 'Condensers need +48V phantom power.' },
  { q: 'You hear yourself a split second late while singing.', answers: ['direct'], why: 'Direct monitoring gives you a zero-latency path to the headphones.' },
  { q: 'Connect the interface to your computer.', answers: ['usb'], why: 'USB-C on the back: audio, control and power.' },
  { q: 'Wire up your LEFT studio monitor.', answers: ['outL'], why: 'Balanced 1/4" TRS line out L.' },
  { q: 'Your vocal take is flashing red. Fix it at the source.', answers: ['gain1', 'gain2'], why: 'Turn the preamp gain down. The fader in the DAW cannot un-clip a recording.' },
  { q: 'Guitar plugged in but it sounds thin, dull and quiet.', answers: ['inst1', 'inst2'], why: 'INST/Hi-Z off: the pickups are loaded down by a low-impedance input.' },
  { q: 'The speakers are way too loud. Turn them down.', answers: ['monitor'], why: 'The big monitor knob sets the line-out level to the speakers.' },
  { q: 'Plug in your headphones.', answers: ['phones'], why: 'Front 1/4" TRS headphone jack (turn the level down first).' },
  { q: 'Your 250 Ω headphones are too quiet.', answers: ['phonesvol'], why: 'Headphone level, and high-impedance cans need more drive.' },
];

/** Combo jack drawing */
function Combo({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={34} fill="#0b0d13" stroke="#4a5168" strokeWidth={3} />
      <circle cx={x} cy={y} r={28} fill="#050609" />
      {[[-11, -9], [11, -9], [0, 14]].map(([dx, dy], i) => (
        <circle key={i} cx={x + dx} cy={y + dy} r={3.5} fill="#1d2230" stroke="#343b50" />
      ))}
      <circle cx={x} cy={y} r={9} fill="#1d2230" stroke="#7a8196" strokeWidth={2} />
      <circle cx={x} cy={y} r={4.5} fill="#000" />
      <rect x={x - 5} y={y - 33} width={10} height={6} rx={2} fill="#343b50" />
    </g>
  );
}

function HaloKnob({ x, y, level }: { x: number; y: number; level: number }) {
  // level 0..1 → color & arc length
  const color = level > 0.92 ? '#ff4d5e' : level > 0.75 ? '#ffb547' : '#5dff9e';
  const R = 26;
  const circ = 2 * Math.PI * R;
  return (
    <g>
      <circle cx={x} cy={y} r={R} fill="none" stroke="#1d2230" strokeWidth={5} />
      <circle
        cx={x} cy={y} r={R} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={`${circ * Math.max(0.04, level)} ${circ}`} transform={`rotate(-90 ${x} ${y})`}
        style={{ filter: `drop-shadow(0 0 5px ${color})`, transition: 'stroke-dasharray .15s, stroke .15s' }}
      />
      <circle cx={x} cy={y} r={18} fill="url(#ie-knob)" stroke="#000" />
      <line x1={x} y1={y - 6} x2={x} y2={y - 16} stroke="#ece8e1" strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${-135 + level * 270} ${x} ${y})`} />
    </g>
  );
}

function Btn({ x, y, on, label }: { x: number; y: number; on: boolean; label: string }) {
  return (
    <g>
      <rect x={x - 16} y={y - 11} width={32} height={22} rx={5} fill={on ? '#2a2210' : '#161a25'} stroke={on ? '#ffb547' : '#343b50'} style={on ? { filter: 'drop-shadow(0 0 6px #ffb547)' } : undefined} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={10} fontWeight={700} fill={on ? '#ffb547' : '#9096a6'} fontFamily="JetBrains Mono, monospace">{label}</text>
    </g>
  );
}

function Trs({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={22} fill="#0b0d13" stroke="#7a8196" strokeWidth={3} />
      <circle cx={x} cy={y} r={14} fill="#1d2230" stroke="#4a5168" />
      <circle cx={x} cy={y} r={6} fill="#000" />
      <text x={x} y={y + 44} textAnchor="middle" fontSize={11} fill="#9096a6" fontWeight={700} letterSpacing={1.5}>{label}</text>
    </g>
  );
}

function Inner({ mode: initialMode = 'explore' }: { mode?: 'explore' | 'quiz' }) {
  const [side, setSide] = useState<Side>('front');
  const [mode, setMode] = useState<'explore' | 'quiz'>(initialMode);
  const [sel, setSel] = useState<HotId | null>(null);
  const [hover, setHover] = useState<HotId | null>(null);
  const [gainDb, setGainDb] = useState(30);
  const [p48, setP48] = useState(false);
  const [inst, setInst] = useState(true);
  const [direct, setDirect] = useState(true);
  // quiz
  const order = useMemo(() => [...QUIZ].sort(() => Math.random() - 0.5), []);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [flash, setFlash] = useState<{ id: HotId; ok: boolean } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const done = qi >= order.length;

  // gain halo: a "singer" whose peaks sit at roughly -48 dBFS + gain
  const peakDb = -50 + gainDb * 0.95;
  const halo = Math.min(1, Math.max(0, (peakDb + 40) / 40));

  const click = (h: Hot) => {
    if (mode === 'explore') {
      setSel(h.id);
      if (h.id === 'p48') setP48((v) => !v);
      if (h.id === 'inst1') setInst((v) => !v);
      if (h.id === 'direct') setDirect((v) => !v);
      return;
    }
    if (done) return;
    const cur = order[qi];
    const ok = cur.answers.includes(h.id);
    setFlash({ id: h.id, ok });
    setTries((t) => t + 1);
    if (ok) {
      setScore((s) => s + (feedback ? 0 : 1));
      setFeedback(`✓ ${cur.why}`);
      setTimeout(() => {
        setQi((i) => i + 1);
        setFeedback(null);
        setFlash(null);
      }, 1300);
    } else {
      const target = HOTS.find((x) => x.id === cur.answers[0])!;
      setFeedback(target.side !== side ? `Not that one. Hint: it is on the ${target.side} panel.` : `Not that one: that is the ${h.title.split(':')[0]}. Try again.`);
    }
  };

  const selHot = HOTS.find((h) => h.id === sel);
  const visible = HOTS.filter((h) => h.side === side);

  return (
    <Panel
      title="Audio interface explorer"
      accent="var(--color-amber-deep)"
      right={
        <Segmented size="sm" value={mode} onChange={(m) => { setMode(m); setQi(0); setScore(0); setTries(0); setFeedback(null); setFlash(null); }}
          options={[{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Find the input' }]} />
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <Segmented value={side} onChange={setSide} options={[{ value: 'front', label: 'Front panel' }, { value: 'back', label: 'Back panel' }]} />
        {mode === 'quiz' && (
          <div className="flex gap-2">
            <Chip color="var(--color-green)">score {score}/{order.length}</Chip>
            <Chip color="var(--color-dim)">clicks {tries}</Chip>
          </div>
        )}
      </div>

      {mode === 'quiz' && (
        <div className="mb-3 rounded-xl border border-amber/40 bg-amber/5 px-4 py-3">
          {done ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-display font-semibold text-amber">
                {score === order.length ? 'Perfect run! You could set up a session blindfolded.' : `Done: ${score}/${order.length} first-try hits.`}
              </div>
              <Button size="sm" variant="primary" onClick={() => { setQi(0); setScore(0); setTries(0); }}>Again</Button>
            </div>
          ) : (
            <>
              <Label>Mission {qi + 1} of {order.length}</Label>
              <div className="font-display text-lg font-semibold mt-0.5">{order[qi].q}</div>
              {feedback && <div className={`text-sm mt-1 ${feedback.startsWith('✓') ? 'text-green' : 'text-amber'}`}>{feedback}</div>}
            </>
          )}
        </div>
      )}

      <div className="rounded-2xl bg-black/50 border border-line p-2 md:p-3">
        <svg viewBox="0 0 820 250" className="w-full h-auto block select-none">
          <defs>
            <linearGradient id="ie-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2a1810" />
              <stop offset="0.5" stopColor="#1a0f0b" />
              <stop offset="1" stopColor="#0f0907" />
            </linearGradient>
            <radialGradient id="ie-knob" cx="40%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#4a5168" />
              <stop offset="60%" stopColor="#1b1f2c" />
              <stop offset="100%" stopColor="#0c0e14" />
            </radialGradient>
          </defs>
          <rect x={10} y={22} width={800} height={200} rx={24} fill="url(#ie-body)" stroke="#ff8a1f" strokeOpacity={0.55} strokeWidth={2} style={{ filter: 'drop-shadow(0 0 12px rgba(255,138,31,.25))' }} />
          <rect x={18} y={30} width={784} height={184} rx={18} fill="none" stroke="#fff" strokeOpacity={0.04} />
          <text x={30} y={50} fontSize={12} fill="#ff8a1f" fontWeight={800} letterSpacing={3} fontFamily="Space Grotesk, sans-serif">SIGNALPATH 2i2</text>
          <text x={790} y={50} fontSize={10} fill="#5d6375" textAnchor="end" letterSpacing={2}>{side === 'front' ? 'FRONT' : 'REAR'}</text>

          {side === 'front' ? (
            <g>
              <Combo x={92} y={122} />
              <Combo x={196} y={122} />
              <text x={92} y={176} textAnchor="middle" fontSize={11} fill="#9096a6" fontWeight={700} letterSpacing={1.5}>INPUT 1</text>
              <text x={196} y={176} textAnchor="middle" fontSize={11} fill="#9096a6" fontWeight={700} letterSpacing={1.5}>INPUT 2</text>
              <HaloKnob x={300} y={98} level={halo} />
              <HaloKnob x={394} y={98} level={0.35} />
              <Btn x={300} y={178} on={inst} label="INST" />
              <Btn x={394} y={178} on={false} label="INST" />
              <Btn x={486} y={98} on={p48} label="48V" />
              <Btn x={486} y={178} on={direct} label="DIR" />
              <circle cx={606} cy={122} r={48} fill="url(#ie-knob)" stroke="#000" strokeWidth={2} />
              <circle cx={606} cy={122} r={54} fill="none" stroke="#ff8a1f" strokeOpacity={0.3} strokeDasharray="2 6" />
              <line x1={606} y1={100} x2={606} y2={82} stroke="#ffb547" strokeWidth={3} strokeLinecap="round" transform="rotate(40 606 122)" />
              <text x={606} y={196} textAnchor="middle" fontSize={11} fill="#9096a6" fontWeight={700} letterSpacing={1.5}>MONITOR</text>
              <circle cx={728} cy={82} r={18} fill="url(#ie-knob)" stroke="#000" />
              <line x1={728} y1={76} x2={728} y2={66} stroke="#ece8e1" strokeWidth={2.5} strokeLinecap="round" transform="rotate(-30 728 82)" />
              <Trs x={728} y={160} label="" />
              <text x={728} y={204} textAnchor="middle" fontSize={11} fill="#9096a6" fontWeight={700} letterSpacing={1.5}>🎧</text>
            </g>
          ) : (
            <g>
              <rect x={112} y={110} width={56} height={24} rx={12} fill="#050609" stroke="#7a8196" strokeWidth={3} />
              <rect x={126} y={118} width={28} height={8} rx={4} fill="#343b50" />
              <text x={140} y={172} textAnchor="middle" fontSize={11} fill="#9096a6" fontWeight={700} letterSpacing={1.5}>USB-C</text>
              <Trs x={330} y={122} label="LINE OUT R" />
              <Trs x={430} y={122} label="LINE OUT L" />
              <text x={380} y={74} textAnchor="middle" fontSize={10} fill="#5d6375" letterSpacing={2}>BALANCED</text>
              <rect x={690} y={112} width={20} height={20} rx={4} fill="#050609" stroke="#4a5168" strokeWidth={2} />
              <rect x={696} y={119} width={8} height={6} rx={1} fill="#1d2230" />
              <text x={700} y={164} textAnchor="middle" fontSize={10} fill="#5d6375" letterSpacing={1.5}>LOCK</text>
              <text x={540} y={200} fontSize={10} fill="#5d6375" letterSpacing={1.5}>BUS-POWERED · NO PSU NEEDED</text>
            </g>
          )}

          {/* hotspots */}
          {visible.map((h) => {
            const isSel = sel === h.id && mode === 'explore';
            const isHover = hover === h.id;
            const fl = flash?.id === h.id ? (flash.ok ? '#5dff9e' : '#ff4d5e') : null;
            const stroke = fl ?? (isSel ? '#ffb547' : '#35e0ff');
            return (
              <g key={h.id} onClick={() => click(h)} onMouseEnter={() => setHover(h.id)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
                <circle cx={h.x} cy={h.y} r={h.r + 4} fill="transparent" />
                <circle
                  cx={h.x} cy={h.y} r={h.r + 4} fill="none" stroke={stroke} strokeWidth={2}
                  strokeOpacity={fl || isSel ? 1 : isHover ? 0.9 : mode === 'explore' ? 0.25 : 0}
                  strokeDasharray={isSel || fl ? undefined : '4 5'}
                  style={{ filter: fl || isSel || isHover ? `drop-shadow(0 0 6px ${stroke})` : undefined, transition: 'stroke-opacity .15s' }}
                />
                {mode === 'explore' && !isSel && <circle cx={h.x + h.r * 0.72} cy={h.y - h.r * 0.72} r={4} fill="#35e0ff" className="pulse-soft" />}
              </g>
            );
          })}
        </svg>
      </div>

      {mode === 'explore' && (
        <div className="mt-4 grid md:grid-cols-[1fr_auto] gap-4 items-start">
          <div className="rounded-xl border border-line bg-panel-2/50 p-4 min-h-[120px]">
            {selHot ? (
              <div className="rise-in" key={selHot.id}>
                <div className="font-display font-semibold text-amber text-lg">{selHot.title}</div>
                <p className="text-sm text-text/85 mt-1 leading-relaxed">{selHot.body}</p>
                {selHot.tip && <p className="text-sm text-green mt-2">→ {selHot.tip}</p>}
              </div>
            ) : (
              <div className="text-sm text-dim">Click any glowing hotspot. Flip to the back panel too: half the confusion in home studios lives back there.</div>
            )}
          </div>
          <div className="rounded-xl border border-line bg-black/40 p-3 md:w-64">
            <Label className="mb-2">Try the halo meter</Label>
            <Slider label="Gain 1" min={0} max={60} step={1} value={gainDb} onChange={setGainDb} format={(v) => `${v} dB`} />
            <div className="mt-2 flex gap-2">
              <Readout label="Peak" value={`${peakDb.toFixed(0)} dBFS`} color={halo > 0.92 ? 'var(--color-red)' : halo > 0.75 ? 'var(--color-amber)' : 'var(--color-green)'} />
            </div>
          </div>
        </div>
      )}

      <Insight color={mode === 'quiz' ? 'var(--color-amber)' : 'var(--color-cyan)'}>
        {mode === 'quiz'
          ? 'Missions are what you will actually do in your first session. If the answer is on the other side of the box, flip panels.'
          : peakDb > -0.5
            ? `Halo is RED: peaks at ${peakDb.toFixed(0)} dBFS are clipping the converter. That damage is baked into the file. Back the gain off.`
            : peakDb > -6
              ? `Amber territory (${peakDb.toFixed(0)} dBFS). Loud is not better in 24-bit: you are gambling with headroom for nothing.`
              : peakDb < -30
                ? `Very low (${peakDb.toFixed(0)} dBFS). Not dangerous in 24-bit, but you will be turning it up later and raising the noise floor with it. Add gain.`
                : `Sweet spot: peaks around ${peakDb.toFixed(0)} dBFS leave headroom for the loud chorus. ${p48 ? '48V is on (condenser ready).' : 'Phantom is off (fine for dynamics and guitar).'}`}
      </Insight>
    </Panel>
  );
}

export default function InterfaceExplorer(props: { mode?: 'explore' | 'quiz' }) {
  // No audio needed: purely visual
  return <Inner {...props} />;
}
