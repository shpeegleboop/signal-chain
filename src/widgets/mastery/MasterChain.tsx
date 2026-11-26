import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { LoopPlayer } from '@/audio/sources';
import { Panel, PowerGate, PlayButton, Knob, Toggle, Readout, Spectrum, LevelMeter, Led, useRaf, useThrottledState } from '@/design-system';
import { useProgress } from '@/state/progress';
import { LiveLoudness, fmtLu } from './loudness';
import { getDemoMix } from './master/demoMix';
import { MOD_DEFS, buildModule, checkOrder, type ChainModule, type ModId } from './master/chainModules';

const START: ModId[] = ['limiter', 'eq', 'dither', 'comp', 'imager', 'sat'];

type Nodes = {
  player: LoopPlayer;
  chainIn: GainNode;
  mods: Record<ModId, ChainModule>;
  wet: GainNode;
  dry: GainNode;
  sum: GainNode;
  an: AnalyserNode;
  mon: GainNode;
  pre: LiveLoudness;
  post: LiveLoudness;
};

function defaultParams() {
  const out = {} as Record<ModId, Record<string, number | boolean>>;
  (Object.keys(MOD_DEFS) as ModId[]).forEach((id) => {
    const d = MOD_DEFS[id];
    out[id] = {};
    d.params.forEach((p) => (out[id][p.key] = p.def));
    d.toggles?.forEach((t) => (out[id][t.key] = t.def));
  });
  return out;
}

function Stage({ mix }: { mix: AudioBuffer }) {
  const [nodes, setNodes] = useState<Nodes | null>(null);
  const [order, setOrder] = useState<ModId[]>(START);
  const [enabled, setEnabled] = useState<Record<ModId, boolean>>({ eq: true, comp: true, sat: true, imager: true, limiter: true, dither: true });
  const [params, setParams] = useState(defaultParams);
  const [sel, setSel] = useState<ModId>('limiter');
  const [bypass, setBypass] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [meters, setMeters] = useThrottledState({ pre: -Infinity, post: -Infinity, comp: 0, lim: 0 }, 120);
  const matchDb = useRef(0);
  const lastUpd = useRef(0);
  const solvedBefore = useProgress((s) => (s.widgetData['mastery-master-chain'] as { solved?: boolean } | undefined)?.solved);
  const setWidgetData = useProgress((s) => s.setWidgetData);

  useEffect(() => {
    const ctx = engine.ctx;
    const player = new LoopPlayer(mix);
    const chainIn = ctx.createGain();
    const mods = Object.fromEntries((Object.keys(MOD_DEFS) as ModId[]).map((id) => [id, buildModule(ctx, id)])) as Record<ModId, ChainModule>;
    const wet = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0;
    const sum = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    const mon = ctx.createGain();
    mon.gain.value = 0.55;
    const pre = new LiveLoudness(ctx);
    const post = new LiveLoudness(ctx);
    player.out.connect(chainIn);
    chainIn.connect(dry).connect(sum);
    chainIn.connect(pre.input);
    wet.connect(sum);
    wet.connect(post.input);
    sum.connect(an).connect(mon).connect(engine.input);
    setNodes({ player, chainIn, mods, wet, dry, sum, an, mon, pre, post });
    const off = engine.onStopAll(() => { player.stop(); setPlaying(false); });
    return () => {
      off();
      player.dispose();
      Object.values(mods).forEach((m) => m.dispose());
      [chainIn, wet, dry, sum, an, mon].forEach((n) => n.disconnect());
      pre.dispose(); post.dispose();
      setNodes(null);
    };
  }, [mix]);

  // (re)wire the serial chain in the current order, skipping bypassed cards
  useEffect(() => {
    if (!nodes) return;
    const { chainIn, mods, wet, dry, pre } = nodes;
    chainIn.disconnect();
    chainIn.connect(dry);
    chainIn.connect(pre.input);
    order.forEach((id) => mods[id].output.disconnect());
    let prev: AudioNode = chainIn;
    order.filter((id) => enabled[id]).forEach((id) => { prev.connect(mods[id].input); prev = mods[id].output; });
    prev.connect(wet);
  }, [nodes, order, enabled]);

  // level-matched bypass: crossfade to the dry signal raised/lowered by the measured loudness difference
  useEffect(() => {
    if (!nodes) return;
    const g = Math.pow(10, matchDb.current / 20);
    nodes.wet.gain.setTargetAtTime(bypass ? 0 : 1, engine.now, 0.03);
    nodes.dry.gain.setTargetAtTime(bypass ? g : 0, engine.now, 0.03);
  }, [nodes, bypass]);

  useRaf(() => {
    if (!nodes || !playing) return;
    const t = performance.now();
    if (t - lastUpd.current < 90) return;
    lastUpd.current = t;
    const a = nodes.pre.update().shortTerm;
    const b = nodes.post.update().shortTerm;
    if (isFinite(a) && isFinite(b) && a > -60) {
      matchDb.current = Math.max(-24, Math.min(24, b - a));
      if (bypass) nodes.dry.gain.setTargetAtTime(Math.pow(10, matchDb.current / 20), engine.now, 0.3);
    }
    setMeters({ pre: a, post: b, comp: nodes.mods.comp.reduction?.() ?? 0, lim: nodes.mods.limiter.reduction?.() ?? 0 });
  }, playing);

  const setParam = (id: ModId, key: string, v: number | boolean) => {
    nodes?.mods[id].set(key, v);
    setParams((p) => ({ ...p, [id]: { ...p[id], [key]: v } }));
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length || from === to) return;
    setOrder((o) => { const n = [...o]; const [m] = n.splice(from, 1); n.splice(to, 0, m); return n; });
  };
  const toggle = () => {
    if (!nodes) return;
    if (playing) { nodes.player.stop(); setPlaying(false); }
    else { nodes.pre.reset(); nodes.post.reset(); nodes.player.start(); setPlaying(true); }
  };

  const rules = checkOrder(order);
  const score = rules.filter((r) => r.ok).length;
  const solved = score === rules.length;
  useEffect(() => {
    if (solved && !solvedBefore) setWidgetData('mastery-master-chain', { solved: true });
  }, [solved, solvedBefore, setWidgetData]);

  const def = MOD_DEFS[sel];
  const diff = meters.post - meters.pre;
  let insight = 'Drag the cards (or use the arrows) into a sensible mastering order, then press play.';
  if (playing) {
    if (bypass) insight = `Level-matched bypass: the dry mix is raised ${diff >= 0 ? '+' : ''}${isFinite(diff) ? diff.toFixed(1) : '0'} dB so you compare tone, not loudness. Louder always "sounds better"; this removes the lie.`;
    else if (!solved) insight = `Chain playing in this order: ${order.filter((m) => enabled[m]).map((m) => MOD_DEFS[m].short).join(' → ')}. Check the rule list: something is in the wrong place.`;
    else insight = `Textbook order. The chain adds ${isFinite(diff) ? diff.toFixed(1) : '…'} LU of loudness; glue comp is doing ${meters.comp.toFixed(1)} dB, the limiter ${meters.lim.toFixed(1)} dB. Toggle level-matched bypass to judge it honestly.`;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PlayButton playing={playing} onToggle={toggle} />
        <Toggle on={bypass} onChange={setBypass} label="Bypass chain (level-matched)" color="#ffb547" />
      </div>

      {/* Chain row */}
      <div className="rounded-xl border border-line bg-black/50 p-3">
        <div className="text-[10px] uppercase tracking-[0.16em] text-faint font-semibold mb-2">Signal flow: mix in → … → out</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {order.map((id, i) => {
            const d = MOD_DEFS[id];
            const on = enabled[id];
            const active = sel === id;
            return (
              <div
                key={id}
                draggable
                onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); }}
                onDragOver={(e) => { e.preventDefault(); setOver(i); }}
                onDragLeave={() => setOver((o) => (o === i ? null : o))}
                onDrop={(e) => { e.preventDefault(); if (drag !== null) move(drag, i); setDrag(null); setOver(null); }}
                onDragEnd={() => { setDrag(null); setOver(null); }}
                onClick={() => setSel(id)}
                className={`relative rounded-xl border px-2.5 py-2 cursor-grab active:cursor-grabbing select-none transition-all ${drag === i ? 'opacity-40' : ''}`}
                style={{
                  borderColor: active ? d.color : over === i ? '#ffffff55' : '#262c3c',
                  background: active ? d.color + '14' : 'rgba(16,19,27,.8)',
                  boxShadow: active ? `0 0 18px ${d.color}44` : solved ? `0 0 10px ${d.color}22` : 'none',
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] text-faint">{i + 1}</span>
                  <button type="button" title={on ? 'Bypass' : 'Enable'} onClick={(e) => { e.stopPropagation(); setEnabled((s) => ({ ...s, [id]: !s[id] })); }} className="p-1">
                    <Led on={on} color={d.color} />
                  </button>
                </div>
                <div className={`font-display font-semibold text-sm leading-tight ${on ? '' : 'text-faint line-through'}`} style={{ color: on ? d.color : undefined }}>
                  <span className="mr-1">{d.icon}</span>{d.short}
                </div>
                <div className="flex justify-between mt-1.5">
                  <button type="button" aria-label="Move earlier" onClick={(e) => { e.stopPropagation(); move(i, i - 1); }} disabled={i === 0} className="text-xs text-dim hover:text-text disabled:opacity-20 px-1">◀</button>
                  <button type="button" aria-label="Move later" onClick={(e) => { e.stopPropagation(); move(i, i + 1); }} disabled={i === order.length - 1} className="text-xs text-dim hover:text-text disabled:opacity-20 px-1">▶</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr_auto] gap-4">
        {/* Selected card */}
        <div className="rounded-xl border p-4 min-w-0" style={{ borderColor: def.color + '66', background: def.color + '0a' }}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="font-display font-semibold" style={{ color: def.color, textShadow: `0 0 12px ${def.color}66` }}>{def.icon} {def.name}</div>
            {(sel === 'comp' || sel === 'limiter') && playing && (
              <span className="font-mono text-xs text-dim">GR {(sel === 'comp' ? meters.comp : meters.lim).toFixed(1)} dB</span>
            )}
          </div>
          <p className="text-sm text-dim mt-1">{def.what}</p>
          <div className="flex flex-wrap gap-4 mt-3 items-end">
            {def.params.map((p) => (
              <Knob
                key={p.key}
                label={p.label}
                value={params[sel][p.key] as number}
                onChange={(v) => setParam(sel, p.key, v)}
                min={p.min}
                max={p.max}
                step={p.step}
                scale={p.scale}
                format={p.fmt}
                defaultValue={p.def}
                bipolar={p.bipolar}
                color={def.color}
                size={60}
              />
            ))}
            {def.toggles?.map((t) => (
              <Toggle key={t.key} on={params[sel][t.key] as boolean} onChange={(v) => setParam(sel, t.key, v)} label={t.label} color={def.color} />
            ))}
          </div>
          <div className="mt-3 text-xs text-text/80 leading-relaxed border-t border-line/60 pt-2"><span className="font-semibold" style={{ color: def.color }}>Where it goes: </span>{def.why}</div>
        </div>
        <div className="flex md:flex-col gap-2 items-center md:items-stretch justify-center">
          <Readout label="Mix in (ST)" value={playing ? fmtLu(meters.pre) : '—'} color="#35e0ff" />
          <Readout label="Master out (ST)" value={playing ? fmtLu(meters.post) : '—'} color="#ff3d8b" />
          <div className="hidden md:flex justify-center pt-1"><LevelMeter analyser={nodes?.an ?? null} height={110} active={playing} /></div>
        </div>
      </div>

      <Spectrum analyser={nodes?.an ?? null} height={110} active={playing} />

      {/* Order rules */}
      <div className={`rounded-xl border p-3 transition-all ${solved ? 'border-green/60 bg-green/5 shadow-[0_0_24px_rgba(93,255,158,.18)]' : 'border-line bg-black/40'}`}>
        <div className="flex items-center justify-between mb-2">
          <div className={`font-display font-semibold text-sm ${solved ? 'text-green glow-green' : 'text-text'}`}>{solved ? 'Textbook mastering chain!' : 'Chain order check'}</div>
          <div className="font-mono text-xs text-dim">{score}/{rules.length}</div>
        </div>
        <ul className="space-y-1">
          {rules.map((r) => (
            <li key={r.text} className="flex gap-2 text-xs">
              <span className={r.ok ? 'text-green' : 'text-red'}>{r.ok ? '✓' : '✗'}</span>
              <span className={r.ok ? 'text-text/85' : 'text-dim'}>{r.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="text-sm text-dim leading-relaxed"><span className="text-pink font-semibold">▸ </span>{insight}</div>
    </div>
  );
}

function Inner() {
  const [mix, setMix] = useState<AudioBuffer | null>(null);
  useEffect(() => {
    let alive = true;
    getDemoMix().then((b) => alive && setMix(b));
    return () => { alive = false; };
  }, []);
  return (
    <Panel title="Mastering Chain Builder" accent="#ff3d8b">
      {mix ? (
        <Stage mix={mix} />
      ) : (
        <div className="h-48 flex flex-col items-center justify-center gap-3 text-dim text-sm">
          <div className="w-10 h-10 rounded-full border-2 border-pink/30 border-t-pink animate-spin" />
          Mixing down the demo song…
        </div>
      )}
    </Panel>
  );
}

export default function MasterChain() {
  return <PowerGate label="Power on the mastering rack"><Inner /></PowerGate>;
}
