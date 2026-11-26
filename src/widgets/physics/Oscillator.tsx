import { useEffect, useMemo, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PowerGate, PlayButton, Scope, Spectrum, Segmented, Readout, Button, bandColor, bandFor, fmt } from '@/design-system';
import { Insight, Label, Badge, freqToNote, fmtLength, midiToFreq, safeDisconnect, safeStop, useStopAll, SPEED_OF_SOUND } from './lib';

type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth';

const WAVE_INFO: Record<Wave, string> = {
  sine: 'a sine is a single pure frequency: no harmonics at all.',
  triangle: 'a triangle has only odd harmonics that fall off fast (1/n²): soft, flute-like.',
  square: 'a square has only odd harmonics (1/n): hollow and buzzy, like a clarinet or a fuzz pedal.',
  sawtooth: 'a saw has every harmonic (1/n): the brightest, buzziest basic wave, the raw material of synth brass and strings.',
};

function bandStory(f: number) {
  if (f < 40) return 'Deep sub: felt in your chest more than heard. Most phone speakers and earbuds cannot reproduce this at all.';
  if (f < 60) return 'Sub-bass: the low B of a 5-string bass lives around 31 Hz, a kick drum thump around 50 Hz.';
  if (f < 250) return 'Bass: your low E string (82.41 Hz) and the body of every guitar chord sit here.';
  if (f < 500) return 'Low mids: where "mud" and "boxiness" live in a mix.';
  if (f < 2000) return 'Mids: the core of guitar and vocal tone. Your hearing is getting more sensitive here.';
  if (f < 5000) return 'Presence: your ears are most sensitive around 2 to 5 kHz (ear-canal resonance). Notice how loud this feels at the same level.';
  if (f < 10000) return 'Brilliance: pick attack, consonants, cymbal sizzle.';
  return 'Air: some listeners over ~40 can no longer hear this. Keep the level low and do not chase it with volume.';
}

function Inner({ startFreq = 220, startWave = 'sine' as Wave, challenge = true }: { startFreq?: number; startWave?: Wave; challenge?: boolean }) {
  const nodes = useMemo(() => {
    const ctx = engine.ctx;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    amp.gain.value = 0;
    osc.connect(amp).connect(an).connect(engine.input);
    osc.start();
    // hidden target tone for the challenge
    const tOsc = ctx.createOscillator();
    const tAmp = ctx.createGain();
    tAmp.gain.value = 0;
    tOsc.connect(tAmp).connect(an);
    tOsc.start();
    return { osc, amp, an, tOsc, tAmp };
  }, []);
  const [freq, setFreq] = useState(startFreq);
  const [wave, setWave] = useState<Wave>(startWave);
  const [level, setLevel] = useState(0.6);
  const [on, setOn] = useState(false);

  // challenge state
  const [target, setTarget] = useState<number | null>(null);
  const [result, setResult] = useState<{ cents: number; octaveOff: number } | null>(null);
  const [streak, setStreak] = useState(0);
  const [playingTarget, setPlayingTarget] = useState(false);

  useEffect(() => { nodes.osc.frequency.setTargetAtTime(freq, engine.now, 0.01); }, [freq, nodes]);
  useEffect(() => { nodes.osc.type = wave; }, [wave, nodes]);
  useEffect(() => {
    // perceived-level compensation: square/saw carry far more energy than a sine
    const comp = wave === 'square' ? 0.5 : wave === 'sawtooth' ? 0.6 : 1;
    nodes.amp.gain.setTargetAtTime(on ? 0.22 * level * comp : 0, engine.now, 0.02);
  }, [on, level, wave, nodes]);
  useStopAll(() => { setOn(false); setPlayingTarget(false); });
  useEffect(() => () => {
    safeStop(nodes.osc, nodes.tOsc);
    safeDisconnect(nodes.osc, nodes.amp, nodes.an, nodes.tOsc, nodes.tAmp);
  }, [nodes]);
  useEffect(() => {
    nodes.tAmp.gain.setTargetAtTime(playingTarget ? 0.16 * level : 0, engine.now, 0.02);
    if (!playingTarget) return;
    const id = window.setTimeout(() => setPlayingTarget(false), 1600);
    return () => window.clearTimeout(id);
  }, [playingTarget, level, nodes]);

  const newTarget = () => {
    // pick a real note between E2 (guitar low E) and E5
    const midi = 40 + Math.floor(Math.random() * 36);
    const f = midiToFreq(midi);
    setTarget(f);
    setResult(null);
    nodes.tOsc.type = 'sine';
    nodes.tOsc.frequency.setValueAtTime(f, engine.now);
    setOn(false);
    setPlayingTarget(true);
  };
  const lockIn = () => {
    if (!target) return;
    const totalCents = 1200 * Math.log2(freq / target);
    const octaveOff = Math.round(totalCents / 1200);
    const within = totalCents - octaveOff * 1200;
    setResult({ cents: Math.round(totalCents), octaveOff });
    if (Math.abs(totalCents) <= 50) setStreak((s) => s + 1);
    else if (Math.abs(within) > 50) setStreak(0);
  };

  const note = freqToNote(freq);
  const lambda = SPEED_OF_SOUND / freq;
  const color = bandColor(freq);

  let insight = `${fmt.hz(freq)} ≈ ${note.label}${note.cents ? ` (${note.cents > 0 ? '+' : ''}${note.cents} cents)` : ''}, one cycle every ${(1000 / freq).toFixed(2)} ms, and the wave is ${fmtLength(lambda)} long in air. Right now ${WAVE_INFO[wave]}`;
  if (Math.abs(freq - 82.41) < 1.5) insight = `82.41 Hz is your low E string. Its wavelength is ${fmtLength(lambda)}: longer than most bedrooms are wide, which is why small rooms boom.`;
  if (Math.abs(freq - 440) < 1.5) insight = 'A4 = 440 Hz: the international tuning reference (ISO 16). Double it (880) for A5, halve it (220) for A3: every octave is a doubling.';

  return (
    <Panel title="Oscillator Playground" accent={color} right={<PlayButton playing={on} onToggle={() => setOn(!on)} />}>
      <div className="grid md:grid-cols-[auto_1fr] gap-5 items-start">
        <div className="flex flex-col items-center gap-4">
          <Segmented<Wave>
            size="sm"
            value={wave}
            onChange={setWave}
            options={[
              { value: 'sine', label: 'Sine' },
              { value: 'triangle', label: 'Tri' },
              { value: 'square', label: 'Square' },
              { value: 'sawtooth', label: 'Saw' },
            ]}
          />
          <div className="flex gap-3 items-end">
            <Knob label="Frequency" value={freq} min={20} max={20000} scale="log" onChange={setFreq} format={fmt.hz} defaultValue={startFreq} size={92} color={color} />
            <Knob label="Level" value={level} min={0} max={1} onChange={setLevel} format={fmt.pct} defaultValue={0.6} size={60} />
          </div>
          <div className="grid grid-cols-2 gap-2 w-full">
            <Readout label="Note" value={<span>{note.label}<span className="text-xs opacity-70"> {note.cents >= 0 ? '+' : ''}{note.cents}¢</span></span>} color={color} />
            <Readout label="Wavelength λ" value={fmtLength(lambda)} color="var(--color-cyan)" />
            <Readout label="Period" value={`${(1000 / freq).toFixed(freq > 1000 ? 3 : 2)} ms`} color="var(--color-violet)" />
            <Readout label="Band" value={<span className="text-sm">{bandFor(freq).name}</span>} color={color} />
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {[
              ['Low E', 82.41], ['A3', 220], ['A4', 440], ['A5', 880], ['3 kHz', 3000], ['12 kHz', 12000],
            ].map(([l, f]) => (
              <Button key={l as string} size="sm" variant="subtle" onClick={() => setFreq(f as number)}>{l}</Button>
            ))}
            <Button size="sm" variant="subtle" onClick={() => setFreq(Math.min(20000, freq * 2))}>Octave ↑</Button>
            <Button size="sm" variant="subtle" onClick={() => setFreq(Math.max(20, freq / 2))}>Octave ↓</Button>
          </div>
        </div>
        <div className="space-y-3 min-w-0">
          <Scope analyser={nodes.an} height={130} color={color} label="Oscilloscope · pressure vs time" />
          <Spectrum analyser={nodes.an} height={140} minDb={-110} maxDb={-10} />
        </div>
      </div>
      <Insight>{insight} <span className="text-dim">{bandStory(freq)}</span></Insight>

      {challenge && (
        <div className="mt-4 rounded-xl border border-violet/40 bg-violet/[0.06] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <Label>Mini-challenge · find the pitch</Label>
            <Badge color="#9b6bff">streak {streak}</Badge>
          </div>
          <p className="text-sm text-dim mb-3">A hidden sine plays. Tune your oscillator (sine works best) until it matches, then lock in. Within ±50 cents counts. Hint: sweep slowly and listen for the slow "beating" wobble to disappear.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={newTarget}>{target ? 'New mystery tone' : 'Start'}</Button>
            <Button size="sm" disabled={!target} onClick={() => { setPlayingTarget(true); }}>Replay target</Button>
            <Button size="sm" disabled={!target} onClick={lockIn}>Lock in my {fmt.hz(freq)}</Button>
            {target && result && <Button size="sm" variant="subtle" onClick={() => setFreq(target)}>Reveal</Button>}
          </div>
          {result && target && (
            <div className="mt-3 text-sm">
              {Math.abs(result.cents) <= 50 ? (
                <span className="text-green glow-green font-semibold">Nailed it! Target was {freqToNote(target).label} ({fmt.hz(target)}); you were {result.cents >= 0 ? '+' : ''}{result.cents} cents off.</span>
              ) : Math.abs(result.cents - result.octaveOff * 1200) <= 50 ? (
                <span className="text-amber">Right note, wrong octave! You are {Math.abs(result.octaveOff)} octave{Math.abs(result.octaveOff) > 1 ? 's' : ''} {result.octaveOff > 0 ? 'too high' : 'too low'}: {result.octaveOff > 0 ? 'halve' : 'double'} your frequency. (Octave confusion is normal: notes an octave apart sound "the same" because their harmonics line up.)</span>
              ) : (
                <span className="text-red">{Math.abs(result.cents)} cents {result.cents > 0 ? 'sharp' : 'flat'} ({(Math.abs(result.cents) / 100).toFixed(1)} semitones). Keep sweeping.</span>
              )}
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

export default function Oscillator(props: { startFreq?: number; startWave?: Wave; challenge?: boolean }) {
  return (
    <PowerGate>
      <Inner {...props} />
    </PowerGate>
  );
}
