import { useEffect, useMemo, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { makeNoiseBuffer } from '@/audio/sources';
import { Panel, PowerGate, Button, Segmented, Readout, LevelMeter } from '@/design-system';
import { useProgress } from '@/state/progress';
import { Insight, Label, Badge, safeDisconnect, safeStop, useStopAll, makeGuitarLoop } from './lib';

type Src = 'pink' | 'tone' | 'guitar';
const STEPS = [10, 6, 3, 2, 1, 0.5];

function Inner({ startDiff = 6 }: { startDiff?: number }) {
  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const vol = ctx.createGain();
    vol.gain.value = 0;
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    vol.connect(an).connect(engine.input);
    const buffers: Record<Src, AudioBuffer> = {
      pink: makeNoiseBuffer(ctx, 4, 'pink'),
      tone: (() => {
        const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = 0.35 * Math.sin((2 * Math.PI * 1000 * i) / ctx.sampleRate);
        return b;
      })(),
      guitar: makeGuitarLoop(ctx, 8, 5),
    };
    return { vol, an, buffers, src: null as AudioBufferSourceNode | null };
  }, []);
  const [src, setSrc] = useState<Src>('pink');
  const [diff, setDiff] = useState(startDiff);
  const [side, setSide] = useState<'off' | 'A' | 'B'>('off');
  const ref = 0.12;

  // (re)start the loop when the source changes and something is playing
  useEffect(() => {
    if (side === 'off') return;
    const ctx = engine.ctx;
    const s = ctx.createBufferSource();
    s.buffer = nodes.buffers[src];
    s.loop = true;
    s.connect(nodes.vol);
    s.start();
    return () => { safeStop(s); safeDisconnect(s); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, side === 'off', nodes]);

  // ---------- game ----------
  const best = useProgress((s) => (s.widgetData['physics-db-ladder'] as number | undefined) ?? null);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const [game, setGame] = useState<{ level: number; louder: 'A' | 'B'; answered: null | boolean; streak: number; rounds: number; right: number } | null>(null);
  const gameDiff = game ? STEPS[game.level] : diff;

  const gainFor = (which: 'A' | 'B') => {
    if (game) return ref * (which === game.louder ? dbToGain(gameDiff) : 1);
    return ref * (which === 'B' ? dbToGain(diff) : 1);
  };
  useEffect(() => {
    nodes.vol.gain.setTargetAtTime(side === 'off' ? 0 : gainFor(side), engine.now, 0.015);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [side, diff, game, nodes]);
  useStopAll(() => setSide('off'));
  useEffect(() => () => safeDisconnect(nodes.vol, nodes.an), [nodes]);

  // auto A/B flip
  const [auto, setAuto] = useState(false);
  const autoRef = useRef(auto);
  autoRef.current = auto;
  useEffect(() => {
    if (!auto) return;
    setSide('A');
    const id = window.setInterval(() => setSide((s) => (s === 'A' ? 'B' : 'A')), 1200);
    return () => window.clearInterval(id);
  }, [auto]);

  const startGame = () => {
    setAuto(false);
    setSide('off');
    setGame({ level: 0, louder: Math.random() < 0.5 ? 'A' : 'B', answered: null, streak: 0, rounds: 0, right: 0 });
  };
  const answer = (pick: 'A' | 'B') => {
    if (!game || game.answered !== null) return;
    const ok = pick === game.louder;
    setGame({ ...game, answered: ok, rounds: game.rounds + 1, right: game.right + (ok ? 1 : 0), streak: ok ? game.streak + 1 : 0 });
    if (ok) {
      const d = STEPS[game.level];
      if (best === null || d < best) setWidgetData('physics-db-ladder', d);
    }
  };
  const next = () => {
    if (!game) return;
    // 2-up / 1-down staircase: two right in a row makes it harder, one wrong makes it easier
    let level = game.level;
    if (game.answered && game.streak >= 2) level = Math.min(STEPS.length - 1, level + 1);
    if (game.answered === false) level = Math.max(0, level - 1);
    setGame({ ...game, level, louder: Math.random() < 0.5 ? 'A' : 'B', answered: null, streak: game.answered && game.streak >= 2 ? 0 : game.streak });
    setSide('off');
  };

  const d = gameDiff;
  const ampRatio = dbToGain(d);
  const powRatio = Math.pow(10, d / 10);
  const loudRatio = Math.pow(2, d / 10);

  const insight = game
    ? `Round ${game.rounds + (game.answered === null ? 1 : 0)}: one side is ${d} dB louder. ${d <= 1 ? 'Around 1 dB is the classic "just noticeable difference" for trained ears on steady sounds. Getting this is legit.' : 'Two right in a row and the gap shrinks.'}`
    : `+${diff} dB = ${ampRatio.toFixed(2)}× the amplitude (voltage/pressure), ${powRatio.toFixed(2)}× the power, but only about ${loudRatio.toFixed(2)}× as loud to your ears. ${diff >= 10 ? 'That is the famous "+10 dB ≈ twice as loud".' : diff === 6 ? 'Double the amplitude does NOT sound twice as loud: ears are logarithmic.' : diff === 3 ? '3 dB = double the power: clearly audible, not dramatic.' : 'Small, but it changes how "good" something sounds: louder is always perceived as better. Always level-match A/B tests.'}`;

  const Bar = ({ label, value, max, color }: { label: string; value: number; max: number; color: string }) => (
    <div>
      <div className="flex justify-between text-[11px] mb-1"><span className="text-dim uppercase tracking-wider font-semibold">{label}</span><span className="font-mono" style={{ color }}>×{value.toFixed(2)}</span></div>
      <div className="h-3 rounded-full bg-black/60 border border-line overflow-hidden">
        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color, boxShadow: `0 0 12px ${color}` }} />
      </div>
    </div>
  );

  const pad = (which: 'A' | 'B') => {
    const active = side === which;
    return (
      <button
        type="button"
        onClick={() => { setAuto(false); setSide(active ? 'off' : which); }}
        className={`w-24 h-24 md:w-28 md:h-28 rounded-2xl border-2 font-display text-3xl font-bold transition-all ${active ? 'border-amber text-ink bg-amber shadow-[0_0_30px_rgba(255,181,71,.6)]' : 'border-line-2 text-text bg-panel-2 hover:border-amber/70'}`}
      >
        {which}
        <div className="text-[10px] font-sans font-semibold tracking-wider uppercase opacity-70">{active ? 'playing' : 'listen'}</div>
      </button>
    );
  };

  return (
    <Panel title="dB Ladder · how big is a decibel?" accent="#ffb547" right={<Segmented<Src> size="sm" value={src} onChange={setSrc} options={[{ value: 'pink', label: 'Pink noise' }, { value: 'tone', label: '1 kHz' }, { value: 'guitar', label: 'Guitar' }]} />}>
      <div className="grid md:grid-cols-[auto_1fr_auto] gap-5 items-center">
        <div className="flex gap-3 justify-center">
          {pad('A')}
          {pad('B')}
        </div>
        <div className="space-y-3 min-w-0">
          {!game && (
            <div className="flex flex-wrap items-center gap-2">
              <Label>B is louder by</Label>
              <Segmented<string> size="sm" value={String(diff)} onChange={(v) => setDiff(Number(v))} options={[1, 3, 6, 10].map((v) => ({ value: String(v), label: `+${v} dB` }))} />
              <Button size="sm" variant={auto ? 'ghost' : 'subtle'} active={auto} onClick={() => setAuto(!auto)}>Auto A/B</Button>
            </div>
          )}
          <Bar label="Amplitude (voltage, pressure) = 10^(dB/20)" value={ampRatio} max={3.2} color="#35e0ff" />
          <Bar label="Power (watts) = 10^(dB/10)" value={powRatio} max={10} color="#9b6bff" />
          <Bar label="Perceived loudness ≈ 2^(dB/10)" value={loudRatio} max={2.1} color="#5dff9e" />
        </div>
        <div className="flex items-center gap-3 justify-center">
          <LevelMeter analyser={nodes.an} height={140} />
          <div className="space-y-2">
            <Readout label="Difference" value={game && game.answered === null ? '?? dB' : `${d} dB`} />
          </div>
        </div>
      </div>
      <Insight>{insight}</Insight>
      <div className="mt-4 rounded-xl border border-green/40 bg-green/[0.05] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Label>Game · can you hear 1 dB?</Label>
          <div className="flex gap-2">
            {game && <Badge color="#ffb547">{game.right}/{game.rounds} right</Badge>}
            <Badge color="#5dff9e">best: {best === null ? '-' : `${best} dB`}</Badge>
          </div>
        </div>
        {!game ? (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="sm" onClick={startGame}>Start the ear test</Button>
            <span className="text-sm text-dim">Listen to A and B (as many times as you like), then pick the louder one. Use the 1 kHz tone or noise for the fairest test.</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-dim mr-1">Which was louder?</span>
            <Button size="sm" disabled={game.answered !== null} onClick={() => answer('A')}>A was louder</Button>
            <Button size="sm" disabled={game.answered !== null} onClick={() => answer('B')}>B was louder</Button>
            {game.answered !== null && (
              <>
                <span className={`text-sm font-semibold ${game.answered ? 'text-green' : 'text-red'}`}>{game.answered ? `Yes! ${game.louder} was +${d} dB.` : `Nope, ${game.louder} was louder (+${d} dB).`}</span>
                <Button size="sm" variant="primary" onClick={next}>Next round</Button>
              </>
            )}
            <Button size="sm" variant="subtle" onClick={() => { setGame(null); setSide('off'); }}>Quit</Button>
          </div>
        )}
      </div>
    </Panel>
  );
}

export default function DbLadder(props: { startDiff?: number }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
