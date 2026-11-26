# SIGNAL PATH: contributor guide (for humans and agents)

Read `BLUEPRINT.md` (project root) for the curriculum and app vision. This file is the **how**.

## Stack
Vite + React 18 + TypeScript (strict), Tailwind CSS v4 (tokens in `src/index.css` `@theme`), Tone.js 15, Tonal 6, @tonejs/midi, zustand, marked. Path alias `@/` → `src/`.
**Do not add npm dependencies.** Do not edit `package.json`, `vite.config.ts`, `tsconfig.json`.

## Who the app is for
A strong guitarist with no PC yet, recording on a phone or a podcast-style USB mic, open to any DAW. **Desktop web app is the main target** (mobile rendering is a bonus: don't break it, but optimize for a ~1280–1440px desktop). Guitar-first examples wherever possible. Content must be **legit, thorough, and accurate**, not "lite". Real numbers, real terminology, real DAW steps.

## Architecture
```
src/audio/engine.ts        shared AudioContext. Connect EVERYTHING to engine.input (never ctx.destination).
src/audio/sources.ts       makeNoiseBuffer, LoopPlayer, decodeFile, audioBufferToWav, downloadBlob
src/audio/multitrack.ts    Multitrack + Channel (clip gain → insert → fader → pan → mute/solo → analyser → bus)
src/audio/demoSong.ts      getDemoSong(): synthesized 8-bar 96 BPM A-minor song as stems:
                           kick, snare, hats, bass, gtrL, gtrR, keys, vox (byId[...]). Cached.
src/design-system/         Knob, Fader, Button, Toggle, Segmented, Led, Panel, Readout, Slider, fmt.*,
                           useRaf, useThrottledState, Scope, Spectrum, LevelMeter, WaveformView,
                           BANDS/bandColor/freqToX/xToFreq, useWidth, PowerGate, PlayButton
src/content/types.ts       Module / Lesson / Step / GlossaryTerm / GearCard / DawId types (READ THIS)
src/content/modules/mXX.ts one file per module (default export Module)
src/content/glossary/*.ts  one file per wing (default export GlossaryTerm[])
src/widgets/<wing>/        one folder per wing; index.ts exports `widgets: WidgetMap`
src/lessons/               lesson renderer (Steps.tsx, Markdown.tsx)
src/state/progress.ts      useProgress (xp, completion, daw choice, widgetData for high scores, recordEar for drills)
```

## File ownership (parallel work, don't touch other wings' files)
| Wing | Modules (content) | Widgets folder | Glossary file | Extra |
|---|---|---|---|---|
| physics | m00, m01, m02 | `src/widgets/physics/` | `glossary/physics.ts` | — |
| studio | m03, m04, m05 | `src/widgets/studio/` | `glossary/studio.ts` | `src/content/gear.ts` + `src/pages/GearPage.tsx` |
| recording | m07, m08, m09 | `src/widgets/recording/` | `glossary/recording.ts` | — |
| music | m10, m11, m12 | `src/widgets/music/` | `glossary/music.ts` | — |
| mixing | m13 | `src/widgets/mixing/` | `glossary/mixing.ts` | — |
| mastery | m06, m14, m15, m16, m17 | `src/widgets/mastery/` | `glossary/mastery.ts` | `src/content/daws.ts` + `src/pages/DawsPage.tsx`, the `ear-trainer` widget (used by /lounge) |

Shared files (`design-system`, `audio`, `lessons`, `app`, `content/index.ts`, `content/types.ts`, `glossary/core.ts`) are owned by the lead. If you truly need a shared helper, put it inside your own wing folder (e.g. `src/widgets/mixing/lib.ts`).

**Widget ids must be globally unique. Prefix them with your wing** (e.g. `physics-oscillator`, `mix-eq-hunter`).
**Glossary keys must be globally unique.** Check `glossary/core.ts` first. Don't redefine those keys; just reference them.

## Writing a widget
```tsx
// src/widgets/physics/Oscillator.tsx
import { useEffect, useMemo, useState } from 'react';
import { engine } from '@/audio/engine';
import { Knob, Panel, PowerGate, PlayButton, Scope, Spectrum, Segmented, fmt } from '@/design-system';

function Inner({ startFreq = 220 }: { startFreq?: number }) {
  // Safe: PowerGate guarantees the engine is running before Inner mounts.
  const nodes = useMemo(() => {
    const osc = engine.ctx.createOscillator();
    const amp = engine.ctx.createGain();
    const an = engine.ctx.createAnalyser();
    amp.gain.value = 0;
    osc.connect(amp).connect(an).connect(engine.input);
    osc.start();
    return { osc, amp, an };
  }, []);
  const [freq, setFreq] = useState(startFreq);
  const [on, setOn] = useState(false);
  useEffect(() => { nodes.osc.frequency.setTargetAtTime(freq, engine.now, 0.01); }, [freq, nodes]);
  useEffect(() => { nodes.amp.gain.setTargetAtTime(on ? 0.2 : 0, engine.now, 0.02); }, [on, nodes]);
  useEffect(() => {
    const off = engine.onStopAll(() => setOn(false));   // global Stop button + route changes
    return () => { off(); nodes.osc.stop(); nodes.osc.disconnect(); nodes.amp.disconnect(); nodes.an.disconnect(); };
  }, [nodes]);
  return (
    <Panel title="Oscillator" right={<PlayButton playing={on} onToggle={() => setOn(!on)} />}>
      <div className="grid md:grid-cols-[auto_1fr] gap-6 items-center">
        <Knob label="Frequency" value={freq} min={20} max={20000} scale="log" onChange={setFreq} format={fmt.hz} defaultValue={220} size={84} />
        <Scope analyser={nodes.an} />
      </div>
    </Panel>
  );
}

export default function Oscillator(props: { startFreq?: number }) {
  return <PowerGate><Inner {...props} /></PowerGate>;
}
```
Register it:
```ts
// src/widgets/physics/index.ts
import { lazy } from 'react';
import type { WidgetMap } from '../types';
export const widgets: WidgetMap = {
  'physics-oscillator': lazy(() => import('./Oscillator')),
};
```
Use in a lesson: `{ type: 'widget', widget: 'physics-oscillator', props: { startFreq: 110 }, title: 'Play with pitch', caption: '…' }`.

### Widget rules
- **Audio hygiene:** PowerGate wrapper; connect to `engine.input`; ramp gains with `setTargetAtTime` (no clicks); register `engine.onStopAll`; disconnect/stop everything on unmount. Keep levels sane (oscillators ≤ 0.25 gain; the master has a safety limiter but don't lean on it).
- **StrictMode is on:** effects run twice in dev. Create nodes in `useMemo` or create in an effect and clean up properly. Never assume a single mount.
- **Tone.js** is available and shares the context. Connect Tone nodes with `.connect(engine.input)`, not `.toDestination()`. Dispose them on unmount. For transport-based sequencing use `Tone.getTransport()`, but stop/cancel it on unmount and in onStopAll (other widgets may use it; it's fine since only one lesson page is visible at a time).
- **Visuals:** Dark Neon Analog. Use `Panel` as the outer shell, design-system controls, canvases for anything animated (via `useRaf`; never setState every frame, use `useThrottledState` for readouts). Use the frequency-band colors (`bandColor(freq)`) whenever frequency appears. Glows via `box-shadow`/`text-shadow` with the token colors. Labels: small uppercase tracking-wide `text-dim`. Numbers: `font-mono`.
- **Must be fun:** each widget should have a goal, feedback or a "whoa" moment: a challenge mode, score, before/after toggle, or a surprising reveal. Explain what's happening in a 1–2 line status/insight text that updates with the controls ("You've cut 6 dB at 300 Hz: the mud is clearing").
- **Self-contained:** widgets accept optional props for lesson configuration and have sensible defaults.
- **Use the demo song** (`getDemoSong()`) for anything mix-related; show a loading state while it renders (first call takes a second or two).
- **Mic input** (if used): `navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })`; handle permission denial gracefully; stop tracks on unmount; never auto-start.
- **Desktop first:** lay out for ~860px content width (lesson column). Must not overflow horizontally at 375px; stack with `md:` breakpoints.

## Writing lessons
- Each module: **4–7 lessons**. Each lesson: **6–14 steps**, ~6–15 minutes, `xp` 40–80.
- Mix step types: `text` explainers (short paragraphs, not walls), `callout`s (tip/warning/myth/pro/forum/history), **at least one `widget`** in most lessons, `keyNumbers` for things to memorize, `table`s, `compare`, `steps` how-tos, a `daw` step whenever there's a practical DAW action, a `quiz` (2–4 questions with explanations) near the end, and an `assignment` for their own setup (phone/USB mic friendly!).
- **DAW steps:** at minimum cover `bandlab`, `reaper`, `garageband`, `ableton`, `fl` (add `logic`, `studiopro`, `cubase`, `protools` where you're confident). Use real menu names. If unsure of an exact menu path, describe it generically rather than invent it.
- Use `[[glossary key]]` or `[[key|display text]]` for terms; define every key you reference in your wing's glossary file (or core). Aim for 25–60 terms per wing.
- Lesson ids: `mXX-kebab-title`, globally unique.
- Tone: friendly, punchy, confident, slightly playful; second person; no fluff. Accurate numbers. Bust myths. Cite forum consensus as "forum wisdom". Honest about limits (e.g., phone mic limitations).
- Content strings use single-quoted TS strings or template literals; watch escaping of apostrophes (prefer template literals or double quotes for text with apostrophes).

## Verification
Run `npx tsc --noEmit` from the project root. Fix errors **in your own files**; other wings may be mid-edit. Don't run `npm install`, `vite build` or start a dev server unless told to.
