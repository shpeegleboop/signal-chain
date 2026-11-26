# Session notes: handoff for the next session

_Last updated: 2026-11-26_

## Where things stand
- **SIGNAL PATH v0.1 is built, committed and pushed** to a public repo: https://github.com/shpeegleboop/signal-chain (branch `main`).
- **Contents:** 18 modules, 96 lessons, 985 lesson steps, 296 quiz questions, 58 interactive widgets, a 405-term glossary, 54 gear cards and a 10-DAW guide.
- **Owner feedback:** "looks fantastic" after a click-through.
- **Not yet verified by a person:** most widgets haven't been carefully listened to or clicked through. All automated checks pass (see below).

## Who it's for / decisions (don't re-litigate)
- **Audience:** the owner's friend, a strong guitarist with **no PC yet** who records on a **phone or a podcast-style USB mic** and is open to any DAW.
- **Platform:** a **desktop web app**. Mobile is a bonus: don't break it, but don't optimize for it.
- **Priorities:** content and visuals come first. Content should be thorough, accurate and "legit, not lite", with fun activities.
- **Name and style:** the app is **SIGNAL PATH**, styled **Dark Neon Analog**. The repo is named `signal-chain` at the owner's request.
- **Default DAW lens:** **BandLab** (the friend can use it on a phone now).
- **Deferred by the owner:** hosting, the friend's specific mic model, and AI features. Don't block on these.
- **Audio:** all synthesized in the browser. The owner may record real home samples later (request list in `BLUEPRINT.md` §R4).

## Run / check
```bash
npm install
npm run dev        # Vite dev server (5173 by default)
npm run build      # tsc --noEmit + vite build → dist/ (base './', HashRouter → any static host)
npm run check      # typecheck + validate (content integrity) + smoke (server-render every widget/page/step)
```
- `scripts/validate-content.mjs` checks for duplicate lesson ids, unknown widget ids, quiz answers that point at a missing choice, and broken `[[glossary]]` links.
- `scripts/smoke-render.mjs` renders every widget file, page and lesson step with react-dom/server. It doesn't run effects or audio, so it only catches crashes at render time.

## Architecture cheat sheet
- **Read first:** `docs/CONTRIBUTING.md` (patterns and rules) and `BLUEPRINT.md` (curriculum, software landscape, app design, roadmap, R4 sample list).
- **`src/audio/engine.ts`:** one shared AudioContext (Tone uses the same one).
  - Everything plays into `engine.input`, which runs through the master volume and the **safety limiter** to the speakers.
  - Use `engine.onStopAll()` for the global Stop button and for route changes.
- **`src/audio/multitrack.ts`:** `Multitrack` and `Channel`, used by the mixing widgets.
  - Each channel runs: clip gain → insert → fader → pan → mute/solo → analyser.
  - The panner is forced to a mono input, so panning uses a proper pan law instead of acting as a stereo balance control.
- **`src/audio/demoSong.ts`:** "Night Drive", 8 bars at 96 BPM in A minor, synthesized offline with `Tone.Offline` and cached.
  - Stems: kick, snare, hats, bass, gtrL, gtrR, keys, vox.
- **`src/design-system/`:** Knob, Fader, meters, Scope, Spectrum, WaveformView, PowerGate, PlayButton, `fmt.*`, `bandColor`.
  - `useWidth` uses a **callback ref** (with a `.current` mirror), so it can measure elements that appear after a loading state.
- **`src/content/`**
  - `modules/mXX.ts` holds the lessons as data (types in `types.ts`).
  - `glossary/*.ts` has one file per wing. When the same key appears twice, the first file wins, in this order: core, physics, studio, recording, music, mixing, mastery.
  - Also here: `gear.ts` and `daws.ts`.
- **`src/widgets/<wing>/`:** six wings (physics, studio, recording, music, mixing, mastery).
  - Each wing has its own `index.ts` registry, and widgets are lazy-loaded.
  - Each wing also has its own `lib` helpers. These overlap, for example the audio-resource hooks `useNodes`, `useAudioResource` and `useGraph`. Consolidating them is a cleanup candidate.
- **`src/state/progress.ts`:** a zustand store persisted to localStorage under the key `signal-path-progress`.
  - It holds XP, completed lessons, quiz answers, checklists, the chosen DAW, the ear-training streak and stats, the Studio Log and per-widget saved data.
- **React StrictMode is intentionally OFF** (`src/main.tsx`): its double-mount in dev tore down Web Audio nodes.
- **`@tonejs/midi` import:** it's CommonJS, so `src/widgets/music/lib.ts` resolves it with an interop shim that works both in the browser bundle and under Node.
- **Build chunks:**
  - `index` is about 118 KB.
  - The vendor code is split into `react`, `tone` and `theory` chunks.
  - `content` is about 913 KB of lesson text, so the warning limit is raised to 1000 KB.

## Known issues / unverified
- **DAW menus:** some BandLab, FL Studio, GarageBand and Ableton take-lane steps are written generically. Several prices and shortcuts in `daws.ts` are flagged `verified: false` or "verify", including Studio Pro 8 and Bitwig pricing and some REAPER names.
- **De-esser:** in the vocal-chain puzzle it barely does anything, because the synthesized vox has almost no content above 6 kHz.
- **Balance Battle:** the reference mix is computed, not tuned by ear.
- **Mastery limiter:** it's a DynamicsCompressor plus a soft clipper, not a true lookahead brickwall.
- **Patchbay:** it uses its own "Sound on" button instead of PowerGate, by design.
- **Glossary duplicates:** a few keys are defined by more than one wing (e.g. proximity effect, comb filtering, polarity, sample rate, quantize). This is harmless but worth deduping.
- **Lessons with no widget:** three studio-wing lessons (m04-mixing-on-headphones, m05-macos-notes, m05-files-backups).

## Suggested next steps (pick with the owner)
1. **Hands-on QA pass in a real browser,** with the Claude in Chrome extension if available: listen to levels and check layouts, especially the Mix Room and Physics Lab.
2. **License** (owner hasn't chosen; MIT suggested) and **GitHub Pages deploy.** The static build already works with `base: './'` and HashRouter.
3. **Sandbox mini-DAW** (BLUEPRINT A5 / roadmap session 20): the main feature still unbuilt.
4. **DAW verification pass:** check flagged shortcuts, menus and prices against the official manuals.
5. **Swap in real home recordings** when the owner supplies them (§R4 list). The demo stems are plain AudioBuffers, so they're easy to replace.
6. **Code cleanup:** move one audio-resource hook into `design-system`, consolidate the wing `lib` helpers, and dedupe the glossary.
7. **Optional AI layer** (BLUEPRINT Part IV): tutor, mix feedback, natural-language → MIDI. Deferred by the owner.
8. **Later:** light theme, mobile polish, a 3D world map, accounts/sync.
