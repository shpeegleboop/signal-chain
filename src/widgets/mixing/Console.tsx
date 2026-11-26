import { useEffect, useMemo, useState } from 'react';
import { Button, LevelMeter, Led, Panel, PowerGate, Readout, Segmented, useThrottledState } from '@/design-system';
import { useProgress } from '@/state/progress';
import {
  useDemoSong, useMultitrack, SongLoading, Transport, MiniStrip, Insight, Label,
  STEM_IDS, STEM_INFO, type StripState, type DemoStemId, type DemoSong, type MultitrackRig,
} from './lib';

/* ------------------------------------------------------------------ */
/* Reference balance: target post-fader RMS per stem (dBFS, whole loop) */
/* ------------------------------------------------------------------ */
const TARGET_RMS: Record<DemoStemId, number> = {
  kick: -19, snare: -21, hats: -31, bass: -20, gtrL: -25, gtrR: -25, keys: -29, vox: -19.5,
};
const REF_PAN: Record<DemoStemId, number> = { kick: 0, snare: 0, hats: 0.35, bass: 0, gtrL: -0.9, gtrR: 0.9, keys: -0.35, vox: 0 };
const FMIN = -48;
const FMAX = 6;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const half = (v: number) => Math.round(v * 2) / 2;

function bufferRmsDb(b: AudioBuffer) {
  const d = b.getChannelData(0);
  let s = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { s += d[i] * d[i]; n++; }
  return 10 * Math.log10(s / Math.max(1, n) + 1e-12);
}

function computeRef(song: DemoSong) {
  const rms = {} as Record<DemoStemId, number>;
  const faders = {} as Record<DemoStemId, number>;
  STEM_IDS.forEach((id) => {
    rms[id] = bufferRmsDb(song.byId[id].buffer);
    faders[id] = clamp(half(TARGET_RMS[id] - rms[id]), -40, FMAX);
  });
  return { rms, faders };
}

const unity = (): Record<DemoStemId, StripState> =>
  Object.fromEntries(STEM_IDS.map((id) => [id, { db: 0, pan: 0, mute: false, solo: false }])) as Record<DemoStemId, StripState>;

type Mode = 'free' | 'battle';
type Diff = 'easy' | 'hard';
const EASY_STEMS: DemoStemId[] = ['vox', 'bass', 'gtrL', 'gtrR', 'keys'];

interface Result { score: number; rms: number; errs: Record<DemoStemId, number> }

function ConsoleBody({ song, rig, initialChallenge }: { song: DemoSong; rig: MultitrackRig; initialChallenge: boolean }) {
  const mt = rig.mt!;
  const ref = useMemo(() => computeRef(song), [song]);
  const [mode, setMode] = useState<Mode>(initialChallenge ? 'battle' : 'free');
  const [diff, setDiff] = useState<Diff>('easy');
  const [strips, setStrips] = useState<Record<DemoStemId, StripState>>(() => (initialChallenge ? randomRound('easy', ref.faders) : unity()));
  const [ab, setAb] = useState<'mine' | 'ref'>('mine');
  const [result, setResult] = useState<Result | null>(null);
  const [peak, setPeak] = useThrottledState(-60, 120);
  const [rmsLvl, setRmsLvl] = useThrottledState(-60, 200);
  const saved = useProgress((s) => s.widgetData['mix-console'] as { best?: number; rounds?: number } | undefined);
  const setWidgetData = useProgress((s) => s.setWidgetData);
  const best = saved?.best ?? 0;

  // overall offset between user's faders and the reference (so overall gain doesn't count)
  const offset = useMemo(() => {
    const d = STEM_IDS.map((id) => strips[id].db - ref.faders[id]);
    return d.reduce((a, b) => a + b, 0) / d.length;
  }, [strips, ref]);

  // apply to audio
  useEffect(() => {
    const hearRef = mode === 'battle' && ab === 'ref';
    mt.channels.forEach((ch) => {
      const id = ch.stem.id as DemoStemId;
      const s = strips[id];
      const db = hearRef ? clamp(ref.faders[id] + offset, FMIN, FMAX + 6) : s.db;
      ch.setFaderDb(db <= FMIN ? -60 : db);
      ch.setPan(mode === 'battle' ? REF_PAN[id] : s.pan);
      ch.muted = s.mute;
      ch.soloed = s.solo;
    });
    mt.updateMuteSolo();
  }, [mt, strips, ab, mode, offset, ref]);

  const patch = (id: DemoStemId, p: Partial<StripState>) => {
    if (mode === 'battle') delete p.pan;
    setStrips((s) => ({ ...s, [id]: { ...s[id], ...p } }));
  };

  const newRound = (d: Diff = diff) => {
    setStrips(randomRound(d, ref.faders));
    setResult(null);
    setAb('mine');
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setResult(null);
    setAb('mine');
    if (m === 'free') setStrips(unity());
    else setStrips(randomRound(diff, ref.faders));
  };

  const lockIn = () => {
    const d = STEM_IDS.map((id) => strips[id].db - ref.faders[id]);
    const m = d.reduce((a, b) => a + b, 0) / d.length;
    const errs = Object.fromEntries(STEM_IDS.map((id, i) => [id, d[i] - m])) as Record<DemoStemId, number>;
    const rms = Math.sqrt(STEM_IDS.reduce((a, id) => a + errs[id] ** 2, 0) / STEM_IDS.length);
    const score = Math.round(100 * Math.exp(-rms / 6) * (diff === 'hard' ? 1 : 0.9));
    setResult({ score, rms, errs });
    setWidgetData('mix-console', { best: Math.max(best, score), rounds: (saved?.rounds ?? 0) + 1 });
  };

  // estimated post-fader level per stem (for insight text)
  const est = STEM_IDS.filter((id) => !strips[id].mute && strips[id].db > FMIN).map((id) => ({ id, lvl: ref.rms[id] + strips[id].db }));
  est.sort((a, b) => b.lvl - a.lvl);
  const voxRank = est.findIndex((e) => e.id === 'vox') + 1;

  let insight: string;
  if (mode === 'free') {
    const allUnity = STEM_IDS.every((id) => strips[id].db === 0 && strips[id].pan === 0 && !strips[id].mute);
    if (allUnity) insight = `Raw stems at unity, everything panned center: a pile, not a mix. The ${STEM_INFO[est[0]?.id ?? 'kick'].name} is loudest and the vocal is only #${voxRank}. Pull everything down, then bring the most important element (the vocal) up first.`;
    else if (peak > -1) insight = `Master is peaking at ${peak.toFixed(1)} dBFS: no headroom left. Gain-stage: pull ALL faders down together (balance stays, level drops). Aim for master peaks around −6 dBFS.`;
    else if (voxRank > 2 && !strips.vox.mute) insight = `The vocal is buried: it's only the #${voxRank} loudest thing. Listeners follow the voice; ride it up until every word is clear, then fit the band around it.`;
    else if (Math.abs(strips.gtrL.pan) < 0.3 && Math.abs(strips.gtrR.pan) < 0.3) insight = 'Both guitar takes are stacked in the middle, fighting the vocal. Pan them hard left and right: instant width, and the center opens up for voice, kick, snare and bass.';
    else if (Math.sign(strips.gtrL.pan) === Math.sign(strips.gtrR.pan) && strips.gtrL.pan !== 0) insight = 'Both guitars are on the same side, so the mix leans. Mirror them: one hard left, one hard right.';
    else insight = `Master peaks ≈ ${peak.toFixed(1)} dBFS, average ≈ ${rmsLvl.toFixed(1)} dBFS. Vocal is #${voxRank} loudest. Now flip to mono in your head: can you still hear every part doing its job?`;
  } else if (!result) {
    insight = ab === 'ref'
      ? 'You are hearing the REFERENCE, level-matched to your overall fader level so loudness can’t fool you. Which instrument changed most? Flip back and fix that one first.'
      : 'Match the hidden reference balance by ear. Flip A/B often and fix the biggest difference first (usually vocal or bass). Pans are locked; only levels count, and overall gain doesn’t.';
  } else {
    const worst = STEM_IDS.reduce((a, b) => (Math.abs(result.errs[b]) > Math.abs(result.errs[a]) ? b : a));
    const e = result.errs[worst];
    insight = `${result.score >= 85 ? 'Golden ears!' : result.score >= 65 ? 'Solid balance.' : result.score >= 45 ? 'Getting there.' : 'Rough round.'} Average error ${result.rms.toFixed(1)} dB. Biggest miss: ${STEM_INFO[worst].name}, ${Math.abs(e).toFixed(1)} dB too ${e > 0 ? 'loud' : 'quiet'}. A 1 dB change is roughly the smallest a trained ear reliably notices in a mix.`;
  }

  return (
    <Panel
      title="Mix console · Night Drive"
      right={
        <Segmented<Mode> size="sm" value={mode} onChange={switchMode} options={[{ value: 'free', label: 'Free mix' }, { value: 'battle', label: 'Balance Battle' }]} />
      }
    >
      <div className="space-y-4">
        <Transport rig={rig} />

        {mode === 'battle' && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-pink/30 bg-pink/[0.05] px-3 py-2">
            <Label>A/B</Label>
            <Segmented<'mine' | 'ref'>
              value={ab}
              onChange={setAb}
              options={[{ value: 'mine', label: 'A · Your mix' }, { value: 'ref', label: 'B · Reference' }]}
            />
            <Segmented<Diff> size="sm" value={diff} onChange={(d) => { setDiff(d); newRound(d); }} options={[{ value: 'easy', label: 'Easy' }, { value: 'hard', label: 'Hard' }]} />
            <div className="flex-1" />
            <Button size="sm" onClick={() => newRound()}>New round</Button>
            <Button size="sm" variant="primary" onClick={lockIn} disabled={!!result}>Lock it in</Button>
            <Readout label="Best" value={best ? `${best}` : '—'} color="var(--color-pink)" />
          </div>
        )}

        <div className="overflow-x-auto pb-1">
          <div className="grid gap-1.5 min-w-[700px]" style={{ gridTemplateColumns: 'repeat(8, minmax(72px, 1fr)) 96px' }}>
            {mt.channels.map((ch) => {
              const id = ch.stem.id as DemoStemId;
              const st = strips[id];
              const shown = mode === 'battle' && ab === 'ref' ? { ...st, db: clamp(ref.faders[id] + offset, FMIN, FMAX) } : mode === 'battle' ? { ...st, pan: REF_PAN[id] } : st;
              return (
                <div key={id} className={mode === 'battle' && ab === 'ref' ? 'opacity-60 pointer-events-none' : ''}>
                  <MiniStrip name={STEM_INFO[id].name} color={STEM_INFO[id].color} analyser={ch.analyser} state={shown} onChange={(p) => patch(id, p)} faderLength={150} compact />
                </div>
              );
            })}
            <div className="flex flex-col items-center gap-2 rounded-xl border border-amber/50 bg-black/50 px-2 py-2" style={{ boxShadow: 'inset 0 2px 0 #ffb547, 0 0 18px rgba(255,181,71,.12)' }}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber glow-amber">Master</div>
              <LevelMeter analyser={mt.busAnalyser} height={190} width={14} onLevel={(p, r) => { setPeak(p); setRmsLvl(r); }} />
              <div className="flex items-center gap-1.5">
                <Led on={peak > -1} color="var(--color-red)" size={7} />
                <span className="font-mono text-[10px] text-dim">CLIP</span>
              </div>
              <div className="font-mono text-[11px] tabular-nums" style={{ color: peak > -1 ? '#ff4d5e' : peak > -6 ? '#ffe45c' : '#5dff9e' }}>{peak <= -59 ? '-∞' : peak.toFixed(1)}</div>
            </div>
          </div>
        </div>

        {mode === 'free' && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setStrips(unity())}>Reset to raw (0 dB)</Button>
            <Button size="sm" onClick={() => setStrips((s) => Object.fromEntries(STEM_IDS.map((id) => [id, { ...s[id], db: clamp(s[id].db - 3, FMIN, FMAX) }])) as Record<DemoStemId, StripState>)}>All faders −3 dB</Button>
            <Button size="sm" variant="subtle" onClick={() => setStrips(Object.fromEntries(STEM_IDS.map((id) => [id, { db: ref.faders[id], pan: REF_PAN[id], mute: false, solo: false }])) as Record<DemoStemId, StripState>)}>
              Show me a pro-ish balance
            </Button>
          </div>
        )}

        {mode === 'battle' && result && (
          <div className="rounded-xl border border-line bg-black/50 p-3">
            <div className="flex items-center gap-4 mb-3">
              <div className="font-mono text-4xl text-pink" style={{ textShadow: '0 0 18px #ff3d8b' }}>{result.score}</div>
              <div className="text-sm text-dim">points · per-stem error vs reference (overall gain removed)</div>
            </div>
            <div className="space-y-1.5">
              {STEM_IDS.map((id) => {
                const e = result.errs[id];
                const c = Math.abs(e) < 1.5 ? '#5dff9e' : Math.abs(e) < 4 ? '#ffb547' : '#ff4d5e';
                const w = (Math.min(12, Math.abs(e)) / 12) * 50;
                return (
                  <div key={id} className="flex items-center gap-2 text-xs">
                    <span className="w-20 truncate" style={{ color: STEM_INFO[id].color }}>{STEM_INFO[id].name}</span>
                    <div className="relative flex-1 h-3 rounded bg-white/5">
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/30" />
                      <div className="absolute top-0.5 bottom-0.5 rounded" style={{ background: c, boxShadow: `0 0 8px ${c}`, width: `${w}%`, left: e >= 0 ? '50%' : `${50 - w}%` }} />
                    </div>
                    <span className="w-24 text-right font-mono tabular-nums" style={{ color: c }}>
                      {Math.abs(e) < 0.5 ? 'spot on' : `${Math.abs(e).toFixed(1)} dB ${e > 0 ? 'loud' : 'quiet'}`}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={() => setStrips((s) => Object.fromEntries(STEM_IDS.map((id) => [id, { ...s[id], db: clamp(half(ref.faders[id] + offset), FMIN, FMAX) }])) as Record<DemoStemId, StripState>)}>
                Snap faders to reference
              </Button>
              <Button size="sm" variant="primary" onClick={() => newRound()}>Next round</Button>
            </div>
          </div>
        )}

        <Insight color={mode === 'battle' ? 'var(--color-pink)' : 'var(--color-cyan)'}>{insight}</Insight>
      </div>
    </Panel>
  );
}

function randomRound(d: Diff, refF: Record<DemoStemId, number>): Record<DemoStemId, StripState> {
  const range = d === 'easy' ? 7 : 12;
  return Object.fromEntries(
    STEM_IDS.map((id) => {
      let db = refF[id];
      if (d === 'hard' || EASY_STEMS.includes(id)) {
        let off = 0;
        while (Math.abs(off) < 3) off = (Math.random() * 2 - 1) * range;
        db = clamp(half(refF[id] + off), FMIN, FMAX);
      }
      return [id, { db, pan: REF_PAN[id], mute: false, solo: false }];
    }),
  ) as Record<DemoStemId, StripState>;
}

function Inner({ challenge = false }: { challenge?: boolean }) {
  const song = useDemoSong();
  const rig = useMultitrack(song);
  if (!song || !rig.mt)
    return (
      <Panel title="Mix console · Night Drive">
        <SongLoading />
      </Panel>
    );
  return <ConsoleBody song={song} rig={rig} initialChallenge={challenge} />;
}

export default function Console(props: { challenge?: boolean }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
