import { useMemo, useState } from 'react';
import { Button, Panel, Segmented } from '@/design-system';
import { useProgress } from '@/state/progress';
import { DAW_NAMES, type DawId } from '@/content/types';
import { rosettaName, type RosettaId } from '@/content/daws';

type RegionId = 'transport' | 'browser' | 'trackHeader' | 'arrange' | 'clip' | 'inspector' | 'midiEditor' | 'mixer';

interface Region {
  id: RegionId;
  rosetta: RosettaId;
  generic: string;
  color: string;
  rect: [number, number, number, number];
  body: string;
  tip: string;
}

const REGIONS: Region[] = [
  {
    id: 'transport', rosetta: 'transport', generic: 'Transport', color: '#ffb547', rect: [0, 0, 900, 46],
    body: 'Play, stop, record, loop/cycle, metronome (click), count-in, tempo and time signature, plus the playhead position. Your tape-machine remote.',
    tip: 'Learn the play/stop (Space) and record shortcuts on day one. You will press them ten thousand times.',
  },
  {
    id: 'browser', rosetta: 'browser', generic: 'Browser', color: '#35e0ff', rect: [0, 46, 150, 294],
    body: 'Where your stuff lives: instruments, effects plugins, samples, loops, presets and project files. Drag from here onto a track.',
    tip: 'Favourite the 10 plugins you actually use so you are not scrolling through 400 freebies.',
  },
  {
    id: 'trackHeader', rosetta: 'trackHeader', generic: 'Track headers', color: '#ff3d8b', rect: [150, 46, 140, 294],
    body: 'One row per track: name, record-arm, mute, solo, monitor, and often input selection and a mini meter. Arm here before recording.',
    tip: 'Name tracks BEFORE you record: "Gtr L Rhythm", not "Audio 7". Files get named after the track.',
  },
  {
    id: 'arrange', rosetta: 'arrange', generic: 'Arrange / timeline', color: '#9b6bff', rect: [290, 46, 430, 294],
    body: 'Time runs left to right, tracks stack top to bottom. The ruler shows bars and beats; the playhead shows where you are. This is where a song gets built.',
    tip: 'Add markers (Verse, Chorus) along the ruler. Navigating a 4-minute song by eye gets old fast.',
  },
  {
    id: 'clip', rosetta: 'clip', generic: 'Audio clip', color: '#5dff9e', rect: [338, 156, 170, 44],
    body: 'A clip is a window onto an audio file on disk. Trimming, splitting and fading it is non-destructive: the original recording stays untouched.',
    tip: 'Add short fades to every edit to avoid clicks. Most DAWs can auto-crossfade.',
  },
  {
    id: 'inspector', rosetta: 'inspector', generic: 'Inspector', color: '#ffe45c', rect: [720, 46, 180, 294],
    body: 'Details for whatever is selected: the track\'s input/output, insert slots, sends, clip gain, quantize, transpose. Context-sensitive.',
    tip: 'When something "is not working", check the inspector first: wrong input or output is the #1 beginner bug.',
  },
  {
    id: 'midiEditor', rosetta: 'midiEditor', generic: 'MIDI editor / piano roll', color: '#fb923c', rect: [0, 340, 560, 180],
    body: 'Notes as bars on a piano-keyboard grid: pitch is vertical, time horizontal. Draw drums, bass or keys, fix timing with quantize, edit velocity in the lane below.',
    tip: 'Guitarists: you can program a whole drum part here with a mouse. Velocity variation is what makes it feel human.',
  },
  {
    id: 'mixer', rosetta: 'mixer', generic: 'Mixer', color: '#22d3ee', rect: [560, 340, 340, 180],
    body: 'Channel strips side by side: inserts, sends, pan, fader, meter, mute/solo, and output routing. Every track flows down its strip and into the master.',
    tip: 'Gain is set at the interface while recording. Faders are for balance after it is recorded.',
  },
];

const QUIZ: { q: string; a: RegionId }[] = [
  { q: 'Arm the guitar track so it will record.', a: 'trackHeader' },
  { q: 'Turn on the metronome and set the tempo to 96 BPM.', a: 'transport' },
  { q: 'Find a reverb plugin to drag onto the vocal.', a: 'browser' },
  { q: 'Fix the timing of programmed drum notes.', a: 'midiEditor' },
  { q: 'Ride the vocal level and watch its meter.', a: 'mixer' },
  { q: 'Change which interface input a track records from.', a: 'inspector' },
  { q: 'Trim the noisy start of one guitar take.', a: 'clip' },
  { q: 'Move the whole second chorus to start at bar 33.', a: 'arrange' },
];

const TRACKS = [
  { name: 'Drums', color: '#8b5cf6' },
  { name: 'Bass', color: '#22d3ee' },
  { name: 'Gtr L', color: '#fb923c' },
  { name: 'Gtr R', color: '#ffb547' },
  { name: 'Vox', color: '#facc15' },
];

const CLIPS: [number, number, number][] = [
  // track, x, width
  [0, 296, 420], [1, 296, 200], [1, 500, 216], [2, 340, 166], [2, 512, 204], [3, 340, 376], [4, 420, 120], [4, 580, 136],
];

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function wavePath(x: number, y: number, w: number, h: number, seed: number) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i <= w; i += 3) {
    const a = (0.25 + r() * 0.75) * (h / 2 - 3) * (0.6 + 0.4 * Math.sin(i / 11 + seed));
    d += `M${x + i} ${y + h / 2 - a}L${x + i} ${y + h / 2 + a}`;
  }
  return d;
}

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export default function DawAnatomy({ quiz: startQuiz = false }: { quiz?: boolean }) {
  const myDaw = useProgress((s) => s.daw);
  const best = (useProgress((s) => s.widgetData['mastery-daw-anatomy']) as { best?: number } | undefined)?.best ?? 0;
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const [daw, setDaw] = useState<DawId>(myDaw);
  const [mode, setMode] = useState<'explore' | 'quiz'>(startQuiz ? 'quiz' : 'explore');
  const [hover, setHover] = useState<RegionId | null>(null);
  const [sel, setSel] = useState<RegionId | null>('arrange');
  const [order, setOrder] = useState(() => shuffle(QUIZ));
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<{ id: RegionId; ok: boolean } | null>(null);
  const [labels, setLabels] = useState(true);

  const quizDone = mode === 'quiz' && qi >= order.length;
  const showLabels = mode === 'explore' ? labels : quizDone;
  const active = mode === 'explore' ? (hover ?? sel) : flash?.id ?? null;
  const info = REGIONS.find((r) => r.id === active);

  const restart = () => { setOrder(shuffle(QUIZ)); setQi(0); setScore(0); setFlash(null); };

  const clickRegion = (id: RegionId) => {
    if (mode === 'explore') { setSel(id); return; }
    if (quizDone || flash?.ok) return;
    const target = order[qi].a;
    const ok = id === target;
    setFlash({ id, ok });
    if (ok) {
      const ns = score + (flash ? 0 : 1); // first-try only scores
      setScore(ns);
      setTimeout(() => {
        setFlash(null);
        const next = qi + 1;
        setQi(next);
        if (next >= order.length && ns > best) setWidgetData('mastery-daw-anatomy', { best: ns });
      }, 900);
    }
  };

  const statics = useMemo(() => {
    const waves = CLIPS.map(([t, x, w], i) => ({ t, x, w, d: wavePath(x + 2, 68 + t * 54 + 16, w - 4, 34, 7 + i * 13) }));
    const notes: [number, number, number][] = [];
    const r = rng(42);
    for (let i = 0; i < 22; i++) notes.push([60 + i * 22 + Math.round(r() * 4), 352 + Math.floor(r() * 12) * 12, 16 + Math.floor(r() * 3) * 10]);
    return { waves, notes };
  }, []);

  const regionStroke = (id: RegionId) => {
    const R = REGIONS.find((x) => x.id === id)!;
    if (flash?.id === id) return flash.ok ? '#5dff9e' : '#ff4d5e';
    if (active === id) return R.color;
    return 'transparent';
  };

  return (
    <Panel
      title="DAW Anatomy"
      accent="var(--color-pink)"
      right={<Segmented size="sm" value={mode} onChange={(m) => { setMode(m); setFlash(null); if (m === 'quiz') restart(); }} options={[{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Where would you click?' }]} />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Label as</span>
        <select
          value={daw}
          onChange={(e) => setDaw(e.target.value as DawId)}
          className="bg-black/60 border border-line-2 rounded-lg px-2 py-1 text-xs text-text focus:outline-none focus:border-pink"
        >
          {(Object.keys(DAW_NAMES) as DawId[]).map((d) => (
            <option key={d} value={d}>{DAW_NAMES[d]}{d === myDaw ? ' ★' : ''}</option>
          ))}
        </select>
        {mode === 'explore' && (
          <button type="button" onClick={() => setLabels(!labels)} className="text-xs text-dim hover:text-text ml-auto">
            {labels ? 'Hide labels' : 'Show labels'}
          </button>
        )}
        {mode === 'quiz' && <span className="ml-auto font-mono text-xs text-faint">Score {score}/{order.length} · Best {best}</span>}
      </div>

      {mode === 'quiz' && !quizDone && (
        <div className="mb-3 rounded-xl border border-pink/50 bg-pink/5 px-4 py-2.5 flex items-center gap-3 rise-in" key={qi}>
          <span className="font-mono text-pink text-sm">Q{qi + 1}</span>
          <span className="font-semibold text-sm">Where would you click to… {order[qi].q.charAt(0).toLowerCase() + order[qi].q.slice(1)}</span>
        </div>
      )}

      <div className="rounded-xl overflow-hidden border border-line bg-[#07080d] shadow-[0_0_40px_rgba(255,61,139,.08)]">
        <svg viewBox="0 0 900 520" className="block w-full h-auto select-none" role="img" aria-label="Stylized DAW window">
          <defs>
            <filter id="da-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <linearGradient id="da-strip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1a1e2a" />
              <stop offset="1" stopColor="#0e1017" />
            </linearGradient>
          </defs>

          {/* ---------- transport ---------- */}
          <rect x={0} y={0} width={900} height={46} fill="#11141c" />
          <g transform="translate(16 11)">
            <rect width={24} height={24} rx={5} fill="#1d2230" />
            <rect x={7} y={7} width={10} height={10} fill="#9096a6" />
            <rect x={30} width={24} height={24} rx={5} fill="#1d2230" />
            <path d="M38 6 L49 12 L38 18 Z" fill="#5dff9e" />
            <rect x={60} width={24} height={24} rx={5} fill="#1d2230" />
            <circle cx={72} cy={12} r={6} fill="#ff4d5e" filter="url(#da-glow)" />
            <rect x={90} width={24} height={24} rx={5} fill="#1d2230" />
            <path d="M96 9 h12 l-3 -3 M108 15 h-12 l3 3" stroke="#ffb547" strokeWidth={2} fill="none" />
          </g>
          <rect x={150} y={8} width={150} height={30} rx={5} fill="#000" stroke="#262c3c" />
          <text x={162} y={29} fill="#ffb547" fontFamily="JetBrains Mono, monospace" fontSize={16}>009.1.1.000</text>
          <rect x={312} y={8} width={110} height={30} rx={5} fill="#000" stroke="#262c3c" />
          <text x={322} y={29} fill="#35e0ff" fontFamily="JetBrains Mono, monospace" fontSize={15}>96.00 BPM</text>
          <rect x={432} y={8} width={52} height={30} rx={5} fill="#000" stroke="#262c3c" />
          <text x={444} y={29} fill="#9096a6" fontFamily="JetBrains Mono, monospace" fontSize={15}>4/4</text>
          <g transform="translate(496 11)">
            <rect width={24} height={24} rx={5} fill="#1d2230" />
            <path d="M7 20 L12 4 L17 20 Z M12 13 L18 7" stroke="#ffe45c" strokeWidth={1.6} fill="none" />
          </g>
          <text x={530} y={28} fill="#5d6375" fontSize={11} fontFamily="Inter, sans-serif">CLICK · COUNT-IN 1 BAR</text>
          {/* master meter */}
          <rect x={760} y={14} width={120} height={7} rx={3} fill="#05060a" />
          <rect x={760} y={14} width={86} height={7} rx={3} fill="#5dff9e" />
          <rect x={760} y={25} width={120} height={7} rx={3} fill="#05060a" />
          <rect x={760} y={25} width={80} height={7} rx={3} fill="#5dff9e" />

          {/* ---------- browser ---------- */}
          <rect x={0} y={46} width={150} height={294} fill="#0c0e15" stroke="#1d2230" />
          {['Instruments', 'Audio FX', 'Samples', 'Presets', 'Project'].map((h, i) => (
            <g key={h}>
              <text x={12} y={70 + i * 56} fill="#9096a6" fontSize={10} fontWeight={700} letterSpacing={1.4} fontFamily="Inter, sans-serif">{h.toUpperCase()}</text>
              {[0, 1].map((k) => (
                <rect key={k} x={18} y={78 + i * 56 + k * 14} width={90 - k * 24 - i * 4} height={6} rx={3} fill={i === 1 && k === 0 ? '#35e0ff88' : '#262c3c'} />
              ))}
            </g>
          ))}

          {/* ---------- track headers ---------- */}
          <rect x={150} y={46} width={140} height={294} fill="#0f1219" stroke="#1d2230" />
          <rect x={150} y={46} width={140} height={20} fill="#11141c" />
          {TRACKS.map((t, i) => {
            const y = 66 + i * 54;
            return (
              <g key={t.name}>
                <rect x={150} y={y} width={140} height={54} fill={i % 2 ? '#0f1219' : '#121621'} stroke="#1d2230" />
                <rect x={150} y={y} width={4} height={54} fill={t.color} />
                <text x={162} y={y + 20} fill="#ece8e1" fontSize={12} fontWeight={600} fontFamily="Inter, sans-serif">{t.name}</text>
                {['R', 'M', 'S'].map((b, k) => (
                  <g key={b}>
                    <rect x={162 + k * 22} y={y + 28} width={18} height={16} rx={3} fill={b === 'R' && i === 2 ? '#ff4d5e' : '#1d2230'} />
                    <text x={167 + k * 22} y={y + 40} fill={b === 'R' && i === 2 ? '#fff' : '#9096a6'} fontSize={10} fontWeight={700} fontFamily="Inter, sans-serif">{b}</text>
                  </g>
                ))}
                <rect x={240} y={y + 30} width={40} height={4} rx={2} fill="#262c3c" />
                <rect x={240} y={y + 30} width={18 + i * 4} height={4} rx={2} fill={t.color} />
              </g>
            );
          })}

          {/* ---------- arrange ---------- */}
          <rect x={290} y={46} width={430} height={294} fill="#090b11" />
          <rect x={290} y={46} width={430} height={20} fill="#11141c" />
          {Array.from({ length: 9 }, (_, b) => (
            <g key={b}>
              <line x1={296 + b * 52} y1={52} x2={296 + b * 52} y2={340} stroke="#ffffff10" />
              <text x={299 + b * 52} y={61} fill="#5d6375" fontSize={9} fontFamily="JetBrains Mono, monospace">{1 + b * 4}</text>
            </g>
          ))}
          <rect x={348} y={47} width={70} height={6} rx={2} fill="#9b6bff" />
          <text x={352} y={62} fill="#9b6bff" fontSize={8} fontWeight={700} fontFamily="Inter, sans-serif">CHORUS</text>
          {statics.waves.map((c, i) => {
            const y = 68 + c.t * 54;
            const col = TRACKS[c.t].color;
            const isTarget = c.t === 2 && c.x === 340;
            return (
              <g key={i}>
                <rect x={c.x} y={y} width={c.w} height={50} rx={4} fill={col + (isTarget ? '30' : '1c')} stroke={col + (isTarget ? 'cc' : '66')} />
                <rect x={c.x} y={y} width={c.w} height={12} rx={4} fill={col + '44'} />
                <path d={c.d} stroke={col} strokeWidth={1.2} opacity={0.85} />
              </g>
            );
          })}
          {/* playhead */}
          <line x1={612} y1={46} x2={612} y2={340} stroke="#ffb547" strokeWidth={1.5} filter="url(#da-glow)" />

          {/* ---------- inspector ---------- */}
          <rect x={720} y={46} width={180} height={294} fill="#0c0e15" stroke="#1d2230" />
          <text x={732} y={68} fill="#fb923c" fontSize={12} fontWeight={700} fontFamily="Inter, sans-serif">Gtr L</text>
          {['Input: In 2 (mono)', 'Output: Guitar Bus'].map((s, i) => (
            <g key={s}>
              <rect x={732} y={80 + i * 24} width={156} height={18} rx={3} fill="#161a25" />
              <text x={738} y={93 + i * 24} fill="#9096a6" fontSize={10} fontFamily="Inter, sans-serif">{s}</text>
            </g>
          ))}
          <text x={732} y={146} fill="#5d6375" fontSize={9} fontWeight={700} letterSpacing={1.2} fontFamily="Inter, sans-serif">INSERTS</text>
          {['Amp Sim', 'EQ', 'Compressor', '—'].map((s, i) => (
            <g key={i}>
              <rect x={732} y={152 + i * 22} width={156} height={17} rx={3} fill={s === '—' ? '#11141c' : '#1a1f2d'} stroke="#262c3c" />
              <text x={738} y={164 + i * 22} fill={s === '—' ? '#5d6375' : '#ece8e1'} fontSize={10} fontFamily="Inter, sans-serif">{s}</text>
            </g>
          ))}
          <text x={732} y={260} fill="#5d6375" fontSize={9} fontWeight={700} letterSpacing={1.2} fontFamily="Inter, sans-serif">SENDS</text>
          <rect x={732} y={266} width={156} height={17} rx={3} fill="#1a1f2d" stroke="#262c3c" />
          <text x={738} y={278} fill="#35e0ff" fontSize={10} fontFamily="Inter, sans-serif">Reverb  −12 dB</text>
          <rect x={732} y={300} width={156} height={6} rx={3} fill="#262c3c" />
          <rect x={732} y={300} width={110} height={6} rx={3} fill="#ffe45c" />

          {/* ---------- piano roll ---------- */}
          <rect x={0} y={340} width={560} height={180} fill="#0a0c12" stroke="#1d2230" />
          {Array.from({ length: 13 }, (_, k) => {
            const black = [1, 3, 6, 8, 10].includes(k % 12);
            return <rect key={k} x={0} y={346 + k * 12} width={44} height={12} fill={black ? '#111' : '#d9d4cb'} stroke="#000" />;
          })}
          {Array.from({ length: 13 }, (_, k) => (
            <line key={k} x1={44} y1={346 + k * 12} x2={560} y2={346 + k * 12} stroke="#ffffff08" />
          ))}
          {Array.from({ length: 12 }, (_, b) => (
            <line key={b} x1={44 + b * 44} y1={340} x2={44 + b * 44} y2={520} stroke={b % 4 === 0 ? '#ffffff22' : '#ffffff0c'} />
          ))}
          {statics.notes.map(([x, y, w], i) => (
            <rect key={i} x={x} y={y} width={w} height={10} rx={2} fill="#fb923c" opacity={0.9} stroke="#ffd3a8" strokeWidth={0.6} />
          ))}
          {statics.notes.map(([x], i) => (
            <line key={`v${i}`} x1={x + 2} y1={518} x2={x + 2} y2={518 - 8 - ((i * 7) % 12)} stroke="#ffb547" strokeWidth={2} />
          ))}

          {/* ---------- mixer ---------- */}
          <rect x={560} y={340} width={340} height={180} fill="#0c0e15" stroke="#1d2230" />
          {[...TRACKS, { name: 'Master', color: '#ece8e1' }].map((t, i) => {
            const x = 566 + i * 55;
            const lvl = [0.7, 0.55, 0.62, 0.6, 0.75, 0.8][i];
            return (
              <g key={t.name}>
                <rect x={x} y={346} width={50} height={168} rx={4} fill="url(#da-strip)" stroke="#262c3c" />
                <rect x={x + 6} y={352} width={38} height={10} rx={2} fill="#1d2230" />
                <rect x={x + 6} y={366} width={38} height={10} rx={2} fill="#1d2230" />
                <circle cx={x + 25} cy={392} r={8} fill="#161a25" stroke="#343b50" />
                <line x1={x + 25} y1={392} x2={x + 25 + (i - 2.5) * 1.6} y2={385} stroke={t.color} strokeWidth={2} />
                <rect x={x + 15} y={408} width={4} height={82} rx={2} fill="#05060a" />
                <rect x={x + 30} y={408} width={5} height={82} rx={2} fill="#05060a" />
                <rect x={x + 30} y={408 + 82 * (1 - lvl)} width={5} height={82 * lvl} rx={2} fill={lvl > 0.78 ? '#ffe45c' : '#5dff9e'} />
                <rect x={x + 8} y={408 + 82 * (1 - lvl) - 4} width={18} height={9} rx={2} fill="#4a5168" />
                <text x={x + 25} y={506} textAnchor="middle" fill={t.color} fontSize={9} fontWeight={700} fontFamily="Inter, sans-serif">{t.name}</text>
              </g>
            );
          })}

          {/* ---------- hotspots + labels ---------- */}
          {REGIONS.map((R) => {
            const [x, y, w, h] = R.rect;
            const stroke = regionStroke(R.id);
            const on = stroke !== 'transparent';
            return (
              <g key={R.id}>
                <rect
                  x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} rx={R.id === 'clip' ? 5 : 3}
                  fill={on ? `${stroke}14` : 'transparent'}
                  stroke={stroke}
                  strokeWidth={on ? 2.5 : 0}
                  filter={on ? 'url(#da-glow)' : undefined}
                  className="cursor-pointer"
                  style={{ transition: 'fill .15s' }}
                  onMouseEnter={() => setHover(R.id)}
                  onMouseLeave={() => setHover((h0) => (h0 === R.id ? null : h0))}
                  onClick={() => clickRegion(R.id)}
                />
              </g>
            );
          })}
          {showLabels && REGIONS.map((R) => {
            const [x, y, , h] = R.rect;
            const name = rosettaName(R.rosetta, daw);
            const tw = Math.min(220, name.length * 6.4 + 14);
            const ly = R.id === 'transport' ? y + h - 4 : R.id === 'clip' ? y - 18 : y + h - 22;
            const lx = R.id === 'transport' ? 620 : x + 6;
            return (
              <g key={`l-${R.id}`} pointerEvents="none">
                <rect x={lx} y={ly - (R.id === 'transport' ? 14 : 0)} width={tw} height={16} rx={8} fill="#000000cc" stroke={R.color} strokeWidth={1} />
                <text x={lx + 7} y={ly + 11.5 - (R.id === 'transport' ? 14 : 0)} fill={R.color} fontSize={10} fontWeight={700} fontFamily="Inter, sans-serif">{name}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* insight */}
      <div className="mt-3 min-h-[96px]">
        {mode === 'explore' && info && (
          <div className="rounded-xl border px-4 py-3 rise-in" key={info.id} style={{ borderColor: info.color + '88', background: info.color + '0c' }}>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display font-semibold text-lg" style={{ color: info.color, textShadow: `0 0 12px ${info.color}66` }}>{info.generic}</span>
              <span className="text-xs text-dim">in {DAW_NAMES[daw]}: <span className="text-text font-semibold">{rosettaName(info.rosetta, daw)}</span></span>
            </div>
            <p className="text-sm text-text/90 mt-1">{info.body}</p>
            <p className="text-xs text-dim mt-1.5"><span className="text-green font-semibold">Tip:</span> {info.tip}</p>
          </div>
        )}
        {mode === 'explore' && !info && <div className="text-sm text-dim">Hover or click any part of the window.</div>}
        {mode === 'quiz' && !quizDone && (
          <div className="text-sm">
            {!flash && <span className="text-dim">Click the region of the window where you would do this.</span>}
            {flash && flash.ok && <span className="text-green font-semibold glow-green">Nailed it: {REGIONS.find((r) => r.id === flash.id)!.generic} ({rosettaName(REGIONS.find((r) => r.id === flash.id)!.rosetta, daw)} in {DAW_NAMES[daw]}).</span>}
            {flash && !flash.ok && (
              <span className="text-red">
                That is the {REGIONS.find((r) => r.id === flash.id)!.generic.toLowerCase()}. {REGIONS.find((r) => r.id === flash.id)!.body.split('. ')[0]}. Try again.
              </span>
            )}
          </div>
        )}
        {quizDone && (
          <div className="rounded-xl border border-green/50 bg-green/5 px-4 py-3 flex flex-wrap items-center gap-3 rise-in">
            <span className="font-display text-2xl font-bold text-green glow-green">{score}/{order.length}</span>
            <span className="text-sm text-dim flex-1 min-w-[180px]">
              {score === order.length ? 'Perfect. You could find your way around any DAW blindfolded.' : score >= 6 ? 'Solid. The concepts are the same in every DAW, only names change.' : 'Explore mode first, then come back. These eight zones exist in every DAW.'}
            </span>
            <Button size="sm" onClick={restart}>↺ Again</Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
