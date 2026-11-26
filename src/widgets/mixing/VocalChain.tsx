import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { Button, Panel, PowerGate, Spectrum, Toggle, useRaf } from '@/design-system';
import { useProgress } from '@/state/progress';
import { useDemoSong, useMultitrack, SongLoading, Transport, Insight, Label, BEAT_SEC, compCurve, makeIR, makeSatCurve, safeDisconnect, type DemoSong } from './lib';

type CardId = 'cleanup' | 'tuning' | 'subeq' | 'fet' | 'opto' | 'deess' | 'toneeq' | 'sat' | 'reverb' | 'delay';

const CARDS: Record<CardId, { name: string; tag: string; color: string; glyph: string; does: string }> = {
  cleanup: { name: 'Cleanup', tag: 'RX / clip gain / edits', color: '#9096a6', glyph: '✂', does: 'Removes clicks, hum, breaths and noise, and evens out levels with clip gain. Here: a gentle 40 Hz rumble filter.' },
  tuning: { name: 'Pitch correction', tag: 'Melodyne / Auto-Tune / Graillon', color: '#9b6bff', glyph: '♪', does: 'Nudges notes in tune. (Pass-through here: our synth "singer" is already perfectly in tune.)' },
  subeq: { name: 'Subtractive EQ', tag: 'HPF 100 Hz · −3 dB @ 300 · −2 dB @ 1k', color: '#22d3ee', glyph: '⌄', does: 'High-pass the rumble, scoop the boxy low-mids and the nasal honk. Cuts first, so nothing downstream reacts to junk.' },
  fet: { name: 'FET compressor', tag: '1176-style · 8:1 · fast', color: '#ff4d5e', glyph: '⚡', does: 'Super-fast attack catches the peaks and adds attitude. Only a few dB of reduction on the loudest notes.' },
  opto: { name: 'Opto compressor', tag: 'LA-2A-style · 3:1 · smooth', color: '#ffb547', glyph: '◐', does: 'Slow, program-dependent leveling that evens out the whole phrase. The "glue" that makes a vocal sit.' },
  deess: { name: 'De-esser', tag: 'split-band comp > 6 kHz', color: '#fb923c', glyph: 'S', does: 'A compressor that only listens to and acts on the "s/sh/t" band (5–9 kHz), taming sibilance.' },
  toneeq: { name: 'Tonal EQ', tag: '+3 dB @ 3.5k · +3 dB air shelf', color: '#facc15', glyph: '⌃', does: 'Broad, musical boosts: presence for intelligibility, a high shelf for "air". Boost after dynamics.' },
  sat: { name: 'Saturation', tag: 'tube · even harmonics', color: '#f472b6', glyph: '≈', does: 'Gentle harmonic color for warmth, density and small-speaker translation.' },
  reverb: { name: 'Plate reverb', tag: 'send · 30 ms pre-delay · HPF/LPF return', color: '#3b82f6', glyph: '◎', does: 'The space. In a real session this lives on a send/return (100% wet return) so the dry chain stays clean.' },
  delay: { name: '1/8 delay', tag: 'send · 313 ms · filtered repeats', color: '#34d399', glyph: '⋯', does: 'Tempo-synced echo (60,000 / 96 BPM / 2 = 313 ms). Also a send, also last.' },
};

const PRO_ORDER: CardId[] = ['cleanup', 'tuning', 'subeq', 'fet', 'opto', 'deess', 'toneeq', 'sat', 'reverb', 'delay'];
const SHUFFLE_SEED: CardId[] = ['toneeq', 'reverb', 'opto', 'cleanup', 'sat', 'fet', 'delay', 'subeq', 'deess', 'tuning'];

interface Rule {
  id: string;
  title: string;
  test: (ix: (c: CardId) => number) => boolean;
  pass: string;
  fail: string;
}
const RULES: Rule[] = [
  { id: 'clean', title: 'Cleanup first', test: (ix) => ix('cleanup') === 0, pass: 'Noise, clicks and breaths are dealt with before anything can amplify them.', fail: 'Cleanup is not first: every compressor and EQ before it raises the noise floor and breaths you then have to fight. Fix the source first.' },
  { id: 'tune', title: 'Tune before you squash', test: (ix) => (['fet', 'opto', 'sat', 'reverb', 'delay'] as CardId[]).every((c) => ix('tuning') < ix(c)), pass: 'Pitch correction sees the raw voice: clean pitch detection, no reverb tails confusing it.', fail: 'Pitch correction comes after compression, saturation or time effects. Tuners track a clean, dry, single voice best: distortion and reverb tails give them garbage.' },
  { id: 'cut', title: 'Cut before you compress', test: (ix) => ix('subeq') < ix('fet') && ix('subeq') < ix('opto'), pass: 'The compressors react to the voice, not to rumble and mud.', fail: 'A compressor sits before the subtractive EQ, so it reacts to low-end thumps and boxy 300 Hz energy you are about to cut anyway. Its gain reduction pumps on the wrong things.' },
  { id: 'serial', title: 'Fast, then smooth', test: (ix) => ix('fet') < ix('opto'), pass: 'Serial compression: the FET grabs peaks, so the opto can level smoothly without being slammed.', fail: 'The opto is before the FET. The slow opto gets punched by peaks it can\'t catch; the classic move is FET (1176) for peaks → opto (LA-2A) for leveling.' },
  { id: 'deess', title: 'De-ess after compression', test: (ix) => ix('deess') > ix('fet') && ix('deess') > ix('opto'), pass: 'Compression brings sibilance up; the de-esser cleans up what the compressors exaggerated.', fail: 'The de-esser runs before a compressor: compression then raises the quieter "s" sounds again. (Some engineers de-ess twice: before AND after. The after one is non-negotiable.)' },
  { id: 'tone', title: 'Boost after dynamics', test: (ix) => ix('toneeq') > ix('fet') && ix('toneeq') > ix('opto'), pass: 'Presence and air boosts come after compression, so they stay as bright as you set them.', fail: 'Tonal boosts before the compressors make them react harder to 3–5 kHz, effectively undoing your boost and adding harsh pumping.' },
  { id: 'sat', title: 'Color near the end', test: (ix) => ix('sat') > ix('fet') && ix('sat') > ix('opto'), pass: 'Saturation flavors an already-controlled signal, so the amount of drive stays consistent.', fail: 'Saturation before the compressors means loud and soft notes get wildly different amounts of distortion. Drive a leveled signal instead.' },
  { id: 'space', title: 'Space goes last (sends)', test: (ix) => ix('reverb') >= 8 && ix('delay') >= 8, pass: 'Reverb and delay are fed by the finished dry vocal, like a post-fader send.', fail: 'A reverb/delay sits mid-chain, so the compressors and EQs after it process the tail: hear it pump and swell. In a DAW these go on sends/returns.' },
];

function evaluate(order: CardId[]) {
  const ix = (c: CardId) => order.indexOf(c);
  return RULES.map((r) => ({ rule: r, ok: r.test(ix) }));
}

/* ---------------- audio building blocks ---------------- */
interface Built { inp: GainNode; out: GainNode; nodes: AudioNode[]; comp?: DynamicsCompressorNode }

const autoMakeup = (thr: number, ratio: number, knee: number) => -0.6 * compCurve(0, thr, ratio, knee);

function buildCard(id: CardId, ctx: AudioContext, plate: AudioBuffer): Built {
  const inp = ctx.createGain();
  const out = ctx.createGain();
  const nodes: AudioNode[] = [inp, out];
  const add = <T extends AudioNode>(n: T) => (nodes.push(n), n);
  const biquad = (type: BiquadFilterType, f: number, q = 0.707, g = 0) => {
    const b = add(ctx.createBiquadFilter());
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    b.gain.value = g;
    return b;
  };
  const comp = (thr: number, ratio: number, atk: number, rel: number, knee: number, makeupDb: number) => {
    const c = add(ctx.createDynamicsCompressor());
    c.threshold.value = thr;
    c.ratio.value = ratio;
    c.attack.value = atk;
    c.release.value = rel;
    c.knee.value = knee;
    const m = add(ctx.createGain());
    m.gain.value = dbToGain(makeupDb - autoMakeup(thr, ratio, knee));
    c.connect(m);
    return { c, m };
  };
  switch (id) {
    case 'cleanup': {
      const hp = biquad('highpass', 40);
      inp.connect(hp).connect(out);
      return { inp, out, nodes };
    }
    case 'tuning':
      inp.connect(out);
      return { inp, out, nodes };
    case 'subeq': {
      const hp = biquad('highpass', 100);
      const mud = biquad('peaking', 300, 1.2, -3);
      const nasal = biquad('peaking', 1000, 2, -2);
      inp.connect(hp).connect(mud).connect(nasal).connect(out);
      return { inp, out, nodes };
    }
    case 'fet': {
      const { c, m } = comp(-20, 8, 0.0008, 0.06, 2, 3);
      inp.connect(c);
      m.connect(out);
      return { inp, out, nodes, comp: c };
    }
    case 'opto': {
      const { c, m } = comp(-26, 3, 0.01, 0.3, 15, 3);
      inp.connect(c);
      m.connect(out);
      return { inp, out, nodes, comp: c };
    }
    case 'deess': {
      // Linkwitz-Riley 4th-order crossover @ 6 kHz: LP + HP sum flat; compress only the top band
      const lp1 = biquad('lowpass', 6000), lp2 = biquad('lowpass', 6000);
      const hp1 = biquad('highpass', 6000), hp2 = biquad('highpass', 6000);
      const { c, m } = comp(-38, 6, 0.001, 0.05, 3, 0);
      inp.connect(lp1).connect(lp2).connect(out);
      inp.connect(hp1).connect(hp2).connect(c);
      m.connect(out);
      return { inp, out, nodes, comp: c };
    }
    case 'toneeq': {
      const pres = biquad('peaking', 3500, 0.9, 3);
      const air = biquad('highshelf', 10000, 0.707, 3);
      inp.connect(pres).connect(air).connect(out);
      return { inp, out, nodes };
    }
    case 'sat': {
      const pre = add(ctx.createGain());
      pre.gain.value = 1.3;
      const sh = add(ctx.createWaveShaper());
      sh.curve = makeSatCurve('tube', 0.3);
      sh.oversample = '4x';
      const post = add(ctx.createGain());
      post.gain.value = 0.72;
      inp.connect(pre).connect(sh).connect(post).connect(out);
      return { inp, out, nodes };
    }
    case 'reverb': {
      const dry = add(ctx.createGain());
      const pd = add(ctx.createDelay(0.2));
      pd.delayTime.value = 0.03;
      const conv = add(ctx.createConvolver());
      conv.buffer = plate;
      const hp = biquad('highpass', 300), lp = biquad('lowpass', 8000);
      const wet = add(ctx.createGain());
      wet.gain.value = 0.4;
      inp.connect(dry).connect(out);
      inp.connect(pd).connect(conv).connect(hp).connect(lp).connect(wet).connect(out);
      return { inp, out, nodes };
    }
    case 'delay': {
      const dry = add(ctx.createGain());
      const d = add(ctx.createDelay(2));
      d.delayTime.value = BEAT_SEC / 2;
      const lp = biquad('lowpass', 3500);
      const hp = biquad('highpass', 250);
      const fb = add(ctx.createGain());
      fb.gain.value = 0.35;
      const wet = add(ctx.createGain());
      wet.gain.value = 0.3;
      inp.connect(dry).connect(out);
      inp.connect(d).connect(lp).connect(hp);
      hp.connect(fb).connect(d);
      hp.connect(wet).connect(out);
      return { inp, out, nodes };
    }
  }
}

/* ---------------- component ---------------- */
function Body({ song, start = 'shuffled' }: { song: DemoSong; start?: string }) {
  const rig = useMultitrack(song);
  const [order, setOrder] = useState<CardId[]>(start === 'pro' ? PRO_ORDER : SHUFFLE_SEED);
  const [chainOn, setChainOn] = useState(true);
  const [solo, setSolo] = useState(true);
  const [sel, setSel] = useState<CardId | null>(null);
  const [dragId, setDragId] = useState<CardId | null>(null);
  const [built, setBuilt] = useState<Record<CardId, Built> | null>(null);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const best = useProgress((s) => (s.widgetData['mix-vocal-chain'] as { best?: number } | undefined)?.best ?? 0);

  const io = useMemo(() => ({ chainIn: engine.ctx.createGain(), chainOut: engine.ctx.createGain() }), []);
  const plate = useMemo(() => makeIR(engine.ctx, 'plate', 1.8, 5000), []);

  // build all card processors (inside an effect so StrictMode remounts rebuild them)
  useEffect(() => {
    const ctx = engine.ctx;
    const b = Object.fromEntries((Object.keys(CARDS) as CardId[]).map((id) => [id, buildCard(id, ctx, plate)])) as Record<CardId, Built>;
    setBuilt(b);
    return () => {
      Object.values(b).forEach((x) => safeDisconnect(...x.nodes));
      setBuilt(null);
    };
  }, [plate]);

  // wire the chain in the current order
  useEffect(() => {
    if (!built) return;
    safeDisconnect(io.chainIn);
    order.forEach((id) => safeDisconnect(built[id].out));
    let prev: AudioNode = io.chainIn;
    order.forEach((id) => {
      prev.connect(built[id].inp);
      prev = built[id].out;
    });
    prev.connect(io.chainOut);
    return () => {
      safeDisconnect(io.chainIn);
      order.forEach((id) => safeDisconnect(built[id].out));
    };
  }, [built, order, io]);

  // insert on the vox channel
  useEffect(() => {
    const ch = rig.mt?.channels.find((c) => c.stem.id === 'vox');
    if (!ch) return;
    if (chainOn) ch.setInsert(io.chainIn, io.chainOut);
    return () => {
      try { ch.setInsert(null, null); } catch { /* noop */ }
    };
  }, [rig.mt, chainOn, io]);

  useEffect(() => {
    const mt = rig.mt;
    if (!mt) return;
    const lv: Record<string, [number, number]> = { kick: [-4, 0], snare: [-6, 0], hats: [-14, 0.3], bass: [-6, 0], gtrL: [-12, -0.8], gtrR: [-12, 0.8], keys: [-12, 0.3], vox: [-3, 0] };
    mt.channels.forEach((c) => {
      const [db, pan] = lv[c.stem.id] ?? [0, 0];
      c.setFaderDb(db);
      c.setPan(pan);
      c.soloed = solo && c.stem.id === 'vox';
    });
    mt.updateMuteSolo();
  }, [rig.mt, solo]);

  useEffect(() => () => safeDisconnect(io.chainIn, io.chainOut), [io]);

  const results = useMemo(() => evaluate(order), [order]);
  const score = results.filter((r) => r.ok).length;
  const perfect = score === RULES.length;
  useEffect(() => {
    if (score > best) setWidgetData('mix-vocal-chain', { best: score, solved: score === RULES.length });
  }, [score, best, setWidgetData]);

  // live GR on compressor cards
  const grEls = useRef<Partial<Record<CardId, HTMLDivElement | null>>>({});
  useRaf(() => {
    if (!built) return;
    (['fet', 'opto', 'deess'] as CardId[]).forEach((id) => {
      const el = grEls.current[id];
      const c = built[id].comp;
      if (el && c) el.style.width = `${Math.min(100, (Math.max(0, -c.reduction) / 12) * 100)}%`;
    });
  });

  // pointer drag reorder
  const rowEls = useRef<Partial<Record<CardId, HTMLDivElement | null>>>({});
  const onPointerDown = (id: CardId) => (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragId(id);
    setSel(id);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragId) return;
    const y = e.clientY;
    let target = order.indexOf(dragId);
    order.forEach((id, i) => {
      const el = rowEls.current[id];
      if (!el || id === dragId) return;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      const cur = order.indexOf(dragId);
      if (i < cur && y < mid) target = Math.min(target, i);
      if (i > cur && y > mid) target = Math.max(target, i);
    });
    const cur = order.indexOf(dragId);
    if (target !== cur) {
      const next = order.filter((x) => x !== dragId);
      next.splice(target, 0, dragId);
      setOrder(next);
    }
  };
  const endDrag = () => setDragId(null);
  const move = (id: CardId, d: number) => {
    const i = order.indexOf(id);
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setSel(id);
  };
  const shuffle = () => {
    const a = [...order];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    setOrder(a);
  };

  const firstFail = results.find((r) => !r.ok);
  const selInfo = sel ? CARDS[sel] : null;

  return (
    <Panel
      title="Vocal Chain Builder"
      accent="var(--color-yellow)"
      right={<Toggle on={chainOn} onChange={setChainOn} label={chainOn ? 'Chain on' : 'Bypassed'} color="var(--color-yellow)" />}
    >
      <Transport rig={rig} right={<Toggle on={solo} onChange={setSolo} label="Solo vox" color="#facc15" />} />
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,300px)] gap-4 mt-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Insert order · drag cards (or use ▲▼)</Label>
            <span className="font-mono text-[10px] text-faint">vox in ↓</span>
          </div>
          <div className="relative space-y-1.5 touch-none" onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-yellow/50 via-amber/30 to-cyan/50 pointer-events-none" />
            {order.map((id, i) => {
              const c = CARDS[id];
              const dragging = dragId === id;
              const isSend = id === 'reverb' || id === 'delay';
              return (
                <div
                  key={id}
                  ref={(el) => {
                    rowEls.current[id] = el;
                  }}
                  onPointerDown={onPointerDown(id)}
                  className={`relative flex items-center gap-2.5 rounded-xl border pl-2 pr-1.5 py-1.5 cursor-grab active:cursor-grabbing select-none transition-[box-shadow,transform,background] duration-150 ${
                    dragging ? 'scale-[1.02] z-10' : ''
                  } ${sel === id ? 'bg-panel-3' : 'bg-panel-2/70 hover:bg-panel-3/70'}`}
                  style={{
                    borderColor: dragging || sel === id ? c.color : `${c.color}44`,
                    boxShadow: dragging ? `0 0 22px ${c.color}66, 0 8px 20px rgba(0,0,0,.6)` : sel === id ? `0 0 12px ${c.color}33` : undefined,
                  }}
                >
                  <span
                    className="relative z-[1] shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] font-bold text-ink"
                    style={{ background: c.color, boxShadow: `0 0 10px ${c.color}` }}
                  >
                    {i + 1}
                  </span>
                  <span className="shrink-0 w-5 text-center text-sm" style={{ color: c.color, textShadow: `0 0 8px ${c.color}` }}>{c.glyph}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold leading-tight truncate">
                      {c.name}
                      {isSend && <span className="ml-1.5 text-[9px] uppercase tracking-wider text-cyan/80">send</span>}
                    </div>
                    <div className="text-[10px] text-faint font-mono truncate">{c.tag}</div>
                    {(id === 'fet' || id === 'opto' || id === 'deess') && (
                      <div className="mt-1 h-1 rounded-full bg-black/60 overflow-hidden w-24">
                        <div ref={(el) => { grEls.current[id] = el; }} className="h-full" style={{ width: 0, background: '#ff4d5e', boxShadow: '0 0 6px #ff4d5e' }} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col shrink-0">
                    <button type="button" aria-label={`Move ${c.name} up`} onClick={() => move(id, -1)} disabled={i === 0} className="px-1.5 text-[10px] text-dim hover:text-amber disabled:opacity-20">▲</button>
                    <button type="button" aria-label={`Move ${c.name} down`} onClick={() => move(id, 1)} disabled={i === order.length - 1} className="px-1.5 text-[10px] text-dim hover:text-amber disabled:opacity-20">▼</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="font-mono text-[10px] text-faint">↓ to fader → mix</span>
            <div className="flex gap-2">
              <Button size="sm" onClick={shuffle}>Shuffle</Button>
              <Button size="sm" variant="subtle" onClick={() => setOrder(PRO_ORDER)}>Show a pro order</Button>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div
            className="rounded-xl border p-3 mb-3 text-center"
            style={{ borderColor: perfect ? '#5dff9e' : '#343b50', background: perfect ? 'rgba(93,255,158,.07)' : 'rgba(0,0,0,.4)', boxShadow: perfect ? '0 0 24px rgba(93,255,158,.25)' : undefined }}
          >
            <Label>Chain score</Label>
            <div className="font-mono text-3xl tabular-nums" style={{ color: perfect ? '#5dff9e' : '#ffb547', textShadow: `0 0 12px ${perfect ? '#5dff9e' : '#ffb547'}` }}>
              {score}/{RULES.length}
            </div>
            <div className="text-[11px] text-dim">{perfect ? 'Pro-approved chain! (one of several)' : `Best: ${best}/${RULES.length}`}</div>
          </div>
          <div className="space-y-1">
            {results.map(({ rule, ok }) => (
              <div key={rule.id} className="flex gap-2 items-start text-xs" title={ok ? rule.pass : rule.fail}>
                <span className={`shrink-0 mt-[1px] w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${ok ? 'bg-green text-ink' : 'bg-red/80 text-white'}`}>{ok ? '✓' : '✕'}</span>
                <span className={ok ? 'text-text/90' : 'text-dim'}>{rule.title}</span>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Spectrum analyser={rig.chan('vox')?.analyser ?? null} height={110} />
          </div>
        </div>
      </div>

      {selInfo && sel && (
        <div className="mt-3 rounded-xl border px-4 py-2.5 text-sm" style={{ borderColor: `${selInfo.color}55`, background: `${selInfo.color}0d` }}>
          <span className="font-semibold" style={{ color: selInfo.color }}>{selInfo.name}: </span>
          <span className="text-text/85">{selInfo.does}</span>
        </div>
      )}
      <Insight color={perfect ? 'var(--color-green)' : 'var(--color-amber)'} icon={perfect ? '✓' : '◆'}>
        {perfect
          ? 'Every rule passes. Notice there are several "correct" orders: pitch correction before or after subtractive EQ, de-esser before or after the tonal EQ, reverb and delay in either order. The rules are about WHY, not one magic list. Toggle the chain to hear before/after.'
          : firstFail
            ? `${firstFail.rule.title}: ${firstFail.rule.fail}`
            : ''}
      </Insight>
    </Panel>
  );
}

function Inner(props: { start?: string }) {
  const song = useDemoSong();
  if (!song) return <SongLoading />;
  return <Body song={song} {...props} />;
}

export default function VocalChain(props: { start?: string }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
