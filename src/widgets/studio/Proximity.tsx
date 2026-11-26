import { useEffect, useRef, useState } from 'react';
import { engine, dbToGain } from '@/audio/engine';
import { getDemoSong } from '@/audio/demoSong';
import { Panel, PowerGate, PlayButton, Segmented, Readout, Spectrum, Toggle, Slider } from '@/design-system';
import { Insight, Label, makeRoomImpulse, useNodes } from './lib';

type MicKind = 'dynamic' | 'condenser';

const MIC: Record<MicKind, { name: string; baseGain: number; roomDb: number; color: string }> = {
  dynamic: { name: 'Dynamic (SM58 / podcast-style)', baseGain: 48, roomDb: -6, color: '#ffb547' },
  condenser: { name: 'Condenser (AT2020-style LDC)', baseGain: 28, roomDb: 0, color: '#35e0ff' },
};

/** Approximate proximity bass boost for a cardioid: grows ~5 dB per halving of distance below ~30 cm */
const boostFor = (cm: number) => Math.min(16, Math.max(0, 5.2 * Math.log2(30 / cm)));
/** Room (reverb) level relative to direct sound, dB. Direct falls 6 dB per doubling; the room doesn't. */
const roomFor = (cm: number, kind: MicKind) => 20 * Math.log10(cm / 45) + MIC[kind].roomDb;

function Inner({ mic: initialMic = 'dynamic' }: { mic?: MicKind }) {
  const [mic, setMic] = useState<MicKind>(initialMic);
  const [cm, setCm] = useState(15);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [popFilter, setPopFilter] = useState(false);
  const [hpf, setHpf] = useState(false);
  const srcRef = useRef<AudioBufferSourceNode | null>(null);
  const popTimer = useRef<number | null>(null);

  const nodes = useNodes(() => {
    const ctx = engine.ctx;
    const input = ctx.createGain();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 20;
    hp.Q.value = 0.7;
    const shelf = ctx.createBiquadFilter();
    shelf.type = 'lowshelf';
    shelf.frequency.value = 220;
    const color = ctx.createBiquadFilter();
    color.type = 'peaking';
    color.frequency.value = 5000;
    color.Q.value = 0.9;
    const air = ctx.createBiquadFilter();
    air.type = 'highshelf';
    air.frequency.value = 9000;
    const dry = ctx.createGain();
    const conv = ctx.createConvolver();
    conv.buffer = makeRoomImpulse(ctx, 0.55, 3);
    const wet = ctx.createGain();
    const out = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    out.gain.value = 0;
    input.connect(hp).connect(shelf).connect(color).connect(air);
    air.connect(dry).connect(out);
    air.connect(conv).connect(wet).connect(out);
    out.connect(an).connect(engine.input);
    return { input, hp, shelf, color, air, dry, conv, wet, out, an };
  }, (n) => Object.values(n).forEach((x) => (x as AudioNode).disconnect()));

  const stopSrc = () => {
    if (srcRef.current) {
      try { srcRef.current.stop(); } catch { /* */ }
      srcRef.current.disconnect();
      srcRef.current = null;
    }
  };

  useEffect(() => {
    const off = engine.onStopAll(() => setPlaying(false));
    return () => {
      off();
      stopSrc();
      if (popTimer.current) window.clearInterval(popTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!nodes) return;
    let cancelled = false;
    if (!playing) {
      stopSrc();
      nodes.out.gain.setTargetAtTime(0, engine.now, 0.03);
      return;
    }
    setLoading(true);
    getDemoSong().then((song) => {
      if (cancelled) return;
      setLoading(false);
      stopSrc();
      const s = engine.ctx.createBufferSource();
      s.buffer = song.byId.vox.buffer;
      s.loop = true;
      s.connect(nodes.input);
      s.start(engine.now + 0.03);
      srcRef.current = s;
      nodes.out.gain.setTargetAtTime(0.9, engine.now, 0.05);
    });
    return () => { cancelled = true; };
  }, [playing, nodes]);

  const boost = boostFor(cm);
  const room = roomFor(cm, mic);
  const gainNeeded = MIC[mic].baseGain + 20 * Math.log10(cm / 5);
  const plosiveZone = cm < 8;
  const plosive = plosiveZone && !popFilter;

  // apply DSP
  useEffect(() => {
    if (!nodes) return;
    const t = engine.now;
    nodes.shelf.gain.setTargetAtTime(boost, t, 0.05);
    nodes.hp.frequency.setTargetAtTime(hpf ? 100 : 20, t, 0.05);
    nodes.color.gain.setTargetAtTime(mic === 'dynamic' ? 3 : 1, t, 0.05);
    nodes.air.gain.setTargetAtTime(mic === 'dynamic' ? -4 : 3, t, 0.05);
    const wetLin = dbToGain(Math.min(6, room));
    // keep total loudness roughly constant (as if you reset the preamp each time)
    const norm = 1 / Math.sqrt(1 + wetLin * wetLin * 0.6);
    nodes.dry.gain.setTargetAtTime(norm * dbToGain(-boost * 0.35), t, 0.05);
    nodes.wet.gain.setTargetAtTime(norm * wetLin * 0.9, t, 0.05);
  }, [boost, room, hpf, mic, nodes]);

  // plosive thumps when too close without a pop filter
  useEffect(() => {
    if (popTimer.current) window.clearInterval(popTimer.current);
    popTimer.current = null;
    if (!playing || !plosive || !nodes) return;
    const thump = () => {
      const ctx = engine.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(90, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.12);
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.22 * (1 + (8 - cm) / 6), ctx.currentTime + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      o.connect(g).connect(nodes.out);
      o.start();
      o.stop(ctx.currentTime + 0.2);
      o.onended = () => { o.disconnect(); g.disconnect(); };
    };
    popTimer.current = window.setInterval(thump, 60000 / 96 * 2);
    return () => { if (popTimer.current) window.clearInterval(popTimer.current); };
  }, [playing, plosive, cm, nodes]);

  // side-view drawing
  const W = 560;
  const micX = 470;
  const mouthX = micX - 30 - (cm / 60) * 360;
  const accent = MIC[mic].color;

  let insight: string;
  if (plosive) insight = `${cm} cm with no pop filter: every "P" and "B" is a blast of air hitting the capsule (those thumps). Add a pop filter or angle the mic slightly off the mouth.`;
  else if (boost > 9 && !hpf) insight = `+${boost.toFixed(1)} dB of proximity bass. That is the boomy "radio DJ" voice. Great for intimacy, muddy in a busy mix: back off or try the high-pass.`;
  else if (boost > 9 && hpf) insight = `High-pass at 100 Hz is taming +${boost.toFixed(1)} dB of proximity boom. Close-and-HPF is the classic untreated-room move: lots of voice, little room.`;
  else if (room > -3) insight = `At ${cm} cm the room is nearly as loud as your voice (room ${room > 0 ? '+' : ''}${room.toFixed(1)} dB vs direct). In an untreated bedroom that "boxy" sound is permanent: you cannot EQ it out.`;
  else if (gainNeeded > 62) insight = `A ${mic} at ${cm} cm needs about ${gainNeeded.toFixed(0)} dB of preamp gain. Budget preamps get hissy up there. Move in.`;
  else insight = `Sweet spot. ${cm} cm: +${boost.toFixed(1)} dB proximity warmth, room ${room.toFixed(1)} dB below the voice, about ${gainNeeded.toFixed(0)} dB of gain needed.`;

  return (
    <Panel title="Proximity effect & distance" accent={accent} right={<PlayButton playing={playing} onToggle={() => setPlaying(!playing)} label={loading ? 'Loading…' : undefined} />}>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-3">
        <Segmented size="sm" value={mic} onChange={setMic} options={[{ value: 'dynamic', label: '🎙️ Dynamic' }, { value: 'condenser', label: '🎙️ Condenser' }]} />
        <div className="flex gap-4 flex-wrap">
          <Toggle on={popFilter} onChange={setPopFilter} label="Pop filter" />
          <Toggle on={hpf} onChange={setHpf} label="HPF 100 Hz" color="var(--color-cyan)" />
        </div>
      </div>

      <div className="rounded-xl bg-black/70 border border-line overflow-hidden scanlines">
        <svg viewBox={`0 0 ${W} 150`} className="w-full h-auto block">
          {/* plosive zone */}
          <rect x={micX - 30 - (8 / 60) * 360} y={20} width={(8 / 60) * 360} height={110} fill="#ff4d5e" opacity={plosiveZone ? 0.16 : 0.07} />
          <text x={micX - 32} y={34} fontSize={9} textAnchor="end" fill="#ff4d5e" opacity={0.8} fontWeight={700} letterSpacing={1}>PLOSIVE ZONE</text>
          {/* room haze growing with distance */}
          <rect x={0} y={0} width={W} height={150} fill={accent} opacity={Math.max(0, Math.min(0.18, (room + 18) / 100))} />
          {/* ruler */}
          {[2, 5, 10, 20, 30, 45, 60].map((d) => {
            const x = micX - 30 - (d / 60) * 360;
            return (
              <g key={d}>
                <line x1={x} y1={128} x2={x} y2={136} stroke="#5d6375" />
                <text x={x} y={146} fontSize={9} textAnchor="middle" fill="#5d6375" fontFamily="JetBrains Mono, monospace">{d}</text>
              </g>
            );
          })}
          <line x1={micX - 30 - 360} y1={132} x2={micX - 30} y2={132} stroke="#343b50" />
          {/* head */}
          <g transform={`translate(${mouthX - 46} 40)`} style={{ transition: 'transform .1s' }}>
            <ellipse cx={22} cy={36} rx={30} ry={38} fill="#1d2230" stroke="#ffe45c" strokeOpacity={0.6} strokeWidth={1.5} />
            <path d="M48 40 q8 6 0 12" stroke="#ffe45c" strokeWidth={2} fill="none" />
            {/* breath */}
            {plosive && [0, 1, 2].map((k) => <path key={k} d={`M${58 + k * 10} ${40 - k * 4} q10 ${6 + k * 4} 0 ${12 + k * 8}`} stroke="#ff4d5e" strokeWidth={1.5} fill="none" opacity={0.8 - k * 0.2} className="pulse-soft" />)}
          </g>
          {/* pop filter */}
          {popFilter && <ellipse cx={(mouthX + micX - 30) / 2 + 4} cy={78} rx={5} ry={28} fill="none" stroke="#9096a6" strokeDasharray="2 2" strokeWidth={2} />}
          {/* mic */}
          <g>
            <rect x={micX - 30} y={62} width={mic === 'dynamic' ? 30 : 22} height={32} rx={mic === 'dynamic' ? 14 : 6} fill="#343b50" stroke={accent} strokeWidth={2} style={{ filter: `drop-shadow(0 0 6px ${accent})` }} />
            <rect x={micX - 2} y={72} width={70} height={12} rx={5} fill="#1d2230" stroke="#4a5168" />
          </g>
          <text x={(mouthX + micX - 30) / 2} y={64} textAnchor="middle" fontSize={12} fill="#ece8e1" fontFamily="JetBrains Mono, monospace" fontWeight={700}>{cm} cm</text>
        </svg>
      </div>

      <div className="mt-3">
        <Slider label="Distance" min={2} max={60} step={1} value={cm} onChange={setCm} format={(v) => `${v} cm`} />
      </div>

      <div className="mt-3 grid md:grid-cols-[1fr_auto] gap-4 items-start">
        <div>
          <Spectrum analyser={nodes?.an ?? null} height={150} minDb={-100} maxDb={-20} />
        </div>
        <div className="flex md:flex-col gap-2 flex-wrap">
          <Readout label="Proximity bass" value={`+${boost.toFixed(1)} dB`} color="var(--color-band-bass)" />
          <Readout label="Room vs direct" value={`${room > 0 ? '+' : ''}${room.toFixed(1)} dB`} color={accent} />
          <Readout label="Gain needed" value={`${gainNeeded.toFixed(0)} dB`} color={gainNeeded > 62 ? 'var(--color-red)' : 'var(--color-green)'} />
        </div>
      </div>
      <Label className="mt-2">Approximation: loudness is auto-compensated, as if you re-set the preamp gain at every distance.</Label>
      <Insight color={plosive ? 'var(--color-red)' : accent}>{insight}</Insight>
    </Panel>
  );
}

export default function Proximity(props: { mic?: MicKind }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
