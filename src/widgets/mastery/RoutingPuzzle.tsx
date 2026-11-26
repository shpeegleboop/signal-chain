import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Multitrack, type StemDef } from '@/audio/multitrack';
import { getDemoSong, type DemoStemId } from '@/audio/demoSong';
import { Panel, Button, Segmented, PlayButton, LevelMeter } from '@/design-system';
import { useProgress } from '@/state/progress';

/* ------------------------------------------------------------------ */
/* Puzzle model                                                        */
/* ------------------------------------------------------------------ */
type Kind = 'track' | 'bus' | 'return' | 'master';
type Cable = 'out' | 'send' | 'sc';

interface PNode {
  id: string;
  label: string;
  kind: Kind;
  stem?: DemoStemId;
  /** has a compressor with a sidechain input */
  comp?: boolean;
  color: string;
}

interface Routing {
  /** main output of every node (null = unassigned) */
  out: Record<string, string | null>;
  sends: [string, string][];
  sc: [string, string][];
}

interface Level {
  title: string;
  brief: string;
  nodes: PNode[];
  check: (r: Routing) => string[];
  win: string;
}

const T = (id: DemoStemId, label: string, color: string, comp?: boolean): PNode => ({ id, label, kind: 'track', stem: id, color, comp });
const MASTER: PNode = { id: 'master', label: 'Master', kind: 'master', color: '#ff3d8b' };
const REV: PNode = { id: 'rev', label: 'FX Return: Reverb', kind: 'return', color: '#35e0ff' };
const DBUS: PNode = { id: 'dbus', label: 'Drum Bus (glue comp)', kind: 'bus', color: '#9b6bff' };

const hasSend = (r: Routing, a: string, b: string) => r.sends.some(([x, y]) => x === a && y === b);
const hasSc = (r: Routing, a: string, b: string) => r.sc.some(([x, y]) => x === a && y === b);

function checkReverb(r: Routing, issues: string[]) {
  if (r.out.vox === 'rev') issues.push(`The vocal's MAIN OUTPUT goes into the reverb, so the return is now 100% wet and there's no dry voice. Use a **send** for the reverb and keep the output on Master.`);
  else if (r.out.vox !== 'master') issues.push(`The vocal's main output isn't reaching the Master. A send is a *copy*: the dry vocal still needs its own path.`);
  if (!hasSend(r, 'vox', 'rev')) issues.push(`Add a **send** cable from the vocal to the Reverb return.`);
  if (r.out.rev !== 'master') issues.push(`The Reverb return's output isn't connected to the Master, so the wet signal goes nowhere.`);
}
function checkDrums(r: Routing, issues: string[], drums: string[]) {
  drums.forEach((d) => {
    if (r.out[d] === 'master') issues.push(`${cap(d)} still goes straight to the Master. Route its **output** to the Drum Bus.`);
    else if (r.out[d] !== 'dbus') issues.push(`${cap(d)}'s output is unassigned or in the wrong place: send it to the Drum Bus.`);
    if (hasSend(r, d, 'dbus')) issues.push(`${cap(d)} has a send to the Drum Bus *and* an output. That's a parallel copy: the drum would be doubled (and phasey). Remove the send.`);
  });
  if (r.out.dbus !== 'master') issues.push(`The Drum Bus output must feed the Master, or you've silenced every drum.`);
  if (r.out.bass === 'dbus') issues.push(`Bass isn't a drum. On the drum bus, the glue compressor would pump on every bass note. Give it its own path to Master.`);
}
function checkSidechain(r: Routing, issues: string[]) {
  if (!hasSc(r, 'kick', 'bass')) issues.push(`Patch a **sidechain** cable from the Kick into the Bass compressor's key input.`);
  r.sc.filter(([a, b]) => b === 'bass' && a !== 'kick').forEach(([a]) => issues.push(`${cap(a)} is keying the bass compressor. We want the bass to duck for the KICK only.`));
  if (r.out.kick !== 'master' && r.out.kick !== 'dbus') issues.push(`The kick's output disappeared. A sidechain is a listen-only key input: the kick still needs its own output.`);
  if (r.out.bass !== 'master') issues.push(`The bass's main output must reach the Master.`);
}
const cap = (s: string) => ({ kick: 'Kick', snare: 'Snare', hats: 'Hats', bass: 'Bass', gtrL: 'Guitar L', gtrR: 'Guitar R', keys: 'Keys', vox: 'Vocal' } as Record<string, string>)[s] ?? s;

const LEVELS: Level[] = [
  {
    title: 'Reverb on a send',
    brief: 'Give the vocal some space with ONE shared reverb on an FX return, keeping the dry vocal intact.',
    nodes: [T('vox', 'Lead Vocal', '#facc15'), T('gtrL', 'Guitar L', '#fb923c'), T('gtrR', 'Guitar R', '#ffb547'), REV, MASTER],
    check: (r) => {
      const i: string[] = [];
      checkReverb(r, i);
      ['gtrL', 'gtrR'].forEach((g) => r.out[g] !== 'master' && i.push(`${cap(g)} lost its path to the Master.`));
      return i;
    },
    win: 'Vocal dry on its own path + a post-fader send feeding a 100% wet reverb return. Pull the vocal fader down and the reverb follows, which is exactly why sends are post-fader by default.',
  },
  {
    title: 'Build a drum bus',
    brief: 'Group kick, snare and hats into a Drum Bus so one fader and one glue compressor control the whole kit.',
    nodes: [T('kick', 'Kick', '#8b5cf6'), T('snare', 'Snare', '#3b82f6'), T('hats', 'Hi-Hats', '#f472b6'), T('bass', 'Bass', '#22d3ee'), DBUS, MASTER],
    check: (r) => {
      const i: string[] = [];
      checkDrums(r, i, ['kick', 'snare', 'hats']);
      if (r.out.bass !== 'master' && r.out.bass !== 'dbus') i.push(`The bass needs a path to the Master.`);
      return i;
    },
    win: 'Drums → Drum Bus → Master. Now one fader rides the whole kit and the bus compressor "glues" the hits together. This is the same idea as a guitar bus or a vocal bus.',
  },
  {
    title: 'Sidechain the bass',
    brief: 'Make the bass duck a few dB every time the kick hits, so the low end stops fighting.',
    nodes: [T('kick', 'Kick', '#8b5cf6'), T('bass', 'Bass + Comp', '#22d3ee', true), T('gtrL', 'Guitar L', '#fb923c'), MASTER],
    check: (r) => {
      const i: string[] = [];
      checkSidechain(r, i);
      if (r.out.gtrL !== 'master') i.push(`Guitar L lost its path to the Master.`);
      return i;
    },
    win: 'The kick now feeds the compressor\'s key input: the comp "listens" to the kick but squashes the bass. Classic EDM pumping uses the same trick, just exaggerated.',
  },
  {
    title: 'Boss level: full session',
    brief: 'All three at once: drum bus, vocal reverb send, and kick-keyed bass. Everything must reach the Master.',
    nodes: [
      T('kick', 'Kick', '#8b5cf6'), T('snare', 'Snare', '#3b82f6'), T('hats', 'Hi-Hats', '#f472b6'), T('bass', 'Bass + Comp', '#22d3ee', true),
      T('gtrL', 'Guitar L', '#fb923c'), T('gtrR', 'Guitar R', '#ffb547'), T('vox', 'Lead Vocal', '#facc15'), DBUS, REV, MASTER,
    ],
    check: (r) => {
      const i: string[] = [];
      checkDrums(r, i, ['kick', 'snare', 'hats']);
      checkReverb(r, i);
      checkSidechain(r, i);
      ['gtrL', 'gtrR'].forEach((g) => r.out[g] !== 'master' && i.push(`${cap(g)} lost its path to the Master.`));
      return [...new Set(i)];
    },
    win: 'That is a real mix template: buses, an FX return, a sidechain. Save something like this as a template in your DAW and you will never build it from scratch again.',
  },
];

const initialRouting = (lv: Level): Routing => ({
  out: Object.fromEntries(lv.nodes.map((n) => [n.id, n.kind === 'track' ? 'master' : null])),
  sends: [],
  sc: [],
});

const CABLE_COLOR: Record<Cable, string> = { out: '#ffb547', send: '#35e0ff', sc: '#ff3d8b' };
const CABLE_LABEL: Record<Cable, string> = { out: 'Output', send: 'Send', sc: 'Sidechain' };

/* ------------------------------------------------------------------ */
/* Layout                                                               */
/* ------------------------------------------------------------------ */
const W = 820;
const NW = 170;
const NH = 38;
const GAP = 12;
interface Box { x: number; y: number; n: PNode }

function layout(nodes: PNode[]) {
  const tracks = nodes.filter((n) => n.kind === 'track');
  const mids = nodes.filter((n) => n.kind === 'bus' || n.kind === 'return');
  const H = Math.max(tracks.length * (NH + GAP) + 40, 200);
  const boxes: Record<string, Box> = {};
  tracks.forEach((n, i) => (boxes[n.id] = { x: 20, y: 30 + i * (NH + GAP), n }));
  const midTotal = mids.length * (NH + 40) - 40;
  mids.forEach((n, i) => (boxes[n.id] = { x: 330, y: H / 2 - midTotal / 2 + i * (NH + 40) - NH / 2 + 10, n }));
  const m = nodes.find((n) => n.kind === 'master')!;
  boxes[m.id] = { x: W - NW - 20, y: H / 2 - NH / 2 + 10, n: m };
  return { boxes, H: H + 20 };
}

function cablePath(a: Box, b: Box, kind: Cable) {
  if (kind === 'sc') {
    // track → track (key input on top-right of target)
    const x1 = a.x + NW, y1 = a.y + NH / 2;
    const x2 = b.x + NW - 18, y2 = b.y;
    const bulge = 90 + Math.abs(y2 - y1) * 0.2;
    return `M ${x1} ${y1} C ${x1 + bulge} ${y1}, ${x2 + 40} ${y2 - 40}, ${x2} ${y2}`;
  }
  const x1 = a.x + NW, y1 = a.y + NH / 2 + (kind === 'send' ? 8 : 0);
  const x2 = b.x, y2 = b.y + NH / 2 + (kind === 'send' ? 8 : 0);
  const dx = Math.max(60, (x2 - x1) / 2);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

/* ------------------------------------------------------------------ */
/* Audio: apply the routing to the demo song for real                  */
/* ------------------------------------------------------------------ */
function makeIr(ctx: BaseAudioContext, seconds = 2.2) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * (i < 200 ? i / 200 : 1);
  }
  return buf;
}

const STEM_DB: Record<DemoStemId, number> = { kick: -2, snare: -3, hats: -8, bass: -4, gtrL: -9, gtrR: -9, keys: -12, vox: -4 };
const STEM_PAN: Partial<Record<DemoStemId, number>> = { gtrL: -0.65, gtrR: 0.65, hats: 0.2 };

class RoutingRig {
  mt: Multitrack;
  dbusIn: GainNode;
  revIn: GainNode;
  revOut: GainNode;
  duck: GainNode;
  rect: WaveShaperNode;
  envLp: BiquadFilterNode;
  depth: WaveShaperNode;
  sendGains: GainNode[] = [];
  scConnected: string | null = null;
  private extra: AudioNode[] = [];

  constructor(stems: StemDef[]) {
    const ctx = engine.ctx;
    this.mt = new Multitrack(stems);
    this.mt.bus.gain.value = 0.75;
    this.mt.channels.forEach((ch) => {
      const id = ch.stem.id as DemoStemId;
      ch.setFaderDb(STEM_DB[id] ?? -6);
      ch.setPan(STEM_PAN[id] ?? 0);
    });
    // drum bus: glue compressor
    this.dbusIn = ctx.createGain();
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -20; glue.ratio.value = 3; glue.attack.value = 0.015; glue.release.value = 0.15; glue.knee.value = 6;
    const mk = ctx.createGain(); mk.gain.value = dbToGain(3);
    this.dbusIn.connect(glue).connect(mk).connect(this.mt.bus);
    // reverb return
    this.revIn = ctx.createGain();
    const conv = ctx.createConvolver();
    conv.buffer = makeIr(ctx);
    this.revOut = ctx.createGain();
    this.revOut.gain.value = 0.9;
    this.revIn.connect(conv).connect(this.revOut);
    // bass ducker (sidechain compressor emulation): kick → |x| → LPF → -depth → duck.gain
    this.duck = ctx.createGain();
    this.rect = ctx.createWaveShaper();
    const n = 1024;
    const abs = new Float32Array(n);
    for (let i = 0; i < n; i++) abs[i] = Math.abs((i / (n - 1)) * 2 - 1);
    this.rect.curve = abs;
    this.envLp = ctx.createBiquadFilter();
    this.envLp.type = 'lowpass';
    this.envLp.frequency.value = 18;
    this.depth = ctx.createWaveShaper();
    const dc = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; dc[i] = -Math.min(0.85, Math.max(0, x) * 6); }
    this.depth.curve = dc;
    this.rect.connect(this.envLp).connect(this.depth).connect(this.duck.gain);
    const bass = this.ch('bass');
    if (bass) bass.setInsert(this.duck, this.duck);
    this.extra = [this.dbusIn, glue, mk, this.revIn, conv, this.revOut, this.duck, this.rect, this.envLp, this.depth];
  }

  ch(id: string) {
    return this.mt.channels.find((c) => c.stem.id === id);
  }

  apply(r: Routing, nodes: PNode[]) {
    const present = new Set(nodes.map((n) => n.id));
    // reset
    this.sendGains.forEach((g) => g.disconnect());
    this.sendGains = [];
    this.mt.channels.forEach((c) => c.analyser.disconnect());
    try { this.revOut.disconnect(); } catch { /* noop */ }
    // track outputs
    this.mt.channels.forEach((c) => {
      const id = c.stem.id;
      if (!present.has(id)) return;
      const o = r.out[id];
      if (o === 'master') c.analyser.connect(this.mt.bus);
      else if (o === 'dbus') c.analyser.connect(this.dbusIn);
      else if (o === 'rev') c.analyser.connect(this.revIn);
    });
    // drum bus output: if unassigned, disconnect into nothing via a mute
    this.dbusIn.gain.setTargetAtTime(r.out.dbus === 'master' ? 1 : 0, engine.now, 0.01);
    if (r.out.rev === 'master') this.revOut.connect(this.mt.bus);
    // sends (post-fader, from the channel's gate)
    r.sends.forEach(([a, b]) => {
      const c = this.ch(a);
      if (!c) return;
      const g = engine.ctx.createGain();
      g.gain.value = b === 'rev' ? dbToGain(-4) : 1;
      c.gate.connect(g).connect(b === 'rev' ? this.revIn : this.dbusIn);
      this.sendGains.push(g);
    });
    // sidechain
    const key = r.sc.find(([, b]) => b === 'bass')?.[0] ?? null;
    if (this.scConnected !== key) {
      if (this.scConnected) { try { this.ch(this.scConnected)?.fader.disconnect(this.rect); } catch { /* noop */ } }
      if (key) this.ch(key)?.fader.connect(this.rect);
      this.scConnected = key;
    }
  }

  dispose() {
    this.sendGains.forEach((g) => g.disconnect());
    if (this.scConnected) { try { this.ch(this.scConnected)?.fader.disconnect(this.rect); } catch { /* noop */ } }
    this.mt.dispose();
    this.extra.forEach((n) => n.disconnect());
  }
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
const KEY = 'mastery-routing-puzzle';

export default function RoutingPuzzle({ level: startLevel = 0 }: { level?: number }) {
  const [li, setLi] = useState(Math.max(0, Math.min(LEVELS.length - 1, Number(startLevel) || 0)));
  const lv = LEVELS[li];
  const [routing, setRouting] = useState<Routing>(() => initialRouting(lv));
  const [cable, setCable] = useState<Cable>('out');
  const [armed, setArmed] = useState<string | null>(null);
  const [checked, setChecked] = useState<string[] | null>(null);
  const [msg, setMsg] = useState('Pick a cable type, click a source, then click a destination. Click a cable to delete it.');
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const rig = useRef<RoutingRig | null>(null);
  const saved = useProgress((s) => s.widgetData[KEY] as { solved?: number[] } | undefined);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const addXp = useProgress((s) => s.addXp);
  const solvedSet = new Set(saved?.solved ?? []);

  const { boxes, H } = useMemo(() => layout(lv.nodes), [lv]);
  const issues = useMemo(() => lv.check(routing), [lv, routing]);
  const solved = issues.length === 0;

  useEffect(() => {
    setRouting(initialRouting(LEVELS[li]));
    setArmed(null);
    setChecked(null);
    setMsg('Pick a cable type, click a source, then click a destination. Click a cable to delete it.');
  }, [li]);

  // keep audio routing in sync
  useEffect(() => {
    rig.current?.apply(routing, lv.nodes);
  }, [routing, lv]);

  useEffect(() => {
    const off = engine.onStopAll(() => setPlaying(false));
    return () => {
      off();
      rig.current?.dispose();
      rig.current = null;
    };
  }, []);

  useEffect(() => {
    if (!rig.current) return;
    if (playing) rig.current.mt.start(0);
    else rig.current.mt.stop();
  }, [playing]);

  const togglePlay = useCallback(async () => {
    if (playing) { setPlaying(false); return; }
    setLoading(true);
    await engine.start();
    if (!rig.current) {
      const song = await getDemoSong();
      if (!rig.current) {
        rig.current = new RoutingRig(song.stems);
        setAnalyser(rig.current.mt.busAnalyser);
      }
    }
    rig.current.apply(routing, lv.nodes);
    setLoading(false);
    setPlaying(true);
  }, [playing, routing, lv]);

  const canConnect = (from: PNode, to: PNode, kind: Cable): string | null => {
    if (from.id === to.id) return 'A node cannot feed itself (that would be a feedback loop).';
    if (from.kind === 'master') return 'The Master is the end of the line: it feeds your speakers, not other channels.';
    if (kind === 'out') {
      if (to.kind === 'track') return 'Track outputs go to a bus, an FX return or the Master, not into another track.';
      if ((from.kind === 'bus' || from.kind === 'return') && to.kind !== 'master') return 'In this puzzle, buses and returns feed the Master.';
    }
    if (kind === 'send') {
      if (from.kind !== 'track') return 'Sends come from track channels in this puzzle.';
      if (to.kind === 'master' || to.kind === 'track') return 'Sends feed an FX return or a bus. A send straight to the Master just doubles the track.';
    }
    if (kind === 'sc') {
      if (!to.comp) return `Only a compressor with a sidechain (key) input can accept a sidechain cable. ${to.label} has none here.`;
      if (from.kind !== 'track') return 'The key signal should come from a track (the kick).';
    }
    return null;
  };

  const clickNode = (n: PNode) => {
    setChecked(null);
    if (!armed) {
      if (n.kind === 'master') { setMsg('The Master is a destination. Click a source first.'); return; }
      setArmed(n.id);
      setMsg(`${n.label} selected. Now click where its ${CABLE_LABEL[cable].toLowerCase()} should go.`);
      return;
    }
    const from = lv.nodes.find((x) => x.id === armed)!;
    setArmed(null);
    const err = canConnect(from, n, cable);
    if (err) { setMsg(err); return; }
    setRouting((r) => {
      if (cable === 'out') return { ...r, out: { ...r.out, [from.id]: n.id } };
      if (cable === 'send') return hasSend(r, from.id, n.id) ? r : { ...r, sends: [...r.sends, [from.id, n.id]] };
      return hasSc(r, from.id, n.id) ? r : { ...r, sc: [...r.sc.filter(([, b]) => b !== n.id), [from.id, n.id]] };
    });
    const explain: Record<Cable, string> = {
      out: `${from.label}'s main output now feeds ${n.label}. Each channel has exactly one main output.`,
      send: `${from.label} now sends a copy to ${n.label}. The dry signal still goes out its main output.`,
      sc: `${from.label} now keys the compressor on ${n.label}: the comp listens to ${from.label} but processes ${n.label}.`,
    };
    setMsg(explain[cable]);
  };

  const removeCable = (kind: Cable, a: string, b: string) => {
    setChecked(null);
    setRouting((r) => {
      if (kind === 'out') return { ...r, out: { ...r.out, [a]: null } };
      if (kind === 'send') return { ...r, sends: r.sends.filter(([x, y]) => !(x === a && y === b)) };
      return { ...r, sc: r.sc.filter(([x, y]) => !(x === a && y === b)) };
    });
    setMsg(`Cable removed.${kind === 'out' ? ' That channel has no main output now, so it is silent.' : ''}`);
  };

  const check = () => {
    setChecked(issues);
    if (issues.length === 0 && !solvedSet.has(li)) {
      setWidgetData(KEY, { solved: [...solvedSet, li] });
      addXp(10);
    }
  };

  const cables: { kind: Cable; a: string; b: string }[] = [
    ...Object.entries(routing.out).filter(([, b]) => b && boxes[b]).map(([a, b]) => ({ kind: 'out' as Cable, a, b: b! })),
    ...routing.sends.map(([a, b]) => ({ kind: 'send' as Cable, a, b })),
    ...routing.sc.map(([a, b]) => ({ kind: 'sc' as Cable, a, b })),
  ];

  const status = checked === null ? null : checked.length === 0 ? 'win' : 'fail';

  return (
    <Panel
      title="Routing Puzzle"
      accent="#35e0ff"
      right={<PlayButton playing={playing} onToggle={togglePlay} label={loading ? 'Loading…' : playing ? 'Stop' : 'Hear my routing'} />}
    >
      <style>{`
        @keyframes rp-flow { to { stroke-dashoffset: -24; } }
        @keyframes rp-pulse { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        @keyframes rp-win { 0% { transform: scale(.96); opacity: 0 } 60% { transform: scale(1.02); opacity: 1 } 100% { transform: scale(1) } }
        @keyframes rp-shake { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-5px) } 75% { transform: translateX(5px) } }
      `}</style>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        {LEVELS.map((L, i) => (
          <button
            key={L.title}
            type="button"
            onClick={() => setLi(i)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
              i === li ? 'border-cyan text-cyan bg-cyan/10 shadow-[0_0_12px_rgba(53,224,255,.3)]' : 'border-line-2 text-dim hover:text-text'
            }`}
          >
            {solvedSet.has(i) ? '✓ ' : `${i + 1}. `}
            {L.title}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-line bg-black/40 px-4 py-3 mb-3">
        <div className="text-[10px] uppercase tracking-[0.18em] text-faint font-semibold">Mission {li + 1}</div>
        <div className="text-sm text-text mt-0.5">{lv.brief}</div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-3">
        <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Cable</span>
        <Segmented<Cable>
          value={cable}
          onChange={(c) => { setCable(c); setArmed(null); }}
          options={(['out', 'send', 'sc'] as Cable[]).map((c) => ({
            value: c,
            label: <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: CABLE_COLOR[c], boxShadow: `0 0 6px ${CABLE_COLOR[c]}` }} />{CABLE_LABEL[c]}</span>,
          }))}
        />
        <Button size="sm" variant="subtle" onClick={() => { setRouting(initialRouting(lv)); setChecked(null); setArmed(null); }}>Reset</Button>
      </div>

      <div className="grid md:grid-cols-[1fr_auto] gap-3 items-stretch">
        <div className="rounded-xl border border-line bg-black/70 overflow-hidden scanlines">
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto select-none">
            <defs>
              <filter id="rp-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            {['TRACKS', 'BUSES / RETURNS', 'OUTPUT'].map((t, i) => (
              <text key={t} x={[20, 330, W - NW - 20][i]} y={18} fill="#5d6375" fontSize={10} fontWeight={700} letterSpacing={2}>{t}</text>
            ))}
            {cables.map(({ kind, a, b }) => {
              const A = boxes[a], B = boxes[b];
              if (!A || !B) return null;
              const d = cablePath(A, B, kind);
              const col = CABLE_COLOR[kind];
              return (
                <g key={`${kind}-${a}-${b}`} className="cursor-pointer" onClick={() => removeCable(kind, a, b)}>
                  <path d={d} stroke="transparent" strokeWidth={14} fill="none" />
                  <path d={d} stroke={col} strokeOpacity={0.25} strokeWidth={6} fill="none" />
                  <path
                    d={d}
                    stroke={col}
                    strokeWidth={2.2}
                    fill="none"
                    filter="url(#rp-glow)"
                    strokeDasharray={kind === 'out' ? (playing ? '10 2' : undefined) : '6 6'}
                    style={playing || kind !== 'out' ? { animation: `rp-flow ${kind === 'sc' ? 0.5 : 0.8}s linear infinite` } : undefined}
                  />
                </g>
              );
            })}
            {Object.values(boxes).map(({ x, y, n }) => {
              const isArmed = armed === n.id;
              const unrouted = n.kind !== 'master' && !routing.out[n.id];
              return (
                <g key={n.id} className="cursor-pointer" onClick={() => clickNode(n)}>
                  <rect
                    x={x} y={y} width={NW} height={NH} rx={9}
                    fill={isArmed ? n.color + '33' : '#10131b'}
                    stroke={isArmed ? n.color : n.color + '99'}
                    strokeWidth={isArmed ? 2.4 : 1.4}
                    filter={isArmed || n.kind === 'master' ? 'url(#rp-glow)' : undefined}
                    style={isArmed ? { animation: 'rp-pulse .9s ease-in-out infinite' } : undefined}
                  />
                  <rect x={x} y={y} width={5} height={NH} rx={2} fill={n.color} />
                  <text x={x + 14} y={y + NH / 2 + 4} fill="#ece8e1" fontSize={12.5} fontWeight={600}>{n.label}</text>
                  {unrouted && <text x={x + NW - 8} y={y + NH / 2 + 4} fill="#ff4d5e" fontSize={10} textAnchor="end" fontWeight={700}>NO OUT</text>}
                  {n.kind !== 'track' && <circle cx={x} cy={y + NH / 2} r={4} fill="#06070b" stroke={n.color} strokeWidth={1.5} />}
                  {n.kind !== 'master' && <circle cx={x + NW} cy={y + NH / 2} r={4} fill={n.color} />}
                  {n.comp && (
                    <g>
                      <circle cx={x + NW - 18} cy={y} r={5} fill="#06070b" stroke="#ff3d8b" strokeWidth={1.5} />
                      <text x={x + NW - 30} y={y - 6} fill="#ff3d8b" fontSize={9} fontWeight={700} textAnchor="end">SC IN</text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <div className="flex md:flex-col items-center justify-center gap-2 rounded-xl border border-line bg-black/50 px-3 py-2">
          <div className="text-[9px] uppercase tracking-[0.16em] text-faint font-semibold">Master</div>
          <LevelMeter analyser={analyser} height={150} active={playing} />
        </div>
      </div>

      <div className="mt-3 text-sm text-dim min-h-[2.5em]">
        <span className="text-cyan font-semibold mr-1">›</span>
        {msg}
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-2">
        <Button variant="primary" onClick={check}>Check routing</Button>
        <span className="text-xs text-faint">{issues.length === 0 ? 'Looks complete. Check it!' : `${issues.length} thing${issues.length === 1 ? '' : 's'} to fix`} · press “Hear my routing” to listen to it on the demo song</span>
      </div>

      {status === 'win' && (
        <div className="mt-3 rounded-xl border border-green/60 bg-green/10 px-4 py-3 text-sm shadow-[0_0_24px_rgba(93,255,158,.25)]" style={{ animation: 'rp-win .5s ease-out both' }}>
          <div className="font-display font-bold text-green glow-green mb-1">Signal flows! Level solved.</div>
          <div className="text-text/90">{lv.win}</div>
          {li < LEVELS.length - 1 && <Button size="sm" className="mt-2" onClick={() => setLi(li + 1)}>Next mission →</Button>}
        </div>
      )}
      {status === 'fail' && checked && (
        <div key={checked.join('|')} className="mt-3 rounded-xl border border-amber/50 bg-amber/5 px-4 py-3 text-sm" style={{ animation: 'rp-shake .3s ease-in-out' }}>
          <div className="font-semibold text-amber mb-1">Not routed yet:</div>
          <ul className="list-disc pl-5 space-y-1 text-text/85">
            {checked.map((i) => <li key={i} dangerouslySetInnerHTML={{ __html: i.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>') }} />)}
          </ul>
        </div>
      )}
      {solved && status === null && playing && (
        <div className="mt-2 text-xs text-green">Your routing is correct. Listen: {li === 0 ? 'the vocal now sits in a shared space.' : li === 1 ? 'the drums move as one glued unit.' : li === 2 ? 'the bass dips on every kick.' : 'everything is in its place.'}</div>
      )}
    </Panel>
  );
}
