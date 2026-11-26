import { useMemo, useState, type ReactNode } from 'react';
import { Panel, Segmented, Button } from '@/design-system';
import { Insight, Label, Chip } from './lib';

interface Conn {
  id: string;
  name: string;
  carries: string;
  where: string;
  color: string;
  art: ReactNode;
}

const metal = '#9aa3b8';
const dark = '#0b0d13';

/** Side-profile 1/4" or 1/8" plug with N insulating rings */
function JackPlug({ rings, small, color }: { rings: number; small?: boolean; color: string }) {
  const len = small ? 70 : 96;
  const h = small ? 12 : 18;
  const y = 60 - h / 2;
  const x0 = 40;
  const segs = rings + 1; // conductors
  const tipLen = small ? 14 : 18;
  const parts: ReactNode[] = [];
  // sleeve
  parts.push(<rect key="sl" x={x0} y={y} width={len} height={h} rx={2} fill={metal} />);
  // rings (black insulators)
  const step = (len - tipLen) / segs;
  for (let r = 0; r < rings; r++) {
    const rx = x0 + len - tipLen - step * r - 4;
    parts.push(<rect key={`r${r}`} x={rx} y={y - 0.5} width={4} height={h + 1} fill="#111" />);
  }
  // tip
  parts.push(<path key="tip" d={`M${x0 + len} ${y} L${x0 + len + 8} ${60 - h / 4} L${x0 + len + 8} ${60 + h / 4} L${x0 + len} ${y + h} Z`} fill={metal} />);
  return (
    <g transform="translate(24 0)">
      <rect x={4} y={60 - (small ? 11 : 16)} width={38} height={small ? 22 : 32} rx={6} fill="#1d2230" stroke={color} strokeWidth={2} />
      {parts}
      <rect x={-24} y={56} width={28} height={8} fill="#1d2230" />
    </g>
  );
}

const CONNS: Conn[] = [
  { id: 'xlrm', name: 'XLR male', color: '#ffb547', where: 'The end of a mic cable that plugs INTO your interface (and the connector on the mic itself).',
    carries: 'Balanced mono audio: mic level (plus +48V phantom power) or line level. 3 pins: 1 ground, 2 hot (+), 3 cold (−).',
    art: (
      <g>
        <circle cx={100} cy={60} r={44} fill="#1d2230" stroke="#ffb547" strokeWidth={3} />
        <circle cx={100} cy={60} r={36} fill={dark} />
        {[[84, 50], [116, 50], [100, 78]].map(([x, y], i) => <rect key={i} x={x - 4} y={y - 4} width={8} height={8} rx={4} fill={metal} />)}
        <rect x={95} y={18} width={10} height={8} fill="#1d2230" />
        <text x={84} y={42} fontSize={8} fill="#5d6375">1</text><text x={113} y={42} fontSize={8} fill="#5d6375">2</text><text x={108} y={90} fontSize={8} fill="#5d6375">3</text>
      </g>) },
  { id: 'xlrf', name: 'XLR female', color: '#ffb547', where: 'The end that plugs onto the mic. Also the 3-hole part of a combo jack.',
    carries: 'Same balanced 3-pin audio as the male end. Signal flows from female → male, mic to interface.',
    art: (
      <g>
        <circle cx={100} cy={60} r={44} fill="#1d2230" stroke="#ffb547" strokeWidth={3} />
        <circle cx={100} cy={60} r={36} fill="#2a2f3d" />
        {[[84, 50], [116, 50], [100, 78]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={dark} stroke="#4a5168" />)}
        <rect x={93} y={88} width={14} height={8} rx={2} fill="#4a5168" />
      </g>) },
  { id: 'trs', name: '1/4" TRS (6.35 mm)', color: '#35e0ff', where: 'Headphones, balanced monitor outs/ins, insert cables, expression pedals.',
    carries: 'Either STEREO unbalanced (headphones: Tip L, Ring R, Sleeve ground) or MONO balanced (line outs). Two black rings.',
    art: <JackPlug rings={2} color="#35e0ff" /> },
  { id: 'ts', name: '1/4" TS (6.35 mm)', color: '#ff3d8b', where: 'Guitar and bass cables, pedals, older keyboards.',
    carries: 'Mono UNBALANCED: Tip = signal, Sleeve = ground/shield. One black ring. Keep runs short (under ~6 m) to avoid hum and treble loss.',
    art: <JackPlug rings={1} color="#ff3d8b" /> },
  { id: 'mini', name: '1/8" TRS (3.5 mm)', color: '#9b6bff', where: 'Earbuds, phones, laptops, some USB mics\' headphone jacks.',
    carries: 'Usually stereo headphone audio (TRRS adds a mic contact on phone headsets). Cheap adapters to 1/4" are normal.',
    art: <JackPlug rings={2} small color="#9b6bff" /> },
  { id: 'rca', name: 'RCA (phono)', color: '#ff4d5e', where: 'Turntables, DJ gear, hi-fi, older consumer equipment and some monitor inputs.',
    carries: 'Mono unbalanced consumer line level (−10 dBV), usually in red (R) / white (L) pairs. Also S/PDIF coax digital.',
    art: (
      <g>
        <rect x={10} y={42} width={60} height={36} rx={8} fill="#1d2230" stroke="#ff4d5e" strokeWidth={2} />
        <rect x={70} y={44} width={44} height={32} rx={2} fill={metal} />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={76 + k * 9} y={44} width={3} height={32} fill="#6b7488" />)}
        <rect x={114} y={56} width={30} height={8} rx={3} fill={metal} />
      </g>) },
  { id: 'usbc', name: 'USB-C', color: '#5dff9e', where: 'Modern interfaces, USB mics, phones, laptops.',
    carries: 'Digital audio data + control + power (bus power). Reversible. Watch out: some USB-C cables are charge-only and carry no data.',
    art: (
      <g>
        <rect x={40} y={36} width={120} height={48} rx={24} fill="#1d2230" stroke="#5dff9e" strokeWidth={3} />
        <rect x={56} y={48} width={88} height={24} rx={12} fill={dark} />
        <rect x={68} y={56} width={64} height={8} rx={4} fill="#343b50" />
        {Array.from({ length: 8 }).map((_, k) => <rect key={k} x={72 + k * 7.5} y={57} width={3.5} height={6} fill="#c9a84a" />)}
      </g>) },
  { id: 'usba', name: 'USB-A', color: '#5dff9e', where: 'Older computers, hubs, many USB mics and MIDI keyboards (USB-B on the device end).',
    carries: 'Digital data + 5 V power. Only goes in one way (the "third try" rule). Same audio as USB-C, older shape.',
    art: (
      <g>
        <rect x={42} y={38} width={116} height={44} rx={3} fill={metal} />
        <rect x={50} y={46} width={100} height={28} fill={dark} />
        <rect x={50} y={46} width={100} height={12} fill="#2b5fd9" />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={60 + k * 22} y={48} width={12} height={6} fill="#c9a84a" />)}
        <rect x={70} y={64} width={14} height={6} fill="#343b50" /><rect x={116} y={64} width={14} height={6} fill="#343b50" />
      </g>) },
  { id: 'midi', name: 'MIDI 5-pin DIN', color: '#facc15', where: 'Hardware synths, drum machines, older keyboards, MIDI interfaces.',
    carries: 'MIDI data only (notes, CC, clock), NOT audio. One direction per cable: OUT → IN. 31.25 kbit/s since 1983.',
    art: (
      <g>
        <circle cx={100} cy={60} r={44} fill="#1d2230" stroke="#facc15" strokeWidth={3} />
        <circle cx={100} cy={60} r={34} fill={metal} />
        <circle cx={100} cy={60} r={30} fill={dark} />
        {[180, 225, 270, 315, 360].map((a) => {
          const r = (a * Math.PI) / 180;
          return <circle key={a} cx={100 + Math.cos(r) * 18} cy={60 + Math.sin(r) * 18} r={3.5} fill={metal} />;
        })}
        <rect x={96} y={86} width={8} height={6} fill={metal} />
      </g>) },
  { id: 'speakon', name: 'speakON (NL4)', color: '#fb923c', where: 'Power amps to passive PA speakers and guitar cabs (pro live audio).',
    carries: 'High-current SPEAKER level from a power amp. Locks with a twist. Never use instrument cables for speaker runs.',
    art: (
      <g>
        <circle cx={100} cy={60} r={44} fill="#1d2230" stroke="#fb923c" strokeWidth={3} />
        <circle cx={100} cy={60} r={30} fill={dark} stroke="#4a5168" strokeWidth={2} />
        <circle cx={100} cy={60} r={10} fill="#343b50" />
        {[0, 120, 240].map((a) => {
          const r = a * Math.PI / 180;
          return <rect key={a} x={100 + Math.cos(r) * 22 - 5} y={60 + Math.sin(r) * 22 - 3} width={10} height={6} rx={2} fill="#4a5168" transform={`rotate(${a} ${100 + Math.cos(r) * 22} ${60 + Math.sin(r) * 22})`} />;
        })}
        <rect x={60} y={20} width={10} height={14} rx={2} fill="#fb923c" opacity={0.7} />
      </g>) },
  { id: 'toslink', name: 'Optical (TOSLINK / ADAT)', color: '#f472b6', where: 'Expanding an interface with 8 more preamps (ADAT), TVs, consoles.',
    carries: 'Digital audio as LIGHT: stereo S/PDIF, or 8 channels at 48 kHz via ADAT lightpipe. Immune to ground hum.',
    art: (
      <g>
        <path d="M58 36 h84 v40 l-14 12 h-56 l-14 -12 z" fill="#1d2230" stroke="#f472b6" strokeWidth={3} />
        <rect x={86} y={52} width={28} height={18} rx={3} fill={dark} />
        <circle cx={100} cy={61} r={5} fill="#ff4d5e" style={{ filter: 'drop-shadow(0 0 6px #ff4d5e)' }} />
      </g>) },
];

export default function CableId() {
  const [mode, setMode] = useState<'game' | 'learn'>('game');
  const [seed, setSeed] = useState(0);
  const order = useMemo(() => [...CONNS].sort(() => Math.random() - 0.5), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [sel, setSel] = useState<Conn>(CONNS[0]);
  const done = i >= order.length;
  const cur = order[Math.min(i, order.length - 1)];

  const choices = useMemo(() => {
    if (done) return [];
    const others = CONNS.filter((c) => c.id !== cur.id).sort(() => Math.random() - 0.5).slice(0, 3);
    return [...others, cur].sort(() => Math.random() - 0.5);
  }, [cur, done]);

  const answer = (id: string) => {
    if (picked) return;
    setPicked(id);
    if (id === cur.id) {
      setScore((s) => s + 1);
      setStreak((s) => { const n = s + 1; setBest((b) => Math.max(b, n)); return n; });
    } else setStreak(0);
  };
  const next = () => { setPicked(null); setI((x) => x + 1); };
  const restart = () => { setSeed((s) => s + 1); setI(0); setPicked(null); setScore(0); setStreak(0); };

  const Art = ({ c, big }: { c: Conn; big?: boolean }) => (
    <svg viewBox="0 0 200 120" className={`w-full h-auto ${big ? 'max-w-[360px]' : ''}`} style={{ filter: `drop-shadow(0 0 10px ${c.color}55)` }}>{c.art}</svg>
  );

  return (
    <Panel title="Name that connector" accent="var(--color-pink)" right={
      <Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'game', label: 'Game' }, { value: 'learn', label: 'Learn all' }]} />
    }>
      {mode === 'game' ? (
        <>
          <div className="flex flex-wrap gap-2 mb-3">
            <Chip color="var(--color-green)">score {score}/{order.length}</Chip>
            <Chip color="var(--color-amber)">streak {streak}</Chip>
            <Chip color="var(--color-violet)">best {best}</Chip>
            {!done && <Chip color="var(--color-dim)">#{i + 1}</Chip>}
          </div>
          {done ? (
            <div className="rounded-2xl border border-green/40 bg-green/5 p-6 text-center rise-in">
              <div className="font-display text-3xl font-bold text-green glow-green">{score}/{order.length}</div>
              <div className="text-dim mt-1">{score === order.length ? 'Flawless. You are now the person everyone hands the cable box to.' : score >= 8 ? 'Solid. A couple more rounds and it sticks for life.' : 'Keep at it: knowing your connectors saves hours of "why is there no sound".'}</div>
              <Button className="mt-4" variant="primary" onClick={restart}>Play again</Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4 items-center">
              <div className="rounded-2xl bg-black/70 border border-line p-4 flex items-center justify-center scanlines min-h-[200px]" key={cur.id}>
                <div className="w-full rise-in"><Art c={cur} big /></div>
              </div>
              <div>
                <Label className="mb-2">What is this?</Label>
                <div className="grid gap-2">
                  {choices.map((c) => {
                    const st = !picked ? 'idle' : c.id === cur.id ? 'right' : c.id === picked ? 'wrong' : 'dim';
                    return (
                      <button key={c.id} type="button" onClick={() => answer(c.id)} disabled={!!picked}
                        className={`text-left rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${st === 'idle' ? 'border-line-2 bg-panel-2/60 hover:border-pink/70' : st === 'right' ? 'border-green bg-green/10' : st === 'wrong' ? 'border-red bg-red/10' : 'border-line text-faint'}`}>
                        {c.name}
                      </button>
                    );
                  })}
                </div>
                {picked && (
                  <div className="mt-3 rounded-xl border border-line bg-panel-2/50 p-3 text-sm rise-in">
                    <div className={`font-semibold ${picked === cur.id ? 'text-green' : 'text-amber'}`}>{picked === cur.id ? 'Correct!' : `It's ${cur.name}.`}</div>
                    <div className="text-text/85 mt-1"><span className="text-dim">Carries: </span>{cur.carries}</div>
                    <div className="text-text/85 mt-1"><span className="text-dim">Where: </span>{cur.where}</div>
                    <div className="flex justify-end mt-2"><Button size="sm" variant="primary" onClick={next}>Next →</Button></div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="grid md:grid-cols-[1fr_1.2fr] gap-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-2">
            {CONNS.map((c) => (
              <button key={c.id} type="button" onClick={() => setSel(c)} title={c.name}
                className={`rounded-xl border p-1.5 bg-black/60 transition-all ${sel.id === c.id ? 'shadow-[0_0_14px_rgba(255,61,139,.3)]' : 'border-line hover:border-line-2'}`}
                style={sel.id === c.id ? { borderColor: c.color } : undefined}>
                <Art c={c} />
                <div className="text-[10px] text-dim truncate mt-0.5">{c.name}</div>
              </button>
            ))}
          </div>
          <div className="rounded-2xl border bg-panel-2/40 p-4" style={{ borderColor: sel.color + '66' }}>
            <Art c={sel} big />
            <div className="font-display text-xl font-semibold mt-2" style={{ color: sel.color }}>{sel.name}</div>
            <p className="text-sm text-text/85 mt-1"><span className="text-dim">Carries: </span>{sel.carries}</p>
            <p className="text-sm text-text/85 mt-1"><span className="text-dim">Where: </span>{sel.where}</p>
          </div>
        </div>
      )}
      <Insight color="var(--color-pink)">
        {mode === 'game' && picked && picked !== cur.id
          ? 'The classic mix-up is TS vs TRS: count the black rings. One ring = TS (mono, unbalanced). Two rings = TRS (stereo or balanced).'
          : 'Rule of thumb: the connector shape tells you what it CAN carry; the cable and the jack it plugs into decide what it DOES carry. A TRS jack is balanced on a line out but stereo on a headphone out.'}
      </Insight>
    </Panel>
  );
}
