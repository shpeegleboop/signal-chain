import { useEffect, useMemo, useRef, useState } from 'react';
import { Panel, Segmented, Slider, useRaf } from '@/design-system';

/**
 * Royalty Flow: an animated map of where the money from one "use" of a song goes.
 * General education only (US-centric), not legal or financial advice.
 */

type StreamType = 'stream' | 'radio' | 'sync' | 'youtube';
type NodeId = 'use' | 'dsp' | 'dist' | 'sx' | 'mlc' | 'pro' | 'pub' | 'artist' | 'writer';

const MASTER = '#ffb547';
const COMP = '#9b6bff';

interface FNode { id: NodeId; x: number; y: number; w: number; label: string; sub: string; color: string; info: string }

const NODES: Record<NodeId, Omit<FNode, 'label'> & { label: string }> = {
  use: { id: 'use', x: 20, y: 205, w: 130, label: 'Listener', sub: 'the use', color: '#ece8e1', info: 'Every royalty starts with a USE of the song: a stream, a radio spin, a TV placement, a YouTube video.' },
  dsp: { id: 'dsp', x: 195, y: 205, w: 150, label: 'Platform', sub: 'pays the pool', color: '#35e0ff', info: 'The platform (Spotify, a radio station, a TV network, YouTube) pays out. Streaming services pay a share of revenue pro-rata: they do not pay a fixed price per stream.' },
  dist: { id: 'dist', x: 420, y: 40, w: 175, label: 'Distributor', sub: 'DistroKid · TuneCore · CD Baby', color: MASTER, info: 'Your distributor delivers the recording to stores and collects the MASTER (sound recording) money, then pays you (minus their fee/commission, depending on the model).' },
  sx: { id: 'sx', x: 420, y: 130, w: 175, label: 'SoundExchange', sub: 'non-interactive digital radio', color: MASTER, info: 'US collective for digital performance of SOUND RECORDINGS on non-interactive services (SiriusXM, Pandora radio, webcasters). Statutory split: 50% featured artist, 45% rights owner, 5% non-featured performers. Register yourself as both artist AND rights owner if you self-release.' },
  mlc: { id: 'mlc', x: 420, y: 250, w: 175, label: 'The MLC', sub: 'US streaming mechanicals', color: COMP, info: 'The Mechanical Licensing Collective (US, since 2021) collects the mechanical royalties from on-demand streaming and download services under the blanket license, and pays publishers or self-administered songwriters.' },
  pro: { id: 'pro', x: 420, y: 350, w: 175, label: 'PRO', sub: 'ASCAP · BMI · SESAC · SOCAN · PRS', color: COMP, info: 'Performing Rights Organizations collect PERFORMANCE royalties for the COMPOSITION (radio, streams, TV, venues) and pay the writer share directly to songwriters and the publisher share to publishers. You join one as a writer.' },
  pub: { id: 'pub', x: 665, y: 280, w: 175, label: 'Publisher / admin', sub: 'or Songtrust-style admin', color: COMP, info: 'A publisher (or a publishing administrator if you self-publish) registers your songs worldwide and collects the publisher share, mechanicals and sync fees for the composition. Admin deals typically take ~15–20%.' },
  artist: { id: 'artist', x: 665, y: 80, w: 175, label: 'Artist / label', sub: '℗ master owner', color: MASTER, info: 'Whoever owns the MASTER recording. If you self-release, that is you. Labels own the masters on most traditional deals and pay the artist a royalty rate.' },
  writer: { id: 'writer', x: 665, y: 370, w: 175, label: 'Songwriter', sub: '© composition', color: COMP, info: 'The people who wrote the music and lyrics. They are paid on the composition side, completely separately from the recording. A guitarist who co-wrote the riff can be a writer too: put it on the split sheet.' },
};
const NH = 46;

interface Flow { from: NodeId; to: NodeId; side: 'master' | 'comp'; weight: number; label?: string }
interface Scenario {
  label: string;
  useLabel: string;
  platformLabel: string;
  headline: string;
  flows: Flow[];
  notes: string[];
  blocked?: { text: string; x: number; y: number };
}

const SCENARIOS: Record<StreamType | 'radio-digital', Scenario> = {
  stream: {
    label: 'On-demand stream',
    useLabel: 'Spotify play',
    platformLabel: 'Spotify / Apple',
    headline: 'One on-demand stream splits into a MASTER payment and a COMPOSITION payment, and the composition side splits again into mechanical + performance.',
    flows: [
      { from: 'use', to: 'dsp', side: 'master', weight: 6 },
      { from: 'dsp', to: 'dist', side: 'master', weight: 5, label: 'master royalty' },
      { from: 'dist', to: 'artist', side: 'master', weight: 5 },
      { from: 'dsp', to: 'mlc', side: 'comp', weight: 1, label: 'mechanical' },
      { from: 'mlc', to: 'pub', side: 'comp', weight: 1 },
      { from: 'pub', to: 'writer', side: 'comp', weight: 1 },
      { from: 'dsp', to: 'pro', side: 'comp', weight: 1, label: 'performance' },
      { from: 'pro', to: 'writer', side: 'comp', weight: 1 },
      { from: 'pro', to: 'pub', side: 'comp', weight: 1 },
    ],
    notes: [
      'Streaming services pay a share of their revenue into a pool, split by stream share. The often-quoted "$0.003–$0.005 per stream" is an average across the master side, not a fixed rate.',
      'The recording side typically receives several times more than the composition side, which is why the master coins outnumber the purple ones here.',
      'Since 2024 Spotify only pays recording royalties on tracks with at least 1,000 streams in the previous 12 months (policy as announced; check current terms).',
      'Self-releasing? You need a distributor (master money) AND a PRO + publishing admin or MLC registration (composition money). Many artists leave composition money uncollected.',
    ],
  },
  radio: {
    label: 'Radio play',
    useLabel: 'FM radio spin',
    platformLabel: 'AM/FM station',
    headline: 'US terrestrial (AM/FM) radio pays songwriters through PROs but pays NOTHING for the sound recording. Toggle to digital radio to see SoundExchange.',
    flows: [
      { from: 'use', to: 'dsp', side: 'comp', weight: 3 },
      { from: 'dsp', to: 'pro', side: 'comp', weight: 3, label: 'performance' },
      { from: 'pro', to: 'writer', side: 'comp', weight: 2 },
      { from: 'pro', to: 'pub', side: 'comp', weight: 2 },
    ],
    blocked: { text: '✗ no US master royalty for AM/FM', x: 455, y: 112 },
    notes: [
      'The US is one of the few major markets where AM/FM stations do not pay performers or labels for the recording. Most other countries pay "neighbouring rights" for the master.',
      'Outside the US, neighbouring-rights societies (e.g. PPL in the UK) collect the recording side of broadcast and public performance.',
    ],
  },
  'radio-digital': {
    label: 'Radio play',
    useLabel: 'SiriusXM / Pandora radio',
    platformLabel: 'Non-interactive digital',
    headline: 'Non-interactive digital radio pays the RECORDING via SoundExchange (50% featured artist / 45% rights owner / 5% session players) plus the composition via PROs.',
    flows: [
      { from: 'use', to: 'dsp', side: 'master', weight: 4 },
      { from: 'dsp', to: 'sx', side: 'master', weight: 4, label: 'digital performance' },
      { from: 'sx', to: 'artist', side: 'master', weight: 4, label: '50% + 45%' },
      { from: 'dsp', to: 'pro', side: 'comp', weight: 2, label: 'performance' },
      { from: 'pro', to: 'writer', side: 'comp', weight: 1 },
      { from: 'pro', to: 'pub', side: 'comp', weight: 1 },
    ],
    notes: [
      'SoundExchange pays you directly; distributors do not collect this. Register as featured artist and (if self-released) as the sound recording rights owner.',
      '"Non-interactive" = the listener cannot pick the exact song (radio-style). On-demand plays on Spotify are interactive and paid through your distributor instead.',
    ],
  },
  sync: {
    label: 'Sync placement',
    useLabel: 'Song in a TV show',
    platformLabel: 'Licensee (TV/film/ad/game)',
    headline: 'A sync deal needs TWO licenses: a master-use license (recording) and a sync license (composition). Each pays an upfront fee; when the show airs, the PRO pays performance royalties too.',
    flows: [
      { from: 'use', to: 'dsp', side: 'master', weight: 3 },
      { from: 'dsp', to: 'artist', side: 'master', weight: 4, label: 'master-use fee' },
      { from: 'dsp', to: 'pub', side: 'comp', weight: 4, label: 'sync fee' },
      { from: 'pub', to: 'writer', side: 'comp', weight: 3 },
      { from: 'dsp', to: 'pro', side: 'comp', weight: 1, label: 'broadcast (cue sheet)' },
      { from: 'pro', to: 'writer', side: 'comp', weight: 1 },
    ],
    notes: [
      'Fees range from "exposure" (avoid) to tens of thousands for ads; indie TV syncs are commonly in the hundreds to low thousands. Approximate and wildly variable.',
      'Owning both the master and the publishing ("one-stop") makes you much easier to license. Have clean instrumentals and stems ready: supervisors ask for them.',
      'Broadcast performance royalties are paid from the cue sheet the production files with the PRO.',
    ],
  },
  youtube: {
    label: 'YouTube',
    useLabel: 'Video with your song',
    platformLabel: 'YouTube (Content ID)',
    headline: 'YouTube ad revenue is claimed through Content ID: the recording side via your distributor, the composition side via a publisher/admin and PROs.',
    flows: [
      { from: 'use', to: 'dsp', side: 'master', weight: 5 },
      { from: 'dsp', to: 'dist', side: 'master', weight: 4, label: 'Content ID (sound recording)' },
      { from: 'dist', to: 'artist', side: 'master', weight: 4 },
      { from: 'dsp', to: 'pub', side: 'comp', weight: 2, label: 'composition (publishing)' },
      { from: 'pub', to: 'writer', side: 'comp', weight: 2 },
      { from: 'dsp', to: 'pro', side: 'comp', weight: 1, label: 'performance' },
      { from: 'pro', to: 'writer', side: 'comp', weight: 1 },
    ],
    notes: [
      'Content ID matches your audio inside other people\'s videos (covers, vlogs, dance clips) and lets you monetize, track or block them.',
      'Careful: do NOT opt into Content ID for songs using non-exclusive beats or samples you do not fully own. It triggers false claims and disputes.',
      'Your own channel\'s ad revenue (YouTube Partner Program) is separate from the royalties claimed via Content ID.',
    ],
  },
};

function boxCenter(id: NodeId) {
  const n = NODES[id];
  return { lx: n.x, rx: n.x + n.w, cy: n.y + NH / 2 };
}
function flowPath(f: Flow) {
  const a = boxCenter(f.from), b = boxCenter(f.to);
  // same column (pub → writer, pro → pub): vertical-ish curve on the right side
  if (Math.abs(NODES[f.from].x - NODES[f.to].x) < 10) {
    const x = a.rx;
    return `M ${x} ${a.cy} C ${x + 40} ${a.cy}, ${x + 40} ${b.cy}, ${x} ${b.cy}`;
  }
  const x1 = a.rx, x2 = b.lx;
  const dx = Math.max(30, (x2 - x1) / 2);
  return `M ${x1} ${a.cy} C ${x1 + dx} ${a.cy}, ${x2 - dx} ${b.cy}, ${x2} ${b.cy}`;
}

const VB_W = 860;
const VB_H = 440;

export default function RoyaltyFlow({ stream = 'stream' }: { stream?: StreamType }) {
  const [type, setType] = useState<StreamType>(SCENARIOS[stream] ? stream : 'stream');
  const [digital, setDigital] = useState(false);
  const [focus, setFocus] = useState<NodeId | null>(null);
  const [streams, setStreams] = useState(100000);
  const key = type === 'radio' && digital ? 'radio-digital' : type;
  const sc = SCENARIOS[key];

  // coins
  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const coinRefs = useRef<(SVGCircleElement | null)[]>([]);
  const counterRefs = useRef<Partial<Record<NodeId, SVGTextElement | null>>>({});
  const t0 = useRef(performance.now());
  const counts = useRef<Partial<Record<NodeId, number>>>({});
  const lastCycle = useRef<number[]>([]);

  /** Flows ordered into "hops" so coins travel use→dsp first, then onward. */
  const coins = useMemo(() => {
    const depth: Partial<Record<NodeId, number>> = { use: 0 };
    for (let k = 0; k < 4; k++) sc.flows.forEach((f) => { if (depth[f.from] !== undefined) depth[f.to] = Math.max(depth[f.to] ?? 0, (depth[f.from] ?? 0) + 1); });
    const list: { flow: number; delay: number; side: Flow['side'] }[] = [];
    sc.flows.forEach((f, fi) => {
      const hop = depth[f.from] ?? 0;
      for (let i = 0; i < f.weight; i++) list.push({ flow: fi, delay: hop * 0.9 + i * 0.16, side: f.side });
    });
    return list;
  }, [sc]);

  useEffect(() => {
    t0.current = performance.now();
    counts.current = {};
    lastCycle.current = coins.map(() => -1);
    Object.values(counterRefs.current).forEach((el) => el && (el.textContent = ''));
  }, [coins]);

  const CYCLE = 4.2;
  const DUR = 0.85;
  useRaf(() => {
    const now = (performance.now() - t0.current) / 1000;
    coins.forEach((c, i) => {
      const el = coinRefs.current[i];
      const path = pathRefs.current[`${key}-${c.flow}`];
      if (!el || !path) return;
      const cycle = Math.floor(now / CYCLE);
      const local = now - cycle * CYCLE - c.delay;
      const t = local / DUR;
      if (t < 0 || t > 1) {
        el.setAttribute('opacity', '0');
        if (t > 1 && lastCycle.current[i] !== cycle) {
          lastCycle.current[i] = cycle;
          const to = sc.flows[c.flow].to;
          const terminal = to === 'artist' || to === 'writer' || (to === 'pub' && !sc.flows.some((f) => f.from === 'pub'));
          if (terminal) {
            counts.current[to] = (counts.current[to] ?? 0) + 1;
            const ct = counterRefs.current[to];
            if (ct) ct.textContent = `+${counts.current[to]}`;
          }
        }
        return;
      }
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = path.getPointAtLength(e * path.getTotalLength());
      el.setAttribute('cx', String(p.x));
      el.setAttribute('cy', String(p.y));
      el.setAttribute('opacity', String(Math.sin(Math.PI * t) * 0.6 + 0.4));
    });
  });

  const active = new Set<NodeId>(sc.flows.flatMap((f) => [f.from, f.to]));
  const masterWeight = sc.flows.filter((f) => f.side === 'master' && f.from === 'dsp').reduce((a, f) => a + f.weight, 0);
  const compWeight = sc.flows.filter((f) => f.side === 'comp' && f.from === 'dsp').reduce((a, f) => a + f.weight, 0);
  const label = (id: NodeId) => (id === 'use' ? sc.useLabel : id === 'dsp' ? sc.platformLabel : NODES[id].label);

  // very rough illustrative estimator for on-demand streams (USD, approximate)
  const lo = streams * 0.003, hi = streams * 0.005;
  const usd = (v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `$${v.toFixed(0)}`);

  return (
    <Panel title="Royalty Flow" accent="#9b6bff" right={<span className="text-[10px] uppercase tracking-[0.16em] text-faint font-semibold">General education · not legal/financial advice</span>}>
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <Segmented<StreamType>
          value={type}
          onChange={(v) => { setType(v); setFocus(null); }}
          options={(['stream', 'radio', 'sync', 'youtube'] as StreamType[]).map((v) => ({ value: v, label: SCENARIOS[v].label }))}
        />
        {type === 'radio' && (
          <Segmented<'fm' | 'digital'>
            size="sm"
            value={digital ? 'digital' : 'fm'}
            onChange={(v) => setDigital(v === 'digital')}
            options={[{ value: 'fm', label: 'AM/FM (US)' }, { value: 'digital', label: 'Digital non-interactive' }]}
          />
        )}
        <div className="flex items-center gap-3 text-[11px] ml-auto">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: MASTER, boxShadow: `0 0 8px ${MASTER}` }} />Master ℗ (recording)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: COMP, boxShadow: `0 0 8px ${COMP}` }} />Composition © (song)</span>
        </div>
      </div>

      <div className="text-sm text-text/90 mb-3 min-h-[2.6em]">{sc.headline}</div>

      <div className="rounded-xl border border-line bg-black/70 overflow-hidden scanlines">
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block w-full h-auto select-none">
          <defs>
            <filter id="rf-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <text x={420} y={22} fill="#5d6375" fontSize={10} fontWeight={700} letterSpacing={2}>COLLECTORS</text>
          <text x={665} y={22} fill="#5d6375" fontSize={10} fontWeight={700} letterSpacing={2}>WHO GETS PAID</text>
          {sc.flows.map((f, i) => {
            const col = f.side === 'master' ? MASTER : COMP;
            const d = flowPath(f);
            return (
              <g key={`${key}-${i}`}>
                <path d={d} stroke={col} strokeOpacity={0.18} strokeWidth={2 + f.weight * 1.6} fill="none" />
                <path ref={(el) => { pathRefs.current[`${key}-${i}`] = el; }} d={d} stroke={col} strokeOpacity={0.7} strokeWidth={1.4} fill="none" strokeDasharray="4 5" />
              </g>
            );
          })}
          {sc.flows.map((f, i) => {
            if (!f.label) return null;
            const a = boxCenter(f.from), b = boxCenter(f.to);
            const x = (a.rx + b.lx) / 2, y = (a.cy + b.cy) / 2 - 6;
            return <text key={`l-${key}-${i}`} x={x} y={y} fill={f.side === 'master' ? MASTER : COMP} fontSize={10} fontWeight={600} textAnchor="middle" style={{ paintOrder: 'stroke', stroke: '#06070b', strokeWidth: 4 }}>{f.label}</text>;
          })}
          {sc.blocked && (
            <text x={sc.blocked.x} y={sc.blocked.y} fill="#ff4d5e" fontSize={12} fontWeight={700} filter="url(#rf-glow)">{sc.blocked.text}</text>
          )}
          {(Object.keys(NODES) as NodeId[]).map((id) => {
            const n = NODES[id];
            const on = active.has(id);
            const sel = focus === id;
            return (
              <g key={id} className="cursor-pointer" opacity={on ? 1 : 0.28} onClick={() => setFocus(sel ? null : id)}>
                <rect x={n.x} y={n.y} width={n.w} height={NH} rx={10} fill={sel ? n.color + '30' : '#10131b'} stroke={n.color} strokeOpacity={on ? 0.9 : 0.4} strokeWidth={sel ? 2.4 : 1.3} filter={on && (id === 'artist' || id === 'writer') ? 'url(#rf-glow)' : undefined} />
                <text x={n.x + 12} y={n.y + 19} fill="#ece8e1" fontSize={13} fontWeight={700}>{label(id)}</text>
                <text x={n.x + 12} y={n.y + 35} fill="#9096a6" fontSize={9.5}>{n.sub}</text>
                {(id === 'artist' || id === 'writer' || id === 'pub') && (
                  <text ref={(el) => { counterRefs.current[id] = el; }} x={n.x + n.w - 10} y={n.y + 19} fill={n.color} fontSize={12} fontWeight={700} textAnchor="end" fontFamily="JetBrains Mono, monospace" />
                )}
              </g>
            );
          })}
          {coins.map((c, i) => (
            <circle
              key={`${key}-c-${i}`}
              ref={(el) => { coinRefs.current[i] = el; }}
              r={c.side === 'master' ? 5.5 : 5}
              fill={c.side === 'master' ? MASTER : COMP}
              stroke="#fff"
              strokeOpacity={0.6}
              strokeWidth={1}
              opacity={0}
              filter="url(#rf-glow)"
            />
          ))}
        </svg>
      </div>

      <div className="mt-3 grid md:grid-cols-[1fr_260px] gap-3">
        <div className="rounded-xl border border-line bg-black/40 px-4 py-3 text-sm">
          {focus ? (
            <>
              <div className="font-display font-semibold mb-1" style={{ color: NODES[focus].color }}>{label(focus)}</div>
              <div className="text-text/85">{NODES[focus].info}</div>
            </>
          ) : (
            <ul className="list-disc pl-5 space-y-1.5 text-text/85">
              {sc.notes.map((n) => <li key={n}>{n}</li>)}
            </ul>
          )}
          <div className="text-[11px] text-faint mt-2">Click any box for what it does. Coin counts are illustrative proportions, not real amounts.</div>
        </div>
        <div className="rounded-xl border border-line bg-black/40 px-4 py-3">
          <div className="text-[10px] uppercase tracking-[0.16em] text-faint font-semibold mb-2">Split of this use</div>
          {masterWeight + compWeight > 0 && (
            <div className="h-3 rounded-full overflow-hidden flex border border-line">
              <div style={{ width: `${(masterWeight / (masterWeight + compWeight)) * 100}%`, background: MASTER, boxShadow: `0 0 10px ${MASTER}` }} />
              <div style={{ width: `${(compWeight / (masterWeight + compWeight)) * 100}%`, background: COMP, boxShadow: `0 0 10px ${COMP}` }} />
            </div>
          )}
          <div className="flex justify-between text-[11px] mt-1 font-mono">
            <span style={{ color: MASTER }}>℗ {masterWeight ? 'recording' : 'nothing'}</span>
            <span style={{ color: COMP }}>© song</span>
          </div>
          {type === 'stream' && (
            <div className="mt-3">
              <Slider label="Streams" min={1000} max={1000000} step={1000} value={streams} onChange={setStreams} format={(v) => v.toLocaleString()} />
              <div className="text-xs text-dim mt-1">
                Master side, very roughly: <span className="font-mono text-amber">{usd(lo)}–{usd(hi)}</span> before your distributor/label cut. The composition side is paid separately.
              </div>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}
