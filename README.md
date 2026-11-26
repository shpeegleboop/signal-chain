# SIGNAL PATH

**Learn to record, mix and master by touching the signal.**

Signal Path is an interactive web app that teaches home recording and music production, from "what is a decibel?" to a release-ready master. It's built for musicians (especially guitarists) starting from zero: a phone or a USB mic, no studio, any DAW. Every concept makes a sound you can play with.

Styled as a dark, neon-lit analog studio at night.

## What's inside

- **18 modules · 96 lessons · ~300 quiz questions**, organized as floors of a studio building:
  Lobby (signal chain, buying a computer) → Physics Lab (sound & digital audio) → Gear Room (interfaces, mics, rooms) → Live Room (recording guitar & vocals) → Control Room (DAWs & editing) → Beat Lab (MIDI, synths, drums, theory, arrangement) → Mix Room → Mastering Suite, plus the Listening Lounge (ear training) and Label Office (releasing music, finishing songs).
- **58 interactive widgets**, including a cable-wiring patchbay puzzle, oscilloscope & harmonic builder, sample-rate/bit-depth crusher, latency tap test, polar-pattern and room-reflection simulators, an amp-mic placer, an in-browser recording booth, comping & pitch-correction labs, a drum machine, piano roll, synth builder, fretboard and progression builder (with MIDI export), an 8-channel mixing console with a "Balance Battle", EQ / compressor / reverb / delay / saturation / stereo-width playgrounds, a Loudness War simulator with a BS.1770 LUFS meter, and an 8-drill ear trainer.
- **DAW Lens:** pick your DAW (BandLab, REAPER, GarageBand, Logic, Ableton, FL Studio, Fender Studio Pro, Cubase, Pro Tools, Bitwig) and every "do it in your DAW" step adapts.
- **DAW Guide**, **Gear Locker** (54 collectible gear cards), a **405-term glossary** with hover cards, XP & levels, and a **Studio Log** for session notes.
- All audio is synthesized in the browser (including an original 8-stem demo song). No samples, no copyrighted recordings, no backend. Progress is stored locally.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/ (hash routing, works on any static host)
npm run check      # typecheck + content validation + render smoke test
```

Requires Node 20+. Use headphones or speakers at a moderate level; a safety limiter sits on the master output.

## Project layout

```
BLUEPRINT.md               curriculum, software landscape, app design, roadmap
docs/CONTRIBUTING.md       how to write lessons and widgets
src/audio/                 shared engine (master bus + safety limiter), multitrack player, demo song
src/design-system/         knobs, faders, meters, scope, spectrum, waveform, power gate
src/content/               modules/mXX.ts lessons, glossary, gear cards, DAW profiles
src/widgets/<wing>/        interactive widgets per wing (physics, studio, recording, music, mixing, mastery)
src/lessons/               lesson step renderer + Markdown/glossary
scripts/                   validate-content.mjs, smoke-render.mjs
```

Lessons are plain data (`src/content/types.ts`): a lesson is a list of steps (`text`, `callout`, `widget`, `quiz`, `table`, `keyNumbers`, `daw`, `checklist`, `assignment`, `compare`, `steps`).

## Sources

The curriculum draws on MIT OpenCourseWare (21M.380 *Recording Techniques & Audio Production*, 21M.385 *Interactive Music Systems*), Berklee's free production courses, classic engineering texts, and community wisdom from r/audioengineering, KVR, Gearspace and DAW forums. See the in-app **Sources & credits** page.

Product names are trademarks of their owners and are mentioned for educational purposes. Prices and versions change; DAW shortcuts and prices are marked "verify" where uncertain.
