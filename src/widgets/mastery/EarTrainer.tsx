import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { engine } from '@/audio/engine';
import { makeNoiseBuffer } from '@/audio/sources';
import { getDemoSong } from '@/audio/demoSong';
import { Button, Panel, PowerGate, Readout, Segmented, Toggle } from '@/design-system';
import { useProgress } from '@/state/progress';
import { EarPlayer } from './ear/player';
import { COMP_PRESETS, DRILLS, drillById, type Assets, type CompPreset, type Difficulty, type DrillDef, type DrillMode, type FreqSource, type Round, type SongAssets } from './ear/drills';
import { measureMakeup, sumBuffers } from './ear/synth';

export interface EarTrainerProps {
  mode?: DrillMode;
  difficulty?: Difficulty;
}

interface SessionStats {
  right: number;
  total: number;
  streak: number;
  score: number;
  level: number;
}
const EMPTY: SessionStats = { right: 0, total: 0, streak: 0, score: 0, level: 0 };

let songAssetsPromise: Promise<SongAssets> | null = null;
function loadSongAssets(): Promise<SongAssets> {
  if (!songAssetsPromise) {
    songAssetsPromise = (async () => {
      const song = await getDemoSong();
      const ctx = engine.ctx;
      const bar = (60 / song.bpm) * 4;
      const mix = sumBuffers(ctx, song.stems.map((s) => s.buffer), bar * 2, 0.6);
      const drums = sumBuffers(ctx, (['kick', 'snare', 'hats', 'bass'] as const).map((id) => song.byId[id].buffer), bar * 2, 0.6);
      const makeup = {} as Record<CompPreset, number>;
      for (const k of Object.keys(COMP_PRESETS) as CompPreset[]) makeup[k] = await measureMakeup(drums, COMP_PRESETS[k]);
      return { mix, drums, makeup };
    })();
    songAssetsPromise.catch(() => {
      songAssetsPromise = null;
    });
  }
  return songAssetsPromise;
}

/** Renders "**bold**" segments from drill text. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i} className="text-text font-semibold">{p}</strong> : <span key={i}>{p}</span>))}</>;
}

const STYLE = `
@keyframes et-pop { 0% { transform: scale(.96); } 50% { transform: scale(1.03); } 100% { transform: scale(1); } }
@keyframes et-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-6px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(3px); } }
@keyframes et-flash-ok { 0% { box-shadow: 0 0 0 0 rgba(93,255,158,.0); } 30% { box-shadow: 0 0 40px 4px rgba(93,255,158,.45); } 100% { box-shadow: 0 0 0 0 rgba(93,255,158,0); } }
@keyframes et-flash-bad { 0% { box-shadow: 0 0 0 0 rgba(255,77,94,0); } 30% { box-shadow: 0 0 36px 4px rgba(255,77,94,.4); } 100% { box-shadow: 0 0 0 0 rgba(255,77,94,0); } }
@keyframes et-rise { 0% { opacity: 0; transform: translateY(6px); } 100% { opacity: 1; transform: translateY(0); } }
@keyframes et-pulse { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
.et-ok { animation: et-flash-ok .7s ease-out, et-pop .35s ease-out; }
.et-bad { animation: et-flash-bad .7s ease-out, et-shake .4s ease-out; }
.et-rise { animation: et-rise .35s ease-out both; }
.et-playing { animation: et-pulse .8s ease-in-out infinite; }
`;

function Inner({ mode, difficulty: diffProp }: EarTrainerProps) {
  const locked = !!mode;
  const [drillId, setDrillId] = useState<DrillMode>(mode ?? 'frequency');
  const [difficulty, setDifficulty] = useState<Difficulty>(diffProp ?? 1);
  const [freqSource, setFreqSource] = useState<FreqSource>('noise');
  const [session, setSession] = useState<Record<string, SessionStats>>({});
  const [round, setRound] = useState<Round | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [flash, setFlash] = useState<{ ok: boolean; n: number } | null>(null);
  const [song, setSong] = useState<SongAssets | null>(null);
  const [songState, setSongState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [noise, setNoise] = useState<AudioBuffer | null>(null);
  const [autoplay, setAutoplay] = useState(true);
  const [retry, setRetry] = useState(0);
  const playerRef = useRef<EarPlayer | null>(null);

  const earStats = useProgress((s) => s.earStats);
  const recordEar = useProgress((s) => s.recordEar);
  const widgetData = useProgress((s) => s.widgetData);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const best = ((widgetData['ear-trainer'] as { best?: Record<string, number> } | undefined)?.best ?? {}) as Record<string, number>;

  const drill: DrillDef = drillById(drillId);
  const stats = session[drillId] ?? EMPTY;
  const needsSong = drill.needsSong({ freqSource });

  // player + base assets (StrictMode-safe: created and destroyed inside the effect)
  useEffect(() => {
    const p = new EarPlayer();
    playerRef.current = p;
    setNoise(makeNoiseBuffer(engine.ctx, 3, 'pink'));
    const off = engine.onStopAll(() => {
      p.stop();
      setPlaying(null);
    });
    return () => {
      off();
      p.dispose();
      if (playerRef.current === p) playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!needsSong || song) return;
    let alive = true;
    setSongState('loading');
    loadSongAssets()
      .then((s) => {
        if (!alive) return;
        setSong(s);
        setSongState('idle');
      })
      .catch(() => alive && setSongState('error'));
    return () => {
      alive = false;
    };
  }, [needsSong, song, retry]);

  const ready = !!noise && (!needsSong || !!song);

  const makeRound = useCallback(
    (level: number) => {
      if (!noise) return null;
      const assets: Assets = { noise, song };
      return drill.make({ difficulty, level, assets, freqSource });
    },
    [drill, difficulty, freqSource, noise, song],
  );

  const play = useCallback((r: Round | null, i: number) => {
    const p = playerRef.current;
    if (!p || !r) return;
    const b = r.buttons[i];
    if (!b) return;
    setPlaying(i);
    p.play(b.play, () => setPlaying((cur) => (cur === i ? null : cur)));
  }, []);

  // new round whenever the drill/difficulty/source changes or assets arrive
  useEffect(() => {
    playerRef.current?.stop();
    setPlaying(null);
    setPicked(null);
    setFlash(null);
    setRound(ready ? makeRound((session[drillId] ?? EMPTY).level) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, makeRound, drillId]);

  const next = () => {
    const r = makeRound(stats.level);
    setRound(r);
    setPicked(null);
    setFlash(null);
    if (autoplay && r) {
      const pi = Math.max(0, r.buttons.findIndex((b) => b.primary));
      play(r, pi);
    } else {
      playerRef.current?.stop();
      setPlaying(null);
    }
  };

  const answer = (i: number) => {
    if (!round || picked !== null) return;
    const ok = i === round.answer;
    setPicked(i);
    setFlash({ ok, n: Date.now() });
    recordEar(drill.statId, ok);
    const cur = session[drillId] ?? EMPTY;
    const streak = ok ? cur.streak + 1 : 0;
    const gained = ok ? 10 * difficulty + Math.min(cur.streak, 10) * 2 : 0;
    setSession({
      ...session,
      [drillId]: {
        right: cur.right + (ok ? 1 : 0),
        total: cur.total + 1,
        streak,
        score: cur.score + gained,
        level: Math.max(0, cur.level + (ok ? 1 : -1)),
      },
    });
    if (streak > (best[drill.statId] ?? 0)) setWidgetData('ear-trainer', { best: { ...best, [drill.statId]: streak } });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!round) return;
    if (e.key === ' ') {
      e.preventDefault();
      play(round, Math.max(0, round.buttons.findIndex((b) => b.primary)));
    } else if (/^[1-9]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (i < round.choices.length) answer(i);
    } else if ((e.key === 'Enter' || e.key.toLowerCase() === 'n') && picked !== null) {
      e.preventDefault();
      next();
    }
  };

  const allTime = earStats[drill.statId];
  const acc = allTime && allTime.total ? Math.round((allTime.right / allTime.total) * 100) : null;
  const tier = Math.min(2, Math.floor(stats.level / 4));
  const done = picked !== null;
  const ok = done && round && picked === round.answer;
  const cols = round ? (round.choices.length >= 7 ? 'grid-cols-3 sm:grid-cols-5 md:grid-cols-9' : round.choices.length >= 5 ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5' : round.choices.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : round.choices.length === 3 ? 'grid-cols-3' : 'grid-cols-2') : '';

  return (
    <Panel
      title={locked ? `Ear Trainer · ${drill.name}` : 'Ear Trainer'}
      accent={drill.color}
      right={
        <Segmented<string>
          size="sm"
          value={String(difficulty)}
          onChange={(v) => setDifficulty(Number(v) as Difficulty)}
          options={[1, 2, 3].map((d) => ({ value: String(d), label: ['Easy', 'Medium', 'Hard'][d - 1] }))}
        />
      }
    >
      <style>{STYLE}</style>
      <div tabIndex={0} onKeyDown={onKey} className="outline-none space-y-4">
        {!locked && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DRILLS.map((d) => {
              const st = earStats[d.statId];
              const a = st && st.total ? Math.round((st.right / st.total) * 100) : null;
              const sel = d.id === drillId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDrillId(d.id)}
                  className="text-left rounded-xl border px-3 py-2 transition-all min-w-0"
                  style={{
                    borderColor: sel ? d.color : 'var(--color-line)',
                    background: sel ? d.color + '14' : 'rgba(0,0,0,.35)',
                    boxShadow: sel ? `0 0 18px ${d.color}40, inset 0 0 0 1px ${d.color}55` : 'none',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base">{d.icon}</span>
                    <span className="font-mono text-[10px]" style={{ color: a === null ? 'var(--color-faint)' : d.color }}>
                      {a === null ? 'new' : `${a}%`}
                    </span>
                  </div>
                  <div className="font-display font-semibold text-[13px] mt-0.5 truncate" style={{ color: sel ? d.color : undefined }}>{d.name}</div>
                  <div className="text-[10px] text-faint truncate">{d.blurb}</div>
                  {st && st.total > 0 && (
                    <div className="mt-1.5 h-1 rounded-full bg-black/60 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${a}%`, background: d.color, boxShadow: `0 0 6px ${d.color}` }} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-stretch gap-2">
          <Readout label="Streak" value={`${stats.streak}🔥`} color={stats.streak >= 5 ? '#5dff9e' : '#ffb547'} />
          <Readout label="Score" value={stats.score} color="#ff3d8b" />
          <Readout label="Session" value={`${stats.right}/${stats.total}`} color="#35e0ff" />
          <Readout label="All-time" value={acc === null ? '—' : `${acc}%`} color={drill.color} />
          <Readout label="Best streak" value={best[drill.statId] ?? 0} color="#9b6bff" />
          <div className="flex-1 min-w-[160px] flex flex-col justify-center gap-1 text-[11px] text-dim">
            <div><span className="uppercase tracking-wider text-faint text-[10px] font-semibold">Level: </span>{drill.diff[difficulty - 1]}</div>
            {drill.id === 'frequency' && (
              <div className="flex items-center gap-1.5">
                <span className="uppercase tracking-wider text-faint text-[10px] font-semibold">Choices:</span>
                {[3, 5, 9].map((n, i) => (
                  <span key={n} className="font-mono px-1.5 rounded" style={{ color: i <= tier ? '#facc15' : 'var(--color-faint)', background: i === tier ? '#facc1520' : 'transparent' }}>{n}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-black/30 px-4 py-2.5 text-[13px] text-dim leading-relaxed">
          <span className="text-[10px] uppercase tracking-[0.16em] font-bold mr-2" style={{ color: drill.color }}>Listen for</span>
          {drill.insight}
        </div>

        {drill.id === 'frequency' && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-dim">
            <span className="uppercase tracking-wider text-[10px] font-semibold text-faint">Source</span>
            <Segmented<FreqSource>
              size="sm"
              value={freqSource}
              onChange={setFreqSource}
              options={[{ value: 'noise', label: 'Pink noise' }, { value: 'mix', label: 'Demo song mix' }]}
            />
            <span className="text-faint">Noise is easier; music is the real-world test.</span>
          </div>
        )}

        <div
          key={flash?.n ?? 0}
          className={`rounded-2xl border p-4 md:p-5 bg-black/40 transition-colors ${flash ? (flash.ok ? 'et-ok border-green/60' : 'et-bad border-red/60') : 'border-line'}`}
        >
          {!ready || !round ? (
            <LoadingBlock state={songState} onRetry={() => setRetry((n) => n + 1)}>
              {needsSong ? 'Rendering the demo song and level-matching…' : 'Preparing sounds…'}
            </LoadingBlock>
          ) : (
            <>
              <div className="font-display text-lg md:text-xl font-semibold text-text leading-snug">
                <Rich text={round.prompt} />
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {round.buttons.map((b, i) => {
                  const on = playing === i;
                  return (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => (on ? (playerRef.current?.stop(), setPlaying(null)) : play(round, i))}
                      className={`inline-flex items-center gap-2 rounded-full pl-2 pr-4 py-1.5 border text-sm font-semibold transition-all ${on ? 'et-playing' : ''}`}
                      style={{
                        borderColor: on ? '#5dff9e' : b.primary ? drill.color : 'var(--color-line-2)',
                        color: on ? '#5dff9e' : b.primary ? drill.color : 'var(--color-text)',
                        background: on ? 'rgba(93,255,158,.1)' : b.primary ? drill.color + '12' : 'rgba(22,26,37,.6)',
                        boxShadow: on ? '0 0 18px rgba(93,255,158,.35)' : b.primary ? `0 0 14px ${drill.color}33` : 'none',
                      }}
                    >
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-ink" style={{ background: on ? '#5dff9e' : b.primary ? drill.color : '#4b5266' }}>
                        {on ? (
                          <svg width="10" height="10" viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" rx="1" fill="currentColor" /></svg>
                        ) : (
                          <svg width="10" height="10" viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg>
                        )}
                      </span>
                      {b.label}
                    </button>
                  );
                })}
              </div>

              <div className={`grid gap-2 mt-5 ${cols}`}>
                {round.choices.map((c, i) => {
                  const isAns = i === round.answer;
                  const st = !done ? 'idle' : isAns ? 'right' : i === picked ? 'wrong' : 'dim';
                  const col = c.color ?? drill.color;
                  return (
                    <button
                      key={c.label + i}
                      type="button"
                      disabled={done}
                      onClick={() => answer(i)}
                      className={`relative rounded-xl border px-2 py-2.5 text-center transition-all min-w-0 ${st === 'idle' ? 'hover:-translate-y-0.5' : ''}`}
                      style={{
                        borderColor: st === 'right' ? '#5dff9e' : st === 'wrong' ? '#ff4d5e' : st === 'dim' ? 'var(--color-line)' : col + '66',
                        background: st === 'right' ? 'rgba(93,255,158,.12)' : st === 'wrong' ? 'rgba(255,77,94,.12)' : 'rgba(0,0,0,.35)',
                        boxShadow: st === 'right' ? '0 0 22px rgba(93,255,158,.35)' : st === 'idle' ? `inset 0 -2px 0 ${col}55` : 'none',
                        opacity: st === 'dim' ? 0.45 : 1,
                      }}
                    >
                      <span className="absolute left-1.5 top-1 font-mono text-[9px] text-faint">{i + 1}</span>
                      <div className="font-mono font-semibold text-sm truncate" style={{ color: st === 'idle' ? col : st === 'right' ? '#5dff9e' : st === 'wrong' ? '#ff4d5e' : undefined, textShadow: st === 'idle' ? `0 0 8px ${col}66` : 'none' }}>
                        {c.label}
                      </div>
                      {c.sub && <div className="text-[10px] text-faint truncate mt-0.5">{c.sub}</div>}
                    </button>
                  );
                })}
              </div>

              {done && (
                <div className="et-rise mt-4 flex flex-col md:flex-row md:items-center gap-3">
                  <div className={`flex-1 rounded-xl px-4 py-3 text-sm border leading-relaxed ${ok ? 'border-green/40 bg-green/5' : 'border-amber/40 bg-amber/5'}`}>
                    <span className={`font-semibold mr-2 ${ok ? 'text-green glow-green' : 'text-amber'}`}>
                      {ok ? (stats.streak >= 3 ? `Correct! ${stats.streak} in a row` : 'Correct!') : `Not quite: you picked ${round.choices[picked!].label}.`}
                    </span>
                    <span className="text-dim"><Rich text={round.reveal} /></span>
                  </div>
                  <Button variant="primary" onClick={next}>Next round →</Button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-faint">
          <span>Keys: <span className="font-mono text-dim">Space</span> play · <span className="font-mono text-dim">1–9</span> answer · <span className="font-mono text-dim">Enter</span> next (click the trainer first)</span>
          <Toggle on={autoplay} onChange={setAutoplay} label="Auto-play next" />
        </div>
      </div>
    </Panel>
  );
}

function LoadingBlock({ state, children, onRetry }: { state: 'idle' | 'loading' | 'error'; children: ReactNode; onRetry: () => void }) {
  if (state === 'error')
    return (
      <div className="py-8 text-center text-sm text-red">
        Couldn't render the demo song. <Button size="sm" onClick={onRetry}>Retry</Button>
      </div>
    );
  return (
    <div className="py-10 flex flex-col items-center gap-3 text-sm text-dim">
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="w-1.5 h-6 rounded-full bg-green et-playing" style={{ animationDelay: `${i * 0.12}s`, boxShadow: '0 0 8px #5dff9e' }} />
        ))}
      </div>
      {children}
    </div>
  );
}

export default function EarTrainer(props: EarTrainerProps) {
  return (
    <PowerGate label="Power on the listening room">
      <Inner {...props} />
    </PowerGate>
  );
}
