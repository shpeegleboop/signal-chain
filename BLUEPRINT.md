# 🎛️ SIGNAL PATH — Master Blueprint
### An interactive, visually stunning web app that teaches home recording, DAW use, mixing & mastering for real

> **Purpose of this document:** the source of truth we'll build from, section by section. Part I is the **curriculum** (what learners need to know). Part II is the **software landscape** (what they'll actually use). Part III is the **app design** (how we teach it interactively). Part IV is **agentic use cases** (how Claude-style tools generate content, MIDI, feedback). Part V is the **build roadmap**.
>
> Name: **SIGNAL PATH** ✅ · Style: **Dark Neon Analog** ✅
>
> Drafted 2026-11-26. Decisions log: see [R3](#r3-decisions-log--open-questions).

---

## Table of Contents

- [0. Sources consulted & what we took from each](#0-sources-consulted--what-we-took-from-each)
- [1. Learner personas & the learning path](#1-learner-personas--the-learning-path)
- **PART I — CURRICULUM**
  - [M0. Orientation: the signal chain mental model](#m0-orientation-the-signal-chain-mental-model)
  - [M1. The physics of sound](#m1-the-physics-of-sound)
  - [M2. Digital audio fundamentals](#m2-digital-audio-fundamentals)
  - [M3. Building a home studio (hardware)](#m3-building-a-home-studio-hardware)
  - [M4. Room acoustics & monitoring](#m4-room-acoustics--monitoring)
  - [M5. Your PC as a studio (Windows/macOS setup)](#m5-your-pc-as-a-studio)
  - [M6. Universal DAW concepts](#m6-universal-daw-concepts)
  - [M7. Recording electric & acoustic guitar](#m7-recording-guitar)
  - [M8. Recording vocals](#m8-recording-vocals)
  - [M9. Editing: comping, timing, tuning, cleanup](#m9-editing)
  - [M10. MIDI, virtual instruments, drums & composition](#m10-midi-virtual-instruments-drums--composition)
  - [M11. Music theory & songwriting for producers](#m11-music-theory--songwriting-for-producers)
  - [M12. Arrangement](#m12-arrangement)
  - [M13. Mixing](#m13-mixing)
  - [M14. Mastering](#m14-mastering)
  - [M15. Ear training](#m15-ear-training)
  - [M16. Releasing music & the business basics](#m16-releasing-music--business-basics)
  - [M17. Workflow, habits & the psychology of finishing](#m17-workflow-habits--finishing)
- **PART II — SOFTWARE LANDSCAPE**
  - [S1. DAW comparison matrix](#s1-daw-comparison-matrix)
  - [S2. DAW deep-dives (per DAW)](#s2-daw-deep-dives)
  - [S3. Plugin formats & management](#s3-plugin-formats--management)
  - [S4. Essential FREE plugins & instruments](#s4-essential-free-plugins--instruments)
  - [S5. Industry-standard PAID plugins](#s5-industry-standard-paid-plugins)
  - [S6. Utility software](#s6-utility-software)
  - [S7. Forum wisdom: recurring advice & recurring mistakes](#s7-forum-wisdom)
- **PART III — APP DESIGN**
  - [A1. Product vision & pillars](#a1-product-vision--pillars)
  - [A2. Visual & sonic identity](#a2-visual--sonic-identity)
  - [A3. Information architecture & world map](#a3-information-architecture--world-map)
  - [A4. Interactive widget catalog (per module)](#a4-interactive-widget-catalog)
  - [A5. The Sandbox: a teaching mini-DAW in the browser](#a5-the-sandbox-mini-daw)
  - [A6. Gamification & progression](#a6-gamification--progression)
  - [A7. Tech stack & architecture](#a7-tech-stack--architecture)
  - [A8. Audio engine notes & gotchas](#a8-audio-engine-notes--gotchas)
  - [A9. Accessibility, performance, offline](#a9-accessibility-performance-offline)
  - [A10. Content schema (so lessons are data, not code)](#a10-content-schema)
- **PART IV — AGENTIC USE CASES**
  - [G1. Content generation pipeline](#g1-content-generation-pipeline)
  - [G2. MIDI generation](#g2-midi-generation)
  - [G3. In-app AI tutor](#g3-in-app-ai-tutor)
  - [G4. Mix-feedback agent (analysis → critique)](#g4-mix-feedback-agent)
  - [G5. DAW automation & bridges (ReaScript, OSC, MCP)](#g5-daw-automation--bridges)
  - [G6. Asset generation (stems, exercises, templates)](#g6-asset-generation)
  - [G7. Guardrails & ethics](#g7-guardrails--ethics)
- **PART V — BUILD ROADMAP**
  - [R0. Locked decisions](#r0-locked-decisions)
  - [R1. Phases & milestones](#r1-phases--milestones-revised-for-our-user)
  - [R2. Section-by-section build order](#r2-section-by-section-build-order)
  - [R3. Decisions log & open questions](#r3-decisions-log--open-questions)
  - [R4. Home-recording request list](#r4-home-recording-request-list-for-later-nothing-blocks-on-this)
- [Appendix A. Glossary (200+ terms, seed list)](#appendix-a-glossary)
- [Appendix B. Cheat sheets](#appendix-b-cheat-sheets)
- [Appendix C. Source links](#appendix-c-source-links)

---

## 0. Sources consulted & what we took from each

| Source | What it is | What we borrow |
|---|---|---|
| **MIT OCW 21M.380 — Music & Technology: Recording Techniques and Audio Production** (Fall 2016, Florian Hollerweger; earlier 2012 version by Christopher Ariza on DSpace) | The core MIT recording/production course | **Spine of our curriculum.** Topic sequence: acoustics → microphones (selection & placement) → stereo recording → signal processing → dynamics & compression → mixing strategies → automation → DAWs → mastering. Assessment style: *production analyses* (critical listening write-ups of commercial records), *sound editing exercises*, *recording session reports*. We gamify all three. |
| **MIT OCW 21M.385 — Interactive Music Systems** (Fall 2016) | Programming course: audio synthesis, mixing/looping, MIDI sequencing, generative composition, music games, graphics for UI/visualization | **Blueprint for our app engineering itself.** Their assignments (synths, sequencers, music games in Python/Kivy) map almost 1:1 to widgets we build in Web Audio. Their final-project rule — "produces music, has graphical elements, is interactive" — is literally our product requirement. |
| **MIT 21M.080 — Introduction to Music Technology** | Intro course: tech for analysis, modeling, composition; instrument design, notation, generative systems | Framing for M1/M10/M11: tech as a creative instrument, not just a recorder. |
| **MIT 21M.361 — Electronic Music Composition I** | Composition with electronic means | Synthesis & sound-design side-quests; "composing with the studio as instrument." |
| **MIT 21M.380 (Fall 2009) — Music & Technology: Contemporary History and Aesthetics** | History of recording technology & aesthetics | "History lore" collectibles: tape, multitrack, Les Paul, Abbey Road, MIDI 1983, the loudness war. |
| **Harvard Extension — Technomusicology (MUSI E-190R) & Technomusicology 2** | Hands-on audio/video production + history of sound media: editing, sampling, arranging, mixing, remixing | Sampling/remix module & the idea of pairing *making* with *critical history*. **Honest note:** this is a credit course, not free; Harvard does not currently publish a free music-production course comparable to MIT OCW. We treat it as a syllabus reference only. |
| **Berklee (Coursera/Berklee Online) — The Technology of Music Production; The Art of Music Production; Music Production 101** | Free-to-audit MOOCs | Berklee's "tools all DAWs share" framing → our DAW-agnostic M6. "Record on anything, even your phone" → our zero-budget path. |
| **r/audioengineering wiki (FAQ, Fundamentals, Troubleshooting)**, r/WeAreTheMusicMakers, r/edmproduction, r/Reaper, r/ableton, r/FL_Studio, r/Logic_Studio, r/homerecording | Community | The *questions people actually ask* ("How loud should I record?", "What's a good beginner vocal chain?", "Why is there latency?"). These become our FAQ boss-fights. |
| **KVR Audio forum, Gearspace (ex-Gearslutz), Cockos REAPER forum, Ableton forum, Image-Line forum, Steinberg forum, Fender/PreSonus forum, Sound On Sound** | Pro/enthusiast forums & press | DAW-specific tips, driver/latency troubleshooting, plugin recs, DAW news (e.g., Studio One → **Fender Studio Pro 8**; Cakewalk → **SONAR by BandLab**). |
| **Vendor education** (PreSonus/Fender support "Recording Basics", Sweetwater InSync, LEWITT, Sonarworks, Focusrite, Universal Audio, iZotope Learn, FabFilter manuals) | Free articles | Hardware basics, gain staging, mic technique. (Treated as useful but commercially biased.) |
| Classic texts to cite in "Further Reading": Bobby Owsinski *The Mixing Engineer's Handbook*; Mike Senior *Mixing Secrets for the Small Studio* & *Recording Secrets*; Bob Katz *Mastering Audio*; David Gibson *The Art of Mixing*; F. Alton Everest *Master Handbook of Acoustics* | Books | Depth references. Senior's "small studio" approach fits our audience perfectly. |

**Pedagogical takeaways from the academic sources:**
1. MIT front-loads **acoustics + microphones before DAWs** → we should too, but make it fun (people want to press record fast, so use a "record first, learn why later" hook).
2. MIT grades **critical listening** heavily → our app needs listening drills, not just reading.
3. **Session reports** → we add a "Studio Log" journaling feature where users log their sessions & settings (AI can review it).
4. 21M.385 proves that **music games are legit pedagogy** at MIT level.

---

## 1. Learner personas & the learning path

### 🎯 Primary user (the actual person we're building for)
- **Strong guitarist**, new to recording/production.
- **No PC yet** → will learn on a phone/tablet first, then buy a computer. The app must be useful *before* they own a PC.
- **Recording gear:** a phone and/or a podcast-style USB mic. No audio interface yet.
- **DAW:** undecided, open to anything.
- **Design implications:**
  1. **Phone-friendly from day one** (reading, ear training, theory, fretboard, small widgets). Heavy widgets (Sandbox, Room Sim) can be desktop-first.
  2. **Zero-Budget / phone + USB-mic path is the main track**, not a side option. The interface/XLR path is the "level up" track.
  3. **A "Before You Buy a PC" guide** (M5.0) and a **"Which DAW?" quiz** that weighs OS choice and budget.
  4. **Guitar-first examples everywhere:** drums, bass, theory and mixing get taught *around a guitar part*.
  5. **Start making music now:** BandLab (free, runs in the browser and on phones) is the bridge DAW until the PC arrives.

### Personas
| Persona | Goal | Pain points | Path emphasis |
|---|---|---|---|
| **The Singer-Songwriter** (acoustic guitar + voice) | Demo-quality → release-quality recordings of own songs | Doesn't know mics, overwhelmed by DAW, vocals sound "amateur" | M3, M7 acoustic, M8, M9, M13 vocal mixing |
| **The Bedroom Shredder** (electric guitar) | Huge guitar tones without an amp/neighbors | Latency, DI vs amp sims, fizzy tone, muddy mix | M5 latency, M7 amp sims/NAM, M10 drums, M13 |
| **The Beatmaker** | Loops, beats, then adding vocals | Comes from FL/Ableton, weak on recording live sources | M6, M10, M8, M13 |
| **The Total Beginner** | "I want to make music on my PC" | Doesn't know what an interface is | Everything, slow, zero-budget path first |
| **The Returning Musician** | Played in bands, never recorded | Analog intuition, no digital vocabulary | M2, M6, DAW-specific |

### Three tracks through the same content
- **🟢 Zero-Budget Track** — Free DAW + phone/USB mic + free plugins. Proves the concepts before spending.
- **🟡 Starter Studio Track** (~$300–600) — 2-in interface, SM57/SM58-class dynamic + budget condenser, closed headphones, cheap DAW.
- **🔴 Serious Home Studio Track** — Monitors, treatment, better mics, paid plugins.

### Learning loop for every module (the "Studio Loop")
1. **Hook** (10–30 sec): hear a before/after. *"This vocal went from this → this. Here's how."*
2. **Concept** (interactive explainer, never a wall of text).
3. **Play** (manipulate a live widget — sliders, waveforms, knobs).
4. **Ear check** (blind listening quiz).
5. **Do it in your DAW** (DAW-specific steps for the user's chosen DAW, auto-filtered).
6. **Studio Log** (record what you did; optional upload for AI feedback).
7. **Boss fight** (a real mini-project: "Record a double-tracked rhythm guitar and pan it").

---

# PART I — CURRICULUM

> Each module lists: **Learning objectives → Core content → Numbers to memorize → Common mistakes → Interactive ideas (→ see A4) → Real-world assignment.**

---

## M0. Orientation: the signal chain mental model

**Objectives:** Understand that *all* recording is a chain: **Source → Transducer → Preamp → Converter → Computer/DAW → Processing → Converter → Amp → Speaker → Ear.**

**Core content**
- **Source:** voice, guitar string, amp speaker cone. Quality ceiling starts here. ("Garbage in, garbage out." The #1 forum truism: *fix it at the source*.)
- **Transducer:** mic or pickup — converts acoustic/mechanical energy into electrical.
- **Preamp:** raises mic level (~ -60 to -40 dBu) to line level (+4 dBu pro / -10 dBV consumer).
- **ADC (analog-to-digital converter):** samples the voltage.
- **DAW:** records, edits, processes, mixes.
- **DAC:** back to analog → headphones/monitors.
- **Signal levels:** mic level < instrument level (Hi-Z) < line level < speaker level. Never plug speaker-level into anything else.
- **Gain vs volume:** gain = input amplification (affects noise & distortion); volume/fader = output level.
- **Signal flow inside the DAW:** input → track (insert FX top to bottom, pre/post fader) → sends → buses → master → output.

**Mistakes:** plugging guitar into a line input (thin, quiet); confusing gain with fader; thinking plugins can fix a bad source.

**Interactive idea:** *The Patchbay* — an animated cable-plugging puzzle. Drag cables from guitar → interface Hi-Z input; wrong connections produce funny sound/visual consequences (hum, thin tone, smoke puff for speaker-level mistakes).

**Assignment:** Draw (in-app) your own studio's signal chain.

---

## M1. The physics of sound

**Objectives:** frequency, amplitude, wavelength, phase, harmonics, timbre, envelopes, and how humans hear.

**Core content**
- **Sound = pressure waves** in air. Speed ≈ 343 m/s (at 20°C).
- **Frequency (Hz):** cycles per second → pitch. Human range ~20 Hz–20 kHz (upper limit drops with age).
- **Wavelength:** λ = v / f. 100 Hz ≈ 3.43 m; 1 kHz ≈ 34 cm; 10 kHz ≈ 3.4 cm. (Why bass is hard to treat in small rooms.)
- **Amplitude → loudness.** Measured in **decibels (dB)**, a logarithmic ratio.
  - +6 dB ≈ double the amplitude (voltage/pressure); +3 dB ≈ double the power; **+10 dB ≈ perceived "twice as loud."**
  - dB SPL (acoustic), dBu/dBV (analog), **dBFS** (digital, 0 = max, everything is negative), LUFS (perceived loudness).
- **Octaves:** doubling frequency = one octave. A4 = 440 Hz, A3 = 220, A5 = 880.
- **Harmonics/overtones:** a plucked string vibrates at fundamental + integer multiples. The **harmonic recipe = timbre.**
  - Even harmonics → "warm/musical" (tube character); odd harmonics → "edgy/hollow" (square wave, tape/transistor clipping).
- **Basic waveforms:** sine (pure), triangle (odd, soft), square (odd, hollow), saw (all harmonics, bright). → Foundation for synthesis.
- **Envelope (ADSR):** Attack, Decay, Sustain, Release — every sound has one; compressors & synths shape it.
- **Transients:** the initial spike (pick attack, drum hit). Huge in mixing.
- **Phase:** where in its cycle a wave is. Two identical waves 180° apart **cancel**. Critical for multi-mic recording (two mics on a guitar amp, DI + amp).
- **Comb filtering:** a signal + its delayed copy → notches. Happens with two mics at different distances, or a mic near a desk/wall reflection.
- **Psychoacoustics:**
  - **Fletcher-Munson / equal-loudness contours (ISO 226):** we hear mids (2–5 kHz) best; at low volume bass & treble seem to vanish → **mix at moderate levels (~75–85 dB SPL)** and check quiet.
  - **Masking:** louder sounds hide quieter sounds in the same frequency range → why EQ carving matters.
  - **Haas / precedence effect:** delays under ~30–40 ms fuse into one sound, perceived from the first arrival's direction → width tricks.
  - **Louder = "better" bias:** always level-match when comparing (A/B).
- **Hearing safety:** NIOSH: 85 dBA for 8 hrs; every +3 dB halves the safe time. Tinnitus is forever.

**Numbers to memorize:** 20 Hz–20 kHz, 440 Hz, 343 m/s, +6 dB = 2× amplitude, +10 dB ≈ 2× loudness.

**Interactive ideas:** oscillator playground with live oscilloscope + spectrum; "build a timbre" harmonic sliders (additive synth); phase-cancellation toy (two sine waves, drag phase knob → silence); equal-loudness demo; hearing range test (with disclaimer, low volume).

**Assignment:** Identify the fundamental of your low E string (82.41 Hz) on a spectrum analyzer.

---

## M2. Digital audio fundamentals

**Objectives:** sample rate, bit depth, Nyquist, aliasing, dither, latency, buffers, file formats.

**Core content**
- **Sampling:** measuring the waveform's voltage N times per second.
- **Sample rate:** 44.1 kHz (CD), 48 kHz (video/standard), 88.2/96 kHz (hi-res). **Nyquist theorem:** can capture up to half the sample rate. 44.1k → 22.05 kHz.
  - **Forum consensus:** 44.1 or 48 kHz is fine for nearly everything; 96k doubles CPU/disk with marginal benefit (some argue less aliasing in non-oversampled plugins). Pick one and stay consistent per project.
- **Aliasing:** frequencies above Nyquist fold back as inharmonic garbage. Plugins use **oversampling** to avoid it (saturation, distortion, amp sims).
- **Bit depth:** resolution of each sample → dynamic range. ~6 dB per bit.
  - 16-bit ≈ 96 dB; **24-bit ≈ 144 dB (theoretical; ~120 dB real-world converters)**; **32-bit float** ≈ effectively can't clip internally (≈1500 dB range).
  - **Record at 24-bit** (minimum). Many DAWs process in 32/64-bit float internally.
  - **32-bit float recording** (some newer interfaces/recorders) — can't clip at the converter... only on devices with dual-ADC designs; otherwise the analog stage can still clip.
- **Why 24-bit means you don't need to record hot:** with 144 dB range, recording peaks at -10 dBFS loses nothing meaningful. **Recording too hot is the #1 beginner mistake.**
- **Dither:** low-level noise added when *reducing* bit depth (24 → 16) to avoid truncation distortion. Do it **once, last**, at export.
- **Clipping:** exceeding 0 dBFS = hard, ugly digital distortion. Inside a float DAW, tracks can exceed 0 internally, but the **converters and exported fixed-point files cannot.**
- **Inter-sample peaks / true peak:** reconstructed analog waveform can exceed 0 dBFS between samples → use true-peak limiters (-1 dBTP).
- **Latency:**
  - **Buffer size** (samples): 32/64/128 = low latency, high CPU; 512/1024/2048 = high latency, safe for mixing.
  - Latency (ms) ≈ buffer / sample rate × 1000. 128 @ 48k ≈ 2.7 ms one-way (plus converter + driver overhead; round-trip often 5–12 ms).
  - **Rule:** low buffer while tracking, high buffer while mixing.
  - **Direct monitoring:** the interface sends input straight to headphones, zero latency (but you hear it dry/without plugins).
  - **Plugin delay compensation (PDC):** DAW delays other tracks to align plugins with lookahead. Lookahead plugins (linear-phase EQ, limiters) → avoid while tracking.
- **Drivers (Windows):** **ASIO** (use the interface manufacturer's ASIO driver!), WASAPI (exclusive mode decent), WDM/MME/DirectSound (high latency — avoid). **ASIO4ALL / FlexASIO** = generic wrappers for devices without native ASIO (better than nothing, worse than native). macOS: **Core Audio** (built-in, great).
- **File formats:** WAV/AIFF (uncompressed PCM), FLAC/ALAC (lossless compressed), MP3/AAC/Ogg/Opus (lossy). **Always record & mix in WAV.** Export MP3 only for previews.
- **Mono vs stereo:** a single mic is mono. Record voice and guitar amps as **mono tracks** (a common beginner mistake is recording a single mic onto a stereo track).
- **Normalize:** raise gain so the peak hits a target. Not the same as compression or loudness.

**Numbers:** 44.1/48 kHz, 24-bit, ~6 dB/bit, record peaks around **-12 to -6 dBFS**, average around **-18 dBFS**, buffer 64–128 tracking / 512–1024 mixing.

**Interactive ideas:** *Sample-rate stairstep visualizer* (drag sample rate down → see/hear aliasing); *bit-crusher* explainer (drop bits → hear noise floor rise); *latency simulator* (clap along with increasing delay; find your annoyance threshold); *clip detector game*.

**Assignment:** Measure your own round-trip latency (DAW loopback test or ping-test), document your buffer setting.

---

## M3. Building a home studio (hardware)

### 3.1 The minimum viable studio
1. Computer (already have)
2. **Audio interface** (2-in/2-out is enough for guitar + vocal)
3. **Microphone** + **XLR cable** + **mic stand** + **pop filter**
4. **Closed-back headphones** (for tracking)
5. DAW software (free options exist)
6. Instrument cable (1/4" TS) for guitar
— *Later:* studio monitors, acoustic treatment, open-back headphones, MIDI keyboard, second mic.

### 3.2 Audio interfaces
- **What it does:** preamps + ADC/DAC + headphone amp + low-latency driver.
- **Key specs:** number of inputs (mic/line combo XLR-TRS jacks), **Hi-Z/instrument input** (for DI guitar), **phantom power (+48V)**, preamp gain range (60 dB+ helpful for dynamic mics like SM7B), headphone output quality, **direct monitor** knob/switch, loopback (for streaming), USB-C, bundled software.
- **Popular models (beginner–mid):** Focusrite Scarlett Solo / 2i2 (4th gen), Universal Audio Volt 1/2/176 & Apollo Solo/Twin (Unison preamps + UAD DSP), Audient iD4/iD14 / EVO 4/8, MOTU M2/M4 (excellent metering & converters), PreSonus Studio 24c / Quantum ES, SSL 2 / SSL 2+ / SSL 12, Arturia MiniFuse 1/2/4, Behringer UMC202HD/204HD/404HD (budget), Steinberg UR22C, Native Instruments Komplete Audio 1/2/6, RME Babyface Pro FS (pro, legendary drivers), Apogee Duet/Boom.
- **Forum wisdom:** at this level, **driver stability and enough inputs matter more than preamp "color."** RME and MOTU are frequently praised for low-latency drivers on Windows.

### 3.3 Microphones
- **Dynamic** (moving coil): rugged, no phantom needed, less room pickup → **great for untreated rooms.** Shure SM57 (guitar amps, snare — industry staple), SM58 (live vocal), **SM7B** (broadcast/vocal; needs lots of gain → Cloudlifter/FetHead inline booster or a high-gain preamp), Electro-Voice RE20, Sennheiser MD 421 / e609 (amps), Shure MV7+ (USB/XLR hybrid), Rode PodMic.
- **Large-diaphragm condenser (LDC):** detailed, sensitive, needs 48V, picks up the room → vocals, acoustic guitar in a treated space. Audio-Technica AT2020/AT2035/AT4040, Rode NT1 (5th gen, 32-bit float USB+XLR), Rode NT1-A, Aston Origin/Spirit, Lewitt LCT 240/440 Pure, sE Electronics X1 S / sE2200, AKG C214/C414, Warm Audio WA-87 (U87-style), Neumann TLM 102/103, U87 Ai (pro reference).
- **Small-diaphragm condenser (SDC / "pencil"):** accurate transients → acoustic guitar, overheads. Rode M5 (pair), NT5, Line Audio CM4, AKG P170, Neumann KM184.
- **Ribbon:** smooth, dark, figure-8 → guitar amps, brass, room. Royer R-121, AEA R84, sE VR1, Beyerdynamic M160. ⚠️ Old ribbons can be damaged by phantom power or air blasts.
- **USB mics** (Blue Yeti, Rode NT-USB+, Shure MV7+, AT2020USB): zero-budget path; downsides — usually can't use two at once, no instrument input, generic drivers.
- **Polar patterns:** **cardioid** (front, rejects rear — default), supercardioid/hypercardioid (tighter, some rear lobe), **figure-8** (front & back, rejects sides — Blumlein, M/S), **omni** (all directions, no proximity effect, natural, more room).
- **Proximity effect:** bass boost when close to directional mics. Use it (radio voice) or avoid it (back off / HPF).
- **Key specs:** sensitivity, self-noise (dBA; < 15 dBA is quiet), max SPL, frequency response curve (presence peak ~5–10 kHz on many vocal mics).
- **Accessories:** pop filter (nylon/metal), shock mount, sturdy boom stand, reflection filter (the "half-moon" — **forum consensus: modest benefit; treating behind the singer often matters more**), XLR cables (balanced, avoid cheapest).

### 3.4 Headphones
- **Closed-back (tracking — no bleed into mic):** Audio-Technica ATH-M50x / M40x, Sony MDR-7506 / MDR-MV1(open), Beyerdynamic DT 770 Pro, AKG K371, Sennheiser HD 280 Pro / HD 25.
- **Open-back (mixing — more natural):** Sennheiser HD 600/650/660S2, Beyerdynamic DT 880/990 Pro / DT 900 Pro X, AKG K702, Sony MDR-MV1, Audio-Technica ATH-R70x.
- **Impedance:** high-ohm (250Ω) cans need more drive — check your interface's headphone amp.
- **Headphone correction:** Sonarworks SoundID Reference, Waves Nx/CLA Nx, Slate VSX (dedicated mix-room emulation headphones), dSONIQ Realphones, free AutoEQ-style profiles (e.g., via Equalizer APO on Windows — for listening, not DAW output routing).

### 3.5 Studio monitors
- Small rooms → 5"–7" woofers. Popular: Yamaha HS5/HS7/HS8, KRK Rokit (bass-forward), JBL 305P MkII / 306P, PreSonus Eris, Kali Audio LP-6 / IN-5 (praised for value), Adam T5V/T7V/A7V, Focal Alpha/Shape, Neumann KH 80/120 (pro), Genelec 8010/8020/8030 (pro), Eve Audio.
- **Setup:** equilateral triangle with your head, tweeters at ear height, away from walls (or flush & use boundary EQ), on stands/isolation pads, ~60–80 cm–1.5 m apart for nearfields.
- Subwoofer: usually skip in untreated small rooms.
- **Reference speakers:** a cheap Bluetooth speaker, car, earbuds, phone — the "translation" check.

### 3.6 Guitar-specific hardware
- **DI box** (for passive pickups into line inputs; most interfaces have Hi-Z so not needed).
- **Reamp box** (Radial ProRMP / Reamp JCR, Palmer Daccapo) — send recorded DI back out to a real amp.
- **Load box / attenuator** (Universal Audio OX, Two Notes Torpedo Captor X, Boss Waza Tube Amp Expander, Suhr Reactive Load) — record a tube amp silently.
- **Amp modelers / profilers (hardware):** Line 6 Helix/HX Stomp/POD Go, Fractal Axe-Fx III / FM3 / FM9, Neural DSP Quad Cortex / Nano Cortex, Kemper Profiler, Boss GX/Katana (USB out), Tonex Pedal/One.
- **Tuner** (always; intonation check before every session), fresh strings (a day or two before recording), set-up/intonation.

### 3.7 MIDI controllers
- Keyboards: Arturia KeyLab/MiniLab 3, Novation Launchkey (Ableton/FL integration), Akai MPK Mini, NI Kontrol S-series, M-Audio Oxygen/Keystation.
- Pads: Akai MPD/MPC, Novation Launchpad, Ableton Push 3, Maschine.
- MIDI drums / guitar-to-MIDI (Fishman TriplePlay, Roland GK, MIDI Guitar 3 by Jam Origin — software polyphonic guitar-to-MIDI!).

### 3.7b ⭐ The Phone & USB-Mic Path (primary track for our user)
**Recording with a phone**
- **Apps:** BandLab (iOS/Android, free multitrack + cloud sync to BandLab web; it's a real starter DAW), GarageBand (iOS), Voice Memos (iOS; turn on **lossless** in Settings), Dolby On (aggressive auto-processing, so turn effects off for raw takes), Android: Audio Evolution Mobile, n-Track Studio, RecForge II, ASR Voice Recorder (set to WAV).
- **Settings:** WAV/lossless, 44.1/48 kHz; **turn off auto-gain, noise reduction and "enhance"** wherever possible; airplane mode (stops notification beeps and RF buzz); Do Not Disturb.
- **Placement:** the phone's mic is usually on the bottom edge, so aim that edge at the source. Acoustic guitar: 20–30 cm from the 12th–14th fret. Amp: 30–60 cm back (phones distort close to loud amps). Vocals: 15–25 cm, slightly off-axis, with a sock or DIY pop filter.
- **Stability:** a cheap phone tripod with a clamp. Hand-holding adds handling noise.
- **Gain:** phones auto-limit, so do a loud test strum and check for distortion. Move back if it crunches.
- **Click and sync:** use the app's metronome through headphones (wired is better; Bluetooth adds 100–300 ms of latency, which is a real lesson moment). Clap once at the start of each take so separate takes are easy to line up later.
- **Moving files:** AirDrop, USB cable, Google Drive or BandLab cloud. Keep the WAV originals.
- **Phone add-ons later:** clip-on lavalier mics, plug-in phone mics (Shure MV88+, Zoom iQ7), and **phone guitar interfaces** (IK iRig 2 / iRig HD X, Line 6 Sonic Port VX) for DI electric guitar into phone amp sims (BandLab and GarageBand have built-in amp sims; also AmpliTube, Tonebridge, BIAS FX Mobile, and NAM-based mobile apps).

**Recording with a podcast-style USB mic**
- **Common models:** Samson Q2U, Audio-Technica ATR2100x, Shure MV7/MV7+/MV6, Rode PodMic USB, Fifine K688/AmpliGame, HyperX/Elgato/Blue Yeti (condensers), Rode NT-USB+.
- **Many are USB *and* XLR hybrids** (Q2U, ATR2100x, MV7+, PodMic USB). That means the mic carries over to a real audio interface later, so nothing is wasted.
- **Dynamic podcast mics are great in untreated rooms:** low room pickup. They're good for vocals and close-miking a guitar amp. They're weaker for sparkly acoustic guitar (dark and needs to be close), so lessons teach how to compensate.
- **Limits:** usually only **one USB mic at a time** (no stereo pair and no simultaneous mic + DI), no Hi-Z guitar input, and generic drivers. On Windows, use the manufacturer's ASIO driver if one exists, otherwise **ASIO4ALL/FlexASIO** or WASAPI exclusive mode. On Mac, Core Audio just works.
- **Built-in headphone jack** on many models (MV7+, Q2U, ATR2100x) gives **zero-latency direct monitoring**. Use it.
- **Distance:** dynamics like it close (3–10 cm for voice), with a foam windscreen. Proximity effect is strong, so teach backing off for a natural tone.
- **USB mic software:** many have companion apps (Shure MOTIV/Plus, Rode Central/Connect) with onboard processing. **Turn auto-level and processing off** for music.

**The electric guitar problem (no interface yet)**
- Options, best to worst: (1) mic an amp with the USB mic or phone; (2) amp/modeler with a **USB audio out** (Boss Katana, Fender Mustang LT/GTX, Positive Grid Spark, Line 6 Catalyst/POD Go, Tonex One, etc.), which acts as its own audio interface; (3) a phone guitar interface (iRig); (4) headphone-out → line-in (noisy, last resort).
- **Upgrade trigger:** once they want DI guitar + vocal, double-tracking with reamping, or amp sims/NAM on a PC, a 2-in interface (§3.2) is the single best purchase.

**Upgrade path (in-app "Level Up" quest):** Phone → USB mic → computer + DAW → 2-in interface (USB/XLR mic carries over) → SM57 for amps → closed headphones → basic treatment → monitors.

### 3.8 Budget builds (example)
| Tier | Interface | Mic(s) | Headphones | Extras | Approx |
|---|---|---|---|---|---|
| Zero | phone / USB mic | built-in | any earbuds | — | $0–100 |
| Starter | Scarlett 2i2 / MOTU M2 / Audient EVO 4 | SM57 + AT2020 | ATH-M40x / MDR-7506 | stand, pop filter, cables | $350–550 |
| Mid | Audient iD14 / UA Volt 276 / SSL 2+ | SM57, SM7B-class, LDC | DT770 + HD600 | monitors, 4–6 DIY panels | $1,200–2,000 |

**Interactive ideas:** *Build-a-Studio* drag-and-drop shopping simulator with budget slider and compatibility checks (e.g., "SM7B + low-gain interface = warning"); *Mic Locker* — hear the same vocal through modeled mic types; *polar pattern 3D visualizer* (rotate a singer around a mic); *proximity effect slider*.

---

## M4. Room acoustics & monitoring

- **Problem in small rooms:** standing waves/room modes (bass build-up & nulls), early reflections (comb filtering, smeared imaging), flutter echo (parallel walls), long RT60 in some bands.
- **Room modes:** axial mode frequency f = c / (2 × L). A 4 m room → ~43 Hz and multiples. Bass is lumpy; sitting position matters.
- **Rule of thumb:** sit ~38% of room length from the front wall; avoid dead center.
- **Treatment priorities (forum consensus):**
  1. **Bass traps** in corners (thick: 10–15+ cm mineral wool / rockwool / fiberglass, e.g., Rockwool Safe'n'Sound / Owens Corning 703 equivalents).
  2. **First reflection points** (side walls, ceiling cloud) — mirror trick.
  3. Rear wall absorption/diffusion.
  - **Foam egg-crate squares do almost nothing below ~500 Hz.** #1 forum myth.
- **For recording (not mixing):** you want a *dry* space around the mic — closet full of clothes, duvets on stands behind the singer, gobos. Kill reflections behind the vocalist (the mic's cardioid front faces the singer and hears the wall behind them).
- **Measurement:** **REW (Room EQ Wizard, free)** + measurement mic (miniDSP UMIK-1, Dayton EMM-6). Waterfall plots, frequency response, RT60.
- **Room correction software:** Sonarworks SoundID Reference, IK ARC 4, Dirac Live, Genelec GLM / Neumann MA 1 (with matching speakers). Correction **can't fix nulls/time-domain problems**, only frequency balance.
- **Monitoring levels:** calibrate to ~79–85 dB SPL (smaller rooms lower). Use an SPL meter app.
- **Headphone mixing pros/cons:** no room problems, but exaggerated stereo, no crossfeed, bass hard to judge, fatigue. Use crossfeed/room-sim plugins + check on speakers/cars.

**Interactive ideas:** *Room Simulator* — 2D top-down room; drag speakers/chair/panels, see a live ray-traced reflection diagram & a frequency response graph that changes; *mirror trick game* (find first reflection points); *comb filter demo* (mic near a desk).

---

## M5. Your PC as a studio

### M5.0 ⭐ Before You Buy a Computer (our user has none yet)
- **Laptop vs desktop:** a laptop is portable (gigs, couch writing) but has weaker cooling and fewer ports. A desktop is more power per dollar and quieter under load. **Fan noise matters**, since a loud computer bleeds into the mic.
- **Windows vs Mac:**
  - **Mac** (e.g., a base Apple Silicon Mac mini or MacBook Air): quiet, Core Audio means no driver headaches, **GarageBand is free and leads into Logic Pro ($199)**, which is excellent value. Downsides: RAM/storage upgrades are expensive at purchase and can't be added later, and a small number of Windows-only plugins won't run.
  - **Windows:** cheaper and upgradeable, with the widest software choice. Needs some setup (ASIO drivers, LatencyMon, power settings). Every major DAW except Logic runs on it.
  - **Chromebook / iPad:** iPad can be a capable studio (GarageBand, Logic Pro for iPad, Cubasis, BandLab, AUv3 plugins). Chromebooks are mostly limited to BandLab and other web DAWs.
- **Specs to look for (music-first):** modern 6–8+ core CPU (strong single-core speed); **16 GB RAM minimum, 32 GB if using big sample libraries**; **512 GB+ SSD** (1 TB comfortable; external SSD fine for samples); at least 2 USB ports (USB-C + USB-A, or plan for a quality hub); quiet cooling. A gaming GPU is **not** needed (integrated graphics are fine).
- **Budget guide (approx, new):** tight (~$500–700, a refurbished/used business desktop or base Mac mini); comfortable (~$800–1,200); pro-ish ($1,500+). Used/refurb machines are great value for audio.
- **Avoid:** 8 GB RAM, slow eMMC/HDD storage, bottom-tier laptops with aggressive thermal throttling, and machines whose USB audio is known to be unreliable (check forums for the specific model + "DPC latency").
- **App widget:** *PC Picker quiz* (budget, portability, OS preference, plans like big orchestral libraries or just guitar + vocals) outputs a spec checklist, a matching DAW shortlist, and a "what you can do on your phone until then" plan.

### Windows (likely platform)
- **Specs (2026 sane minimums):** modern 6–8+ core CPU (single-core speed matters for low-latency real-time), **16 GB RAM (32 GB if big sample libraries)**, **NVMe SSD** (separate drive for sample libraries is nice), USB ports directly on motherboard (not cheap hubs).
- **Optimization checklist (the classic forum checklist):**
  - Install the interface's **native ASIO driver**; select it in DAW audio settings.
  - Power plan: High/Ultimate Performance; disable USB selective suspend; disable CPU core parking if issues.
  - Disable Wi-Fi/Bluetooth if getting dropouts (some drivers cause DPC latency).
  - **LatencyMon** (Resplendence, free) to diagnose DPC latency spikes (GPU drivers, network, ACPI are frequent culprits).
  - Turn off Windows system sounds; set Windows default device to something other than your interface if conflicts arise (or keep it — some ASIO drivers are multi-client).
  - Exclude project & plugin folders from real-time antivirus scanning (carefully).
  - Keep Windows updates from rebooting during sessions; Game Mode usually harmless.
  - Sample rate mismatch between Windows and DAW → crackles/pitch issues on some devices.
  - Laptops: plug into power; some laptops throttle; disable "battery saver".
- **Folder hygiene:** `Music/Projects/<Song>/` with Audio, Bounces, Stems subfolders; one plugin folder: `C:\Program Files\Common Files\VST3` (standard for VST3); VST2 legacy folder chosen once; sample libraries on a second drive.
- **Backup:** 3-2-1 rule (3 copies, 2 media, 1 offsite). Cloud (Backblaze, Google Drive, Dropbox), and versioned project saves ("Song_v12_vocal-comp.rpp").

### macOS (for completeness)
- Core Audio, aggregate devices, Gatekeeper/quarantine issues with plugins, Apple Silicon native vs Rosetta plugins, AU validation.

### Linux (bonus)
- PipeWire/JACK, Ardour, Bitwig & REAPER native, yabridge for Windows VSTs.

**Interactive idea:** *System Doctor* — a checklist wizard with toggles that animates a "CPU meter" calming down; a mock LatencyMon readout explaining DPC.

---

## M6. Universal DAW concepts

> Berklee's insight: all DAWs share the same core tools. Learn the concept once, then map it to your DAW. The app has a **"DAW Lens"** toggle that rewrites every instruction for the selected DAW.

### 6.1 Core views
- **Arrange / timeline / playlist view** (tracks horizontally across time)
- **Mixer / console view** (channel strips: input, inserts, sends, pan, fader, meter, mute/solo, record-arm, output routing)
- **Editor:** audio editor (waveform), MIDI editor (piano roll), drum editor, score editor
- **Browser:** files, plugins, samples, presets
- **Transport:** play, stop, record, loop/cycle, metronome/click, count-in, punch in/out, tempo, time signature
- **Session/clip view** (Ableton, Bitwig, also FL patterns/Studio Pro scratch pads/Logic Live Loops): non-linear loop launching

### 6.2 Track types
- **Audio track** (mono/stereo), **MIDI/instrument track**, **bus/group/aux track**, **FX return**, **folder track**, **VCA fader**, **master track**, **automation lanes**, **tempo/marker/chord tracks**.

### 6.3 Project setup
- Sample rate / bit depth, tempo (BPM) & time signature, **click track**, count-in, input/output mapping, **template** creation (save a "Guitar+Vocal Tracking" template!).
- Grid & snap: bars/beats vs timecode vs samples; snap on/off; relative snap.

### 6.4 Recording workflows
- **Arm** track → select input → set gain at the interface (NOT fader) → monitor (input monitoring vs direct monitoring) → record.
- **Takes / lanes / loop recording:** record multiple passes over a section → comp.
- **Punch in/out** (manual or auto with pre-roll).
- **Pre-roll, post-roll, count-in.**
- **Retrospective record / capture MIDI** (Ableton Capture, Logic, Cubase, Studio Pro) — "the DAW remembered what you played."
- **Overdubbing** & building layers.

### 6.5 Editing tools
- Select, split/cut, trim, move, **fades & crossfades** (always fade edits to avoid clicks), slip edit (move audio inside a clip), **nudge**, duplicate/loop, consolidate/glue/bounce-in-place, ripple edit, time-stretch, **reverse**, **normalize**, clip gain/item volume.
- **Zero crossings**, **non-destructive editing** (original files untouched), **undo history**.
- Markers & regions (Verse, Chorus…), arrangement track for moving whole sections.

### 6.6 Mixing infrastructure
- **Inserts** (serial: EQ → comp → etc.; order matters), **sends** (parallel: reverb/delay buses), **pre vs post-fader sends**, **buses/groups** (drum bus, guitar bus, vocal bus), **sidechain inputs**, **routing matrix**, **phase/polarity invert**, **mono/width**, **pan law** (-3 dB, -4.5, -6), **metering** (peak, RMS, LUFS, correlation).
- **Automation:** modes — Read, Write, Touch, Latch, Trim; draw vs record; automation of volume, pan, sends, plugin parameters.
- **Freeze/render/bounce in place** (save CPU), **export/render**: full mix, stems, multitracks, sample rate/bit depth, dither, normalize options, tail length.

### 6.7 Essential universal shortcuts mindset
- Learn: play/stop, record, split, undo, zoom horizontal/vertical, loop selection, solo/mute, duplicate, save. **Customize** shortcuts; many DAWs support **macros/actions**.

**Interactive ideas:** *DAW Anatomy* — an explorable fake DAW UI where each region glows and explains itself (with a skin per DAW style). *Mixer routing puzzle* — route a vocal to a reverb send; drum tracks to a bus. *Automation drawing game* — match a target curve.

---

## M7. Recording guitar

### 7.1 Prep
- New-ish strings (played in a day), intonation/setup, **tune before every take** (and between takes), quiet pickup noise (single coils hum — rotate away from monitors/PCs), mute unused strings, comfortable chair/strap, pick choice.

### 7.2 Electric guitar — four methods
1. **DI + amp sim (most common at home):** guitar → interface Hi-Z input → DAW → amp-sim plugin.
   - Set gain so hardest strum peaks ~-12 to -6 dBFS. Buffer 64–128 to play comfortably.
   - Always **record the DI clean** (sim on monitoring), so you can change tone later → "reamping in the box."
   - **Amp sims:** Neural DSP Archetype series (Gojira, Plini, Nolly, Petrucci, Cory Wong, Tim Henson, Rabea...), **Neural Amp Modeler (NAM — free, open-source, capture-based; tons of free captures on ToneHunt)**, IK AmpliTube 5 / TONEX (free versions available), NI Guitar Rig 7 (free Player version), Line 6 Helix Native, Positive Grid BIAS FX 2 / BIAS X, Kuassa, Softube, Mercuriall, ML Sound Lab, STL Tones, TSE X50/R47 & LePou (classic free), Ignite Amps (free), Shift Line, Amplitube's Fender/Mesa collections, Joey Sturgis Tones.
   - **Impulse responses (IRs)** = cabinet + mic sim. IR loaders: built-in or free ones (e.g., Two Notes Wall of Sound, Ignite NadIR, LePou LeCab2, ML Sound Lab Amped Roots has built-in). IR sources: OwnHammer, York Audio, Celestion, ML Sound Lab, free packs. **Cab sim is 80% of the tone.**
   - Pre-amp boost trick: Tube Screamer-style overdrive (low gain, high level, tight bass) before high-gain amp → tighter metal tone.
   - **Fizz control:** low-pass ~7–10 kHz; high-pass ~80–100 Hz.
2. **Mic a real amp:** SM57 classic. Positions: **center of the dust cap = bright/aggressive; edge of cone = darker/warmer; off-axis angle = softer highs; 1–3 cm from grille = tight & bassy (proximity); farther = more room.**
   - Two-mic (SM57 + ribbon/MD421): check **phase** — flip polarity, nudge, or use a phase-alignment plugin (e.g., Sound Radix Auto-Align, free alternatives exist).
   - Simultaneously record a **DI** via a DI box with thru for later reamping.
3. **Hardware modeler/profiler via USB/line out** (Helix, QC, Kemper, Axe-Fx, Tonex): often multi-channel USB (wet + DI).
4. **Load box + real tube amp** + IRs: real amp feel, silent.

### 7.3 Arrangement/recording techniques for guitar
- **Double-tracking:** record the rhythm part **twice** (not copy/paste — copies just make it louder & mono-ish), pan hard L/R → massive width. **Quad-tracking** for metal (2 per side, maybe different amps/guitars).
- Different voicings/capo positions per double (e.g., open chords L, capo 7 triads R).
- **Tightness:** for metal, edit/quantize rhythm DI tracks to the grid; mute ring-outs.
- Leads: center or slightly off, more delay/reverb; doubles optional.
- **Gain is less than you think:** recorded high gain sounds smaller & fuzzier in a mix — back off gain 20–30%.
- Clean tones: compression + chorus; ambient: reverb/delay (Valhalla, Strymon BigSky plugin).
- **Bass guitar:** DI + amp sim blended (Darkglass, Ampeg SVT sims, Parallax-style multiband split: clean low end + distorted mids/highs).

### 7.4 Acoustic guitar
- **Mic placement:**
  - Single SDC/LDC ~15–30 cm from **where the neck meets the body (12th–14th fret)**, angled slightly toward the soundhole. **Never point directly at the soundhole** (boomy).
  - **Stereo XY** (two SDCs, capsules coincident, 90°) — mono-compatible.
  - **Spaced pair** (12th fret + behind bridge/lower bout) — wider, check phase.
  - **Over-the-shoulder** mic — hears what the player hears.
  - **Mid/Side (M/S)** — cardioid + figure-8, adjustable width in mix.
- Piezo/DI pickup: thin & quacky alone; blend with a mic or use an IR/acoustic imager (e.g., ToneDexter-style IRs).
- Watch for: pick noise, string squeaks (can de-ess-ish), breathing, chair creaks, clothing noise.

### 7.5 Common guitar recording mistakes
- Recording too hot / clipping DI; out of tune; old strings; too much gain; copy-pasted "doubles"; no high/low-pass; recording amp sim baked in without DI; boomy soundhole mic; latency making the player late.

**Interactive ideas:** *Amp Mic Placer* — drag an SM57 across a speaker cone image and hear tone morph (pre-rendered IR grid or a filter model); *Double-tracking demo* — toggle "real double" vs "copy-paste" vs "single" and hear width; *Gain staging the amp* — gain knob vs perceived "bigness" in a full mix context; *Acoustic placement map*.

---

## M8. Recording vocals

### 8.1 Space & setup
- Treat **behind the singer** and around; closet/duvet booth; avoid small hard boxy rooms; turn off HVAC/fridge/fans; phone off.
- Mic at mouth or slightly above (angled down) — reduces plosives & nasal tone.
- **Pop filter** 5–10 cm in front of the mic. Singer ~10–20 cm from mic (a hand-width or two). Closer = more bass/intimacy (proximity); farther = more room, more natural.
- **Consistent distance** = consistent tone (mark the spot; use a pop filter as distance guide).
- Dynamic mic (SM7B/SM58) in untreated rooms; condenser in treated rooms.
- **Headphone mix:** the singer needs to hear themselves well with **a bit of reverb** (via low-latency send or interface DSP) — big performance improvement. Some singers like one ear off. Click track level comfortable. **Closed-back** to avoid click/track bleed.
- Gain: loudest passages peaking around **-10 to -6 dBFS**. Leave headroom for belting. Consider recording a "safety" lower-gain take.
- Track mono, 24-bit. Typically no compression on the way in at home (unless you know what you're doing with hardware).

### 8.2 Performance & production
- **Warm up** (lip trills, sirens, humming); hydrate (room-temp water), avoid dairy/caffeine-heavy right before (common advice), rest voice.
- Lyrics printed or on screen; mark breaths.
- Record **3–6+ full takes**, then **comp** the best phrases. Or line-by-line punch-ins for difficult parts.
- **Emotion > perfection.** Producers' rule: the take with feeling wins over the technically perfect one.
- **Vocal layers:** lead, **double** (tight double, panned center or slightly off/low), **harmonies** (3rds, 5ths, octaves), **ad-libs**, **stacks** (choruses: 4–8 layers, panned spread), **whisper doubles**, **throws** (one word sent to big delay/reverb).
- **Vocal producer tips:** ask for specific delivery ("smile on this line", "more breath", "attack the consonant"); record a "scratch" vocal early for arrangement.
- **Mic technique:** back off on loud notes, lean in on quiet ones ("riding the mic"); turn head slightly on plosive-heavy words.

### 8.3 Common vocal recording mistakes
- Reflective room; too much distance variation; clipped belts; no pop filter; laptop fan noise; singer can't hear themselves → pitch issues; recording with a de-esser/tune printed; too few takes.

**Interactive ideas:** *Vocal booth builder* — place blankets/panels; hear the room reflections on a demo vocal reduce; *Distance slider* (5 cm ↔ 60 cm with proximity + room changes); *Plosive popper* — see a "P" waveform spike and fix it with pop filter/angle; *Comping game* — 4 takes of a phrase, pick the best syllables, crossfade.

---

## M9. Editing

- **Comping:** select best parts of multiple takes; DAWs have dedicated comping (Logic Quick Swipe, Cubase lanes, Studio Pro layers, REAPER take lanes/fixed lanes, Pro Tools playlists, Ableton Live 11+ take lanes, FL Studio takes playlists).
- **Crossfades** at every edit point; equal-power vs equal-gain fades.
- **Timing correction:**
  - Manual: slice at transients, nudge.
  - Tools: Pro Tools Elastic Audio, Logic Flex Time, Cubase AudioWarp/VariAudio/Hitpoints, Ableton Warp, REAPER stretch markers / dynamic split, Studio Pro Audio Bend, FL Edison/Newtone.
  - **Quantize strength** < 100% for natural feel; **don't over-tighten** organic genres.
- **Pitch correction:**
  - **Melodyne** (Celemony; Essential/Assistant/Editor/Studio; ARA integration in many DAWs) — note-by-note editing, the standard for transparent tuning.
  - **Auto-Tune** (Antares; Pro, Artist, Access, EFX+) — real-time; "retune speed" 0 = robotic T-Pain effect.
  - Built-in: Logic Flex Pitch, Cubase VariAudio, Studio Pro (Melodyne Essential bundled historically), FL Newtone & Pitcher, REAPER ReaTune.
  - Free: **MAutoPitch (Melda)**, **Graillon 3 free (Auburn Sounds)**, GSnap (legacy).
  - Ethics/aesthetics: transparent vs stylistic; tune in context (not soloed); preserve vibrato & scoops.
- **Noise & cleanup:**
  - Strip silence / gate between phrases; remove headphone bleed, chair squeaks, mouth clicks.
  - **Breaths:** don't delete all; turn down 6–12 dB; delete unnatural ones.
  - **iZotope RX** (Elements/Standard/Advanced): De-noise, De-click, Mouth De-click, De-hum, Spectral Repair, Dialogue Isolate. Free/cheap: REAPER ReaFIR noise profile, Audacity Noise Reduction, Acon Digital DeVerberate (paid), Supertone Clear, Accentize, Bertom Denoiser (free-ish), Krisp-style ML.
  - **Spectral editing** (RX, SpectraLayers, Acon Acoustica) — paint out a cough.
- **Drum editing:** sample replacement/augmentation (Slate Trigger 2, Steven Slate, free: Drumagog legacy, REAPER/RS5k scripts, Logic Drum Replacer, Studio Pro Melodyne-to-MIDI tricks), phase alignment of multi-mic kits.
- **Gain/clip-gain edits** before compression (tame loud syllables manually — pros do this a lot).

**Interactive ideas:** *Crossfade clinic* (hear a click, apply fade, click gone); *Timing trainer* (drag transients to the grid with live audio); *Pitch Lab* (piano-roll-like blobs à la Melodyne on a synthetic vocal; drag to correct; retune speed slider for Auto-Tune effect — synthesize via a formant-preserving pitch shift, or pre-rendered stems); *Spectral Detective* (find & erase a hidden phone ring in a spectrogram).

---

## M10. MIDI, virtual instruments, drums & composition

### 10.1 MIDI basics
- **MIDI = instructions, not audio.** Notes (note on/off), **velocity** (0–127), **pitch bend**, **CC** messages (CC1 mod wheel, CC7 volume, CC10 pan, CC11 expression, CC64 sustain), program change, aftertouch, **MPE** (MIDI Polyphonic Expression), **MIDI 2.0** (higher resolution, property exchange; gradually rolling out in OSes/DAWs).
- **PPQ/ticks**, MIDI channels (16), General MIDI drum map (C1/36 kick, D1/38 snare, F#1/42 closed hat, A#1/46 open hat, C#2/49 crash, D#2/51 ride…).
- **Piano roll** editing: draw, velocity editing, quantize, swing/groove templates, humanize, legato, note length, scale highlighting/folding, chord tools, arpeggiators.
- **Standard MIDI File** (.mid) Type 0 (single track) vs Type 1 (multi-track). Drag & drop between DAWs.

### 10.2 Virtual instruments
- **Samplers vs synths.** ROMplers, multisamples, round robins, velocity layers, articulations & **keyswitches** (orchestral libs).
- **Kontakt** (NI) = sample-player standard; **Decent Sampler** (free), **Spitfire LABS** (free), Sitala (free drum sampler), TX16Wx (free sampler), Ableton Simpler/Sampler, FL FPC/DirectWave/Slicex, Logic Sampler/Quick Sampler, Studio Pro SampleOne/Impact.
- **Synthesis types:** subtractive (osc → filter → amp, envelopes, LFOs), FM (Dexed/DX7, FM8, Operator), wavetable (**Serum 2, Vital (free tier), Surge XT (free, open source)**, Pigments, Wavetable), additive, granular, physical modeling, sample-based.
- **Synth anatomy lesson:** oscillators, mixer, filter (LP/HP/BP, cutoff, resonance, drive, keytracking), envelopes (amp, filter), LFO (rate, depth, sync), modulation matrix, unison/detune, glide/portamento, voices.

### 10.3 Drums for guitarists/singer-songwriters
- **Drum VSTs:** Toontrack **EZdrummer 3** / **Superior Drummer 3** (genre MIDI libraries + "Bandmate" groove finder), XLN **Addictive Drums 2**, Steven Slate Drums 5.5 (free version), GetGood Drums, **MT Power Drum Kit 2 (free)**, Logic Drummer (Mac), Studio Pro Impact/patterns, Ableton Drum Racks, FL FPC.
- **Programming realistic drums:** vary velocities (hats especially), ghost notes on snare, don't hit crash + ride + hats simultaneously (drummer has 2 hands, 2 feet!), fills leading into sections, humanize slightly, use groove MIDI libraries.
- **Genre grooves to teach:** rock backbeat (kick 1 & 3, snare 2 & 4), four-on-the-floor, half-time, boom bap (swing), trap (hi-hat rolls 1/16–1/32 triplets, 808 slides), reggaeton dembow, drum'n'bass two-step, shuffle/12/8, punk, metal blast beats & double kick.

### 10.4 Bass & keys basics for non-keyboardists
- Root notes on downbeats; follow kick; octaves; approach notes.
- Pads & keys voicings: triads, inversions, spread voicings, sus chords.

**Interactive ideas:** *Step Sequencer* (16-step drum grid with genre presets & a "humanize" slider); *Piano Roll Playground* (with scale lock); *Synth Builder* — modular-ish synth assembled block by block with animated signal flow (the absolute crowd-pleaser); *Velocity painter*; *MIDI CC "draw the expression" exercise*; *Drummer limbs checker* (flags impossible patterns).

---

## M11. Music theory & songwriting for producers

- **Notes, intervals, the chromatic scale;** half/whole steps; the guitar fretboard map.
- **Major scale** (W W H W W W H), **natural minor**, **pentatonic/blues** (guitarists' home), modes (Dorian, Mixolydian, Phrygian, Lydian — "mood palette"), harmonic minor.
- **Keys & the circle of fifths**; relative minor/major.
- **Chords:** triads (major, minor, dim, aug), 7ths (maj7, dom7, min7, m7b5), sus2/sus4, add9, power chords (5ths); **diatonic chords in a key** (I ii iii IV V vi vii°); Roman numeral analysis.
- **Progressions to know:** I–V–vi–IV ("Axis"), vi–IV–I–V, I–IV–V (blues/rock), ii–V–I (jazz), i–VI–III–VII (minor pop/epic), i–iv–v, 12-bar blues, Andalusian cadence (i–VII–VI–V), borrowed chords (bVII, iv in major), secondary dominants.
- **Rhythm:** time signatures, subdivision, syncopation, swing, triplets, polyrhythm, tempo ranges by genre (ballad 60–80, pop 100–128, house 120–128, hip-hop 80–100 / trap 130–150 halftime, DnB 170–175).
- **Melody:** contour, range, stepwise vs leaps, motifs, repetition & variation, call/response, rhythm of lyrics (prosody).
- **Song structure:** intro, verse, pre-chorus, chorus, post-chorus, bridge, outro; ABABCB; hook placement; 8/16-bar sections.
- **Songwriting craft:** title-first writing, object writing (Pat Pattison, Berklee), rhyme schemes (perfect/slant), "show don't tell," tension → release.
- **Capo & transposition** for vocal range; **finding the singer's best key**.

**Interactive ideas:** *Chord Wheel* (circle of fifths spinner that plays diatonic chords); *Progression Builder* (drag Roman-numeral blocks, hear on piano/guitar; export MIDI); *Fretboard Visualizer* (scales/modes overlaid); *Song Structure Lego* (blocks on a timeline with energy curve).

---

## M12. Arrangement

- **Energy curve:** sections should build/drop; plot "intensity" over time.
- **Frequency real estate:** each instrument owns a range (bass low, guitars mids, vocal presence, hats/air high).
- **Rhythmic real estate:** not everyone plays on every beat.
- **Contrast tools:** add/remove layers, change drum pattern, half-time, filter sweeps, breakdowns, key change ("truck driver modulation"), stop-time, tension risers/impacts, reverse cymbals, ear candy every 4–8 bars.
- **The "rule of 3–5 elements"** at any moment (lead vocal + 2–4 supporting parts) to avoid clutter.
- **Reference-track arranging:** drag a pro song into the DAW, mark its sections, copy the arrangement map.
- **Ear candy/production details:** vocal chops, delay throws, risers, filtered intros, tape stops, automation moves.

**Interactive ideas:** *Arrangement Lab* — a 12-stem song where users mute/unmute stems per section to build an energy curve, then compare with the "pro" arrangement; *Clutter meter*.

---

## M13. Mixing

> The biggest module. MIT's 21M.380 order: dynamics & compression → mixing strategies → automation. We expand massively.

### 13.1 Mindset & prep
- **Goal:** serve the song and emotion; translate across systems; balance.
- **Session prep:** organize & color tracks, name everything, group/bus, remove silence/noise, check phase, gain-stage, consolidate edits, set up reverb/delay returns, load **reference tracks** (level-matched!).
- **Gain staging:** set clip gain/trim so tracks average around **-18 dBFS RMS / peaks ~-10 dBFS** — the level many analog-modeled plugins are calibrated for (0 VU ≈ -18 dBFS convention). Leave **master bus peaks around -6 dBFS** before mastering.
- **Static mix first:** faders + pan only gets you 70–80% of the way. (Classic advice: you should be able to make a decent mix with just faders and pan.)
- **Monitor quiet,** take breaks every 45–60 min (ear fatigue), check in **mono**, check on multiple systems.

### 13.2 Balance & panning
- Start with the most important element (vocal or drums), build around it.
- **Panning conventions:** kick, snare, bass, lead vocal center; doubled guitars hard L/R; overheads/drum toms per drummer or audience perspective; keys/pads wide; percussion spread; **LCR panning** philosophy (Left, Center, Right only) for punchy mixes.
- **Depth:** front/back via volume, high-frequency content, reverb/pre-delay, transients.
- Mono compatibility; **correlation meter** (+1 good, near 0 wide, negative = phase trouble).

### 13.3 EQ
- **Types:** high-pass/low-pass filters (slopes 6/12/18/24/48 dB/oct), low/high shelf, **bell/peak** (frequency, gain, **Q** = bandwidth), notch, tilt; **dynamic EQ**; **linear-phase vs minimum-phase**; mid/side EQ; analog-modeled (Pultec, API 550, Neve 1073, SSL) vs surgical (FabFilter Pro-Q).
- **Subtractive first:** cut problem resonances narrow, boost wide and gently.
- **Sweep technique:** boost narrow, sweep to find nasty resonance, cut. (Caution: don't over-do; ear tricks you.)
- **EQ in context**, not solo.
- **Frequency map (approximate):**
  | Range | Name | Character | Typical moves |
  |---|---|---|---|
  | 20–60 Hz | Sub | felt, rumble | HPF most non-bass tracks; kick/808 live here |
  | 60–250 Hz | Bass | warmth, fullness, boom | kick punch ~60–100, bass body ~80–120 |
  | 200–500 Hz | Low mids | **mud**, boxiness | cut on guitars/vocals/drums to clean |
  | 500 Hz–2 kHz | Mids | body, honk, nasal (~800 Hz–1.5k) | guitar character, snare body ~200 & crack ~1–2k |
  | 2–5 kHz | Upper mids / presence | intelligibility, bite, harshness | vocal presence 3–5k, guitar bite 2–4k, ear's most sensitive |
  | 5–10 kHz | Brilliance | sibilance (5–9k), clarity, cymbal sizzle | de-ess, guitar fizz LPF ~8–10k |
  | 10–20 kHz | Air | sheen, breath | gentle shelf on vocals, overheads |
- **Instrument EQ cheat sheet (starting points, not rules):**
  - **Vocals:** HPF 70–120 Hz; cut 200–400 if muddy/boxy; ~800 Hz–1.2k nasal; +2–3 dB around 3–5 kHz presence; air shelf 10–12 kHz+; de-ess 5–9 kHz.
  - **Electric guitar (distorted):** HPF 80–120; cut 200–400 mud; careful with 2–5k harsh; LPF 8–12k fizz; notch resonances.
  - **Acoustic guitar:** HPF 80–120 (higher in dense mix); cut boom ~100–250; sparkle 5–10k; cut pick harsh ~2–4k if needed.
  - **Bass:** fundamentals 40–100; growl 700 Hz–1.5k; pick/string 2–4k; HPF ~30–40.
  - **Kick:** sub 50–60; punch 80–100; box cut 300–500; click/beater 2–5k.
  - **Snare:** body 150–250; box 400–800 cut; crack 1–3k; snap/air 5–10k.
- **Masking & carving:** e.g., cut guitars at vocal presence slightly; kick vs bass (who owns 60 Hz vs 100 Hz?); **dynamic EQ/sidechain EQ** (Trackspacer, Pro-Q 4 dynamic sidechain, Soothe-style tools).

### 13.4 Compression & dynamics
- **What it does:** reduces dynamic range; above **threshold**, reduces by **ratio**.
- **Parameters:** threshold, ratio (2:1 gentle, 4:1 vocal, 8–10:1 heavy, 20:1+ ≈ limiting), **attack** (fast = clamps transients; slow = lets punch through), **release** (fast = more density/pumping; slow = smoother; auto release), **knee** (soft/hard), **makeup gain**, **mix (parallel)**, sidechain HPF, lookahead, detection (peak vs RMS).
- **Gain reduction meter** — watch it; a typical vocal sees 3–6 dB.
- **Compressor archetypes (and their classic plugin emulations):**
  - **VCA** (SSL G Bus, dbx 160, API 2500) — clean, punchy, bus glue.
  - **FET** (UREI/UA **1176**) — fast, aggressive, colorful; vocals, drums, "all buttons in" mode.
  - **Optical** (Teletronix **LA-2A**, LA-3A) — smooth, program-dependent; vocals, bass.
  - **Variable-mu/tube** (Fairchild 660/670, Manley Vari-Mu) — warm, glue, mastering.
  - **Digital/transparent** (FabFilter Pro-C 3, TDR Kotelnikov).
- **Techniques:**
  - **Serial compression** (two gentle comps: 1176 fast catching peaks → LA-2A leveling).
  - **Parallel ("New York") compression** on drums: smash a copy, blend underneath.
  - **Sidechain compression** (kick ducks bass; EDM pumping; vocal ducks reverb or guitars).
  - **Bus compression / glue** (2–4 dB on drum bus or mix bus, slow attack ~10–30 ms, auto release).
  - **Upward compression** (raising quiet parts; OTT-style "multiband up/down").
- **Other dynamics:** **limiter**, **expander/gate** (remove bleed/noise), **de-esser** (frequency-specific compressor for "s/sh"), **transient shaper** (attack/sustain), **multiband compressor**, **dynamic EQ**, **clipper** (soft/hard clipping for loudness on drums/master).
- **Vocal leveling stack:** clip-gain edits → volume automation/vocal rider (Waves Vocal Rider, free alternatives) → compressor(s).
- **Starting settings (vocals):** 3:1–4:1, attack 5–30 ms, release 40–150 ms / auto, 3–6 dB GR.

### 13.5 Saturation, distortion & "color"
- Tape, tube, transformer, console emulation; harmonic excitement for presence and perceived loudness; parallel distortion on bass/vocals for small-speaker translation.
- Free: Softube Saturation Knob, Klanghelm IVGI, Airwindows (hundreds, open source: ToTape, Console, Density), Analog Obsession, Kilohearts Essentials, Variety of Sound (legacy). Paid: Soundtoys Decapitator/Radiator, FabFilter Saturn 2, UAD Studer A800/Ampex ATR-102, Kazrog/Black Rooster, Plugin Alliance (Brainworx), Waves J37/Kramer tape, Slate VTM, Baby Audio TAIP/Spaced Out.

### 13.6 Reverb
- **Types:** room, hall, chamber, plate (vocals/snare classic), spring (guitar/surf), **convolution** (real spaces via IR), **algorithmic**, shimmer, gated (80s snare), non-linear.
- **Parameters:** pre-delay (separates dry sound from reverb; tempo-sync like 1/64 or 20–60 ms), decay/RT60, size, damping, diffusion, early reflections vs tail, mix, EQ (HPF the reverb 200–500 Hz, LPF 6–10 kHz to keep clean).
- **Use sends/returns**, 100% wet on the return. 2–3 shared reverbs (short room for glue, plate for vocals, long hall for depth) unify the "space."
- **Ducked reverb** (sidechain to the dry vocal) keeps clarity.
- Free: **Valhalla Supermassive**, Valhalla Space Modulator (free), TAL-Reverb-4, OrilRiver, Dragonfly Reverb (open source), Lexicon-style free ones. Paid: Valhalla VintageVerb/Room/Plate, FabFilter Pro-R 2, Liquidsonics Seventh Heaven, Altiverb, Arturia Rev Plate/Intensity, UAD EMT 140/Lexicon 224, Baby Audio Crystalline, Waves Abbey Road Reverb Plates.

### 13.7 Delay
- Slapback (80–150 ms, rockabilly vocals/guitar), **tempo-synced** (1/4, 1/8 dotted (The Edge!), 1/8 triplet), ping-pong, tape delay (wow/flutter, saturation), filtered delays, **throws** (automate send on last word), **Haas** micro-delays for width (careful with mono).
- Delay time formula: **ms per quarter note = 60,000 / BPM.** At 120 BPM: 1/4 = 500 ms, 1/8 = 250 ms, dotted 1/8 = 375 ms.
- Free: Valhalla Freq Echo, TAL-Dub-X, Kilohearts Delay, Airwindows. Paid: Soundtoys EchoBoy (industry staple), FabFilter Timeless 3, UAD Galaxy Tape Echo, Arturia Delay Tape-201, Waves H-Delay.

### 13.8 Modulation & creative effects
- Chorus, flanger, phaser, tremolo, vibrato, rotary, ring mod, bitcrusher, filter sweeps, auto-pan, pitch shift/harmonizer (vocal widening: ±5–15 cents L/R micro-pitch — Eventide MicroPitch, Soundtoys MicroShift, free alternatives), vocoder, formant shifting, stutter/glitch (Gross Beat, Effectrix), granular (Portal), reverse reverb.

### 13.9 Stereo image & width
- M/S processing, stereo wideners (use sparingly), **keep low end mono** (below ~100–150 Hz), check mono, avoid phase-y wideners on bass/kick.

### 13.10 Automation
- Volume rides (the most important mix tool for vocals), mute automation for cleanup, send throws, filter sweeps, plugin bypass, panning moves, master fades. "A mix is a performance."

### 13.11 Mixing workflows & chains
- **Typical vocal chain (example, order debated):** cleanup (RX) → pitch correction → subtractive EQ (HPF/mud) → compressor 1 (FET, fast peaks) → compressor 2 (opto, leveling) → de-esser → tonal EQ (presence/air) → saturation → sends: plate reverb, 1/4 or 1/8 delay, (optional) doubler.
- **Electric rhythm guitar bus:** HPF/LPF, resonance cuts (dynamic EQ), slight bus comp, maybe multiband on low mids for palm mutes.
- **Acoustic guitar:** HPF, cut boom, compressor (opto, gentle), presence/air, short room/plate.
- **Drum bus:** glue comp (2:1, 30 ms attack, auto release), parallel smash, saturation, EQ.
- **Mix bus:** (optional) gentle glue comp 1–2 dB GR, subtle EQ/tape. "Mix into" a bus compressor vs add at the end — debated; teach both.
- **Top-down mixing** (start with master/bus processing, then fix details) vs **bottom-up** (track by track). Popular modern approach (e.g., promoted by many YouTube educators) is a hybrid.
- **Reference tracks** (A/B level-matched: ADPTR Metric AB, Mastering The Mix REFERENCE, Melda MCompare free-ish, or just a muted track).
- **Translation checks:** mono, laptop speakers, phone, car, earbuds, Bluetooth speaker; quiet & loud.
- **Mix-revision discipline:** write notes, fix in batches, version your mix bounces (Mix_v1, v2...).
- **Common mixing mistakes:** too much reverb; over-compressing; boosting everything; mixing too loud; soloing too much; not level-matching A/Bs; low-end mud (no HPF); harsh 2–5k; vocals too loud or buried; plugin hoarding / preset-surfing; "mixing" bad arrangement problems; ignoring mono.

### 13.12 Metering
- **Peak** (sample peak / true peak), **RMS**, **LUFS** (momentary, short-term, integrated, loudness range LRA), **VU**, **K-System** (Bob Katz), **spectrum analyzer** (Voxengo SPAN free; tilt 4.5 dB/oct to visualize "pink" balance), **correlation/goniometer/vectorscope**, **phase meters**, **crest factor/PLR** (peak-to-loudness ratio).

**Interactive ideas (A4 has full specs):** *Fader Balance Game* (multitrack — match the pro mix by ear, scored by spectral/LUFS distance); *EQ Hunter* (find the boosted frequency; a staple of ear-training apps); *Compressor Visualizer* (live transfer curve, gain reduction trace over waveform); *Reverb Space Explorer* (3D space morphing); *Delay BPM calculator & tap tempo*; *Mud Detector*; *Mono Check toggle*; *Vocal Chain Builder* (drag plugins into an order, hear results; wrong orders explained).

---

## M14. Mastering

- **What mastering is:** final polish & QA: tonal balance, loudness, consistency across an EP/album, sequencing, spacing, fades, metadata, delivery formats. Historically: preparing for vinyl/CD.
- **What it isn't:** fixing a bad mix. If a mastering engineer needs >3 dB EQ moves, revisit the mix.
- **Pre-master prep:** export **24-bit (or 32-bit float) WAV at session sample rate**, no limiter on master (or provide both), peaks ~-6 to -3 dBFS, include **tail**, no dither if float.
- **Mastering chain (typical):** gentle corrective EQ → (optional) multiband/dynamic EQ → glue compression (1–2 dB) → saturation/tape (subtle) → stereo imaging (mono low end) → tonal EQ → **limiter** (true peak) → dither (if 16-bit) → metering.
- **Loudness targets (streaming normalization, approximate & subject to change):**
  | Platform | Normalization reference |
  |---|---|
  | Spotify | ≈ -14 LUFS integrated (Loud option -11; quieter tracks may be turned up only if headroom allows) |
  | Apple Music | ≈ -16 LUFS (Sound Check) |
  | YouTube | ≈ -14 LUFS (turns down only) |
  | Amazon Music | ≈ -14 LUFS (approx) |
  | Tidal | ≈ -14 LUFS |
  | SoundCloud | no standard normalization historically |
  - **True peak ceiling:** -1 dBTP (≈ -2 dBTP for very loud masters to survive lossy encoding).
  - **Reality check (forum consensus):** many commercial genres master at -10 to -6 LUFS anyway; normalization just turns them down. **Master for the song, not the number;** -14 is a reference, not a target you must hit. Over-limiting = lifeless, distorted, "loudness war" (e.g., the infamous *Death Magnetic* debate).
- **Limiter params:** ceiling/output, gain/threshold, release, lookahead, oversampling, styles (transparent, aggressive, punchy).
- **Tools:**
  - Free/cheap: Youlean Loudness Meter (free), LoudMax (free), Limiter No6 (legacy free), TDR Limiter 6 GE (free), Kilohearts Limiter, Airwindows, Melda MLimiter.
  - Suites: **iZotope Ozone** (AI Master Assistant; Elements/Standard/Advanced), FabFilter Pro-L 2, Waves L2/L3, Weiss MM-1, Sonnox Oxford Inflator, Plugin Alliance bx_masterdesk, Slate FG-X 2, TBProAudio, Newfangled Elevate, Tokyo Dawn TDR Kotelnikov GE/Slick EQ GE.
  - Online AI mastering: LANDR, eMastered, CloudBounce, BandLab Mastering (free), Ozone's assistant. Teach as "useful reference, not magic."
- **Album mastering:** consistent perceived loudness, gaps, crossfades, **ISRC codes**, CD-Text, DDP (for CD replication).
- **Delivery formats:** streaming WAV 16/44.1 or 24-bit hi-res (distributor-dependent), vinyl pre-master (different considerations: sibilance, mono bass, phase), MP3 for promo, stems for sync/licensing (instrumental, a cappella, TV mix).

**Interactive ideas:** *Loudness War Simulator* — slider pushing a limiter: waveform turns into a brick, LUFS rises, then platform normalization turns it back down — the user hears the squashed version is now *worse* at the same loudness. 🎯 Iconic interaction. *LUFS meter visual*; *Platform normalization preview* toggle (Spotify/Apple/YouTube); *Mastering chain order puzzle*.

---

## M15. Ear training

- **Frequency recognition** (octave bands → third-octave), boost/cut identification, Q width.
- **Compression detection** (on/off, ratio, attack fast/slow).
- **Reverb/delay ID** (type, size, pre-delay, delay note value).
- **Panning & stereo width**, **phase issues** (comb filter recognition), **distortion/saturation** detection, **dB level differences** (1 dB, 3 dB, 6 dB).
- **Musical ear:** intervals, chord quality, progressions, rhythm dictation, pitch matching (singer tune-up).
- Existing tools to cite/learn from: SoundGym, TrainYourEars, Quiztones, Harman How to Listen (free, research-grade), iZotope Pro Audio Essentials (free), Teoria, musictheory.net, Functional Ear Trainer.

**Interactive ideas:** daily ear-training streaks, adaptive difficulty (Elo-style), "golden ears" leaderboard, MIT-style "production analysis" listening journals.

---

## M16. Releasing music & business basics

- **Distribution:** DistroKid, TuneCore, CD Baby, Amuse, Ditto, UnitedMasters, BandLab Distribution, Bandcamp (direct-to-fan), SoundCloud for Artists.
- **Metadata:** artist name consistency, title, featured artists, genre, ISRC (per recording), UPC (per release), composer/lyricist credits, explicit flag, release date (submit 3–4+ weeks early for editorial pitching).
- **Rights:** two copyrights per song — **composition (©)** and **sound recording (℗)**. Register with a **PRO** (ASCAP, BMI, SESAC in US; SOCAN, PRS, etc.), **publishing admin** (Songtrust, etc.) for mechanicals; **The MLC** (US mechanicals), **SoundExchange** (digital performance of recordings).
- **Covers:** need mechanical licenses (distributors often handle); **samples need clearance** (master + publishing).
- **Artwork:** 3000×3000 px JPG/PNG, no URLs/social handles, rights to all imagery.
- **Promotion basics:** Spotify for Artists pitching, pre-saves, short-form video, playlists (avoid paid "playlist placement" scams/bot streams), email list, consistency.
- **Collaborating:** splits sheets, stems exchange etiquette, session file naming, consolidated stems from bar 1.
- **AI disclosure:** evolving platform policies on AI-generated content; voice cloning ethics/legal (right of publicity).

**Interactive ideas:** *Release Checklist quest*, *Royalty flow diagram* (animated money paths), *Split sheet generator*.

---

## M17. Workflow, habits & finishing

- **Finish songs** (forum mantra: "finish 10 bad songs > tweak 1 forever"). 80/20 rule. Deadlines.
- **Separate phases:** writing → recording → editing → mixing → mastering. Don't mix while writing (or at least know when you are).
- **Templates, presets, chains** save hours.
- **Session notes/Studio Log** (inspired by MIT's session reports).
- **Fresh ears:** sleep on mixes; take breaks.
- **Gear acquisition syndrome (GAS)** & plugin hoarding: learn stock plugins first (every major DAW's stock tools are enough to make a pro record).
- **Burnout & creativity:** limits/constraints, challenges (e.g., February Album Writing Month, 30-day song challenges), collaboration.
- **Learning resources:** YouTube channels (to curate in-app with links): e.g., Produce Like A Pro, Mix With The Masters (paid), In The Mix, Dan Worrall (FabFilter/Tokyo Dawn videos), Andrew Huang, Rick Beato, Glenn Fricker (Spectre Media), Kenny Gioia (REAPER Mania), Busy Works Beats (FL), Venus Theory, You Suck at Producing, Mixbus TV, Recording Revolution, Pensado's Place, Sound On Sound features.

---

# PART II — SOFTWARE LANDSCAPE

## S1. DAW comparison matrix

> ⚠️ Prices/editions shift often — the app should store these as data with a `last_verified` date, and Claude can re-verify periodically (see G1).

| DAW | Platform | Price model (approx) | Best for | Recording guitar/vocals | Beat-making/MIDI | Learning curve | Forum reputation |
|---|---|---|---|---|---|---|---|
| **REAPER** (Cockos) | Win/Mac/Linux | $60 discounted license (generous trial) | Everything; customization; recording | ★★★★★ | ★★★★ | Medium-High (ugly-ish default theme, deep) | Cult favorite; tiny, stable, scriptable; insane value |
| **Ableton Live 12** (Intro/Standard/Suite) | Win/Mac | ~$99 / ~$439 / ~$749 (sales common) | Electronic, beat-making, live performance, sound design | ★★★½ (great since comping added) | ★★★★★ | Medium | Creative workflow king; Session View; Max for Live |
| **FL Studio** (Image-Line) Fruity/Producer/Signature/All Plugins | Win/Mac | ~$99–$499, **lifetime free updates** | Hip-hop, trap, EDM, beats | ★★★ (Producer+ needed for audio recording workflow; improved a lot) | ★★★★★ (best piano roll, per many) | Low-Medium for beats | Beatmaker legend; pattern-based |
| **Fender Studio Pro 8** (formerly PreSonus **Studio One**) + free **Fender Studio** | Win/Mac | Perpetual license; upgrades | Singer-songwriters, bands, mixing & mastering (Project page) | ★★★★★ | ★★★★ | Low-Medium (drag & drop) | Fast workflow; rebranded 2025 under Fender |
| **Cubase** (Steinberg) Elements/Artist/Pro | Win/Mac | ~$99 / ~$329 / ~$579 | Composition, film scoring, MIDI, all-rounder | ★★★★★ | ★★★★★ (MIDI legend) | Medium-High | Rock-solid veteran; VariAudio; chord track |
| **Logic Pro** (Apple) | **Mac only** | $199 one-time | Songwriters, producers on Mac; huge content library | ★★★★★ | ★★★★★ | Medium | Insane value; Session Players, Stem Splitter. (Not for Windows users — note for completeness) |
| **Pro Tools** (Avid) Intro/Artist/Studio/Ultimate | Win/Mac | Free Intro; subscription tiers | Professional studios, editing, post-production | ★★★★★ | ★★★ | High | Industry standard in commercial studios; subscription criticism |
| **Bitwig Studio** | Win/Mac/Linux | ~$99 Essentials / ~$399 Producer / ~$399 Studio + upgrade plans | Modular sound design, electronic | ★★★½ | ★★★★★ | Medium | "The Grid," modulators everywhere; Linux support |
| **SONAR** by BandLab (successor to **Cakewalk by BandLab**) | Win | Was free (CbB); now SONAR with tiers — forums report a free tier exists; verify | Traditional recording, ex-SONAR users | ★★★★ | ★★★★ | Medium | Classic Windows DAW; licensing changes caused confusion |
| **BandLab** (web/mobile) | Browser/iOS/Android | Free | Absolute beginners, collaboration, mobile ideas | ★★ | ★★★ | Very low | Easy, social; limited |
| **GarageBand** | Mac/iOS | Free | Beginners on Apple | ★★★½ | ★★★ | Very low | Great on-ramp to Logic |
| **Tracktion Waveform** (Free / Pro) | Win/Mac/Linux | Free version unlimited tracks | Budget all-rounder | ★★★ | ★★★★ | Medium | Underrated free option |
| **Ardour** | Win/Mac/Linux | Open source (pay what you want for binaries) | Open-source recording/mixing | ★★★★ | ★★★ | Medium-High | Strong recorder; Harrison Mixbus is built on it |
| **Harrison Mixbus** | Win/Mac/Linux | ~$79–$299 | Console-style analog mixing | ★★★★ | ★★ | Medium | Analog console workflow |
| **LMMS** | Win/Mac/Linux | Free, open source | Beats (no real audio recording workflow) | ★ | ★★★ | Low | FL-like free; limited |
| **Audacity** | Win/Mac/Linux | Free | Audio editing, podcast, quick recording (not a full DAW) | ★★ | ✗ | Low | Swiss-army editor |
| **Reason 13 / Reason+** | Win/Mac | perpetual / subscription | Rack-based synthesis, also as plugin | ★★★ | ★★★★ | Medium | Iconic rack; Reason Rack Plugin |
| **Studio One** legacy / **Mixcraft** (Acoustica), **Samplitude/Sequoia** (Magix/Bello Technologies), **Digital Performer** (MOTU), **Renoise** (tracker), **Bespoke Synth** (free modular), **Suno Studio** / AI-first DAWs | Varies | Varies | Niche | — | — | — | Mention in "Other DAWs" |

### Recommendation logic for the app's "Which DAW?" quiz
- Windows + guitar/vocal focus + low budget → **REAPER** (or free: Waveform Free, SONAR free tier if available, Fender Studio free, Pro Tools Intro).
- Beat-maker first → **FL Studio** or **Ableton Live**.
- Electronic/live/sound design → **Ableton** or **Bitwig**.
- Singer-songwriter wanting easy drag-and-drop → **Fender Studio Pro**.
- Composer/MIDI-heavy/film → **Cubase**.
- Mac → **GarageBand → Logic**.
- Planning to work in pro studios → learn **Pro Tools** basics too.
- **Forum consensus:** "The best DAW is the one you learn deeply." Concepts transfer.

## S2. DAW deep-dives

> For each DAW, the app's "DAW Lens" needs: **setup steps (audio device/ASIO), create tracks, record, comp, edit, MIDI, mixer, routing/sends, sidechain, automation, export**, plus **signature features**, **top 15 shortcuts**, **quirks/gotchas**, **community resources**. Below is the seed content. Shortcuts are Windows defaults and must be verified against current versions before shipping (Claude can do this verification pass — G1).

### REAPER
- **Setup:** Options → Preferences → Audio → Device → ASIO, pick interface driver; set block size there.
- **Concepts:** everything is an *item* on a *track*; tracks are universal (audio + MIDI + bus — no separate track types!); FX chains per track; **routing button (I/O)** on each track for sends/sidechain via extra channel pairs; **take lanes / fixed item lanes** for comping (since v7); **actions list** (thousands of actions, custom macros); **SWS Extension** (must-have), **ReaPack** (script/package manager), **themes** (e.g., "Smooth," "Reapertips" theme, v7 default improvements); **ReaPlugs** (ReaEQ, ReaComp, ReaDelay, ReaVerbate, ReaTune, ReaFIR, ReaXcomp, JSFX); **ReaScript** (Lua, EEL2, Python), project files `.rpp` are **plain text** (great for agentic generation!).
- **Shortcuts (defaults, to verify against current version):** Space play/stop · Ctrl+R record · R toggle repeat/loop · S split items at cursor · Ctrl+T insert new track · Ctrl+D duplicate items · Ctrl+M show mixer · Ctrl+P preferences · Ctrl+Alt+R render · ? open Actions list · Ctrl+Z undo · Alt+drag item edge = stretch.
- **Quirks:** non-standard defaults; theme; "it can do everything if you know the action."
- **Resources:** Kenny Gioia "REAPER Mania" (official tutorial series), Reapertips (Alejandro), REAPER User Guide PDF (free, excellent), Cockos forum, r/Reaper.

### Ableton Live 12
- **Setup:** Preferences (Ctrl+,) → Audio → Driver Type ASIO → device; buffer size; in/out config (enable mono inputs).
- **Concepts:** **Session View** (clips, scenes) vs **Arrangement View** (Tab to switch); devices (Instrument/Audio Effect/MIDI Effect racks), **Warp** modes (Beats, Tones, Texture, Complex, Complex Pro), **Max for Live** (Suite), Groove Pool, **Capture MIDI**, comping with take lanes (Live 11+), **MIDI Transformations/Generators** and scale-aware MIDI tools (Live 12), Meld/Roar/Granulator, Stem separation (Live 12.3+, if applicable — verify), **Push 3** integration, Link (tempo sync across apps/devices).
- **Shortcuts:** Tab session/arrange, Space play/stop, F9 record (arrangement), Ctrl+T new audio track, Ctrl+Shift+T new MIDI track, Ctrl+Alt+T return track, Ctrl+E split, Ctrl+J consolidate, Ctrl+D duplicate, Ctrl+L loop selection, Ctrl+G group tracks, B draw mode, A automation mode toggle, Ctrl+U quantize, Ctrl+Shift+R export audio, Ctrl+M computer MIDI keyboard toggle (M), Ctrl+R rename. **Verify.**
- **Quirks:** Arrangement editing & mixing workflows less traditional; no traditional "mixer window" (mixer is in session view, Live 12 added mixer in arrangement); sidechain is in compressor's sidechain section.
- **Resources:** Ableton's free "Learning Music" & "Learning Synths" interactive websites (**major inspiration for our app's style!**), Ableton manual, Sonic Academy, r/ableton.

### FL Studio
- **Setup:** Options → Audio Settings → Device: interface ASIO (or **FL Studio ASIO** for onboard audio); buffer length.
- **Concepts:** **Channel Rack** (instruments/step sequencer), **Patterns**, **Playlist** (arrangement of patterns/audio clips), **Piano Roll** (famous), **Mixer** (insert tracks; route channels to mixer inserts!), Browser; **recording audio**: select the mixer insert's input → arm → press R to record, Edison (audio editor/recorder), Newtone (pitch), Pitcher, Gross Beat, Patcher, **FL Cloud** (sounds, mastering, distribution), stem separation, Gopher AI assistant (FL 2025).
- **Shortcuts:** F5 Playlist, F6 Channel Rack, F7 Piano Roll, Alt+F8 Browser, F9 Mixer, Space play/stop, R record, Ctrl+R export WAV, Ctrl+Shift+R export MP3, L pattern/song mode toggle, B paint, P draw/pencil, C slice, Ctrl+B duplicate selection (piano roll), Alt+Q quick quantize, Ctrl+L route channel to free mixer track. **Verify.**
- **Quirks:** routing channels to mixer inserts (beginners forget → everything on Master); pattern-based thinking; audio recording historically clunkier (much improved).
- **Resources:** Image-Line's official YouTube, FL manual (excellent), r/FL_Studio, Busy Works Beats, In The Mix.

### Fender Studio Pro 8 (formerly Studio One)
- **Setup:** Options/Preferences → Audio Setup → device + block size; Song Setup.
- **Concepts:** **Start page → Song / Project / Show**; drag-and-drop everything (plugins onto tracks, effects onto events = **Event FX**); **Project page** (mastering/album assembly linked to songs), **Arranger track & Scratch pads**, **Chord track** (harmonic editing of audio/MIDI), Layers for comping, Melodyne ARA integration (Essential often bundled — verify), Fat Channel, Console Shaper, Macros, Impact XT/SampleOne XT/Presence XT/Mai Tai/Mojito instruments, Sound Variations, Fender amp/pedal additions in v8 (verify specifics), Ampire.
- **Shortcuts (Studio One heritage defaults, to verify in v8):** T add tracks · Space play/stop · Numpad * record · Alt+X split at cursor · F3 Console · F2 Editor · D duplicate · Q quantize · Ctrl+B bounce selection · Export Mixdown via Song menu.
- **Resources:** Fender/PreSonus YouTube, manual, Joe Gilder (Home Studio Corner), r/StudioOne.

### Cubase
- **Concepts:** Project window, MixConsole (F3), Key Editor, Drum Editor, Score Editor, **Lanes for comping**, **VariAudio** (pitch), **AudioWarp**, **Chord Track & Chord Pads**, Expression Maps (orchestral), Control Room (Pro), **Sampler Track**, Modulators (Cubase 14+), Pattern Sequencer, MixConsole snapshots, Range tool.
- **Shortcuts (defaults, to verify):** Space play/stop · Numpad * record · Alt+click with Object tool = split (or Scissors tool, key 3) · Ctrl+D duplicate · F3 MixConsole · Ctrl+E open editor · P set locators to selection · Ctrl+Shift+E? (Export Audio Mixdown — commonly user-assigned) · Add Track via Project menu.
- **Resources:** Steinberg YouTube (Greg Ondo), Dom Sigalas, manual, forum.

### Pro Tools (incl. free Intro)
- **Concepts:** Edit & Mix windows, **playlists** (comping), Elastic Audio, Clip Gain, AAX-only plugins, Tab to Transients, Smart Tool, Grid/Slip/Shuffle/Spot modes, Avid Link, Track Freeze/Commit, Folder tracks, ARA Melodyne integration.
- **Shortcuts:** Ctrl+= toggle Edit/Mix windows, Space play/stop, F12 / Ctrl+Space record, B separate clip, Ctrl+D duplicate, Ctrl+Alt+B? Bounce (Ctrl+Alt+B = Bounce Mix), Tab transient (with Tab to Transients), R/T zoom, F1–F4 edit modes, Ctrl+Shift+N new tracks. **Verify.**
- **Resources:** Avid's "Get Started Fast" videos, Pro Tools Expert, Production Expert.

### Bitwig Studio
- Clip launcher + arranger, **The Grid** (modular), **modulators** on any device, **Operators** (randomization/probability), multi-track editing, Linux support, Polymer/Phase-4/Polysynth, Spectral suite. Shortcuts: to be filled in during the verification pass (G1.3).

### Logic Pro (Mac — informational only)
- Session Players (Drummer, Bass Player, Keyboard Player), Live Loops, Flex Time/Pitch, Quick Swipe comping, Step Sequencer, Smart Controls, Stem Splitter, ChromaGlow, Mastering Assistant, Sampler/Alchemy, huge loop library.

### SONAR (BandLab) / Cakewalk by BandLab
- ProChannel strip, Skylight interface, Melodyne/ARA, Arranger, clip-based workflow; licensing transitions — verify current free tier status before recommending.

### Others (one-paragraph each in app): Waveform Free, Ardour, Mixbus, Reason, Audacity, GarageBand, BandLab, LMMS.

### Cross-DAW "Rosetta Stone" table (feature → name in each DAW)

| Concept | REAPER | Ableton | FL Studio | Studio Pro | Cubase | Pro Tools | Logic |
|---|---|---|---|---|---|---|---|
| Arrangement view | Arrange view | Arrangement View | Playlist | Song page (Arrange) | Project window | Edit window | Tracks area |
| Mixer | Mixer (Ctrl+M) | Session mixer / Arr. mixer | Mixer (F9) | Console (F3) | MixConsole (F3) | Mix window | Mixer (X) |
| Audio clip | Item | Clip | Audio clip | Event | Event | Clip | Region |
| Comping | Take/fixed lanes | Take lanes | Takes playlist | Layers / takes | Lanes | Playlists | Take folders / Quick Swipe |
| Time-stretch | Stretch markers | Warp | Stretch modes / Newtone | Audio Bend | AudioWarp | Elastic Audio | Flex Time |
| Pitch edit | ReaTune / ARA Melodyne | (ARA Melodyne) | Newtone | Melodyne ARA | VariAudio | Melodyne ARA | Flex Pitch |
| Bus | Folder/send track | Group / Return | Mixer insert routing | Bus channel | Group channel | Aux track | Aux / Summing stack |
| Bounce in place | Render/Freeze | Freeze & Flatten / Bounce to new track | Render to audio clip | Bounce selection / Transform | Render in place | Commit | Bounce in place |
| Plugin delay comp | Auto | Auto | Auto | Auto | Auto | Auto (ADC) | Auto |
| Scripting | ReaScript (Lua/EEL/Py), JSFX | Max for Live, Python remote scripts | Python MIDI/piano roll scripts | Macros | Logical Editor, PLE, Macros | — (EUCON/scripting via SDK) | Scripter (JS MIDI FX) |

## S3. Plugin formats & management
- **VST3** (Steinberg; standard on Windows), **VST2** (legacy, deprecated licensing), **AU** (macOS only), **AAX** (Pro Tools only), **CLAP** (open, modern; Bitwig/u-he led; supported in REAPER, Bitwig, FL Studio, Studio Pro… verify list), **LV2** (Linux), **ARA 2** (Melodyne-style deep integration).
- **Instruments vs effects vs MIDI effects.**
- **Installer managers:** Native Access (NI), iLok License Manager (PACE), Plugin Alliance Installation Manager, Waves Central, Splice Plugins (rent-to-own), Arturia Software Center, IK Product Manager, Toontrack Product Manager, UA Connect.
- **Rent-to-own & subscriptions:** Splice, Plugin Boutique, Waves Creative Access, Slate All Access, UAD Spark, Plugin Alliance MEGA.
- **Hygiene:** one VST3 folder; rescan; blocklist crashing plugins; 32-bit plugins dead (bridge only if necessary: jBridge); "free plugin hoarding" pitfall.
- **Piracy warning:** cracked plugins = malware risk; plenty of legit free alternatives.

## S4. Essential FREE plugins & instruments
| Category | Plugin | Notes |
|---|---|---|
| EQ | **TDR Nova** (dynamic EQ), TDR SlickEQ, ReaEQ, Melda MEqualizer, Voxengo... | Nova = best free dynamic EQ |
| Compressor | **TDR Kotelnikov**, Klanghelm DC1A, ReaComp, Analog Obsession (1176/LA-2A/Pultec style), Rough Rider 3 (Audio Damage), TDR Molotok | |
| Saturation | Softube Saturation Knob, Klanghelm IVGI, Airwindows suite, Analog Obsession, Kilohearts Essentials | |
| Reverb | **Valhalla Supermassive**, Valhalla Space Modulator, TAL-Reverb-4, OrilRiver, Dragonfly | |
| Delay | Valhalla Freq Echo, TAL-Dub-X, Kilohearts Delay | |
| Metering | **Youlean Loudness Meter**, **Voxengo SPAN**, Melda MAnalyzer, Voxengo Correlometer | |
| Pitch | MAutoPitch, Graillon 3 (free) | |
| De-esser | Techivation T-De-Esser, Spitfish (legacy) | |
| Limiter | LoudMax, TDR Limiter 6 GE, Kilohearts Limiter | |
| Bundles | **Melda MFreeFXBundle**, Kilohearts Essentials, Airwindows, Analog Obsession, Plugin Alliance freebies, iZotope Vinyl, Venn free, Baby Audio free (Magic Dice/Magic Switch) | |
| Amp sim | **Neural Amp Modeler (NAM)** + ToneHunt captures, Guitar Rig Player, AmpliTube free, TONEX free, Ignite Amps, ML Sound Lab freebies, Shift Line, TSE X50/R47 | |
| IR loader | Ignite NadIR, LeCab2, Two Notes Wall of Sound (free mode) | |
| Synths | **Vital**, **Surge XT**, Dexed (DX7), Tyrell N6 (u-he), Odin 2, OB-Xd, TAL-NoiseMaker, Helm | |
| Samplers/instr. | **Spitfire LABS**, Decent Sampler, Sitala, TX16Wx, Kontakt Player (free libraries), Komplete Start, Pianoteq trial, Keyzone Classic | |
| Drums | **MT Power Drum Kit 2**, Steven Slate Drums Free, Sennheiser DrumMic'a, Toontrack free kits (EZX demos), Addictive Drums Free? (verify) | |
| Utility | Gain/trim (stock), BlueCat Gain, Melda MStereoProcessor, Sound Radix (trials) | |
| Tuner | stock tuners, Melda MTuner | |

## S5. Industry-standard PAID plugins
- **FabFilter** (Pro-Q 4, Pro-C 3, Pro-L 2, Pro-R 2, Pro-MB, Pro-DS, Saturn 2, Timeless 3, Volcano 3, Twin 3, Simplon) — universally recommended.
- **Soundtoys** (EchoBoy, Decapitator, Little AlterBoy, MicroShift, Crystallizer, PrimalTap, Effect Rack).
- **Waves** (CLA-76, CLA-2A, SSL E-Channel/G-Master Bus, H-Delay, Renaissance, L2, Vocal Rider, Abbey Road series, Clarity Vx (AI noise), Curves) — huge user base; constant sales; subscription controversy history.
- **Universal Audio UAD** (native and DSP: 1176, LA-2A, Pultec, Neve, API, Studer, Ampex, Lexicon, EMT, Ocean Way, Hitsville, UAD Spark).
- **iZotope/Native Instruments** (Ozone, Neutron, Nectar (vocal), RX, VocalSynth, Trash, Iris).
- **Valhalla** (VintageVerb, Room, Plate, Shimmer, Delay) — cheap and beloved.
- **Plugin Alliance/Brainworx** (bx_console, Shadow Hills, SPL, Lindell, Maag EQ4).
- **Slate Digital**, **Kilohearts** (Phase Plant, Snap Heap), **Oeksound Soothe 2 / Spiff / Bloom**, **Sound Radix** (Auto-Align 2, Pi, SurferEQ), **Sonnox**, **Kush**, **Tokyo Dawn Labs (GE versions)**, **Baby Audio**, **Arturia FX & V Collection**, **Eventide** (H3000, Blackhole, MicroPitch, SplitEQ), **Liquidsonics**, **Softube**, **Klanghelm**, **Black Salt Audio**, **Leapwing** (CenterOne, StageOne, DynOne).
- **Instruments:** NI Komplete/Kontakt 8 & libraries, Spectrasonics (Omnisphere 3, Keyscape, Trilian), Xfer **Serum 2**, Arturia Pigments/V Collection, u-he Diva/Repro/Zebra, Spitfire (BBC SO), EastWest, Output (Arcade/Portal), Toontrack, XLN (Addictive Drums/Keys/RC-20 Retro Color), Pianoteq, Keyscape, Superior Drummer 3, GetGood Drums, Native Instruments Session Guitarist, Ample Sound (virtual guitars/bass).
- **Pitch/vocal:** Melodyne 5 (6?) — verify current version, Auto-Tune Pro 11 (verify), Waves Tune, Synchro Arts **RePitch / VocAlign** (aligning doubles!), Revoice Pro.
- **AI-era tools:** stem separation (iZotope RX Music Rebalance, Steinberg SpectraLayers, Logic Stem Splitter, FL Studio stems, Ableton stem separation, **Demucs** open-source, UVR (Ultimate Vocal Remover), LALAL.AI, Moises), Sonible smart: plugins (smart:EQ, smart:comp, pure:), Mastering The Mix (MIXROOM, REFERENCE, LEVELS, BASSROOM), iZotope assistants, Synplant 2 (genopatch), Neutone, Kits.ai/Voice-Swap (voice models — ethics!), Suno/Udio (generative music — controversial), Musicfy.

## S6. Utility software
- **REW** (Room EQ Wizard) measurement, **LatencyMon**, **Audacity** (quick edits), **Ocenaudio**, **MuseScore 4** (free notation), **Guitar Pro 8** / **TuxGuitar** (tabs; MIDI export!), **Sibelius/Dorico** (notation), **Transcribe!** / **Moises** (transcribe songs, slow down), **Tonal/Chord ID apps**, **Splice/Loopcloud/Tracklib** (samples), **foobar2000/MusicBee** (listening reference), **Spek** (spectrogram of files), **MediaInfo**, **FFmpeg** (conversion, loudness analysis with `ebur128`/`loudnorm` filters — handy for agents), **SoX**, **Loopback/VB-Audio Voicemeeter/VB-Cable** (routing on Windows), **OBS** (record sessions, streaming), **Backblaze/Syncthing**, **Equalizer APO** (system-level headphone EQ), **loopMIDI** (virtual MIDI ports on Windows — key for agent/browser MIDI bridges), **MIDI-OX**, **TouchOSC**, **Lexie/BlueCat Remote Control**.

## S7. Forum wisdom
### Most repeated advice (the "Commandments")
1. **Fix it at the source** (performance, instrument, room, mic position) before plugins.
2. **Don't record too hot** — 24-bit gives you room; aim for peaks around -12 to -6 dBFS.
3. **Use your interface's ASIO driver** on Windows; lower buffer to track, raise to mix.
4. **Stock plugins are enough** — learn them before buying.
5. **Reference tracks, level-matched.**
6. **Mix at low-moderate volume**, take breaks.
7. **Double-track rhythm guitars** — no copy/paste.
8. **High-pass (judiciously)**, but don't HPF everything at 100 Hz blindly.
9. **Treat your room before buying expensive monitors.** Foam ≠ bass trapping.
10. **Finish songs.**
11. **Gain staging matters less in float DAWs for clipping, but matters for analog-modeled plugins & sanity.**
12. **Learn one DAW deeply.**
13. **Back up.**
14. **Commit to decisions** (print effects, bounce MIDI) to avoid option paralysis.
15. **Arrangement > mixing.** Many "mixing problems" are arrangement problems.

### Most common beginner questions (→ FAQ boss fights)
- "Why do I hear a delay when I record?" (latency/monitoring)
- "Why is my recording so quiet?" (gain, mic type, SM7B gain-hungry)
- "Why is there hum/buzz?" (ground loop, single coil, USB power, dirty power)
- "Why does my guitar sound thin/fizzy?" (Hi-Z, cab sim, LPF)
- "Mono or stereo track?"
- "How loud should my mix be before mastering?"
- "What's a good vocal chain?"
- "Do I need a pop filter / treatment / expensive mic?"
- "My mix sounds good in headphones but bad in the car."
- "Why does my mix sound quiet compared to Spotify songs?" (mastering/limiting/LUFS)
- "48k vs 44.1k? 24 vs 32-bit float?"
- "Crackling and pops!" (buffer, DPC latency, USB, sample rate mismatch)
- "Which DAW should I use?"

### Myths to bust (each = a "Myth Buster" card)
- Foam panels fix bass. ❌ · More expensive mic = better recording. ❌ (placement & room first) · 96 kHz always sounds better. ❌ · Record as loud as possible without clipping. ❌ · Mastering will fix my mix. ❌ · You must hit -14 LUFS. ❌ · Analog emulation is required for "warmth." ❌ · You need to read music. ❌ · Soloing tracks to EQ them is the right way. ❌ (mostly) · Audio-to-cable "audiophile" claims. ❌

---

# PART III — APP DESIGN

## A1. Product vision & pillars
**One-liner:** *"Ableton's Learning Music meets a video game world map, taught with MIT-level rigor, where every concept is something you can touch and hear."*

**Pillars**
1. **Hear it, don't read it.** Every concept has a sound. Text is a caption, not the lesson.
2. **Touch the signal.** Every parameter is a living control with real-time audio + visualization.
3. **Legit, not lite.** Real numbers, real terms, real DAW steps. A user who finishes can actually record, mix, and master a song.
4. **DAW-agnostic core, DAW-specific action.** The DAW Lens rewrites practical steps for the user's DAW.
5. **Fun loop.** World map, quests, XP, ear-training streaks, boss fights, collectible "gear cards," satisfying micro-animations and sound design.
6. **Made for the bedroom.** Budget-aware, Windows-first (with Mac notes), untreated-room-aware.

**Inspirations to study:** Ableton's *Learning Music* & *Learning Synths*; Chrome Music Lab; Duolingo (streaks, bite-size); Brilliant.org (interactive explainers); Bartosz Ciechanowski's interactive articles (gold standard for explorable explanations); Teenage Engineering design language; Rhythm games (Guitar Hero/Rocksmith-style feedback — mechanics only, not their IP); SoundGym (ear training gamification); Melodics; Syntorial (synth ear training); Splice's UI polish.

## A2. Visual & sonic identity
- **Aesthetic direction (pick one in R3):**
  - **A. "Neon Analog"** — dark studio at night, glowing VU meters, warm amber tubes, chrome knobs, subtle CRT glow on scopes, cables with physics. 
  - **B. "Synthwave Cosmos"** — signal flow as constellations; sound waves as flowing particle ribbons (Three.js), each module is a planet.
  - **C. "Teenage Engineering Minimal"** — clean off-white/charcoal, bold primary accent, playful pixel/mono type, toy-like hardware widgets.
  - **D. "Blueprint Lab"** — schematic/blueprint lines that "come alive" into 3D gear; very MIT-feeling.
- **✅ Chosen: A, Dark Neon Analog**, with blueprint-style line diagrams borrowed from D for explainers. Dark is the default; a light "daylight studio" theme comes later.
- **Typography:** display: a characterful grotesk (e.g., Space Grotesk / Syne / Clash Display); UI: Inter; mono/readouts: JetBrains Mono / IBM Plex Mono (for dB/Hz numbers, like hardware LCDs).
- **Color tokens:** background ink (#0B0D12), panel (#141821), signal colors by frequency band (sub = deep violet → bass blue → mids green → presence yellow → air pink). **Use the frequency→color mapping consistently across the whole app** (EQ, spectrum, track colors) — it becomes a learned visual language.
- **Motion:** spring physics on knobs/faders (feel like hardware), meters with proper ballistics (VU 300 ms integration, peak hold), waveform drawing in, cable wobble. Respect `prefers-reduced-motion`.
- **UI sound design:** soft clicks for knobs, tape-start whoosh for transitions, success chime in-key with the current lesson's audio. Global UI-sound volume & mute.
- **Mascot (optional):** a sentient VU meter or a little patch-cable creature ("Patch") who reacts to clipping (turns red, sweats).

## A3. Information architecture & world map
- **World map:** "The Studio Building" — floors/rooms you unlock:
  1. **Lobby** — Orientation (M0), DAW picker quiz, gear inventory.
  2. **The Physics Lab** (M1, M2)
  3. **The Gear Room** (M3)
  4. **The Live Room** (M4, M7, M8) — recording
  5. **The Control Room** (M6, M9) — DAW & editing
  6. **The Synth Closet / Beat Lab** (M10, M11, M12)
  7. **The Mix Room** (M13)
  8. **The Mastering Suite** (M14) — top floor, sunset view
  9. **The Listening Lounge** (M15) — daily ear-training
  10. **The Label Office** (M16)
  11. **The Sandbox** (A5) — free play mini-DAW
- **Global UI:** DAW Lens selector, budget-track selector, glossary hover-cards (every technical term is a tappable tooltip with a sound example), search, Studio Log, profile/progress, settings (audio output device, latency calibration, headphone/speaker mode).

## A4. Interactive widget catalog
> Each widget = reusable component + lesson configs. Priority: **P0** = MVP, **P1** = next, **P2** = later.

| # | Widget | Module | What the user does | Tech notes | Priority |
|---|---|---|---|---|---|
| W1 | **Oscillator Playground** | M1 | Change waveform/frequency/amplitude; see oscilloscope + spectrum | OscillatorNode, AnalyserNode, canvas/WebGL | P0 |
| W2 | **Harmonic Builder** | M1 | Drag harmonic sliders to build timbres; match target sounds | PeriodicWave / additive oscillators | P1 |
| W3 | **Phase Canceller** | M1 | Two waves, phase knob, polarity flip; hear cancellation | Delay/Gain nodes | P0 |
| W4 | **Equal-Loudness Explorer** | M1 | Volume slider shows perceived bass/treble drop | Pre-rendered + ISO 226 curve viz | P2 |
| W5 | **Sample-Rate & Bit-Depth Crusher** | M2 | Drag sample rate/bits; hear aliasing & noise | AudioWorklet bitcrusher/decimator | P0 |
| W6 | **Latency Feel Test** | M2 | Tap along to a click with adjustable added delay | High-precision timing via AudioContext.currentTime | P1 |
| W7 | **Clip-o-Meter** | M2/M13 | Gain knob into meter; clipping visual/sonic; headroom lesson | WaveShaper hard clip, peak meter | P0 |
| W8 | **The Patchbay** | M0/M3 | Drag cables to wire a studio; consequences for mistakes | SVG + physics cables (Verlet) | P0 |
| W9 | **Build-a-Studio** | M3 | Budget shopping sim w/ compatibility warnings | Data-driven gear DB | P1 |
| W10 | **Polar Pattern 3D** | M3 | Rotate a source around a mic; see/hear pickup | Three.js; gain by angle | P1 |
| W11 | **Mic Locker** | M3/M8 | Swap mic models on same vocal/guitar | Pre-rendered recordings or EQ/IR approximations (label as approximations) | P2 |
| W12 | **Room Simulator** | M4 | Place speakers/chair/panels; ray reflections & FR graph | 2D image-source method; modal calc | P1 |
| W13 | **DAW Anatomy Explorer** | M6 | Hover regions of a fake DAW; per-DAW skins | React components + screenshots/illustrations (avoid copying trademarked UIs exactly — stylized) | P0 |
| W14 | **Routing Puzzle** | M6/M13 | Route tracks → buses → sends → master | Node graph (React Flow) | P1 |
| W15 | **Amp Mic Placer** | M7 | Drag SM57 across speaker; tone morphs | Grid of IRs captured/licensed or filter model | P1 |
| W16 | **Double-Track Lab** | M7 | Single vs copy-paste vs real double vs quad | Pre-recorded stems | P0 |
| W17 | **Vocal Booth Builder** | M8 | Place blankets; reflections reduce | Convolution with room IRs crossfaded | P2 |
| W18 | **Comping Game** | M8/M9 | Choose best syllables from 4 takes; crossfade | Multitrack player, region selection | P1 |
| W19 | **Crossfade Clinic** | M9 | Hear click at edit; apply fade; compare curves | Gain automation | P0 |
| W20 | **Pitch Lab** | M9 | Melodyne-like blobs; drag to tune; retune speed | Pre-analyzed pitch (pYIN/CREPE offline) + pitch shift worklet (e.g., Rubber Band WASM / soundtouch) | P2 |
| W21 | **Spectral Detective** | M9 | Find & erase noises in spectrogram | STFT in worklet/wasm; paint mask; ISTFT | P2 |
| W22 | **Step Sequencer** | M10 | 16-step drums with genre presets, swing, humanize | Tone.js Transport + Sampler | P0 |
| W23 | **Piano Roll Playground** | M10/M11 | Draw notes, scale lock, velocity, quantize; export .mid | Canvas; @tonejs/midi export | P0 |
| W24 | **Synth Builder** | M10 | Assemble osc→filter→amp→LFO; see signal flow animate | Web Audio nodes; modular UI | P1 |
| W25 | **Chord Wheel / Progression Builder** | M11 | Circle of fifths; Roman numeral blocks; export MIDI | Tonal.js | P0 |
| W26 | **Fretboard Visualizer** | M11 | Scales/modes/chords on guitar neck | SVG | P1 |
| W27 | **Arrangement Lab** | M12 | Mute/unmute stems per section; energy graph | Multitrack player | P1 |
| W28 | **Fader Balance Game** | M13 | Balance multitrack to match target; scored | Gains; scoring by per-stem dB diff | P0 |
| W29 | **EQ Hunter** | M13/M15 | Identify boosted band; then fix it | BiquadFilterNode; adaptive difficulty | P0 |
| W30 | **Compressor Visualizer** | M13 | Live transfer curve, GR trace, attack/release on waveform | Custom AudioWorklet compressor (DynamicsCompressorNode is limited — no GR per-sample access beyond `.reduction`, no makeup/attack curve control nuances) | P0 |
| W31 | **Reverb Space Explorer** | M13 | Morph room→hall→plate; pre-delay; damping | ConvolverNode with IR set + algorithmic worklet | P1 |
| W32 | **Delay Calculator & Tap Tempo** | M13 | Tap BPM; hear note-value delays | DelayNode + feedback | P0 |
| W33 | **Vocal Chain Builder** | M13 | Drag plugin cards into order; hear & read why | Chain of worklets | P1 |
| W34 | **Mono/Phase/Width Checker** | M13 | Toggle mono; vectorscope; width knob | Channel splitter/merger; M/S math | P1 |
| W35 | **Loudness War Simulator** | M14 | Push limiter; see brickwall; platform normalization undo | Limiter worklet + LUFS meter (BS.1770 K-weighting) | P0 |
| W36 | **LUFS & True Peak Meter** | M14 | Meter any audio including user uploads | Worklet; 4× oversampled TP | P0 |
| W37 | **Ear Trainer Suite** | M15 | Frequency, dB, compression, reverb, interval drills | Shared drill engine | P0 |
| W38 | **Royalty Flow** | M16 | Animated money paths | SVG animation | P2 |
| W39 | **Mic Input Studio** | M7/M8 | Use real mic in browser: input meter, gain staging coaching, record a take | getUserMedia (disable echoCancellation/noiseSuppression/autoGainControl!), AudioWorklet recorder | P1 |
| W40 | **Mix Upload Analyzer** | M13/M14 | Upload a mix → LUFS, spectrum vs genre reference, stereo, crest factor + AI critique (G4) | Offline analysis in worker + Claude | P1 |
| W41 | **Myth Buster cards** | All | Swipe true/false with audio proof | — | P0 |
| W42 | **Glossary Hover Cards** | All | Tap term → definition + 3-sec sound | Content DB | P0 |

## A5. The Sandbox mini-DAW
- **Goal:** not to replace a real DAW, but a **safe, guided practice DAW** where every concept from lessons can be tried, with "explain this" overlays.
- **Features (scoped):** up to 8–16 tracks; audio clips (load lesson stems or user recordings), MIDI tracks with built-in synth/sampler/drums; transport w/ loop, metronome, tempo; clip move/trim/split/fade; per-track: gain, pan, mute/solo, 4 insert slots (EQ, Comp, Saturation, Gate), 2 sends (Reverb, Delay); master bus with limiter & LUFS meter; automation lane for volume; export WAV (offline render via OfflineAudioContext) and MIDI; project save (IndexedDB) and JSON export.
- **"Ghost coach" mode:** overlays hints: "Your vocal is masking at 3 kHz with guitar — try cutting the guitar." (powered by analysis + optional AI).
- **Challenges in Sandbox:** "Mix this 6-stem song to -14 LUFS without clipping," "Make the chorus feel bigger than the verse."
- **Stems needed:** commission or record original multitracks (original songs only; or CC-licensed multitracks — e.g., Cambridge-MT "Mixing Secrets" multitrack library is *free for educational use* with license terms to verify; prefer our own originals for commercial use).

## A6. Gamification & progression
- **XP & levels:** titles: Bedroom Rookie → Demo Maker → Session Player → Engineer → Producer → Mix Engineer → Mastering Wizard → Golden Ears.
- **Quests** (per module) + **boss fights** (real DAW assignments with checklist + optional upload for AI review).
- **Gear Cards** (collectible info cards: SM57, LA-2A, 1176, Pultec, Neve 1073, U47, Tube Screamer…) unlocked via lessons, each with history, a sound demo, and "the plugin you can use today."
- **Daily Ear Training streak** (Listening Lounge), weekly challenges.
- **Skill tree** visualization (Recording / Editing / Sound Design / Mixing / Mastering / Theory branches).
- **"Studio Log"** journaling: XP for logging sessions (MIT session-report homage).
- **Certificates** (fun, not accredited) per wing.
- **No dark patterns:** streak freezes, no guilt notifications.

## A7. Tech stack & architecture
- **Framework:** **React + TypeScript + Vite** (or Next.js if we want SSR/SEO for lesson pages; or **SvelteKit** for lighter reactivity — decide in R3). Recommendation: **Vite + React + TS** SPA with prerendered lesson routes, or Astro islands for content pages + React widgets.
- **Styling:** Tailwind CSS + CSS variables tokens; Radix UI primitives for accessible controls.
- **Animation:** Framer Motion (UI), GSAP (scroll-driven explainers), **react-three-fiber + drei** (3D scenes: world map, polar patterns, rooms), custom canvas/WebGL for meters & spectrograms (60 fps; avoid React re-render per frame).
- **Audio:** **Web Audio API** core; **Tone.js** (transport, scheduling, synths, sampler); custom **AudioWorklet** processors (compressor, limiter, LUFS, bitcrusher, true-peak, recorder); WASM DSP where needed (e.g., **Rubber Band**/**SoundTouch** WASM for pitch/time, **Essentia.js** for analysis, **Meyda** for features); **wavesurfer.js** for waveforms/regions; **pitchy** or CREPE-lite (TF.js) for pitch detection.
- **Music theory:** **Tonal.js**.
- **MIDI:** **@tonejs/midi** (read/write .mid), **Web MIDI API** (connect user's MIDI keyboard; Chrome/Edge/Firefox support; Safari no), **JZZ.js** fallback.
- **State:** Zustand (UI/app), separate audio-engine singleton (non-React), XState for lesson flows/state machines (optional).
- **Storage:** IndexedDB (Dexie) for projects/recordings/progress; optional backend (Supabase/Firebase) for accounts, sync, leaderboards.
- **AI integration:** serverless function proxy to the **Claude API** (never expose keys in the client) for tutor/critique (G3/G4).
- **Content:** MDX or JSON lesson files with embedded widget configs (see A10); assets on CDN (Opus/AAC for previews + WAV for downloads; ensure decode compatibility).
- **Testing:** Vitest + Playwright; audio DSP unit tests (offline render & compare buffers against reference values, e.g., LUFS meter vs EBU test signals).
- **Deployment:** Vercel/Netlify/Cloudflare Pages; PWA for offline.

## A8. Audio engine notes & gotchas
- **Autoplay policy:** AudioContext must be resumed on user gesture → design a delightful "Power On the Studio" button as the first interaction.
- **Latency:** `latencyHint: 'interactive'`; browser input latency for mic monitoring is often 20–50+ ms → **teach this honestly** (it's itself a lesson!) and prefer "record then play back" over live monitoring in browser.
- **getUserMedia:** set `echoCancellation:false, noiseSuppression:false, autoGainControl:false` for music. Request permission gracefully. Mono input; channelCount.
- **Sample rates:** context rate depends on device (44.1/48k); resample assets or let decodeAudioData handle.
- **DynamicsCompressorNode** is a black box (fixed knee behavior, limited metering) → write our own worklet for teaching-accurate compressor visualization.
- **BiquadFilterNode** is fine for EQ teaching; use `getFrequencyResponse` to draw curves.
- **Metering:** use AnalyserNode for spectrum; worklet for accurate peak/RMS/LUFS (BS.1770-4: K-weighting, 400 ms momentary, 3 s short-term, gated integrated).
- **Performance:** avoid creating nodes per frame; pool; OffscreenCanvas in workers for spectrograms; throttle React; SharedArrayBuffer requires cross-origin isolation (COOP/COEP headers) — plan hosting accordingly.
- **Mobile:** iOS Safari quirks (silent switch mutes Web Audio unless playing via media element trick; no Web MIDI). Make widgets responsive & touch-friendly (knob drag vertical).
- **Calibration:** "Headphones or speakers?" + level calibration with a pink-noise reference & safety warning.

## A9. Accessibility, performance, offline
- Keyboard-operable knobs/faders (arrow keys, shift for fine), ARIA slider roles with value text ("-6 dB"), screen-reader descriptions of visualizations, captions/transcripts for audio examples, color-blind-safe frequency palette (add patterns/labels), reduced motion mode, hearing safety (max output limiter on app master bus, volume warnings).
- Lazy-load heavy modules (3D, WASM); audio asset streaming; offline PWA caching for purchased/downloaded lessons.

## A10. Content schema
> Lessons as data → Claude can generate/validate them (G1).

```jsonc
// lesson.schema (draft)
{
  "id": "m13-eq-03-vocal-presence",
  "module": "M13",
  "title": "Finding Vocal Presence",
  "level": "beginner|intermediate|advanced",
  "estMinutes": 8,
  "objectives": ["Identify 3–5 kHz presence region", "Boost/cut with appropriate Q"],
  "prereqs": ["m13-eq-01-what-is-eq"],
  "hook": { "type": "abCompare", "a": "audio/vocal_dry.opus", "b": "audio/vocal_presence.opus", "caption": "Same vocal. One EQ move." },
  "steps": [
    { "type": "explain", "md": "The ear is most sensitive between **2–5 kHz**…", "glossary": ["presence", "Q"] },
    { "type": "widget", "widget": "EQPlayground", "config": { "source": "audio/vocal_dry.opus", "bands": [{ "type": "peaking", "freq": 1000, "gain": 0, "q": 1 }], "targets": [{ "freq": [3000, 5000], "gain": [1, 4] }] } },
    { "type": "earCheck", "drill": "eqBoostID", "config": { "bands": "octave", "rounds": 5 } },
    { "type": "dawSteps", "byDaw": { "reaper": ["Insert ReaEQ on the vocal track…"], "ableton": ["Drag EQ Eight onto the vocal track…"], "fl": ["Route the vocal to a mixer insert, add Fruity Parametric EQ 2…"], "studiopro": ["Drag Pro EQ3 onto the track…"], "cubase": ["Open the Channel EQ in MixConsole…"], "protools": ["Insert EQ3 7-Band…"] } },
    { "type": "quiz", "questions": [{ "q": "Which range is sibilance?", "choices": ["200–400 Hz", "5–9 kHz", "60–100 Hz"], "answer": 1, "explain": "…" }] },
    { "type": "assignment", "md": "Apply a presence boost on your own vocal; log settings in Studio Log." }
  ],
  "xp": 50,
  "sources": ["MIT OCW 21M.380 F16 session on EQ", "Mixing Secrets ch. X"],
  "lastVerified": "2026-11-26"
}
```

Also schemas for: **GearItem** (specs, price tier, compatibility rules), **DAWProfile** (features map, shortcuts with `verified:boolean`), **Drill** (ear-training generator params), **GlossaryTerm** (definition, audio example, related terms), **MythCard**, **Quest**.

---

# PART IV — AGENTIC USE CASES

> "Tools like YOU" — how Claude (via Claude Code, the API, Agent SDK, or MCP) can generate, verify, and personalize content, assets, and feedback.

## G1. Content generation pipeline
1. **Curriculum → lesson drafts:** feed this blueprint + a module spec → Claude generates lesson JSON conforming to A10 schema → **JSON-schema validation** → human review → commit.
2. **Quiz & drill generation:** generate MCQs with distractors grounded in the module; generate parameters for ear-training drills (e.g., frequency sets, Q ranges, difficulty curves).
3. **DAW Lens step-writer:** for each practical step, Claude writes per-DAW instructions; a **verification agent** (web search of official manuals) checks menu names/shortcuts and flags `verified:false` items. Re-run quarterly (`lastVerified` dates).
4. **Glossary expansion:** generate 300–500 terms with definitions, examples, related terms, and "sound example spec" (what audio clip should demonstrate it).
5. **Gear database upkeep:** agents periodically check prices/versions/discontinuations (e.g., Studio One → Fender Studio Pro, Cakewalk → SONAR) and open PRs with diffs.
6. **Myth cards / FAQ boss fights** from forum-question clustering (summarize common questions — no copying posts verbatim; cite generally).
7. **Localization** (translate lessons; keep technical terms consistent via termbase).
8. **Script writing for audio examples:** Claude writes precise "recording specs" for every example clip (what to play, gain, mic, processing to apply) for a human to record — or generates synthetic examples programmatically (below).
9. **Accessibility text:** alt text for diagrams, transcripts, ARIA value text.

Implementation: a `/content` repo with Claude Code skills/commands like `/new-lesson M13 "Parallel compression"`, `/verify-daw-steps reaper`, `/gen-drills eq --level 3`. Use JSON schema + lint in CI.

## G2. MIDI generation
Claude is excellent at writing code that writes MIDI. Use cases:
- **Chord progressions** in any key/mode (I–V–vi–IV in G, with voice-leading), rendered as .mid for users to drag into their DAW.
- **Drum grooves** by genre with humanized velocities & ghost notes; fills; GM drum map (and mappings for EZdrummer/Superior/SSD/Addictive Drums, which mostly follow GM-ish layouts but differ on articulations).
- **Bass lines** following chords; **arpeggios**; **melodic motifs** with variation; **counter-melodies** & **harmony lines** (3rds/6ths above the user's melody).
- **Practice tracks:** backing tracks at adjustable tempos for guitar practice; click tracks with accent patterns; odd-meter trainers.
- **Ear-training content:** interval/chord quizzes as MIDI rendered through app synths.
- **"Explain the MIDI":** every generated file comes with a theory explanation (why these chords, what the groove's swing does).
- **User-driven:** "Give me a sad indie progression in D for acoustic guitar with a capo-friendly voicing" → MIDI + chord chart + tab (Guitar Pro/TuxGuitar export or ASCII tab).
- **In-app:** Claude returns a **structured JSON note list** (pitch, start beat, duration, velocity) → app renders with Tone.js and exports .mid via @tonejs/midi. Validate (range, overlapping notes, key).

```python
# Example: Claude-generated script — pip install mido
from mido import Message, MidiFile, MidiTrack, MetaMessage, bpm2tempo
import random

TPB = 480
mid = MidiFile(ticks_per_beat=TPB)
drums = MidiTrack(); mid.tracks.append(drums)
drums.append(MetaMessage('set_tempo', tempo=bpm2tempo(92)))
KICK, SNARE, HAT = 36, 38, 42
# One bar of a boom-bap groove in 16ths, swung
pattern = {KICK: [0, 7, 10], SNARE: [4, 12], HAT: list(range(0, 16, 2))}
events = []
for note, steps in pattern.items():
    for s in steps:
        t = s * TPB // 4 + (TPB // 12 if s % 2 else 0)  # swing odd 16ths
        vel = random.randint(70, 90) if note == HAT else random.randint(100, 120)
        events += [(t, Message('note_on', note=note, velocity=vel, channel=9)),
                   (t + TPB // 8, Message('note_off', note=note, velocity=0, channel=9))]
events.sort(key=lambda e: e[0]); last = 0
for t, msg in events:
    drums.append(msg.copy(time=t - last)); last = t
mid.save('boombap_92bpm.mid')
```

## G3. In-app AI tutor
- **"Ask the Engineer"** chat with context: current lesson, user's DAW, gear inventory, level. System prompt constrains to the curriculum and encourages Socratic hints before answers.
- **Troubleshooter flows:** "I hear crackles" → guided diagnostic tree (buffer → driver → LatencyMon → USB) with Claude filling explanations.
- **Personalized study plans** from goals ("release an EP in 3 months") → weekly plan of lessons + assignments.
- **Studio Log reviewer:** reads user's logged settings ("vocal comp 10:1, attack 0.1 ms, 15 dB GR") and gives feedback.
- **Lyric/songwriting coach:** rhyme suggestions, prosody checks, structure feedback — **assist, not replace**; keep user's voice.
- **Arrangement advisor:** user describes/uploads structure; Claude suggests contrast/energy ideas.
- **Implementation:** Claude API with tool use: tools like `get_lesson(id)`, `get_user_gear()`, `analyze_audio(file_id)`, `generate_midi(spec)`, `search_glossary(term)`; streaming responses; prompt caching for the big curriculum context.

## G4. Mix-feedback agent
**Pipeline:** user uploads mix (and optionally a reference) → **deterministic DSP analysis** (in-browser worker or server with FFmpeg/Python: integrated LUFS, LRA, true peak, crest factor/PLR, spectral balance in octave/third-octave bands vs genre target curves, stereo correlation/width per band, low-end mono-ness, sibilance energy 5–9 kHz, dynamic range over sections, clipping count, DC offset, silence at head/tail) → structured JSON → **Claude interprets** into prioritized, kind, actionable feedback mapped to lessons ("Your low-mids 200–400 Hz are 4 dB above the genre reference → see Lesson *Mud Busting*").
- **Honesty guardrail:** Claude should frame as "measurements suggest," never pretend to "hear" what it hasn't; distinguish taste vs technical problems.
- **Stem-aware mode:** if user uploads stems, analyze masking between stems (spectral overlap over time) → specific carving advice.
- **Before/after tracking:** progress charts across mix versions.
- Tools: FFmpeg `ebur128`, pyloudnorm, librosa, Essentia; or in-browser Essentia.js/Meyda.

## G5. DAW automation & bridges
- **REAPER (most agent-friendly):**
  - `.rpp` project files are plain text → Claude can **generate full session templates** (tracks named/colored, routing, sends, FX chains with ReaPlugs, markers for song structure, tempo).
  - **ReaScript (Lua/Python/EEL)** → Claude writes scripts: "create my vocal tracking template," "color tracks by type," "batch render stems," "normalize all items to -18 LUFS," "insert markers from a lyrics sheet."
  - **ReaPack** distribution of our own app's companion scripts ("SIGNAL PATH Toolkit").
  - **OSC/Web remote** (REAPER has a built-in web interface & OSC) → the web app could send commands to the user's REAPER (local network) for interactive tutorials ("click Next and watch REAPER set up the routing").
- **Ableton Live:** Max for Live devices; Python **Remote Scripts**; **AbletonOSC** (community OSC bridge) → community **MCP servers for Ableton** exist (e.g., open-source "ableton-mcp" projects) letting an LLM create tracks/clips/devices. Similar community MCP efforts exist for REAPER. (Verify maintenance status before recommending.)
- **FL Studio:** Python **MIDI controller scripting** API and **piano roll scripting** (Python) → Claude writes piano-roll scripts (e.g., "humanize," "strum chords," "generate arp").
- **Logic:** Scripter (JavaScript MIDI FX) → Claude writes Scripter scripts.
- **Cubase:** Logical Editor / Project Logical Editor presets & macros.
- **Bitwig:** Controller API (JavaScript/Java).
- **Generic bridges:** **Web MIDI** → loopMIDI virtual port → any DAW (the web app can *play* MIDI into the user's DAW in real time: "here's the progression, press record"). **MCP server for the app** itself so Claude Code users can query lessons, generate MIDI to a folder, and open it in their DAW.
- **Agentic "Session Butler" (desktop companion, future):** watches a project folder; on new bounce, auto-analyzes (G4) and posts feedback; maintains versioned backups; names files consistently.

## G6. Asset generation
- **Synthetic teaching audio** generated programmatically (no licensing issues): tones, noise, test signals (EBU loudness test tones, sweeps, pink noise), synthesized drum hits, synthesized "problem" examples (add mud, clip, comb filter, aliasing on demand) — Claude writes the generator scripts (Python/numpy or Web Audio offline).
- **Problem-injection engine:** take a clean original multitrack and programmatically inject mix problems (masking, harsh 3k, too much reverb, phase flip) → infinite "fix the mix" exercises with known ground-truth answers (great for scoring!).
- **SVG diagrams** (signal flow, polar patterns, routing) authored as code by Claude, styled by our tokens.
- **Templates:** DAW session templates (.rpp, Ableton .als is gzipped XML — possible but complex; FL .flp binary — use scripts instead), **channel-strip preset explanations**, cheat-sheet PDFs/posters.
- **Practice packs:** zipped kits for each boss fight (stems + MIDI + instructions + template).
- **Chord charts/tabs** (ChordPro format, ASCII/Guitar Pro via `guitarpro` Python lib, MusicXML for MuseScore).

## G7. Guardrails & ethics
- **Copyright:** don't distribute copyrighted songs/stems; use originals, CC-licensed (respecting license terms) or synthetic content. Reference-track features analyze *user-supplied* files locally.
- **No artist voice cloning / impersonation;** discuss AI voice tools with consent/legal context.
- **Hearing safety** in all generated audio (normalize/limit levels).
- **Accuracy:** every DAW-specific claim has `lastVerified` and source; AI-generated content goes through validation & human review; show "verified" badges.
- **Privacy:** user recordings stay local by default; explicit opt-in for cloud analysis; no training on user audio without consent.
- **Pedagogy:** AI tutor gives hints first; never does the boss fight for them.

---

# PART V — BUILD ROADMAP

## R0. Locked decisions

| Area | Decision | Why |
|---|---|---|
| Name | **SIGNAL PATH** | ✅ chosen |
| Visual style | **Dark Neon Analog**: night-studio shell, glowing VU meters, amber tube glow, chrome knobs, CRT-glow scopes. Blueprint-line diagrams for explainers. Dark is the default theme; light "daylight studio" theme later. | ✅ chosen |
| Primary user | Strong guitarist, no PC yet, phone + podcast USB mic, any DAW (see §1) | Shapes everything below |
| Device priority | **Desktop web app first** (~1280–1440px). Mobile rendering is a bonus: don't break it, but don't optimize for it. | Decided 2026-11-26 |
| Main track | **Phone & USB-mic path** (§3.7b) is the default; the interface path is a "Level Up" track | Matches real gear |
| Framework | **Vite + React 18 + TypeScript** SPA, routes prerendered later if needed | Fast dev, huge ecosystem, widgets are client-side anyway |
| Styling | Tailwind CSS + CSS-variable design tokens (colors defined once on `:root`) | Fast to theme Neon Analog |
| Motion | Framer Motion (UI, springs); custom canvas for meters/scopes (no React re-render per frame) | 60 fps on phones |
| 3D | **Deferred.** No Three.js in MVP; the world map starts as a stylized 2D/2.5D SVG building. Revisit in the polish phase. | Phone performance, bundle size |
| Audio | Web Audio API + **Tone.js** (transport, synths, sampler) + custom **AudioWorklets** (meter, compressor, limiter, LUFS, bitcrusher, recorder) | Teaching-accurate DSP |
| Theory/MIDI | **Tonal.js**, **@tonejs/midi** (export .mid), Web MIDI (Chrome/Edge/Android only, optional) | |
| State | Zustand (app/UI); audio engine is a framework-free singleton | Keeps audio off React's render loop |
| Storage | **Local-first**: IndexedDB via Dexie (progress, Studio Log, recordings). **No accounts in v1.** | Zero backend to start |
| Offline | PWA (vite-plugin-pwa), installable on the phone home screen | Feels like an app on a phone |
| Content | Lessons as JSON (A10 schema) validated with Zod; glossary/gear/DAW profiles as JSON | Claude can generate & validate content |
| Testing | Vitest (logic + DSP offline-render tests), Playwright (smoke + mobile viewport) | |
| Audio content | **Tier 1: synthesized in-browser/offline scripts** (tones, noise, synth drums/bass/keys, problem injection). **Tier 2: CC0 samples** (license checked per file, recorded in `content/credits.json`). **Tier 3: home recordings you source later** (R4 request list). | Nothing blocks on recordings |
| DAW Lens launch set | **Wave 1:** BandLab (phone/browser, usable *now*), REAPER (Win/Mac, best value), GarageBand → Logic (if they go Mac). **Wave 2:** Ableton Live, FL Studio, Fender Studio Pro. **Wave 3:** Cubase, Pro Tools, Bitwig. | Fits "no PC yet, open to any DAW" |
| AI features | Designed in from the start (content schema, tool-shaped APIs) but **shipped last** as optional; see R3 Q3 | Core app works without a backend |

### Repo layout (planned)
```
production/
├─ BLUEPRINT.md                 ← this file
├─ package.json, vite.config.ts, tsconfig.json, tailwind.config.ts
├─ src/
│  ├─ app/                      shell, router, world map, settings, Studio Log
│  ├─ design-system/            tokens.css, Knob, Fader, Switch, Button, Card, VUMeter,
│  │                            PeakMeter, Scope, Spectrum, Waveform, Spectrogram, Tooltip
│  ├─ audio/
│  │  ├─ engine.ts              AudioContext lifecycle, "Power On" unlock, master safety limiter
│  │  ├─ worklets/              meter, compressor, limiter, lufs, bitcrusher, recorder (.ts → bundled)
│  │  ├─ sources/               synth voices, sample loader, test-signal generators
│  │  └─ analysis/              FFT helpers, LUFS (BS.1770), true peak
│  ├─ widgets/                  W01-oscillator/, W03-phase/, W05-crusher/, … (one folder each)
│  ├─ lessons/                  renderer, step components (explain, widget, earCheck, quiz, dawSteps…)
│  └─ state/                    zustand stores, Dexie db
├─ content/
│  ├─ lessons/<module>/*.json
│  ├─ glossary.json, gear.json, myths.json, credits.json
│  └─ daws/<daw>.json           features, steps, shortcuts {verified, lastVerified}
├─ public/audio/                CC0 + generated + (later) home-recorded assets
├─ scripts/                     gen-audio (synthesized examples), gen-midi, validate-content
└─ tests/
```

## R1. Phases & milestones (revised for our user)

Reordered so the friend gets value **immediately on a phone**, and guitar-centric fun comes early.

| Phase | Name | Scope | Exit criteria |
|---|---|---|---|
| **0** | **Foundations** | Project scaffold; Neon Analog design tokens; core controls (Knob, Fader, Switch, VU/Peak meter, Scope, Spectrum); audio engine with "Power On the Studio" unlock + master safety limiter; lesson renderer + Zod schema; app shell with nav + Glossary hover cards; PWA; component gallery page | A demo page where knobs/faders/meters feel like hardware on desktop **and** phone; one sample lesson renders from JSON |
| **1** | **The Lobby: Start Here** | M0 + **W8 Patchbay**; **PC Picker quiz** (M5.0); **Which DAW? quiz**; **Phone & USB-Mic recording guide** (§3.7b) as checklists + mini-widgets (distance slider, "turn off auto-gain" checklist, clap-sync explainer); BandLab first-steps DAW Lens; Myth Buster cards (W41); Studio Log v1 | The friend can open it on a phone and walk away with: a PC shopping checklist, a DAW shortlist, and their first decent phone recording |
| **2** | **The Physics Lab** | M1 + M2: W1 Oscillator, W3 Phase, W5 Crusher, W7 Clip-o-Meter, W6 Latency Feel Test (incl. the Bluetooth-latency lesson) | All widgets interactive at 60 fps on a mid-range phone |
| **3** | **The Fretboard & Beat Lab** (guitar-first) | M11 + M10 basics: **W26 Fretboard Visualizer**, **W25 Chord Wheel / Progression Builder**, **W22 Step Sequencer** ("make a drum beat to jam over"), backing-track generator (progression + drums + bass at any tempo/key) with .mid export | The friend can build a backing track on a phone and play guitar over it |
| **4** | **The Listening Lounge** | M15 Ear Trainer engine (W37): frequency ID, dB difference, interval/chord drills; daily streak | Adaptive drills work offline |
| **5** | **The Mix Room** (flagship) | M13: W29 EQ Hunter/Playground, W30 Compressor Visualizer, W31 Reverb, W32 Delay + Tap Tempo, W28 Fader Balance Game, W34 Mono/Width, W33 Vocal Chain Builder. Multitracks are synthesized/CC0 first, swapped for home recordings later | A full "balance → EQ → compress → space" journey with scored games |
| **6** | **The Live Room** (recording deep-dive) | M3, M7, M8, M9: W16 Double-Track Lab, W19 Crossfade Clinic, **W39 Mic Input Studio** (record in-browser with a phone or USB mic, gain-staging coach, take playback), W18 Comping Game, W9 Build-a-Studio (with the Level Up path) | The friend records a double-tracked guitar part in-browser and hears the width |
| **7** | **The Mastering Suite** | M14: W35 Loudness War Simulator, W36 LUFS/True-Peak meter, platform-normalization preview, W40 Mix Upload Analyzer (DSP only) | Upload a BandLab/phone mix and get real loudness numbers |
| **8** | **Control Room + DAW Lens Wave 1** | M6 + W13 DAW Anatomy (stylized, not copied UIs), W14 Routing Puzzle; full REAPER + GarageBand/Logic steps; verification pass of shortcuts | DAW-specific steps exist for every practical lesson in Wave 1 |
| **9** | **The Sandbox** | A5 mini-DAW (desktop-first, tablet-OK) | Mix a 6-stem song to target without clipping; export WAV |
| **10** | **AI layer** (optional) | G3 tutor, G4 AI critique on top of the W40 analysis, G2 natural-language MIDI ("sad progression in D, capo-friendly") | Works behind a small proxy; app degrades gracefully without it |
| **11** | **Label Office + polish** | M16, M17; gamification complete (XP, gear cards, skill tree); 3D world map (optional); light theme; DAW Lens Waves 2–3 | v1.0 |

## R2. Section-by-section build sessions

Each session ends with something you can open and play with. Sessions marked 🎙️ can use home recordings later but ship with synthesized/CC0 audio first.

| # | Session | Deliverables | Acceptance check |
|---|---|---|---|
| 1 | **Scaffold & tokens** | Vite/React/TS/Tailwind setup, Neon Analog tokens (colors, frequency-band palette, glow, type), fonts, base layout, dark default | Gallery page renders; Lighthouse mobile perf ≥ 90 |
| 2 | **Hardware controls** | Knob (vertical drag + wheel + keyboard + ARIA), Fader, Switch, LED, Button, Card with spring motion + optional UI click sounds | Controls usable by touch, mouse and keyboard |
| 3 | **Audio engine + meters** | engine.ts, Power-On unlock, safety limiter, meter worklet, VU (300 ms ballistics) + Peak meter, Scope, Spectrum canvases | A test tone drives all meters smoothly on a phone |
| 4 | **Lesson renderer + glossary** | Zod schema, step components, Glossary hover cards with sound examples, progress in Dexie | One JSON lesson plays end to end, with progress saved |
| 5 | **App shell + Lobby map** | Router, 2D Studio Building map, settings (headphones/speakers, volume calibration, reduced motion), Studio Log v1, PWA install | Installable on a phone; map navigates to lessons |
| 6 | **M0 Patchbay (W8)** | Cable-physics wiring puzzle + signal-chain lesson | Wrong connections produce explained consequences |
| 7 | **Start Here pack** | PC Picker quiz, Which-DAW quiz, Phone & USB-Mic guide lessons, BandLab Lens, Myth cards | Friend-test: they can follow it on a phone |
| 8 | **Physics Lab (W1, W3)** | Oscillator playground, harmonic intro, phase canceller | |
| 9 | **Digital Audio (W5, W7, W6)** | Crusher, Clip-o-Meter, Latency test | |
| 10 | **Fretboard & Chords (W26, W25)** | Fretboard (scales/modes/chords, left-handed toggle!), Chord Wheel, Progression Builder, MIDI export | |
| 11 | **Beat Lab (W22) + backing tracks** | Step sequencer with genre presets, swing, humanize; backing-track generator | Jammable on a phone |
| 12 | **Ear Trainer engine (W37)** | Drill engine + 3 drill types + streaks | |
| 13 | **EQ (W29)** 🎙️ | EQ playground with live curve (getFrequencyResponse), EQ Hunter game | |
| 14 | **Compression (W30)** 🎙️ | Worklet compressor, transfer curve, GR trace | Matches reference curves in unit tests |
| 15 | **Space: Reverb & Delay (W31, W32)** 🎙️ | IR set + algorithmic reverb, tap-tempo delay | |
| 16 | **Balance game + Vocal Chain (W28, W33, W34)** 🎙️ | Multitrack player, scoring, chain-order puzzle, mono/width | |
| 17 | **Recording widgets (W16, W19, W39, W18)** 🎙️ | Double-track lab, crossfade clinic, Mic Input Studio, comping game | Records cleanly on Chrome Android, iOS Safari, desktop |
| 18 | **Mastering (W35, W36, W40)** | Loudness war, LUFS/TP meter (validated vs EBU test signals), upload analyzer | LUFS within ±0.1 LU on EBU test files |
| 19 | **Control Room + DAW Lens W1** | DAW Anatomy, Routing Puzzle, REAPER/GarageBand/Logic steps, verification pass | |
| 20 | **Sandbox** | Mini-DAW | |
| 21 | **AI layer** (optional) | Tutor, critique, NL→MIDI | |
| 22 | **Polish** | Gamification, gear cards, Label Office, light theme, Waves 2–3 DAWs | v1.0 |

## R3. Decisions log & open questions

**Decided:** name (SIGNAL PATH), style (Dark Neon Analog), audience (guitarist, no PC, phone/USB mic, any DAW), audio sourcing (synth → CC0 → home recordings later), stack (R0), local-first, DAW Lens waves (R0).

**Also decided (2026-11-26):** hosting deferred; mic model deferred; desktop-first; content and visuals are the priority. Local git repo initialized (no remote).

**Still open (deferred by owner):**
1. Should the build be phone-first throughout, or desktop-first with phone-friendly reading? (Default above: phone-first content, desktop-enhanced heavy widgets.)
2. Which podcast mic is it (model)? USB-only or USB/XLR hybrid changes the "Level Up" advice and the mic-specific lesson.
3. AI features: skip for v1, BYO Anthropic API key in settings, or a small hosted proxy (needs a host + budget)?
4. Hosting/sharing: local only for now, or deploy somewhere free (GitHub Pages / Netlify / Vercel / Cloudflare Pages) so the friend can open it on their phone? (Phone access effectively requires deploying it somewhere.)
5. Version control: OK to `git init` this folder (and optionally push to a private GitHub repo)?
6. Is the friend left-handed? (Fretboard and diagrams get a mirror toggle regardless.)

## R4. Home-recording request list (for later; nothing blocks on this)

Format for everything: **WAV, 44.1 or 48 kHz, 24-bit if possible**, phone auto-gain/noise reduction off, a clap at the start, 10–30 seconds each unless noted. Name them like `guitar_acoustic_12thfret_20cm_phone.wav`.

| Priority | Clip | Used by |
|---|---|---|
| ⭐ | Acoustic guitar strum, same part at 3 phone positions: soundhole 10 cm, 12th fret 20 cm, 12th fret 50 cm | §3.7b, W15-style placement demo, M7 |
| ⭐ | Same acoustic part recorded **twice** (true double) at a fixed tempo (click in headphones) | W16 Double-Track Lab |
| ⭐ | Electric rhythm riff via amp, phone ~30 cm & ~60 cm; plus with USB mic close | M7, W16 |
| ⭐ | Spoken/sung phrase into the podcast mic at 3 cm, 10 cm, 30 cm | Proximity effect, M8 distance slider |
| ⭐ | Same vocal phrase × 4 takes (vary delivery) | W18 Comping Game |
| ◻️ | Vocal phrase full of P/B words without pop filter, then with a sock/pop filter | Plosive lesson |
| ◻️ | Vocal in a bare room vs in a closet/under a duvet | M4/M8 booth lesson |
| ◻️ | One intentionally clipped (too hot) take | W7 Clip-o-Meter real example |
| ◻️ | Guitar part with a Bluetooth vs wired headphone click (to show the timing drift) | Latency lesson |
| ◻️ | A short original song idea (guitar + vocal, separate takes if possible) | Mix Room multitrack, Sandbox |
| ◻️ | Single notes: open low E, A, D, G, B, high E (let ring) | M1 harmonics/spectrum |

---

## Appendix A. Glossary
> Seed list (to be expanded to 300–500 entries with definitions & audio examples via G1).

**A–C:** AAX, A/B comparison, ADC, ADSR, aliasing, ambience, amp sim, amplitude, analog summing, ARA, arpeggiator, articulation, ASIO, attack, attenuator, AU, automation (read/write/touch/latch/trim), aux send, balanced cable, bandwidth, bass trap, bit depth, bleed, bounce, brickwall limiter, buffer size, bus, cab sim, cardioid, chorus, CLAP, click track, clip gain, clipping, comb filtering, comping, compressor, condenser, consolidate, convolution, correlation meter, crest factor, crossfade, crossover, cue mix, cutoff.
**D–H:** DAC, DAW, dB, dBFS, dBu, dBTP, DC offset, de-esser, decay, delay, DI box, diffusion, direct monitoring, distortion, dither, doubling, dry/wet, ducking, dynamic EQ, dynamic mic, dynamic range, early reflections, EBU R128, envelope, EQ, expander, fader, feedback, figure-8, filter, flanger, Fletcher-Munson, FM synthesis, formant, freeze, frequency, fundamental, gain, gain reduction, gain staging, gate, ghost note, glue, goniometer, granular, grid, groove, ground loop, Haas effect, harmonics, headroom, high-pass filter, Hi-Z, humanize.
**I–M:** impulse response, inline, input monitoring, insert, intonation, ISRC, K-weighting, keyswitch, knee, latency, layering, LCR panning, LFO, limiter, linear phase, line level, loop recording, low-pass filter, LRA, LUFS, makeup gain, masking, master bus, mastering, MIDI, MIDI CC, mid/side, mixdown, modulation, mono compatibility, MPE, multiband compression.
**N–R:** noise floor, normalize, Nyquist, octave, omni, overdub, oversampling, pad (attenuation), pan law, panning, parallel compression, parametric EQ, PDC, peak, phantom power, phase, piano roll, pink noise, pitch correction, plate reverb, plosive, plugin, polarity, polar pattern, pop filter, pre-delay, preamp, pre/post fader, presence, preset, proximity effect, punch-in, Q, quantize, ratio, reamping, release, render, resonance, return, reverb, ribbon mic, ripple edit, RMS, room mode, round robin, RT60.
**S–Z:** sample, sample rate, saturation, send, sibilance, sidechain, signal chain, signal-to-noise, slapback, snap, solo, spectral editing, spectrum analyzer, stem, step sequencer, stereo image, sub-bass, summing, sustain, swing, sync, take, tape saturation, tempo, threshold, timbre, time-stretch, transient, transient shaper, true peak, TRS, TS, unison, upward compression, USB mic, VCA, velocity, vocoder, VST3, VU meter, warp, waveform, wet/dry, white noise, XLR, XY stereo, zero crossing.

## Appendix B. Cheat sheets
**Recording levels:** peaks -12 to -6 dBFS, average ≈ -18 dBFS, 24-bit, 44.1/48 kHz.
**Buffer:** tracking 32–128 · mixing 512–2048.
**Delay math:** 60,000 / BPM = ms per quarter. ½ = ×2, ⅛ = ÷2, dotted = ×1.5, triplet = ×⅔.
**Vocal comp start:** 3–4:1, 5–30 ms attack, 50–150 ms release, 3–6 dB GR.
**Bus comp start:** 2:1, 10–30 ms attack, auto release, 1–3 dB GR.
**Reverb return EQ:** HPF 200–500 Hz, LPF 6–10 kHz.
**Mix before master:** peaks ≈ -6 to -3 dBFS, no master limiter, 24-bit+ WAV.
**Master delivery:** -1 dBTP ceiling; integrated loudness to taste (streaming normalizes ≈ -14 LUFS reference, Apple ≈ -16).
**Panning:** kick/snare/bass/lead vox center; doubled guitars hard L/R; low end mono below ~120 Hz.
**Mic distance:** vocal 10–20 cm w/ pop filter; amp SM57 1–3 cm from grille; acoustic 15–30 cm at 12th–14th fret.
**GM drums:** 36 kick, 38 snare, 40 snare rim/electric, 42 closed hat, 44 pedal hat, 46 open hat, 49 crash, 51 ride, 45/47/48/50 toms.

## Appendix C. Source links
- MIT OCW 21M.380 Recording Techniques & Audio Production (Fall 2016): https://ocw.mit.edu/courses/21m-380-music-and-technology-recording-techniques-and-audio-production-fall-2016/ · syllabus: https://ocw.mit.edu/courses/21m-380-music-and-technology-recording-techniques-and-audio-production-fall-2016/pages/syllabus/
- MIT 21M.380 Spring 2012 (archived, DSpace): https://dspace.mit.edu/bitstream/handle/1721.1/122035/21m-380-spring-2012/contents/index.htm
- MIT OCW 21M.385 Interactive Music Systems (Fall 2016): https://ocw.mit.edu/courses/21m-385-interactive-music-systems-fall-2016/
- MIT OCW 21M.380 Contemporary History & Aesthetics (Fall 2009): https://ocw.mit.edu/courses/21m-380-music-and-technology-contemporary-history-and-aesthetics-fall-2009/pages/syllabus
- MIT OCW 21M.361 Composing with Computers I (Spring 2008): https://ocw.mit.edu/courses/21m-361-composing-with-computers-i-electronic-music-composition-spring-2008/pages/syllabus/
- MIT Music Technology subjects: https://musictech.mit.edu/ · MIT catalog Course 21M: https://catalog.mit.edu/subjects/21m
- Harvard Extension Technomusicology: https://coursebrowser.dce.harvard.edu/course/technomusicology · Technomusicology 2: https://coursebrowser.dce.harvard.edu/course/technomusicology-2
- Berklee/Coursera The Technology of Music Production: https://www.coursera.org/learn/technology-of-music-production · The Art of Music Production: https://www.coursera.org/learn/producing-music · Berklee Online Music Production 101: https://online.berklee.edu/courses/music-production-101
- r/audioengineering wiki FAQ (mirror): https://lr.us.psf.lt/r/audioengineering/wiki/faq · Fundamentals (mirror): https://pol1.lr.ggtyler.dev/r/audioengineering/wiki/fundamentals
- Sound On Sound — Fender Studio Pro 8 review: https://soundonsound.com/reviews/fender-studio-pro-8 · Macworld review: https://www.macworld.com/article/3037910/fender-studio-pro-daw-review-powerful-updated-rebranded.html
- KVR forum (Sonar free tier discussion): https://www.kvraudio.com/forum/viewtopic.php?p=9111246
- MusicRadar Best DAWs 2026: https://www.musicradar.com/news/the-best-daws-the-best-music-production-software-for-pc-and-mac · Guitar World best DAWs for guitarists: https://guitarworld.com/features/best-daws-for-guitarists
- Gain staging: Sonarworks https://www.sonarworks.com/blog/learn/gain-staging-guide · LEWITT https://www.lewitt-audio.com/blog/what-is-gain-staging
- PreSonus/Fender Recording Basics: https://support.presonus.com/hc/en-us/categories/201264203-Recording-and-Audio-Production-Basics
- Sweetwater computer audio basics: https://www.sweetwater.com/sweetcare/articles/computer-audio-basics-for-home-studios/
- Ableton Learning Music (UX inspiration): https://learningmusic.ableton.com · Learning Synths: https://learningsynths.ableton.com

---

*Next step: answer the open questions in R3, then start Session 1 (scaffold & tokens).*
