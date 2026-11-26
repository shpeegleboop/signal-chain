import { useEffect, useState } from 'react';
import { engine } from '@/audio/engine';
import { Button, Panel, PlayButton, PowerGate, Segmented, Spectrum } from '@/design-system';
import { Insight, Loading, OPEN_CHORDS, RSR, ScoreBadge, makeImpulse, midiToHz, normalize, pluck, rng, toBuffer, useBest, useCached, useGraph, SyncLoop } from './lib';

type SpotId = 'hole' | 'fret' | 'bridge' | 'shoulder' | 'far';
type MicType = 'condenser' | 'dynamic' | 'phone';

interface Spot {
  id: SpotId;
  name: string;
  x: number;
  y: number;
  verdict: string;
  tone: 'good' | 'warn' | 'bad' | 'info';
  /** lowshelf dB @200, boom peak dB @130, presence dB @2.8k, highshelf dB @5k, room wet 0..1, level */
  m: { ls: number; boom: number; pres: number; hs: number; room: number; level: number };
}

const SPOTS: Spot[] = [
  { id: 'hole', name: 'Soundhole', x: 182, y: 120, tone: 'bad', verdict: 'BOOMY. The soundhole is a bass port (the body\'s Helmholtz resonance, ~90–110 Hz on a dreadnought). Pointing a mic at it gives you a woofy, muddy low end that fights the bass and kick.', m: { ls: 7, boom: 9, pres: -2, hs: -5, room: 0.05, level: 1 } },
  { id: 'fret', name: '12th–14th fret', x: 226, y: 92, tone: 'good', verdict: 'BALANCED. The classic: 15–30 cm from where the neck meets the body, angled slightly toward the soundhole. Body, string detail and sparkle in proportion. Start here every time.', m: { ls: 0, boom: 1, pres: 1, hs: 1, room: 0.1, level: 1 } },
  { id: 'bridge', name: 'Behind the bridge', x: 92, y: 120, tone: 'warn', verdict: 'BRIGHT & THIN. Behind the bridge / lower bout you get pick attack and top-wood brightness but less body. Great as the second mic of a spaced pair, a bit thin alone.', m: { ls: -6, boom: -3, pres: 4, hs: 3, room: 0.08, level: 0.95 } },
  { id: 'shoulder', name: 'Over the shoulder', x: 210, y: 28, tone: 'good', verdict: 'NATURAL. Roughly where your ear is: you hear the guitar as you hear it while playing. A little less low end, a touch of room. Lovely as a second mic or on fingerpicked parts.', m: { ls: -2, boom: -1, pres: 1, hs: -1, room: 0.22, level: 0.85 } },
  { id: 'far', name: 'Far (1 m+)', x: 50, y: 225, tone: 'warn', verdict: 'ROOMY. At a meter or more the room becomes part of the sound: less bass, softer attack, more reflections. Gorgeous in a good room, a mess in a small untreated bedroom.', m: { ls: -4, boom: -2, pres: -2, hs: -4, room: 0.75, level: 0.55 } },
];

const MIC_TEXT: Record<MicType, string> = {
  condenser: 'Small/large-diaphragm condenser: flat, detailed, sensitive. The ideal acoustic mic, but it also hears your room.',
  dynamic: 'USB/XLR dynamic podcast mic (Q2U, ATR2100x, MV7): darker and less sensitive. Get closer (10–20 cm), and add a high-shelf boost at mix time.',
  phone: 'Phone mic: aim the BOTTOM edge (where the mic hole is) at the 12th fret, 20–30 cm away. Phones roll off the lows and auto-limit loud strums, so turn off auto-gain/enhance and check for crunch.',
};

/** Strummed acoustic: Am F C G, D D-U -U D-U pattern, 4 bars at 90 BPM. */
function renderStrum(): Float32Array {
  const bpm = 90, beat = 60 / bpm, bars = 4;
  const loopLen = Math.round(bars * 4 * beat * RSR);
  const total = loopLen + RSR;
  const out = new Float32Array(total);
  const r = rng(321);
  // [beat offset, down?, velocity]
  const pattern: [number, boolean, number][] = [
    [0, true, 1], [1, true, 0.8], [1.5, false, 0.55], [2.5, false, 0.6], [3, true, 0.85], [3.5, false, 0.55],
  ];
  const chords = [OPEN_CHORDS.Am, OPEN_CHORDS.F, OPEN_CHORDS.C, OPEN_CHORDS.G];
  const events: { t: number; down: boolean; v: number; chord: number[] }[] = [];
  for (let bar = 0; bar < bars; bar++) pattern.forEach(([b, down, v]) => events.push({ t: (bar * 4 + b) * beat, down, v, chord: chords[bar] }));
  events.forEach((e, ei) => {
    const next = events[ei + 1]?.t ?? e.t + beat * 2;
    const order = e.down ? e.chord.map((_, i) => i) : e.chord.map((_, i) => e.chord.length - 1 - i);
    const strings = e.down ? order : order.slice(0, 4); // upstrokes catch mostly the top strings
    strings.forEach((si, k) => {
      const t = e.t + k * (0.009 + r() * 0.004) + (r() - 0.5) * 0.006;
      const st = Math.round(t * RSR);
      const len = Math.round((next - t + 0.02) * RSR);
      pluck(out, st, midiToHz(e.chord[si]) * (1 + (r() - 0.5) * 0.002), {
        len,
        amp: e.v * (0.22 + (si / 6) * 0.06),
        bright: 0.85 + r() * 0.1,
        decay: 3.2 - si * 0.25,
        seed: ei * 13 + si,
      });
    });
    // pick/strum noise
    const st = Math.round(e.t * RSR);
    let lp = 0;
    for (let i = 0; i < 700 && st + i < total; i++) {
      lp += 0.5 * (r() * 2 - 1 - lp);
      out[st + i] += lp * 0.05 * e.v * Math.exp(-i / 160);
    }
  });
  // wrap the ringing tail back to the start so the loop is seamless
  for (let i = loopLen; i < total; i++) out[i - loopLen] += out[i];
  return normalize(out.slice(0, loopLen), 0.7);
}

function Inner() {
  const strum = useCached('rec-acoustic-strum', renderStrum);
  const [spot, setSpot] = useState<SpotId>('hole');
  const [mic, setMic] = useState<MicType>('condenser');
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<'explore' | 'blind'>('explore');
  const [hidden, setHidden] = useState<SpotId | null>(null);
  const [guess, setGuess] = useState<SpotId | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, submitBest] = useBest('rec-acoustic-placement:streak');

  const g = useGraph(() => {
    if (!strum) return null;
    const ctx = engine.ctx;
    const loop = new SyncLoop([toBuffer([strum])]);
    const mk = (type: BiquadFilterType, f: number, q = 0.8) => {
      const b = ctx.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      return b;
    };
    const ls = mk('lowshelf', 200), boom = mk('peaking', 120, 1.3), pres = mk('peaking', 2800, 0.9), hs = mk('highshelf', 5000);
    const micHp = mk('highpass', 20, 0.7), micHs = mk('highshelf', 6000), micPk = mk('peaking', 3000, 1);
    const micLp = mk('lowpass', 20000, 0.7);
    const agc = ctx.createDynamicsCompressor();
    agc.threshold.value = 0;
    agc.ratio.value = 1;
    agc.attack.value = 0.005;
    agc.release.value = 0.25;
    const dry = ctx.createGain();
    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(1.1, 3.5, 0.012, 21);
    const wet = ctx.createGain();
    const out = ctx.createGain();
    out.gain.value = 0;
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    loop.outs[0].connect(ls).connect(boom).connect(pres).connect(hs).connect(micHp).connect(micPk).connect(micHs).connect(micLp).connect(agc);
    agc.connect(dry).connect(out);
    agc.connect(conv).connect(wet).connect(out);
    out.connect(an).connect(engine.input);
    return { loop, ls, boom, pres, hs, micHp, micHs, micPk, micLp, agc, dry, conv, wet, out, an };
  }, [strum]);

  const audible: SpotId = mode === 'blind' && hidden && !guess ? hidden : spot;
  useEffect(() => {
    if (!g) return;
    const s = SPOTS.find((x) => x.id === audible)!;
    const t = engine.now, k = 0.04;
    g.ls.gain.setTargetAtTime(s.m.ls, t, k);
    g.boom.gain.setTargetAtTime(s.m.boom, t, k);
    g.pres.gain.setTargetAtTime(s.m.pres, t, k);
    g.hs.gain.setTargetAtTime(s.m.hs, t, k);
    g.dry.gain.setTargetAtTime(s.m.level * (1 - s.m.room * 0.5), t, k);
    g.wet.gain.setTargetAtTime(s.m.room * 0.6, t, k);
    const m = mic;
    g.micHp.frequency.setTargetAtTime(m === 'phone' ? 160 : m === 'dynamic' ? 50 : 20, t, k);
    g.micHs.gain.setTargetAtTime(m === 'dynamic' ? -7 : m === 'phone' ? -2 : 0, t, k);
    g.micPk.gain.setTargetAtTime(m === 'phone' ? 4 : m === 'dynamic' ? 2 : 0, t, k);
    g.micLp.frequency.setTargetAtTime(m === 'phone' ? 9000 : m === 'dynamic' ? 12000 : 20000, t, k);
    g.agc.threshold.setTargetAtTime(m === 'phone' ? -28 : 0, t, k);
    g.agc.ratio.setTargetAtTime(m === 'phone' ? 8 : 1, t, k);
  }, [g, audible, mic]);

  useEffect(() => {
    if (!g) return;
    g.out.gain.setTargetAtTime(playing ? 0.85 : 0, engine.now, 0.03);
    if (playing && !g.loop.playing) g.loop.start();
    if (!playing) {
      const id = setTimeout(() => g.loop.stop(), 150);
      return () => clearTimeout(id);
    }
  }, [playing, g]);
  useEffect(() => engine.onStopAll(() => setPlaying(false)), []);

  const newBlind = () => {
    const pick = SPOTS[Math.floor(Math.random() * SPOTS.length)].id;
    setHidden(pick);
    setGuess(null);
    setPlaying(true);
  };
  const clickSpot = (id: SpotId) => {
    if (mode === 'blind' && hidden && !guess) {
      setGuess(id);
      setSpot(id);
      if (id === hidden) {
        const ns = streak + 1;
        setStreak(ns);
        submitBest(ns);
      } else setStreak(0);
      return;
    }
    setSpot(id);
  };

  if (!g) return <Loading label="Tuning the acoustic…" />;
  const cur = SPOTS.find((s) => s.id === spot)!;
  const hiddenSpot = SPOTS.find((s) => s.id === hidden);
  const markers = mode === 'blind' && !guess ? [] : [audible];

  return (
    <Panel title="Acoustic Placement Map" accent="#34d399" right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />}>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
        <Segmented
          options={[{ value: 'explore', label: 'Explore' }, { value: 'blind', label: 'Blind test' }]}
          value={mode}
          onChange={(v) => {
            setMode(v);
            if (v === 'blind') newBlind();
            else setHidden(null);
          }}
        />
        <Segmented options={[{ value: 'condenser', label: 'Condenser' }, { value: 'dynamic', label: 'USB dynamic' }, { value: 'phone', label: 'Phone' }]} value={mic} onChange={setMic} size="sm" />
      </div>
      <svg viewBox="0 0 400 250" className="w-full max-w-[640px] mx-auto block select-none">
        <defs>
          <radialGradient id="rec-ac-top" cx="40%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#e7b877" />
            <stop offset="70%" stopColor="#b77a3a" />
            <stop offset="100%" stopColor="#6b3f17" />
          </radialGradient>
          <filter id="rec-ac-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect x="0" y="0" width="400" height="250" rx="16" fill="#07080c" />
        {/* the player's head, for over-the-shoulder */}
        <circle cx="168" cy="22" r="16" fill="#1d2230" stroke="#343b50" />
        <text x="168" y="25" textAnchor="middle" fontSize="7" fill="#9096a6">YOU</text>
        {/* neck + headstock */}
        <rect x="212" y="104" width="160" height="22" rx="3" fill="#3b2716" stroke="#1a0f06" />
        <rect x="366" y="98" width="30" height="34" rx="5" fill="#2a1b0e" stroke="#1a0f06" />
        {Array.from({ length: 14 }, (_, i) => {
          const x = 366 - 278 * (1 - Math.pow(2, -(i + 1) / 12));
          return <line key={i} x1={x} y1={104} x2={x} y2={126} stroke="#c9c2b4" strokeOpacity={0.6} strokeWidth={1} />;
        })}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={60} y1={107 + i * 3.2} x2={392} y2={107 + i * 3.2} stroke="#e7e2d6" strokeOpacity={0.35} strokeWidth={0.6} />
        ))}
        {/* body: lower bout + upper bout */}
        <path
          d="M 210 115 C 210 70, 175 55, 150 62 C 135 66, 125 72, 112 66 C 80 50, 22 60, 20 115 C 22 170, 80 180, 112 164 C 125 158, 135 164, 150 168 C 175 175, 210 160, 210 115 Z"
          fill="url(#rec-ac-top)"
          stroke="#2b1607"
          strokeWidth="2"
        />
        <circle cx="182" cy="115" r="17" fill="#120a04" stroke="#3a2410" strokeWidth="3" />
        <rect x="82" y="100" width="12" height="30" rx="3" fill="#2a1609" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={88} y1={107 + i * 3.2} x2={212} y2={107 + i * 3.2} stroke="#f5efe2" strokeOpacity={0.5} strokeWidth={0.6} />
        ))}
        {/* targets */}
        {SPOTS.map((s) => {
          const on = markers.includes(s.id);
          const wrong = mode === 'blind' && guess === s.id && guess !== hidden;
          const right = mode === 'blind' && guess && hidden === s.id;
          const color = right ? '#5dff9e' : wrong ? '#ff4d5e' : on ? '#35e0ff' : '#ffb547';
          return (
            <g key={s.id} className="cursor-pointer" onClick={() => clickSpot(s.id)}>
              <circle cx={s.x} cy={s.y} r={on || right || wrong ? 14 : 10} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={2} filter="url(#rec-ac-glow)">
                {playing && on && <animate attributeName="r" values="12;16;12" dur="1.3s" repeatCount="indefinite" />}
              </circle>
              <circle cx={s.x} cy={s.y} r={3} fill={color} />
              <text x={s.x} y={s.y + (s.id === 'shoulder' || s.id === 'fret' ? -16 : s.id === 'far' ? 24 : 34)} textAnchor="middle" fontSize="9.5" fill="#ece8e1" fontFamily="Inter" fontWeight={600}>
                {s.name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="grid md:grid-cols-[1fr_1fr] gap-4 mt-3 items-start">
        <Spectrum analyser={g.an} height={130} active={playing} />
        <div className="space-y-2">
          {mode === 'blind' ? (
            <>
              <div className="flex items-center justify-between">
                <div className="text-sm text-dim">Which spot is the mic at? Click your guess.</div>
                <ScoreBadge score={streak} best={best} />
              </div>
              {guess && (
                <Button size="sm" variant="primary" onClick={newBlind}>
                  Next mystery spot
                </Button>
              )}
            </>
          ) : (
            <div className="text-xs text-dim leading-relaxed">{MIC_TEXT[mic]}</div>
          )}
        </div>
      </div>
      <div className="mt-4">
        {mode === 'blind' && !guess ? (
          <Insight tone="info">Mystery position playing. Listen for boom (soundhole), sparkle and pick attack (bridge), balance (12th fret), or room wash (far).</Insight>
        ) : mode === 'blind' && guess && hiddenSpot ? (
          <Insight tone={guess === hidden ? 'good' : 'bad'}>
            {guess === hidden ? `Yes! Streak: ${streak}. ` : `Nope, it was ${hiddenSpot.name}. `}
            {hiddenSpot.verdict}
          </Insight>
        ) : (
          <Insight tone={cur.tone}>{cur.verdict}</Insight>
        )}
      </div>
    </Panel>
  );
}

export default function AcousticPlacement() {
  return (
    <PowerGate>
      <Inner />
    </PowerGate>
  );
}
