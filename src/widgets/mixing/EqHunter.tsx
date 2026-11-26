import { useEffect, useMemo, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { makeNoiseBuffer, LoopPlayer } from '@/audio/sources';
import { Button, Panel, PowerGate, PlayButton, Readout, Segmented, bandColor, bandFor, fmt, freqToX } from '@/design-system';
import { useProgress } from '@/state/progress';
import { useDemoSong, useMultitrack, Insight, Label, safeDisconnect, ramp, dbToGain, logFreqs, chainResponseDb, type DemoStemId } from './lib';

type Source = 'noise' | 'mix' | 'guitars' | 'drums';
const SOURCE_STEMS: Record<Exclude<Source, 'noise'>, DemoStemId[] | null> = {
  mix: null,
  guitars: ['gtrL', 'gtrR'],
  drums: ['kick', 'snare', 'hats'],
};

const OCT_EASY = [125, 250, 500, 1000, 2000, 4000, 8000];
const OCT_FULL = [63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const THIRDS = [100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000];

const LEVELS = [
  { name: 'Rookie', bands: OCT_EASY, boost: 12, q: 1.41, res: 'octave' },
  { name: 'Listener', bands: OCT_FULL, boost: 12, q: 1.41, res: 'octave' },
  { name: 'Engineer', bands: OCT_FULL, boost: 9, q: 1.41, res: 'octave' },
  { name: 'Mixer', bands: OCT_FULL, boost: 6, q: 1.41, res: 'octave' },
  { name: 'Sharp ears', bands: THIRDS, boost: 12, q: 4.32, res: '1/3 oct' },
  { name: 'Golden ears', bands: THIRDS, boost: 9, q: 4.32, res: '1/3 oct' },
  { name: 'Bat', bands: THIRDS, boost: 6, q: 4.32, res: '1/3 oct' },
] as const;

const lbl = (f: number) => (f >= 1000 ? `${f / 1000}k` : `${f}`);

interface Saved { bestStreak: number; bestScore: number; bestLevel: number }

function Inner({ source: startSource = 'noise', resolution = 'octave' }: { source?: 'noise' | 'stem' | Source; resolution?: 'octave' | 'third' }) {
  const initialSource: Source = startSource === 'stem' ? 'mix' : startSource;
  const song = useDemoSong();
  const rig = useMultitrack(song);
  const { mt } = rig;
  const recordEar = useProgress((s) => s.recordEar);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const saved = (useProgress((s) => s.widgetData['mix-eq-hunter']) as Saved | undefined) ?? { bestStreak: 0, bestScore: 0, bestLevel: 0 };
  const stats = useProgress((s) => s.earStats['eq-hunter']);

  const [source, setSource] = useState<Source>(initialSource);
  const [level, setLevel] = useState(resolution === 'third' ? 4 : 0);
  const [target, setTarget] = useState<number | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const [flat, setFlat] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [misses, setMisses] = useState(0);
  const [rightRun, setRightRun] = useState(0);
  const [msg, setMsg] = useState<{ text: string; color: string } | null>(null);

  const L = LEVELS[level];

  const [graph, setGraph] = useState<{ inp: GainNode; peak: BiquadFilterNode; trim: GainNode; noise: LoopPlayer; dispose: () => void } | null>(null);
  useEffect(() => {
    const ctx = engine.ctx;
    const inp = ctx.createGain();
    const peak = ctx.createBiquadFilter();
    peak.type = 'peaking';
    peak.gain.value = 0;
    const trim = ctx.createGain();
    trim.gain.value = 0.8;
    inp.connect(peak).connect(trim).connect(engine.input);
    const noise = new LoopPlayer(makeNoiseBuffer(ctx, 4, 'pink'));
    noise.out.gain.value = 0.5;
    noise.out.connect(inp);
    const g = { inp, peak, trim, noise, dispose: () => { noise.dispose(); safeDisconnect(inp, peak, trim); } };
    setGraph(g);
    return () => {
      g.dispose();
      setGraph(null);
    };
  }, []);

  // route multitrack bus into the hunter chain
  useEffect(() => {
    if (!mt || !graph) return;
    mt.channels.forEach((c) => c.setFaderDb(-5));
    const ba = mt.busAnalyser;
    ba.disconnect();
    ba.connect(graph.inp);
    return () => {
      try { ba.disconnect(graph.inp); } catch { /* noop */ }
      try { ba.connect(engine.input); } catch { /* noop */ }
    };
  }, [mt, graph]);

  // solo the chosen source stems
  useEffect(() => {
    if (!mt || source === 'noise') return;
    const ids = SOURCE_STEMS[source];
    mt.channels.forEach((c) => (c.soloed = !!ids && ids.includes(c.stem.id as DemoStemId)));
    mt.updateMuteSolo();
  }, [mt, source]);

  useEffect(() => {
    const off = engine.onStopAll(() => {
      setPlaying(false);
      graph?.noise.stop();
    });
    return () => {
      off();
    };
  }, [graph]);

  // start/stop sources
  useEffect(() => {
    if (!graph) return;
    if (!playing) {
      graph.noise.stop();
      mt?.stop();
      return;
    }
    if (source === 'noise') {
      mt?.stop();
      if (!graph.noise.playing) graph.noise.start();
    } else {
      graph.noise.stop();
      if (mt && !mt.playing) mt.start(0);
    }
  }, [playing, source, graph, mt]);

  // filter state
  useEffect(() => {
    if (!graph) return;
    const on = target !== null && !flat;
    if (target !== null) ramp(graph.peak.frequency, target, 0.005);
    ramp(graph.peak.Q, L.q, 0.005);
    ramp(graph.peak.gain, on ? L.boost : 0, 0.03);
    // loosely compensate the loudness bump so "louder" isn't the only clue
    ramp(graph.trim.gain, 0.8 * dbToGain(on ? -L.boost * 0.3 : 0), 0.03);
  }, [graph, target, flat, L]);

  const newRound = (lv = level) => {
    const set = LEVELS[lv].bands;
    let t: number;
    do t = set[Math.floor(Math.random() * set.length)];
    while (t === target && set.length > 1);
    setTarget(t);
    setGuess(null);
    setFlat(false);
    setMsg(null);
    setPlaying(true);
  };

  const answer = (f: number) => {
    if (target === null || guess !== null) return;
    setGuess(f);
    const set = L.bands as readonly number[];
    const dist = Math.abs(set.indexOf(f) - set.indexOf(target));
    const correct = dist === 0;
    recordEar('eq-hunter', correct);
    if (correct) {
      const pts = 10 * (level + 1) + streak * 2;
      const ns = streak + 1;
      const sc = score + pts;
      setScore(sc);
      setStreak(ns);
      setMisses(0);
      const run = rightRun + 1;
      let nl = level;
      if (run >= 3 && level < LEVELS.length - 1) {
        nl = level + 1;
        setRightRun(0);
      } else setRightRun(run);
      setMsg({
        text: `Nailed it: ${fmt.hz(target)} (${bandFor(target).name}). +${pts} pts.${nl !== level ? ` Level up → ${LEVELS[nl].name}: ${LEVELS[nl].res}, +${LEVELS[nl].boost} dB.` : ''}`,
        color: 'var(--color-green)',
      });
      if (nl !== level) setLevel(nl);
      if (ns > saved.bestStreak || sc > saved.bestScore || nl > saved.bestLevel)
        setWidgetData('mix-eq-hunter', { bestStreak: Math.max(ns, saved.bestStreak), bestScore: Math.max(sc, saved.bestScore), bestLevel: Math.max(nl, saved.bestLevel) });
    } else {
      setStreak(0);
      setRightRun(0);
      const m = misses + 1;
      let nl = level;
      if (m >= 2 && level > 0) {
        nl = level - 1;
        setMisses(0);
      } else setMisses(m);
      const close = dist === 1;
      const pts = close ? 3 : 0;
      if (pts) setScore(score + pts);
      setMsg({
        text: `${close ? 'Close! One band off.' : 'Not quite.'} It was ${fmt.hz(target)} (${bandFor(target).name}); you picked ${fmt.hz(f)}. ${f > target ? 'You guessed high: boosts often sound "brighter" than they are.' : 'You guessed low.'} Toggle Flat/Boost to learn the sound.${nl !== level ? ` Easing off → ${LEVELS[nl].name}.` : ''}`,
        color: close ? 'var(--color-yellow)' : 'var(--color-red)',
      });
      if (nl !== level) setLevel(nl);
    }
  };

  // little answer curve
  const curvePath = useMemo(() => {
    if (!graph || target === null || guess === null) return '';
    const fr = logFreqs(120);
    const tmp = engine.ctx.createBiquadFilter();
    tmp.type = 'peaking';
    tmp.frequency.value = target;
    tmp.Q.value = L.q;
    tmp.gain.value = L.boost;
    const db = chainResponseDb([tmp], fr);
    return Array.from(fr, (f, i) => `${i ? 'L' : 'M'} ${freqToX(f, 600).toFixed(1)} ${(40 - (db[i] / 14) * 34).toFixed(1)}`).join(' ');
  }, [graph, target, guess, L]);

  const acc = stats && stats.total ? Math.round((stats.right / stats.total) * 100) : null;
  const revealed = guess !== null;

  return (
    <Panel
      title="EQ Hunter"
      accent="var(--color-cyan)"
      right={
        <PlayButton
          playing={playing}
          onToggle={() => {
            if (!playing && target === null) newRound();
            else setPlaying(!playing);
          }}
        />
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4">
        <Readout label="Level" value={`${level + 1} · ${L.name}`} color="var(--color-cyan)" />
        <Readout label="Boost / Res" value={`+${L.boost} · ${L.res}`} />
        <Readout label="Score" value={score} color="var(--color-green)" />
        <Readout label="Streak" value={streak} color={streak >= 3 ? 'var(--color-pink)' : 'var(--color-amber)'} />
        <Readout label="Best streak" value={saved.bestStreak} color="var(--color-violet)" />
      </div>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Label>Source</Label>
        <Segmented<Source>
          size="sm"
          value={source}
          onChange={setSource}
          options={[
            { value: 'noise', label: 'Pink noise' },
            { value: 'mix', label: song ? 'Full mix' : 'Full mix…' },
            { value: 'guitars', label: 'Guitars' },
            { value: 'drums', label: 'Drums' },
          ]}
        />
        <div className="flex-1" />
        <Segmented
          size="sm"
          value={flat ? 'flat' : 'boost'}
          onChange={(v) => setFlat(v === 'flat')}
          options={[{ value: 'flat', label: 'A · Flat' }, { value: 'boost', label: 'B · Boosted' }]}
        />
        <Button size="sm" variant="primary" onClick={() => newRound()}>{target === null ? 'Start hunting' : revealed ? 'Next round →' : 'Skip'}</Button>
      </div>
      {source !== 'noise' && !song && <div className="text-xs text-dim mb-2 font-mono">Rendering the demo song…</div>}

      <div className="rounded-xl border border-line bg-black/50 p-3">
        <div className="flex justify-between mb-2">
          <Label>{revealed ? 'Answer' : target === null ? 'Press start, then click the boosted band' : 'Which band is boosted?'}</Label>
          <span className="text-[10px] font-mono text-faint">{acc !== null ? `lifetime ${acc}% of ${stats!.total}` : ''}</span>
        </div>
        <div className={`grid gap-1 ${L.bands.length > 10 ? 'grid-cols-7 sm:grid-cols-[repeat(21,minmax(0,1fr))]' : L.bands.length > 7 ? 'grid-cols-5 sm:grid-cols-9' : 'grid-cols-4 sm:grid-cols-7'}`}>
          {L.bands.map((f) => {
            const col = bandColor(f);
            const isT = revealed && f === target;
            const isWrong = revealed && f === guess && f !== target;
            return (
              <button
                key={f}
                type="button"
                disabled={target === null || revealed}
                onClick={() => answer(f)}
                className={`relative rounded-lg border py-3 font-mono text-[11px] transition-all ${!revealed && target !== null ? 'hover:-translate-y-0.5' : ''} ${isT ? 'animate-pulse' : ''}`}
                style={{
                  borderColor: isT ? 'var(--color-green)' : isWrong ? 'var(--color-red)' : `${col}66`,
                  background: isT ? 'rgba(93,255,158,.15)' : isWrong ? 'rgba(255,77,94,.15)' : `linear-gradient(180deg, ${col}22, transparent)`,
                  color: isT ? 'var(--color-green)' : isWrong ? 'var(--color-red)' : col,
                  boxShadow: isT ? '0 0 18px rgba(93,255,158,.45)' : `inset 0 -2px 0 ${col}`,
                }}
              >
                {lbl(f)}
              </button>
            );
          })}
        </div>
        {revealed && curvePath && (
          <svg viewBox="0 0 600 50" className="w-full h-12 mt-3" preserveAspectRatio="none">
            <line x1="0" y1="40" x2="600" y2="40" stroke="rgba(255,255,255,.12)" strokeDasharray="4 4" />
            <path d={curvePath} fill="none" stroke={bandColor(target!)} strokeWidth="2.5" style={{ filter: `drop-shadow(0 0 6px ${bandColor(target!)})` }} />
            {guess !== null && <line x1={freqToX(guess, 600)} y1="0" x2={freqToX(guess, 600)} y2="50" stroke={guess === target ? '#5dff9e' : '#ff4d5e'} strokeWidth="2" strokeDasharray="3 3" />}
          </svg>
        )}
      </div>

      <Insight color={msg?.color ?? 'var(--color-cyan)'}>
        {msg?.text ??
          (target === null
            ? 'A hidden EQ boosts one band. Listen, flip A/B, then click the frequency. 3 in a row levels you up (smaller boosts, then 1/3-octave bands); 2 misses eases off. Tip: low boosts sound boomy/muffled, 1–2k honky/nasal, 3–5k harsh/forward, 8k+ hissy/sizzly.'
            : 'Flip between A (flat) and B (boosted). What changed: boom, mud, honk, bite, sizzle or air? Then click the band.')}
      </Insight>
    </Panel>
  );
}

export default function EqHunter(props: { source?: 'noise' | 'stem' | Source; resolution?: 'octave' | 'third' }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
