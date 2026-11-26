import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { Button, Panel, PowerGate, WaveformView } from '@/design-system';
import { Insight, Loading, ScoreBadge, buildPitchCurve, playOnce, rng, safeStop, scheduleVox, useBest, useCachedAsync, type VoxNote } from './lib';

const BPM = 96;
const BEAT = 60 / BPM;
const PHRASE = BEAT * 4; // 2.5 s
const PHRASES = 4;
const TOTAL = PHRASE * PHRASES;
const SR = 44100;

type Flaw = 'ok' | 'wrong' | 'late' | 'quiet' | 'noise' | 'pitchy';

/** [beat, lengthBeats, midi] per phrase */
const MELODY: [number, number, number][][] = [
  [[0, 1, 64], [1, 1, 69], [2, 0.5, 67], [2.5, 1, 64]],
  [[0, 1, 65], [1, 1, 69], [2, 1, 72], [3, 0.6, 69]],
  [[0, 1.5, 67], [1.5, 0.5, 64], [2, 1.3, 62]],
  [[0, 1, 60], [1, 1, 62], [2, 1.6, 64]],
];

/** takes × phrases. Exactly one flawless take per phrase: ideal comp = [2, 0, 3, 1] */
const FLAWS: Flaw[][] = [
  ['wrong', 'ok', 'pitchy', 'late'],
  ['late', 'noise', 'quiet', 'ok'],
  ['ok', 'pitchy', 'noise', 'wrong'],
  ['quiet', 'late', 'ok', 'noise'],
];
const IDEAL = [2, 0, 3, 1];
const TAKE_COLORS = ['#35e0ff', '#ff3d8b', '#ffb547', '#9b6bff'];
const FLAW_TEXT: Record<Flaw, string> = {
  ok: 'clean keeper',
  wrong: 'wrong note',
  late: 'late entry',
  quiet: 'too quiet / off-mic',
  noise: 'noise (chair creak/cough)',
  pitchy: 'sharp (~40 cents)',
};

async function renderTake(take: number): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(1, Math.ceil(TOTAL * SR) + SR / 2, SR);
  const r = rng(101 + take * 17);
  const notes: VoxNote[] = [];
  MELODY.forEach((ph, p) => {
    const flaw = FLAWS[take][p];
    ph.forEach(([b, l, m], ni) => {
      notes.push({
        t: p * PHRASE + b * BEAT + (flaw === 'late' ? 0.17 : 0) + (r() - 0.5) * 0.02 + 0.05,
        dur: l * BEAT * 0.92,
        midi: m + (flaw === 'wrong' && ni === 2 ? 1 : 0),
        cents: (flaw === 'pitchy' ? 40 : 0) + (r() - 0.5) * 10,
        vel: (flaw === 'quiet' ? 0.25 : 0.85) + r() * 0.1,
      });
    });
  });
  const { pitch } = buildPitchCurve(notes, TOTAL + 0.3, { vibRate: 5 + r(), seed: take + 3, vibDepth: 22 + r() * 10 });
  scheduleVox(ctx, ctx.destination, 0, notes, pitch, { level: 0.9 });
  // room tone + noise bursts
  const nb = ctx.createBuffer(1, ctx.length, SR);
  const d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * 0.0015;
  FLAWS[take].forEach((f, p) => {
    if (f !== 'noise') return;
    const st = Math.floor((p * PHRASE + BEAT * 1.6) * SR);
    let lp = 0;
    for (let i = 0; i < SR * 0.45; i++) {
      lp += 0.25 * (r() * 2 - 1 - lp);
      const env = Math.sin((Math.PI * i) / (SR * 0.45)) * (0.6 + 0.4 * Math.sin(i / 900));
      d[st + i] += lp * 0.55 * env;
    }
  });
  const ns = ctx.createBufferSource();
  ns.buffer = nb;
  ns.connect(ctx.destination);
  ns.start(0);
  return ctx.startRendering();
}

/** Build the comp: copy each phrase from the chosen take with 10 ms equal-power crossfades at the boundaries. */
function buildComp(takes: AudioBuffer[], sel: number[]): AudioBuffer {
  const len = takes[0].length;
  const out = engine.ctx.createBuffer(1, len, SR);
  const o = out.getChannelData(0);
  const xf = Math.floor(0.01 * SR);
  const ch = takes.map((t) => t.getChannelData(0));
  const bound = (p: number) => Math.floor(p * PHRASE * SR);
  for (let i = 0; i < len; i++) {
    const p = Math.min(PHRASES - 1, Math.floor(i / (PHRASE * SR)));
    let v = ch[sel[p]][i];
    // crossfade into the next phrase
    if (p < PHRASES - 1) {
      const b = bound(p + 1);
      if (i > b - xf) {
        const f = (i - (b - xf)) / xf;
        v = v * Math.cos((f * Math.PI) / 2) + ch[sel[p + 1]][i] * Math.sin((f * Math.PI) / 2);
      }
    }
    o[i] = v;
  }
  return out;
}

async function renderAll() {
  const out: AudioBuffer[] = [];
  for (let i = 0; i < 4; i++) out.push(await renderTake(i));
  return out;
}

function Inner() {
  const takes = useCachedAsync('rec-comping-takes', renderAll);
  const [sel, setSel] = useState<number[]>([0, 0, 0, 0]);
  const [playing, setPlaying] = useState<{ what: string; t: number; from: number; dur: number } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [best, submitBest] = useBest('rec-comping:best');
  const [comp, setComp] = useState<AudioBuffer | null>(null);
  const src = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (takes) setComp(buildComp(takes, sel));
  }, [takes, sel]);

  const stop = () => {
    safeStop(src.current);
    src.current = null;
    setPlaying(null);
  };
  useEffect(() => {
    const off = engine.onStopAll(stop);
    return () => {
      off();
      safeStop(src.current);
    };
  }, []);

  const play = (what: string, buf: AudioBuffer, from = 0, dur = TOTAL) => {
    safeStop(src.current);
    const s = playOnce(buf, engine.input, engine.now + 0.02, from, dur, 0.9);
    s.onended = () => {
      if (src.current === s) setPlaying(null);
    };
    src.current = s;
    setPlaying({ what, t: engine.now + 0.02, from, dur });
  };

  if (!takes || !comp) return <Loading label="Recording four takes…" />;

  const correct = sel.filter((s, p) => s === IDEAL[p]).length;
  const score = revealed ? Math.round((correct / PHRASES) * 100) : null;
  const ph = () => (playing ? Math.min(1, (playing.from + Math.max(0, engine.now - playing.t)) / TOTAL) : 0);

  return (
    <Panel
      title="Comping Game · pick the best phrase from each take"
      accent="#ff3d8b"
      right={<ScoreBadge score={score} best={best} />}
    >
      <div className="space-y-2.5">
        {takes.map((tb, ti) => (
          <div key={ti} className="grid grid-cols-[64px_1fr] gap-2 items-center">
            <button
              type="button"
              onClick={() => (playing?.what === `t${ti}` ? stop() : play(`t${ti}`, tb))}
              className={`h-full rounded-lg border text-[11px] font-semibold uppercase tracking-wider transition-all ${playing?.what === `t${ti}` ? 'text-ink' : 'text-dim hover:text-text'}`}
              style={{ borderColor: TAKE_COLORS[ti] + '88', background: playing?.what === `t${ti}` ? TAKE_COLORS[ti] : 'transparent' }}
            >
              Take {ti + 1}
              <div className="text-[9px] opacity-80">{playing?.what === `t${ti}` ? '■' : '▶'}</div>
            </button>
            <div className="relative">
              <WaveformView
                buffer={tb}
                height={54}
                color={TAKE_COLORS[ti]}
                regions={sel.map((s, p) => (s === ti ? { from: p / PHRASES, to: (p + 1) / PHRASES, color: TAKE_COLORS[ti] } : null)).filter((x): x is { from: number; to: number; color: string } => !!x)}
                playhead={playing?.what === `t${ti}` || playing?.what === `p${ti}` ? ph : undefined}
              />
              <div className="absolute inset-0 grid grid-cols-4">
                {Array.from({ length: PHRASES }, (_, p) => {
                  const on = sel[p] === ti;
                  const flaw = FLAWS[ti][p];
                  return (
                    <button
                      key={p}
                      type="button"
                      title={`Use take ${ti + 1} for phrase ${p + 1} (and audition it)`}
                      onClick={() => {
                        setSel((s) => s.map((x, i) => (i === p ? ti : x)));
                        setRevealed(false);
                        play(`p${ti}`, tb, p * PHRASE, PHRASE);
                      }}
                      className="relative border-l border-white/10 first:border-l-0 transition-all hover:bg-white/5"
                      style={on ? { boxShadow: `inset 0 0 0 2px ${TAKE_COLORS[ti]}, inset 0 0 18px ${TAKE_COLORS[ti]}55` } : undefined}
                    >
                      {revealed && (
                        <span
                          className={`absolute bottom-1 left-1 text-[9px] font-semibold uppercase tracking-wider px-1 rounded ${flaw === 'ok' ? 'bg-green/20 text-green' : 'bg-red/20 text-red'}`}
                        >
                          {FLAW_TEXT[flaw]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
        <div className="grid grid-cols-[64px_1fr] gap-2 items-center pt-2 border-t border-line">
          <button
            type="button"
            onClick={() => (playing?.what === 'comp' ? stop() : play('comp', comp))}
            className={`h-full rounded-lg border border-green/60 text-[11px] font-semibold uppercase tracking-wider ${playing?.what === 'comp' ? 'bg-green text-ink' : 'text-green'}`}
          >
            Comp
            <div className="text-[9px] opacity-80">{playing?.what === 'comp' ? '■' : '▶'}</div>
          </button>
          <div className="relative">
            <WaveformView buffer={comp} height={60} color="#5dff9e" playhead={playing?.what === 'comp' ? ph : undefined} regions={sel.map((s, p) => ({ from: p / PHRASES, to: (p + 1) / PHRASES, color: TAKE_COLORS[s], label: `T${s + 1}` }))} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        <Button
          variant="primary"
          onClick={() => {
            setRevealed(true);
            submitBest(Math.round((correct / PHRASES) * 100));
          }}
        >
          Score my comp
        </Button>
        <Button
          variant="subtle"
          onClick={() => {
            setSel([0, 0, 0, 0]);
            setRevealed(false);
          }}
        >
          Reset
        </Button>
      </div>
      <div className="mt-4">
        {revealed ? (
          <Insight tone={correct === 4 ? 'good' : correct >= 2 ? 'warn' : 'bad'}>
            {correct}/4 phrases match the producer's comp.{' '}
            {correct === 4
              ? 'A flawless comp: every phrase is in tune, on time, at a consistent level and noise-free. The 10 ms crossfades at each seam make it sound like one performance.'
              : 'Check the red labels: listen for sour notes, late entries, quiet/off-mic phrases, sharp pitch and background noise. Click a phrase to audition and swap it.'}
          </Insight>
        ) : (
          <Insight tone="info">
            Click a phrase in any lane to audition it and drop it into the comp. Each phrase has exactly one clean take hiding among the four. Then play the comp and score it.
          </Insight>
        )}
      </div>
    </Panel>
  );
}

export default function Comping() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
