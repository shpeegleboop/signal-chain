import { useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { LoopPlayer } from '@/audio/sources';
import { Button, Knob, Panel, PlayButton, PowerGate, Readout, Segmented, Spectrum } from '@/design-system';
import { Insight, Loading, ScoreBadge, useBest, useDemoSong, useGraph, makeImpulse, type InsightTone } from './lib';

/** Mic placement state. r: 0 = dust-cap center, 1 = cone edge. dist in cm. angle in degrees. */
interface Place { r: number; dist: number; angle: number; x: number; y: number }

const SPOTS: { name: string; r: number; desc: string }[] = [
  { name: 'Cap center', r: 0, desc: 'Brightest, most aggressive: the dust cap radiates the highs straight into the capsule.' },
  { name: 'Cap edge', r: 0.27, desc: 'The classic starting point: bite and presence with a bit more body. Most engineers start here.' },
  { name: 'Mid-cone', r: 0.6, desc: 'Warmer and fuller: the cone radiates more lows/mids and fewer highs.' },
  { name: 'Cone edge', r: 0.95, desc: 'Dark and thick, can get woolly. Good for taming a harsh, fizzy amp.' },
];

/** The tone model: maps mic placement to filter settings. */
function model(p: Place) {
  const r = Math.min(1.1, p.r);
  const prox = 11 * Math.exp(-p.dist / 3.5); // proximity effect: up to ~+11 dB of lows when nearly touching
  const presence = 7 * Math.pow(Math.max(0, 1 - r / 0.75), 1.3) - 3 * Math.max(0, r - 0.5) - (p.angle / 60) * 4;
  const lp = Math.max(1600, 13000 * (1 - 0.72 * Math.min(1, r)) * (1 - (p.angle / 90) * 0.55));
  const body = 3.5 * Math.min(1, r) - 1;
  const room = Math.min(1, Math.max(0, (p.dist - 8) / 52));
  const reflMs = 0.6 + p.dist * 0.09; // floor/wall reflection arriving later as you back off
  const reflGain = Math.min(0.7, 0.08 + room * 0.6);
  const level = 1 / (1 + p.dist / 25);
  return { prox, presence, lp, body, room, reflMs, reflGain, level };
}

function placeFromSpot(r: number, dist: number, angle: number): Place {
  return { r, dist, angle, x: 150 + r * 128, y: 150 };
}

function describe(p: Place): { text: string; tone: InsightTone } {
  const m = model(p);
  const bits: string[] = [];
  if (p.r < 0.12) bits.push('Dead center on the dust cap: maximum fizz and bite, can be harsh on bright amps.');
  else if (p.r < 0.4) bits.push('On the cap edge: the "default" SM57 spot, balanced bite and body.');
  else if (p.r < 0.8) bits.push('Out on the cone: warmer and rounder, the highs roll off.');
  else bits.push('Near the cone edge: dark, thick, low-mid heavy.');
  if (m.prox > 6) bits.push(`Mic nearly touching the grille: proximity effect adds about +${m.prox.toFixed(0)} dB of lows.`);
  else if (p.dist <= 5) bits.push('1–5 cm off the grille: tight, focused, the classic close-mic sound.');
  else if (p.dist > 25) bits.push('Backed off into the room: you hear reflections (comb filtering) and a less focused, more "amp in a room" tone.');
  if (p.angle > 25) bits.push(`Angled ${Math.round(p.angle)}° off-axis: softer, smoother top end.`);
  const tone: InsightTone = p.r < 0.12 && p.angle < 10 ? 'warn' : p.dist > 35 ? 'warn' : 'good';
  return { text: bits.join(' '), tone };
}

function Inner({ startDist = 3 }: { startDist?: number }) {
  const song = useDemoSong();
  const [place, setPlace] = useState<Place>(() => placeFromSpot(0.27, startDist, 0));
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<'free' | 'challenge'>('free');
  const [target, setTarget] = useState<Place | null>(null);
  const [listenTarget, setListenTarget] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [best, submitBest] = useBest('rec-amp-mic:best');
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const g = useGraph(() => {
    if (!song) return null;
    const ctx = engine.ctx;
    const input = ctx.createGain();
    const prox = ctx.createBiquadFilter();
    prox.type = 'lowshelf';
    prox.frequency.value = 180;
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 450;
    body.Q.value = 0.9;
    const pres = ctx.createBiquadFilter();
    pres.type = 'peaking';
    pres.frequency.value = 3200;
    pres.Q.value = 1.1;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.6;
    const direct = ctx.createGain();
    const refl = ctx.createDelay(0.05);
    const reflG = ctx.createGain();
    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(0.6, 4, 0.004, 9);
    const wet = ctx.createGain();
    const out = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    input.connect(prox).connect(body).connect(pres).connect(lp);
    lp.connect(direct).connect(out);
    lp.connect(refl).connect(reflG).connect(out);
    lp.connect(conv).connect(wet).connect(out);
    out.connect(an).connect(engine.input);
    out.gain.value = 0;
    const player = new LoopPlayer(song.byId.gtrL.buffer);
    player.out.connect(input);
    return { player, input, prox, body, pres, lp, direct, refl, reflG, conv, wet, out, an };
  }, [song]);

  const active = mode === 'challenge' && listenTarget && target ? target : place;
  useEffect(() => {
    if (!g) return;
    const m = model(active);
    const t = engine.now, k = 0.03;
    g.prox.gain.setTargetAtTime(m.prox, t, k);
    g.body.gain.setTargetAtTime(m.body, t, k);
    g.pres.gain.setTargetAtTime(m.presence, t, k);
    g.lp.frequency.setTargetAtTime(m.lp, t, k);
    g.refl.delayTime.setTargetAtTime(m.reflMs / 1000, t, k);
    g.reflG.gain.setTargetAtTime(m.reflGain, t, k);
    g.wet.gain.setTargetAtTime(m.room * 0.5, t, k);
    g.direct.gain.setTargetAtTime(m.level, t, k);
  }, [active, g]);

  useEffect(() => {
    if (!g) return;
    g.out.gain.setTargetAtTime(playing ? 0.9 : 0, engine.now, 0.03);
    if (playing && !g.player.playing) g.player.start();
    if (!playing) {
      const id = setTimeout(() => g.player.stop(), 150);
      return () => clearTimeout(id);
    }
  }, [playing, g]);

  useEffect(() => engine.onStopAll(() => setPlaying(false)), []);

  const toLocal = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 300;
    const y = ((e.clientY - rect.top) / rect.height) * 300;
    const dx = x - 150, dy = y - 150;
    const d = Math.min(140, Math.hypot(dx, dy));
    const a = Math.atan2(dy, dx);
    return { x: 150 + Math.cos(a) * d, y: 150 + Math.sin(a) * d, r: d / 128 };
  };
  const onDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragging.current = true;
    const l = toLocal(e);
    setPlace((p) => ({ ...p, ...l }));
    setListenTarget(false);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const l = toLocal(e);
    setPlace((p) => ({ ...p, ...l }));
  };
  const onUp = () => (dragging.current = false);

  const newChallenge = () => {
    const spot = SPOTS[Math.floor(Math.random() * SPOTS.length)];
    const dists = [1, 3, 8, 20, 45];
    const t = placeFromSpot(spot.r, dists[Math.floor(Math.random() * dists.length)], [0, 0, 30, 45][Math.floor(Math.random() * 4)]);
    setTarget(t);
    setScore(null);
    setListenTarget(true);
    setPlaying(true);
  };
  const submit = () => {
    if (!target) return;
    const dr = Math.abs(Math.min(1, place.r) - target.r);
    const dd = Math.abs(Math.log2((place.dist + 1) / (target.dist + 1)));
    const da = Math.abs(place.angle - target.angle) / 60;
    const s = Math.max(0, 100 - dr * 90 - dd * 22 - da * 25);
    setScore(s);
    submitBest(s);
    setListenTarget(false);
  };

  if (!g) return <Loading label="Warming up the amp…" />;

  const info = describe(place);
  const m = model(place);
  // mic visual: grille circle shrinks as you back off; angle squashes it into an ellipse
  const micR = 26 - Math.min(16, Math.log2(place.dist + 1) * 3.2);
  const showTarget = mode === 'challenge' && target && score !== null;

  return (
    <Panel
      title="Amp Mic Placer · SM57 on a 12″ speaker"
      accent="#ff8a1f"
      right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <Segmented
          options={[{ value: 'free', label: 'Free placement' }, { value: 'challenge', label: 'Match this tone' }]}
          value={mode}
          onChange={(v) => {
            setMode(v);
            setScore(null);
            setListenTarget(false);
            if (v === 'challenge' && !target) newChallenge();
          }}
        />
        {mode === 'challenge' && <ScoreBadge score={score} best={best} />}
      </div>
      <div className="grid md:grid-cols-[300px_1fr] gap-5 items-start">
        <div className="mx-auto w-full max-w-[300px]">
          <svg
            ref={svgRef}
            viewBox="0 0 300 300"
            className="w-full touch-none cursor-grab active:cursor-grabbing select-none"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <defs>
              <radialGradient id="rec-cone" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#3a3226" />
                <stop offset="30%" stopColor="#1c1915" />
                <stop offset="85%" stopColor="#0d0c0b" />
                <stop offset="100%" stopColor="#2a2520" />
              </radialGradient>
              <radialGradient id="rec-cap" cx="40%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#6b5d48" />
                <stop offset="100%" stopColor="#1b1712" />
              </radialGradient>
              <radialGradient id="rec-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff8a1f" stopOpacity={playing ? 0.32 : 0.12} />
                <stop offset="100%" stopColor="#ff8a1f" stopOpacity="0" />
              </radialGradient>
              <filter id="rec-blur"><feGaussianBlur stdDeviation="3" /></filter>
              <pattern id="rec-mesh" width="4" height="4" patternUnits="userSpaceOnUse">
                <rect width="4" height="4" fill="#9aa0ad" />
                <circle cx="2" cy="2" r="1.1" fill="#3b404c" />
              </pattern>
            </defs>
            <rect x="0" y="0" width="300" height="300" rx="18" fill="#0a0b0f" />
            <circle cx="150" cy="150" r="148" fill="url(#rec-glow)" />
            {/* basket screws */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <circle key={i} cx={150 + Math.cos((i * Math.PI) / 4) * 141} cy={150 + Math.sin((i * Math.PI) / 4) * 141} r="3" fill="#2b2f3a" stroke="#444a58" />
            ))}
            {/* surround */}
            <circle cx="150" cy="150" r="136" fill="#15130f" stroke="#3a342b" strokeWidth="3" />
            <circle cx="150" cy="150" r="128" fill="url(#rec-cone)" />
            {[48, 64, 82, 100, 116].map((rr) => (
              <circle key={rr} cx="150" cy="150" r={rr} fill="none" stroke="#ffffff" strokeOpacity="0.035" />
            ))}
            {/* zone rings: where the tone changes */}
            <circle cx="150" cy="150" r={0.27 * 128} fill="none" stroke="#facc15" strokeOpacity="0.25" strokeDasharray="3 4" />
            <circle cx="150" cy="150" r={0.6 * 128} fill="none" stroke="#34d399" strokeOpacity="0.2" strokeDasharray="3 4" />
            <circle cx="150" cy="150" r={0.95 * 128} fill="none" stroke="#3b82f6" strokeOpacity="0.25" strokeDasharray="3 4" />
            {/* dust cap */}
            <circle cx="150" cy="150" r="35" fill="url(#rec-cap)" stroke="#000" />
            <circle cx="150" cy="150" r="35" fill="none" stroke="#ffb547" strokeOpacity={playing ? 0.5 : 0.2} filter="url(#rec-blur)" />
            <text x="150" y="154" textAnchor="middle" fontSize="9" fill="#d9c9a8" opacity="0.5" fontFamily="Space Grotesk">CELESTION-ISH</text>
            {/* spot labels */}
            {SPOTS.map((s, i) => (
              <g key={s.name} opacity={0.7}>
                <circle cx={150 + s.r * 128} cy={150} r="2" fill="#fff" />
                <text x={150 + s.r * 128} y={i % 2 ? 176 : 132} textAnchor="middle" fontSize="8.5" fill="#cfd3dc" fontFamily="Inter">
                  {s.name}
                </text>
              </g>
            ))}
            {/* target reveal */}
            {showTarget && target && (
              <g>
                <circle cx={target.x} cy={target.y} r="14" fill="none" stroke="#5dff9e" strokeWidth="2" strokeDasharray="4 3" />
                <text x={target.x} y={target.y - 20} textAnchor="middle" fontSize="9" fill="#5dff9e">TARGET</text>
              </g>
            )}
            {/* the SM57 (viewed head-on) */}
            <g style={{ filter: 'drop-shadow(0 0 8px rgba(53,224,255,.6))' }}>
              <ellipse
                cx={place.x}
                cy={place.y}
                rx={micR * Math.cos((place.angle * Math.PI) / 180) + 2}
                ry={micR}
                fill="url(#rec-mesh)"
                stroke="#35e0ff"
                strokeWidth="2"
                opacity={mode === 'challenge' && listenTarget ? 0.45 : 0.95}
              />
              <circle cx={place.x} cy={place.y} r="2.5" fill="#35e0ff" />
            </g>
          </svg>
          <div className="text-[11px] text-faint text-center mt-1">Drag the mic across the speaker</div>
        </div>
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap gap-4 items-end">
            <Knob label="Distance" value={place.dist} min={0.5} max={60} scale="log" onChange={(v) => setPlace((p) => ({ ...p, dist: v }))} format={(v) => `${v < 10 ? v.toFixed(1) : Math.round(v)} cm`} defaultValue={3} color="#35e0ff" />
            <Knob label="Angle" value={place.angle} min={0} max={60} step={1} onChange={(v) => setPlace((p) => ({ ...p, angle: v }))} format={(v) => `${Math.round(v)}° off`} defaultValue={0} color="#9b6bff" />
            <Readout label="Proximity" value={`+${m.prox.toFixed(1)} dB`} color="#3b82f6" />
            <Readout label="Presence" value={`${m.presence >= 0 ? '+' : ''}${m.presence.toFixed(1)} dB`} color="#facc15" />
            <Readout label="Top end" value={m.lp >= 1000 ? `${(m.lp / 1000).toFixed(1)}k` : Math.round(m.lp)} color="#fb923c" />
          </div>
          <Spectrum analyser={g.an} height={150} active={playing} />
          {mode === 'challenge' && (
            <div className="flex flex-wrap gap-2 items-center">
              <Button size="sm" active={listenTarget} onClick={() => { setListenTarget(true); setPlaying(true); }}>
                ▶ Hear target
              </Button>
              <Button size="sm" active={!listenTarget} onClick={() => { setListenTarget(false); setPlaying(true); }}>
                ▶ Hear my mic
              </Button>
              <Button size="sm" variant="primary" onClick={submit} disabled={score !== null}>
                Lock it in
              </Button>
              <Button size="sm" variant="subtle" onClick={newChallenge}>
                New tone
              </Button>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4">
        {mode === 'challenge' && score !== null && target ? (
          <Insight tone={score > 75 ? 'good' : score > 45 ? 'warn' : 'bad'}>
            {score > 75 ? 'Great ears!' : score > 45 ? 'Close.' : 'Not quite.'} The target was{' '}
            <b>{SPOTS.reduce((a, s) => (Math.abs(s.r - target.r) < Math.abs(a.r - target.r) ? s : a)).name}</b>, {target.dist} cm back,{' '}
            {target.angle}° off-axis. Brightness tells you the radius; boom tells you the distance; a smoother top tells you the angle.
          </Insight>
        ) : mode === 'challenge' && listenTarget ? (
          <Insight tone="info">
            Listening to the <b>hidden target</b>. Is it bright or dark (radius)? Boomy or roomy (distance)? Smooth up top (angle)? Then move your mic and A/B.
          </Insight>
        ) : (
          <Insight tone={info.tone}>{info.text}</Insight>
        )}
      </div>
    </Panel>
  );
}

export default function AmpMic(props: { startDist?: number }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
