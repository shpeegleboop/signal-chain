import { useEffect, useMemo, useRef, useState } from 'react';
import * as Tone from 'tone';
import { Button, Knob, Panel, PlayButton, PowerGate, Segmented, Toggle } from '@/design-system';
import { createDrumKit, drawAt, exportMidi, rng, useAudioResource, usePlayback, type DrumKit } from './lib';
import { Insight } from './ui';

const PRESETS: Record<string, { name: string; v: number[] }> = {
  flat: { name: 'Robot (all 100)', v: Array(16).fill(100) },
  accent8: { name: 'Downbeat accents', v: [118, 52, 84, 50, 112, 54, 86, 52, 116, 50, 84, 54, 112, 52, 88, 56] },
  human: { name: 'Human groove', v: [112, 46, 78, 58, 104, 44, 82, 63, 110, 49, 75, 55, 101, 47, 86, 68] },
  disco: { name: 'Offbeat push', v: [70, 45, 118, 45, 72, 45, 120, 45, 70, 45, 118, 45, 74, 45, 124, 50] },
  random: { name: 'Random (chaos)', v: [] },
};

function analyse(v: number[]) {
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
  const avg = (idx: number[]) => idx.reduce((a, i) => a + v[i], 0) / idx.length;
  const quarters = avg([0, 4, 8, 12]);
  const eighths = avg([2, 6, 10, 14]);
  const sixteenths = avg([1, 3, 5, 7, 9, 11, 13, 15]);
  return { mean, sd, quarters, eighths, sixteenths, range: Math.max(...v) - Math.min(...v) };
}

function Inner({ kit, preset = 'flat' }: { kit: DrumKit; preset?: string }) {
  const [vels, setVels] = useState<number[]>(() => (PRESETS[preset]?.v.length ? [...PRESETS[preset].v] : [...PRESETS.flat.v]));
  const [presetId, setPresetId] = useState(PRESETS[preset] ? preset : 'flat');
  const [bpm, setBpm] = useState(96);
  const [backing, setBacking] = useState(true);
  const [ab, setAb] = useState<'mine' | 'flat'>('mine');
  const [humanTime, setHumanTime] = useState(false);
  const [step, setStep] = useState(-1);
  const { playing, start, stop } = usePlayback();
  const live = useRef({ vels, backing, ab, humanTime });
  live.current = { vels, backing, ab, humanTime };
  useEffect(() => {
    if (playing) Tone.getTransport().bpm.value = bpm;
    else setStep(-1);
  }, [bpm, playing]);

  const play = () => {
    if (playing) return stop();
    let i = 0;
    const r = rng(42);
    start(bpm, (t) =>
      t.scheduleRepeat((time) => {
        const L = live.current;
        const s = i++ % 16;
        const v = L.ab === 'flat' ? 100 : L.vels[s];
        const j = L.humanTime ? (r() - 0.5) * 0.016 : 0;
        kit.trigger('chh', time + j, v / 127);
        if (L.backing) {
          if (s === 0 || s === 7 || s === 10) kit.trigger('kick', time, 0.9);
          if (s === 4 || s === 12) kit.trigger('snare', time, 0.85);
        }
        drawAt(time, () => setStep(s));
      }, '16n'),
    );
  };

  const load = (id: string) => {
    setPresetId(id);
    if (id === 'random') {
      const r = rng(Math.floor(Math.random() * 1e6));
      setVels(Array.from({ length: 16 }, () => Math.round(20 + r() * 107)));
    } else setVels([...PRESETS[id].v]);
  };

  const ref = useRef<HTMLDivElement>(null);
  const down = useRef(false);
  const paint = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const i = Math.floor(((e.clientX - b.left) / b.width) * 16);
    if (i < 0 || i > 15) return;
    const v = Math.round(Math.max(1, Math.min(127, (1 - (e.clientY - b.top) / b.height) * 127)));
    setVels((p) => p.map((x, k) => (k === i ? v : x)));
    setPresetId('custom');
  };

  const a = analyse(ab === 'flat' ? PRESETS.flat.v : vels);
  let insight: string;
  if (ab === 'flat') insight = 'A/B: you are hearing the robot version (every hit = 100). Flip back and notice how the groove "breathes".';
  else if (a.range < 8) insight = `Spread of ${a.range}: machine-gun hats. Every hit identical is the #1 tell of programmed drums. Real drummers vary 20–60 velocity points.`;
  else if (a.quarters > a.eighths && a.eighths > a.sixteenths + 8) insight = `Classic hierarchy: quarters (${a.quarters.toFixed(0)}) > 8ths (${a.eighths.toFixed(0)}) > in-between 16ths (${a.sixteenths.toFixed(0)}). That's how a drummer's wrist naturally accents. It grooves.`;
  else if (a.eighths > a.quarters + 10) insight = `Your offbeat 8ths (${a.eighths.toFixed(0)}) are louder than the downbeats: that's the disco/house "push". Great for dance, odd for a ballad.`;
  else if (a.sd > 30) insight = `Standard deviation ${a.sd.toFixed(0)}: very wild. Random velocity sounds drunk, not human. Humans are consistent with PATTERNED variation.`;
  else insight = `Spread ${a.range}, average ${a.mean.toFixed(0)}. Try making beats 1-2-3-4 strongest and the "e"/"a" 16ths softest.`;

  const exportMid = () =>
    exportMidi(`hihat-velocity-${bpm}bpm.mid`, bpm, [
      {
        name: 'Hi-hat (painted)',
        drums: true,
        notes: Array.from({ length: 4 }, (_, bar) =>
          vels.flatMap((v, s) => [
            { midi: 42, beat: bar * 4 + s / 4, dur: 0.12, vel: v / 127 },
            ...(s === 0 || s === 7 || s === 10 ? [{ midi: 36, beat: bar * 4 + s / 4, dur: 0.12, vel: 0.85 }] : []),
            ...(s === 4 || s === 12 ? [{ midi: 38, beat: bar * 4 + s / 4, dur: 0.12, vel: 0.8 }] : []),
          ]),
        ).flat(),
      },
    ]);

  return (
    <Panel title="Velocity Painter · Hi-hat 16ths" accent="#f472b6" right={<PlayButton playing={playing} onToggle={play} />}>
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(PRESETS).map(([id, p]) => (
            <Button key={id} size="sm" active={presetId === id} onClick={() => load(id)}>
              {p.name}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-[1fr_auto] gap-4 items-stretch">
        <div className="min-w-0">
          <div
            ref={ref}
            className="relative h-48 rounded-xl bg-black/75 border border-line grid gap-1 p-2 touch-none cursor-crosshair scanlines"
            style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
            onPointerDown={(e) => {
              down.current = true;
              (e.currentTarget as Element).setPointerCapture(e.pointerId);
              paint(e);
            }}
            onPointerMove={(e) => down.current && paint(e)}
            onPointerUp={() => (down.current = false)}
          >
            {[0.25, 0.5, 0.75].map((y) => (
              <div key={y} className="absolute inset-x-2 border-t border-white/5 pointer-events-none" style={{ top: `${y * 100}%` }} />
            ))}
            {(ab === 'flat' ? PRESETS.flat.v : vels).map((v, i) => {
              const now = i === step;
              const c = `hsl(${330 - (v / 127) * 40} 95% ${45 + (v / 127) * 25}%)`;
              return (
                <div key={i} className={`relative h-full rounded-md ${i % 4 === 0 ? 'bg-white/[0.04]' : ''}`}>
                  <div
                    className="absolute bottom-0 inset-x-0 rounded-md transition-[height] duration-75"
                    style={{ height: `${(v / 127) * 100}%`, background: `linear-gradient(to top, ${c}55, ${c})`, boxShadow: now ? `0 0 22px ${c}` : `0 0 8px ${c}66`, outline: now ? '1px solid #fff' : undefined }}
                  />
                  <div className="absolute -top-0.5 inset-x-0 text-center font-mono text-[8px] text-white/50 pointer-events-none">{v}</div>
                </div>
              );
            })}
          </div>
          <div className="grid mt-1 font-mono text-[10px]" style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}>
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} className={`text-center ${i % 4 === 0 ? 'text-amber' : 'text-faint'}`}>
                {['1', 'e', '&', 'a'][i % 4] === '1' ? i / 4 + 1 : ['1', 'e', '&', 'a'][i % 4]}
              </div>
            ))}
          </div>
        </div>
        <div className="flex md:flex-col flex-wrap gap-3 items-center md:items-start">
          <Knob label="Tempo" value={bpm} min={60} max={160} step={1} onChange={setBpm} format={(v) => `${Math.round(v)} BPM`} size={60} color="#f472b6" defaultValue={96} />
          <Segmented size="sm" value={ab} onChange={setAb} options={[{ value: 'mine', label: 'Mine' }, { value: 'flat', label: 'Robot' }]} />
          <Toggle on={backing} onChange={setBacking} label="Kick+snare" />
          <Toggle on={humanTime} onChange={setHumanTime} label="Timing drift" color="var(--color-cyan)" />
          <Button size="sm" onClick={exportMid}>Export .mid</Button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-3 text-center">
        {[
          ['Quarters', a.quarters],
          ['8th "&"s', a.eighths],
          ['16th "e/a"s', a.sixteenths],
        ].map(([l, v]) => (
          <div key={l as string} className="rounded-lg bg-black/60 border border-line py-1.5">
            <div className="text-[9px] uppercase tracking-[0.16em] text-faint font-semibold">{l}</div>
            <div className="font-mono text-pink glow-pink">{(v as number).toFixed(0)}</div>
          </div>
        ))}
      </div>
      <Insight color="#f472b6">{insight}</Insight>
    </Panel>
  );
}

function Ready(props: { preset?: string }) {
  const kit = useAudioResource(() => createDrumKit(), (k) => k.dispose());
  return kit ? <Inner kit={kit} {...props} /> : null;
}

export default function VelocityPainter(props: { preset?: string }) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
