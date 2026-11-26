import type { Module } from '../types';

const mod: Module = {
  id: 'm07',
  code: 'M7',
  title: 'Recording Guitar',
  tagline: "DI, amp sims, mic'ing amps and acoustics, double-tracking.",
  room: 'live',
  color: '#ff8a1f',
  icon: '🎸',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm07-session-prep',
      title: 'Session Prep: Strings, Tuning & Noise',
      summary: 'The best guitar tone is decided before you hit record: strings, tuning, intonation and a quiet signal.',
      minutes: 10,
      xp: 50,
      level: 'beginner',
      objectives: [
        'Prepare strings and check intonation before a session',
        'Build the habit of tuning before every take',
        'Find and kill single-coil hum and string noise at the source',
        'Measure your room noise floor with your own mic',
      ],
      steps: [
        {
          type: 'text',
          title: 'Recording is a magnifying glass',
          body: `Playing live, a slightly sour chord or a bit of hum disappears into the room and the moment. A recording plays it back **exactly the same way, every time**, through headphones, in a car, louder than your amp. And when you double-track, every tuning problem is doubled too.

So the pro move is boring: fix the guitar and the signal **before** you press record. Ten minutes of prep beats two hours of "fixing it in the mix" (which usually means *not* fixing it).`,
        },
        {
          type: 'keyNumbers',
          title: 'Prep numbers',
          items: [
            { label: 'Fresh strings', value: '1 day', note: 'New strings stretch and drift for a few hours. Put them on the day before, play them in, retune.' },
            { label: 'Dead strings', value: '~4–8 wks', note: 'Of regular playing: dull, harder to keep in tune, intonation suffers. Depends on your sweat and the string type.' },
            { label: 'Reference pitch', value: 'A = 440 Hz', note: 'Make sure your tuner, the DAW and any virtual instruments agree.' },
            { label: 'Tune', value: 'every take', note: 'And between takes. Strings drift as they warm up under your hands and the lights.' },
            { label: 'Mains hum', value: '50 / 60 Hz', note: '60 Hz in North America, 50 Hz in most of the rest of the world, plus harmonics (120/180 or 100/150 Hz…).' },
            { label: 'Noise floor goal', value: '< −55 dBFS', note: 'RMS of your silent room through your mic. Below −60 is excellent for home recording.' },
          ],
        },
        {
          type: 'steps',
          title: 'Check your intonation in 5 minutes',
          items: [
            { title: 'Tune the open string', body: 'Use a good clip-on or plugin tuner (strobe mode if you have it). Play the way you normally do, not extra-softly.' },
            { title: 'Play the 12th-fret harmonic', body: 'Touch the string lightly over the 12th fret. It should read perfectly in tune (it is physically half the string).' },
            { title: 'Play the fretted 12th-fret note', body: 'Press normally (this is the [[intonation]] check). If it reads **sharp**, the string is too short: move the saddle **back** (away from the neck). If **flat**, move it **forward**.' },
            { title: 'Retune and repeat', body: 'Every saddle move changes the open tuning. Repeat until open, harmonic and fretted 12th all agree within a couple of cents. Do all six strings.' },
            { title: 'No screwdriver comfort?', body: 'Any guitar shop does a setup cheaply. Before a serious session it is worth every cent, especially if you are about to double-track.' },
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"Tune before EVERY take. Yes, every one."',
          body: `The single most repeated guitar-recording advice on Gearspace, r/WeAreTheMusicMakers and r/guitar. Engineers who record bands for a living keep a tuner on the floor and make players check between takes. Also: **tune the way you play**. If you dig in hard on the record, tune with the same attack, because hard picking pulls notes sharp.`,
        },
        {
          type: 'text',
          title: 'Hum, buzz and string noise',
          body: `**[[single-coil hum|Single-coil hum]]** is the big one for Strat and Tele players. Single coils act like antennas for the electromagnetic field around monitors, computers, phone chargers, dimmers and fluorescent lights.

- The hum is **directional**: sit, play a chord, and slowly rotate your chair. You can often find a position where it drops by 10 dB or more.
- Move away from the computer screen and power bricks. Turn off LED dimmers.
- Positions 2 and 4 on a Strat (two pickups together) are hum-cancelling.
- A [[noise gate]] helps between riffs, but fixing the source is always cleaner.

**String noise** (finger squeaks, open strings ringing, pick clicks) is part of the instrument, but a mic or a high-gain amp exaggerates it. Mute strings you're not playing with your fretting hand, use a hair tie or fret wrap on the headstock side for tight metal riffs, and try a bit of finger lubricant (or just washing your hands) for squeaks.`,
        },
        {
          type: 'table',
          title: 'Noise sources and fixes',
          headers: ['Noise', 'Sounds like', 'Fix at the source'],
          rows: [
            ['Single-coil hum', 'Steady 50/60 Hz buzz', 'Rotate away from screens, humbucking pickup position, power off dimmers'],
            ['Ground loop', 'Hum that changes when you touch gear', 'Plug everything into the same power strip, try a different USB port, ground-lift DI box'],
            ['Noisy pedals', 'Hiss and whine', 'Isolated pedal power supply, fewer gain pedals, noise gate at the end'],
            ['Open strings', 'Ringing, "wash" in palm mutes', 'Muting technique, fret wrap'],
            ['Phone notifications', 'RF chirp, buzz, beeps', 'Airplane mode, Do Not Disturb, phone away from the amp/pickups'],
            ['Fridge, AC, fans, traffic', 'Low rumble, hiss', 'Turn them off, record at quieter times, close windows'],
          ],
        },
        {
          type: 'widget',
          widget: 'rec-mic-studio',
          title: 'Measure your room noise',
          caption: 'Enable your mic (phone, USB mic or laptop), press **Measure room noise** and stay silent for 3 seconds. Then turn off the fan / move the laptop / close the window and measure again. Every dB you win here is a dB you never have to fix later.',
        },
        {
          type: 'checklist',
          title: 'Pre-session checklist',
          items: [
            'Strings changed yesterday (or at least not dead), stretched and retuned',
            'Intonation checked at the 12th fret',
            'Tuner on the desk or floor, same reference pitch as the DAW (A = 440 Hz)',
            'Phone in airplane mode, notifications off',
            'Fans, AC and fridge off if you can; door and window closed',
            'Comfortable chair without arms (or your strap set to the height you practice at)',
            'Picks, capo, slide, spare strings within reach',
            'Click tempo set, headphones on and comfortable',
          ],
        },
        {
          type: 'daw',
          title: 'Put a tuner and a click in your session',
          intro: 'Every DAW has a tuner and a metronome. Set them up once in a template so they are always there.',
          steps: {
            bandlab: [
              'Open a project and add an **Instrument > Guitar** (or **Voice/Mic**) track.',
              'Tap the **tuner** icon (on mobile it is in the track input options; on web, in the track\'s input/effects area) and tune.',
              'Set the tempo at the top, and turn on the **metronome** icon. Use the count-in option so you get a bar before recording starts.',
            ],
            reaper: [
              'Insert a track, arm it, and choose your input (mono **Input 1**).',
              'Open the track **FX** and add **ReaTune** (Cockos): it is a tuner and pitch tool in one.',
              'Click the **metronome** button on the transport (right-click it for settings, including **count-in before recording**).',
            ],
            garageband: [
              'Create an **Audio > Guitar or Bass** track.',
              'Click the **tuning fork** icon in the LCD (or press **T**) to open the tuner.',
              'Turn on the **metronome** and **count-in** buttons in the control bar.',
            ],
            ableton: [
              'Create an audio track and set **Audio From** to your input.',
              'Drag **Tuner** (Audio Effects > Utilities) onto the track.',
              'Turn on the **metronome** (top-left) and set **Count-In** to 1 bar in the metronome dropdown.',
            ],
            fl: [
              'In the **Mixer**, select a free insert and choose your input from the input dropdown (top right of the mixer).',
              'Add **Fruity Tuner** to that insert.',
              'Enable the **metronome** and **countdown before recording** buttons in the toolbar.',
            ],
            logic: [
              'Create an audio track with your input selected.',
              'Click the **tuning fork** in the control bar (or use the Tuner plug-in).',
              'Turn on the **Metronome** and **Count-in** buttons in the control bar.',
            ],
            cubase: [
              'Create a mono audio track, set the input bus, record-enable it.',
              'Insert the **Tuner** plug-in.',
              'Turn on the **Click** in the transport and set **Precount** in the metronome setup.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your fretted 12th-fret note on the G string reads **sharp** compared to the 12th-fret harmonic. What do you do?',
              choices: ['Move the saddle toward the neck', 'Move the saddle away from the neck (lengthen the string)', 'Raise the action', 'Nothing, the harmonic is wrong'],
              answer: 1,
              explain: 'Sharp means the vibrating length is too short. Move the saddle back, away from the neck, then retune and check again.',
            },
            {
              q: 'Why does a small tuning problem matter more when you double-track?',
              choices: [
                'It doesn\'t matter; doubles hide tuning',
                'Two slightly different tunings beat against each other, so the chord sounds sour and "chorusy" in a bad way',
                'DAWs re-tune doubles automatically',
                'Because doubles are always louder',
              ],
              answer: 1,
              explain: 'Two takes a few cents apart create beating. A little difference sounds wide; a lot sounds out of tune. Tune before every take.',
            },
            {
              q: 'Your Strat hums while you record next to the computer. What is the FIRST thing to try?',
              choices: ['A noise gate plugin', 'Rotate your position and move away from the screen', 'Turn the amp up', 'Use more distortion'],
              answer: 1,
              explain: 'Single-coil hum is directional. Changing your angle and distance to the noise source often removes most of it. Gate only what remains.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'The 2-minute tuning drift test',
          body: `Tune perfectly. Record yourself (phone or USB mic is fine) playing a big open E chord, then play your hardest riff for two minutes, then record the same E chord again. Check the tuner. How far did each string drift?

Most people are shocked: a few cents of drift after a couple of minutes of hard playing is normal, and it's exactly why pros tune before every take. Write down your number.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm07-di-and-amp-sims',
      title: 'DI + Amp Sims: The Home Studio Standard',
      summary: 'Record the clean DI, play through an amp sim, and keep every tone decision reversible.',
      minutes: 14,
      xp: 70,
      level: 'beginner',
      objectives: [
        'Set up a guitar DI signal chain with a Hi-Z input and proper gain',
        'Understand why you always record the clean DI',
        'Know the main free and paid amp sims, NAM captures and IRs',
        'Use the boost-into-amp trick and fizz filters',
        'Understand reamping, in the box and with hardware',
      ],
      steps: [
        {
          type: 'text',
          title: 'The chain',
          body: `This is how the majority of home guitar recording is done today, from bedroom demos to big-budget metal records:

**Guitar → [[hi-z|Hi-Z]] instrument input on an [[audio interface]] → DAW track → [[amp sim]] plugin → (cab [[impulse response|IR]]) → your ears**

The interface records a clean, quiet [[di]] signal. The amp, the pedals, the cabinet, the mic and the room are all simulated in software *after* the recording. That means you can change every tone decision later. Silent at 2 a.m., too.

**No interface yet?** Phone guitar interfaces (IK iRig 2 / iRig HD X, Line 6 Sonic Port VX) do the same job into BandLab or GarageBand on a phone, and amps with a USB output (Boss Katana, Fender Mustang LT/GTX, Positive Grid Spark, Line 6 Catalyst/POD Go, IK TONEX One) act as their own audio interface.`,
        },
        {
          type: 'keyNumbers',
          title: 'DI recording numbers',
          items: [
            { label: 'Hi-Z input impedance', value: '~1 MΩ', note: 'Passive pickups need it. A line input (~10–20 kΩ) sounds thin and dull.' },
            { label: 'DI peak level', value: '−12 to −6 dBFS', note: 'On your hardest strum. Clean DI clipping is the classic beginner mistake: it can\'t be fixed.' },
            { label: 'Buffer size', value: '64–128', note: 'Samples. Low enough that the amp sim responds instantly while you play.' },
            { label: 'Round-trip latency', value: '< 10 ms', note: 'Above ~10–12 ms guitarists start to feel "behind". Under 6 ms feels like a real amp.' },
            { label: 'Fizz low-pass', value: '7–10 kHz', note: 'Shaves the harsh top end of high-gain sims.' },
            { label: 'Mud high-pass', value: '80–100 Hz', note: 'Tightens palm mutes and leaves room for kick and bass.' },
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Always record the clean DI',
          body: `Put the amp sim on the track as an **insert** and monitor through it, but record the **dry DI**. In almost every DAW that's the default: inserts process playback, they aren't printed into the file. You play with a great tone and still keep a clean DI you can re-amp with any sim, any IR, any gain setting, months later. That's "[[reamping]] in the box".

If you ever record a real amp or a modeler's wet output, record a DI alongside it whenever your hardware allows (many modelers send wet + DI over USB).`,
        },
        {
          type: 'table',
          title: 'Amp sims worth knowing',
          headers: ['Plugin', 'Price', 'Why people use it'],
          rows: [
            ['**[[nam|Neural Amp Modeler (NAM)]]**', 'Free, open source', 'Machine-learning captures of real amps and pedals. Thousands of free captures on **ToneHunt**. Shockingly real.'],
            ['**Guitar Rig 7 Player** (Native Instruments)', 'Free tier', 'A solid selection of amps, cabs and effects; a full rack-style workflow.'],
            ['**AmpliTube 5 CS** / **TONEX CS** (IK Multimedia)', 'Free tiers', 'Starter amps and cabs; TONEX plays captures (Tone Models) and has a big community library.'],
            ['**Neural DSP Archetype** series (Gojira, Plini, Nolly, Petrucci, Cory Wong, Tim Henson, Rabea…)', 'Paid, free trials', 'All-in-one artist suites: amps, cabs with mic placement, pedals. The modern metal/prog standard.'],
            ['**Line 6 Helix Native**, **Positive Grid BIAS FX**', 'Paid', 'Huge amp/effect libraries; Helix Native matches Helix hardware presets.'],
            ['**Ignite Amps**, **ML Sound Lab** freebies, **TSE X50 / R47**, **LePou**', 'Free', 'Classic free high-gain amps, beloved on forums for metal.'],
            ['BandLab / GarageBand built-ins', 'Free', 'Good enough to write and demo, especially on a phone with an iRig.'],
          ],
          caption: 'Prices and free tiers change; check each developer\'s site. Capture-based tools (NAM, TONEX, Kemper, Quad Cortex) model one amp at one setting per capture.',
        },
        {
          type: 'text',
          title: 'IRs: the cab is 80% of the tone',
          body: `An amp sim without a cabinet sounds like a fizzy wasp in a tin can. The speaker cabinet and the mic on it are the biggest filter in the whole chain, which is why forum wisdom says **the [[cab sim|cab]] is 80% of the tone**.

An **[[impulse response]]** is a recorded fingerprint of a specific cab + speaker + mic + position. Turn off your sim's built-in cab and load IRs into an IR loader (built into most sims, or free: Ignite **NadIR**, **LeCab2**, Two Notes **Wall of Sound** free mode). Good IR sources: OwnHammer, York Audio, Celestion, ML Sound Lab, plus many free packs.

Tip: if a tone sounds "almost right", try **five different IRs** before touching the amp knobs. It's usually faster.`,
        },
        {
          type: 'text',
          title: 'The boost-into-amp trick',
          body: `Metal and hard-rock players put a **[[tube screamer|Tube Screamer]]-style overdrive** in front of an already high-gain amp, with the pedal's **drive at zero and level up**. It doesn't add much distortion: it **cuts the low end before the amp** and pushes the mids. The result is a tighter, faster palm mute that doesn't flub into mud. Every amp sim includes a TS-style pedal; NAM users load a capture of a boosted amp, or a pedal capture before the amp capture.`,
        },
        {
          type: 'widget',
          widget: 'rec-gain-staging-amp',
          props: { startGain: 6 },
          title: 'Try the boost (and the gain knob)',
          caption: 'This is a clean synthesized DI running through an amp model, loudness-matched so you hear tone, not volume. Toggle **TS boost** and listen to the palm mutes tighten up. You\'ll come back to the gain knob in the last lesson of this module.',
        },
        {
          type: 'daw',
          title: 'Record a DI with an amp sim on the track',
          intro: 'Goal: hear the amp sim while you play, but record the clean DI.',
          steps: {
            bandlab: [
              'On the web or the app, plug in your guitar interface (iRig, USB amp) and add a **Guitar** track.',
              'Choose an amp preset from the track\'s effects/amp section. The preset is applied as an effect, so you can change it after recording.',
              'Set the input level so the hardest strum stays out of the red, arm, and record.',
              'Afterwards, try other amp presets on the same take: that\'s reamping in the box.',
            ],
            reaper: [
              'Insert a track, set its input to your Hi-Z channel (**Input: Mono > Input 1**), arm it and turn **record monitoring on**.',
              'Click the track **FX** button and add your amp sim (e.g. NAM) and an IR loader. FX in the normal FX chain are **not** printed: REAPER records the dry input.',
              '(Only **Input FX**, the separate record-input FX chain, get printed into the file. Leave it empty for a dry DI.)',
              'Set the buffer in **Options > Preferences > Audio > Device** to 64–128 samples, then record.',
            ],
            garageband: [
              'Create an **Audio** track with the **guitar** icon, choose your interface input and turn on **monitoring**.',
              'Pick an amp in **Amp Designer** / Smart Controls (or load a third-party AU sim in the Plug-ins area).',
              'Record. GarageBand records the dry signal, so you can change amps later.',
            ],
            ableton: [
              'Create an audio track, set **Audio From** to your interface input (mono), set **Monitor** to **In** (or Auto) and arm it.',
              'Drop an amp sim (Live\'s **Amp** + **Cabinet**, or a plugin) on the track. Effects aren\'t printed into the recording.',
              'Set the buffer in **Preferences > Audio** to 64–128 samples and record.',
            ],
            fl: [
              'In the **Mixer**, pick a free insert and set its **input** to your guitar channel.',
              'Load an amp sim + IR loader in that insert\'s effect slots.',
              'Arm the insert for recording and record into the Playlist. FL records the mixer input dry, so the sim stays editable.',
              'Lower the buffer in **Options > Audio settings** if the latency feels sluggish.',
            ],
            logic: [
              'Create an audio track, set the input to your Hi-Z channel, enable **input monitoring**.',
              'Insert **Amp Designer** + **Pedalboard** or a third-party sim. Inserts are not printed.',
              'Set the I/O buffer to 64–128 in **Settings > Audio**, and record.',
            ],
            cubase: [
              'Create a mono audio track with your Hi-Z input, enable **Monitor**.',
              'Insert **VST Amp Rack** or a third-party sim. Cubase records the dry input by default.',
              'Lower the buffer in **Studio > Studio Setup > (your driver)** and record.',
            ],
            studiopro: [
              'Add a mono audio track with your instrument input, enable monitoring.',
              'Insert **Ampire** (built-in) or any third-party sim; record dry as normal.',
            ],
          },
        },
        {
          type: 'text',
          title: 'Reamping',
          body: `**In the box:** just change the plugin settings on your recorded DI. Try a different NAM capture, swap IRs, lower the gain. Bounce/freeze when you've decided.

**With a real amp:** send the DI out of your interface through a **reamp box** (it converts line-level, low-impedance output back to the high-impedance, guitar-level signal an amp expects), into the amp, mic it (next lesson) and record the result on a new track. This is how producers record a guitarist once and decide the amp, the gain and the mic position later, in the mix.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Amp sims can\'t sound like real amps"',
          body: `That was true in 2005. Today, blind tests (and countless released records) show that well-chosen captures and IRs are indistinguishable from mic'd amps **in a mix**. The real differences: feel/response while playing (latency matters!), and the room/air of a real amp. Most "my amp sim sounds bad" problems are bad IRs, too much gain, or a clipping DI.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You put an amp sim on your track as an insert and record. What gets saved in the audio file in most DAWs?',
              choices: ['The amp-sim sound', 'The clean DI', 'Both on two channels', 'Nothing until you bounce'],
              answer: 1,
              explain: 'Inserts process playback; the recorded file is the dry input. That\'s what lets you change the tone later (reamping in the box).',
            },
            {
              q: 'Your clean DI peaks at 0 dBFS with red clip lights on the loudest strums. Why is this worse than "a bit too loud"?',
              choices: ['It isn\'t, amp sims distort anyway', 'Digital clipping is permanent harsh distortion baked into the DI, and the amp sim will amplify it', 'It only matters for vocals', 'It increases latency'],
              answer: 1,
              explain: 'Clipping flattens the waveform. Even through a high-gain sim it adds harsh, fizzy artifacts. Aim for −12 to −6 dBFS peaks.',
            },
            {
              q: 'Your high-gain tone is fizzy and the palm mutes are flubby. Which pair of moves is the classic fix?',
              choices: ['More gain + boost the lows', 'Low-pass around 7–10 kHz, high-pass around 80–100 Hz, and try a TS-style boost before the amp', 'Add reverb', 'Turn the IR off'],
              answer: 1,
              explain: 'Filter the fizz, tighten the bass before the amp, and audition IRs. Usually lower the gain too.',
            },
            {
              q: 'What does a reamp box do?',
              choices: ['Records two amps at once', 'Converts a line-level output back to a guitar-level, high-impedance signal for an amp', 'Removes latency', 'Adds tube warmth'],
              answer: 1,
              explain: 'Amps expect a guitar\'s level and impedance. The reamp box makes your interface output look like a guitar to the amp.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'One DI, five tones',
          body: `If you have any way to record a DI (interface, iRig into BandLab/GarageBand on a phone, or a USB amp with its sim turned off), record 8 bars of a rhythm riff **dry**. Then, without re-recording, try five different amp presets or NAM captures and at least three different IRs on that one take.

**No DI option yet?** Do it with BandLab's built-in amp presets on anything you can record, and write down which preset wins and why. You are training the "choose tone later" habit.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm07-micing-an-amp',
      title: "Mic'ing a Real Amp",
      summary: 'Center, edge, angle and distance: how a few centimeters of mic placement reshape the whole tone.',
      minutes: 13,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Hear and predict the tone of classic SM57 positions on a speaker',
        'Use distance and angle as tone controls',
        'Check and fix phase between two mics',
        'Mic an amp with a USB podcast mic or a phone',
        'Know the alternatives: USB-out amps, load boxes, modelers',
      ],
      steps: [
        {
          type: 'text',
          title: 'The speaker is not one sound source',
          body: `A guitar speaker radiates different frequencies from different parts of the cone. The **[[dust cap]]** in the middle throws the highs (bite, fizz, presence). As you move out toward the cone edge, the highs fall away and the low-mids take over. Add distance and you get the room; add angle and the top end softens.

That's why moving a mic **one or two centimeters** can change the tone more than any EQ knob. Before you reach for EQ, move the mic.`,
        },
        {
          type: 'widget',
          widget: 'rec-amp-mic',
          title: 'Amp Mic Placer',
          caption: 'Drag the SM57 across the speaker and change distance and angle while the guitar loops. Watch the presence region (yellow) and the low end (blue) on the spectrum. Then try **Match this tone**: a hidden mic position plays, and you have to find it by ear.',
        },
        {
          type: 'table',
          title: 'Classic SM57 positions',
          headers: ['Position', 'Tone', 'Use it for'],
          rows: [
            ['Dead center of the dust cap, on-axis', 'Brightest, most aggressive, can be harsh', 'Cutting rhythm in a dense mix, dark amps'],
            ['Edge of the dust cap', 'Bite + body, the classic starting point', 'Almost everything. Start here.'],
            ['Halfway out on the cone', 'Warmer, rounder, fewer highs', 'Bright amps, clean tones, blues'],
            ['Near the cone edge', 'Dark and thick, can get woolly', 'Taming a harsh, fizzy amp'],
            ['Angled 30–45° [[off-axis]]', 'Smoother highs, less fizz', 'High-gain tones, harsh speakers'],
            ['1–3 cm from the grille', 'Tight, punchy, bass boosted by [[proximity effect]]', 'The modern close-mic sound'],
            ['30–60 cm or more back', 'More room, less focus, [[comb filtering]] from reflections', 'A second "room" mic blended underneath'],
          ],
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'The SM57: born 1965, still on every amp',
          body: `Shure's SM57 came out in 1965 and is probably the most-recorded microphone in history: on guitar amps and snare drums in nearly every studio on Earth, and on the US presidential lectern since the 1960s. It costs about $100, it survives being dropped, and its presence bump around 5–6 kHz flatters guitar speakers. The "SM57 on the cap edge" sound *is* rock guitar for most of us.`,
        },
        {
          type: 'text',
          title: 'Two mics, one cab: watch the phase',
          body: `A popular blend is an SM57 plus a ribbon (Royer R-121 style) or a Sennheiser MD421. But if the two capsules are at different distances from the speaker, the sound reaches them at slightly different times. Mixed together you get [[comb filtering]]: a hollow, thin, phasey tone.

- **Line up the capsules** at the same distance from the grille (a ruler helps).
- Solo both, flip **[[polarity]]** (Ø) on one: keep whichever setting sounds **fuller and has more low end**.
- Zoom in and **nudge** one track a fraction of a millisecond to align the waveforms (1 ms ≈ 34 cm of sound travel). Plugins like Sound Radix Auto-Align do this automatically.
- A mic behind an open-back cab is naturally inverted: always flip that one.`,
        },
        {
          type: 'daw',
          title: 'Flip polarity and align two mics',
          steps: {
            bandlab: [
              'BandLab has no polarity switch. Zoom all the way in on both tracks and **drag one region** (snap off) until the waveforms line up peak to peak.',
              'Better: avoid the problem by recording with one mic.',
            ],
            reaper: [
              'Click the **Ø** (phase invert) button on the track\'s mixer strip, or in the track\'s **Route** window.',
              'To nudge: select the item, turn snap off, and use the item **Nudge/set** dialog (**N**) to move it by samples or ms.',
            ],
            garageband: [
              'GarageBand has no polarity switch. Zoom in, turn off **Snap to Grid**, and nudge the region until both waveforms line up.',
              'Or load a free AU utility plugin with polarity invert.',
            ],
            ableton: [
              'Add **Utility** to one track and enable **Phz-L** and **Phz-R** (polarity invert).',
              'To nudge, use the track delay field (show it from the mixer section) in ms or samples.',
            ],
            fl: [
              'Add **Fruity Stereo Enhancer** and set **Phase inversion** to left + right (or use the polarity-reverse option on the mixer track, depending on your version).',
              'Nudge by moving the audio clip with snap off (**Alt-drag**) while zoomed in.',
            ],
            logic: [
              'Insert the **Gain** plug-in and click **Phase Invert** (left and right).',
              'Nudge with the region inspector **Delay** parameter or by zoomed-in dragging with no snap.',
            ],
            cubase: ['Click the **Phase** (Ø) button in the channel\'s **Pre** section.', 'Nudge with snap off, or use the track delay setting in the Inspector.'],
            protools: ['Insert the **Trim** plugin and engage **Ø**.', 'Nudge with the nudge value set to samples (e.g. 1 sample) and the + / − keys.'],
            studiopro: ['Insert **Mixtool** and enable **Invert Left** and **Invert Right**.', 'Nudge with the event\'s Delay setting or zoomed-in dragging.'],
          },
        },
        {
          type: 'text',
          title: 'Mic\'ing with a USB podcast mic or a phone',
          body: `**USB dynamic mic** (Samson Q2U, ATR2100x, Shure MV7+, Rode PodMic USB): these are close cousins of an SM57 (dynamic, cardioid, happy with loud sources). Put it **2–5 cm** from the grille at the cap edge, keep the amp at a moderate volume, and **turn the mic's gain way down** (and its companion-app processing off). Dynamic mics reject the room, which is perfect for a bedroom.

**Phone:** phones auto-limit and distort next to loud amps. Start **30–60 cm back**, aim the **bottom edge** (where the mic hole usually is) at the speaker, use a lossless/WAV recording app with auto-gain off, and do a loud test strum: if it crunches in a way the amp doesn't, back off. The room becomes part of the sound, so pick the deadest-sounding spot.

**Condenser USB mics** (Blue Yeti, many "gaming" mics) are sensitive and room-hungry: move them back and lower the gain, or use them on clean tones only.`,
        },
        {
          type: 'compare',
          title: 'Other ways to get a real amp sound',
          left: {
            title: 'Amps and modelers with USB audio',
            body: 'Boss Katana, Fender Mustang LT/GTX, Positive Grid Spark, Line 6 Catalyst / POD Go, Helix, Quad Cortex, TONEX One and many more appear as an **audio interface** over USB. You get a clean recorded signal with no mic and no room noise. Many send a **DI channel** too, for reamping later. For a guitarist without an interface, this is the best first option.',
          },
          right: {
            title: 'Load box + real tube amp',
            body: 'A **[[load box]]** (Two Notes Captor, Suhr Reactive Load, Boss Waza Tube Amp Expander, UA OX) replaces the speaker so you can crank a tube amp silently and record its line output into IRs. Real tube feel, zero neighbors complaining. **Never** run a tube amp\'s output with no speaker or load: it can damage the output transformer.',
          },
        },
        {
          type: 'steps',
          title: 'A 10-minute amp mic routine',
          items: [
            { title: 'Get the tone in the room first', body: 'Dial in the amp at a moderate volume. A bad amp tone can\'t be saved by a mic.' },
            { title: 'Start at the cap edge, 2–3 cm back, on-axis', body: 'Use a flashlight to find the dust cap through the grille cloth. Put a strip of tape on the cloth to mark it.' },
            { title: 'Record 8 bars and listen in headphones', body: 'Too harsh: move outward or angle 15–30°. Too dark: move toward the center. Too boomy: back off a few cm.' },
            { title: 'Move one variable at a time', body: 'Radius, then angle, then distance. Record a short clip for each and compare at the same level.' },
            { title: 'Lock it in and take a photo', body: 'Photograph the mic position so you can recreate the tone for overdubs or the next song.' },
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your mic\'d amp sounds harsh and fizzy. Before touching EQ, what\'s the first move?',
              choices: ['Move the mic toward the dust cap center', 'Move the mic toward the cone edge and/or angle it off-axis', 'Turn up the amp\'s presence knob', 'Add a second mic'],
              answer: 1,
              explain: 'Moving out from the center and angling off-axis both reduce the highs naturally. Move the mic before you EQ.',
            },
            {
              q: 'You blend two mics on one cab and the sound gets thinner, not bigger. Most likely cause?',
              choices: ['The mics are too expensive', 'Phase/time misalignment causing comb filtering', 'The amp is too loud', 'You need more reverb'],
              answer: 1,
              explain: 'Different distances = different arrival times. Flip polarity, align capsules, or nudge one track until the low end returns.',
            },
            {
              q: 'Recording an amp with your phone, the loud parts sound crunchy in a way the amp doesn\'t. What do you do?',
              choices: ['Move the phone closer', 'Move the phone back (30–60 cm) and turn off auto-gain/processing if possible', 'Turn the amp gain up', 'Switch to MP3'],
              answer: 1,
              explain: 'Phone mics overload near loud sources and their automatic limiting adds artifacts. Back off and disable processing.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Three positions, one riff',
          body: `With whatever mic you own (USB mic, phone, or the mic built into a USB amp setup), record the same 8-bar riff at three positions: **cap center**, **cap edge**, **halfway out**. Keep distance and amp settings identical. Label the files and listen blind (have someone shuffle them, or use BandLab's mute buttons with your eyes closed). Which did you prefer in the context of a drum loop? It's often not the one you liked soloed.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm07-recording-acoustic',
      title: 'Recording Acoustic Guitar',
      summary: 'The 12th-fret sweet spot, stereo pairs, over-the-shoulder, M/S, piezo blends and phone placement.',
      minutes: 13,
      xp: 70,
      level: 'beginner',
      objectives: [
        'Place a single mic (or phone) for a balanced acoustic tone',
        'Know why you never aim at the soundhole',
        'Choose between XY, spaced pair, over-the-shoulder and M/S',
        'Blend a piezo pickup with a mic',
        'Avoid the noises an acoustic recording exaggerates',
      ],
      steps: [
        {
          type: 'text',
          title: 'Where does an acoustic guitar sound like itself?',
          body: `An acoustic guitar radiates from the whole top, the soundhole, the neck and the back. No single spot sounds "like the guitar". Your ear, about a meter away, hears all of it blended. A close mic hears one part, exaggerated.

The universal starting point: **one mic 15–30 cm from where the neck meets the body (the 12th–14th fret), angled slightly toward the soundhole.** You get string detail from the neck and body from the top, in proportion.`,
        },
        {
          type: 'widget',
          widget: 'rec-acoustic-placement',
          title: 'Acoustic Placement Map',
          caption: 'Click the targets while the strum loops. Switch the mic type to hear how a USB dynamic or a phone changes things. Then try **Blind test**: can you tell the soundhole from the 12th fret by ear alone?',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Never point the mic straight at the soundhole',
          body: `The soundhole is a bass port: the air inside the body resonates (a Helmholtz resonance, roughly 90–110 Hz on a dreadnought) and blows out of it. A mic there captures a woofy, boomy low end that turns to mud next to bass and kick, and you'll spend the mix cutting 100–250 Hz. Move toward the neck, or angle the mic so the hole is off-axis.`,
        },
        {
          type: 'keyNumbers',
          title: 'Acoustic placement numbers',
          items: [
            { label: 'Sweet spot', value: '12th–14th fret', note: 'Where the neck joins the body, angled a little toward the soundhole.' },
            { label: 'Distance (condenser)', value: '15–30 cm', note: 'Closer = more bass and pick detail; farther = more natural, more room.' },
            { label: 'Distance (USB dynamic)', value: '10–20 cm', note: 'Dynamics are less sensitive and darker; get closer, boost highs later.' },
            { label: 'Phone', value: '20–30 cm', note: 'Bottom edge (mic hole) aimed at the 12th fret. Lossless mode, auto-gain off.' },
            { label: 'XY angle', value: '90–135°', note: 'Capsules touching. Mono-compatible stereo.' },
            { label: 'Piezo lead', value: '~0.6 ms', note: 'A mic 20 cm away hears the guitar ~0.6 ms after the pickup. Align when blending.' },
          ],
        },
        {
          type: 'table',
          title: 'Stereo and two-mic techniques',
          headers: ['Technique', 'How', 'Sound', 'Watch out'],
          rows: [
            ['**[[xy|XY]]**', 'Two small-diaphragm condensers, capsules touching, 90–135° apart, aimed at the 12th fret / body join', 'Focused, natural stereo', 'Modest width; very mono-safe'],
            ['**[[spaced pair|Spaced pair]]**', 'One mic at the 12th fret, one behind the bridge / lower bout, 30–60 cm apart', 'Wide, lush, big', 'Check mono for phase cancellation; follow the 3:1 rule'],
            ['**[[over-the-shoulder|Over the shoulder]] + 12th fret**', 'One mic near your ear looking down, one at the 12th fret', 'Natural "player\'s perspective" + detail', 'Align timing; the shoulder mic is farther away'],
            ['**[[mid-side|Mid/Side]]**', 'Cardioid facing the guitar + figure-8 sideways at the same spot', 'Width adjustable after recording', 'Needs a figure-8 mic; decode correctly (L = M + S, R = M − S)'],
            ['**Mic + [[piezo]]**', 'One mic at the 12th fret + the guitar\'s pickup into a DI', 'Mic tone with pickup punch and isolation', 'Piezo alone is quacky; align and blend it low'],
          ],
        },
        {
          type: 'compare',
          title: 'Mono or stereo?',
          left: {
            title: 'One mic (mono)',
            body: 'Best for strummed parts in a **band mix**. Easy, phase-proof, sits anywhere in the stereo field. Double-track it and pan the takes left/right for width (next lesson). With a single USB mic or a phone, this is your technique.',
          },
          right: {
            title: 'Two mics (stereo)',
            body: 'Best for **solo acoustic**, fingerstyle and sparse arrangements where the guitar *is* the record. Needs two matched mics and an interface with two inputs (most USB mics can\'t do this). Check mono compatibility.',
          },
        },
        {
          type: 'text',
          title: 'Phone and USB-mic specifics',
          body: `- **Phone:** use a tripod clamp, never hand-hold (handling noise). Airplane mode. In iOS Voice Memos turn on **Lossless**; on Android use an app that records WAV with auto-gain off (RecForge II, ASR, Audio Evolution, n-Track, or BandLab). Turn off "enhance", noise reduction and any "studio" effects. Do a loud strum test: if the strums squash and pump, back off a bit.
- **USB dynamic mic:** it'll sound darker than a condenser. Get a bit closer (10–20 cm), aim between the 12th fret and the soundhole edge, and plan to add a gentle high-shelf (+2 to +4 dB from ~5 kHz) in the mix. Watch out for proximity boom if you get too close.
- **Either:** record in the "deadest" spot you have (a carpeted room with a couch and curtains beats a kitchen). Hard walls close behind the guitar make it boxy.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"Move the mic, not the EQ"',
          body: `Ask any acoustic-recording thread what to do about a boomy or thin acoustic, and the answer is the same: **move the mic 5 cm and record again**. Engineers often have the player strum while they walk around the guitar with one ear (plugging the other) to find the spot that sounds best, then put the mic there.`,
        },
        {
          type: 'text',
          title: 'The noises acoustics reveal',
          body: `A close acoustic mic hears everything: **pick noise** (try a thinner or felt-edged pick), **string squeaks** on shifts (lift your fingers slightly, or tame them later with a de-esser/clip gain), **breathing** (turn your head away or breathe through your nose), **chair creaks** (sit on a solid stool), **clothing rustle** (no jackets, no zips, no bracelets) and **watch ticks**. Record 5 seconds of you sitting still with the guitar before each take: you'll hear what the mic hears.`,
        },
        {
          type: 'daw',
          title: 'Decode Mid/Side (or set up a mic + piezo blend)',
          intro: 'M/S decode is the same idea everywhere: duplicate the Side track, flip its polarity, pan the two Sides hard left/right, and put the Mid in the center. Mic + piezo is two mono tracks, aligned, blended.',
          steps: {
            bandlab: [
              'BandLab has no polarity switch, so M/S decoding isn\'t practical. Record **mono** with one mic (12th fret) and **double-track** it for width.',
              'If you have a piezo too, record it on a second track and blend it 6–12 dB under the mic.',
            ],
            reaper: [
              'Record Mid (cardioid) and Side (figure-8) to two tracks. Duplicate the Side track (**Ctrl+D** with the track selected).',
              'Pan Side A hard left, Side B hard right, and press **Ø** on Side B.',
              'Group the two Side faders; raise them for more width. Or use a M/S decoder plugin (e.g. a free Voxengo MSED) on one stereo track.',
            ],
            garageband: [
              'GarageBand can\'t invert polarity natively, so stick to **mono** or **XY** (two mics panned left/right) if your interface has two inputs.',
              'With one mic, record two takes and pan them left and right.',
            ],
            ableton: [
              'Record Mid and Side tracks. Duplicate the Side track.',
              'Pan the Sides hard L/R; on one, add **Utility** with **Phz-L** and **Phz-R** on.',
              'Or put both on one stereo track and use **Utility**\'s **Mid/Side** mode / width control.',
            ],
            fl: [
              'Record Mid and Side on two mixer inserts. Route the Side to two inserts panned hard left and right.',
              'On one of them, invert polarity (Fruity Stereo Enhancer **Phase inversion**).',
              'Or use a free M/S decoder plugin like **Voxengo MSED** on a single stereo insert.',
            ],
            logic: [
              'Record Mid and Side, then insert the **Direction Mixer** on a stereo track containing both, set **Input** to **MS**, and adjust **Spread** for width.',
              'For a mic + piezo blend: two tracks, align the piezo using the region **Delay** parameter, blend to taste.',
            ],
            cubase: ['Record M and S to two mono tracks. Duplicate the Side track (**Project > Duplicate Tracks**).', 'Pan the Sides hard L/R and press the **Phase** (Ø) button in the Pre section of one of them.', 'Group the Side faders and raise them for more width.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Where should a single mic start for a balanced strummed acoustic?',
              choices: ['Inside the soundhole', '15–30 cm from the 12th–14th fret, angled slightly toward the soundhole', 'Behind the guitar', '2 m away in the corner'],
              answer: 1,
              explain: 'The neck/body join gives string detail and body in balance. The soundhole is boomy; far away is roomy.',
            },
            {
              q: 'Which stereo technique is the most mono-compatible?',
              choices: ['Spaced pair 60 cm apart', 'XY (capsules touching)', 'One mic in front, one behind the player', 'Two phones on opposite walls'],
              answer: 1,
              explain: 'In XY the capsules are coincident, so sound arrives at both at the same time: no comb filtering when summed to mono.',
            },
            {
              q: 'Your piezo pickup alone sounds thin and quacky. Best fix?',
              choices: ['Boost 3 kHz', 'Blend it under a mic (time-aligned), or use an acoustic-imaging IR', 'Add distortion', 'Record it louder'],
              answer: 1,
              explain: 'Piezos capture string vibration at the saddle, not the body\'s sound. A mic (or a body IR) supplies what\'s missing.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Find your guitar\'s sweet spot',
          body: `With your phone or USB mic on a stand: record the same 4 bars at **the soundhole (20 cm)**, **the 12th fret (20 cm)**, **the 12th fret (40 cm)** and **over your shoulder**. Name the files, listen on headphones and on your phone speaker. Which sounds most like your guitar sounds *to you*? Save that position as your default, with a photo.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm07-double-tracking',
      title: 'Double-Tracking, Quad-Tracking & Panning',
      summary: 'Why two real takes sound huge, why copy-paste doesn\'t, and how to build a wall of guitar.',
      minutes: 13,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Explain why a copy-pasted double collapses to mono',
        'Record and pan real doubles and quad-tracks',
        'Use different voicings, capos and guitars for doubles',
        'Place leads and solos in the stereo field',
        'Tighten rhythm doubles without killing the feel',
      ],
      steps: [
        {
          type: 'text',
          title: 'The sound of rock records',
          body: `Listen to almost any rock, metal or pop-punk record on headphones: the rhythm guitars come from **hard left and hard right**, and the middle is left open for kick, snare, bass and vocal. That's not one guitar with a stereo effect. It's the same part **played twice** ([[double-tracking]]) and panned apart.

Your brain hears two near-identical performances in opposite ears, notices the tiny differences in timing, pitch and pick attack, and reads that as **one huge, wide guitar**.`,
        },
        {
          type: 'widget',
          widget: 'rec-double-track',
          title: 'Double-Track Lab',
          caption: 'Press play and step through the modes. Watch the goniometer: a thin **vertical line = mono**, a fat cloud = wide. Try **Copy-paste** with the copies panned hard L/R, then **Real double**. Then hit **Mono check** on the real double to see why it still works in mono.',
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "I\'ll just copy the track and pan it"',
          body: `Two identical copies panned hard left and right produce **exactly the same signal in both speakers**. That *is* mono: a phantom guitar dead center, just 3–6 dB louder. Nudging the copy by 10–30 ms doesn't fix it either: you get the [[haas effect]] (the sound jumps to one side) plus [[comb filtering]], and in mono it sounds hollow and phasey. Width comes from **differences between performances**. There's no shortcut: play it twice.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Les Paul, sound-on-sound, and the Beatles\' ADT',
          body: `In the late 1940s **Les Paul** stacked guitar parts on himself with "sound-on-sound": recording along with playback onto a second machine (first discs, then a modified Ampex tape recorder with an extra playback head), building whole orchestras of guitar from one player. Multitrack recording grew out of his experiments.

In 1966 at Abbey Road, John Lennon hated singing his vocals twice, so engineer **Ken Townsend** invented **ADT** (Artificial Double Tracking): a second tape machine playing a slightly delayed, wobbling copy. It's the ancestor of every chorus and doubler plugin, and the reason "fake doubles" have a sound of their own. But even the Beatles kept real doubles for the big guitar parts.`,
        },
        {
          type: 'text',
          title: 'Make the doubles different (on purpose)',
          body: `Real doubles of the **same part** are the foundation. To go further, make the two sides *complement* each other:

- **Different voicings:** open chords on the left, the same chords as higher triads or partial chords on the right.
- **Capo:** open G-shapes on one side, a capo at the 5th fret playing D-shapes on the other (same chords, different sparkle). A classic acoustic trick.
- **Different guitar/pickup:** humbucker on one side, single-coil on the other; Les Paul left, Tele right.
- **Different amp/IR:** same part, two sims or two IRs. The quad-track in the widget uses a second amp tone for the second pair.
- **Same tuning, same intonation:** all of this only works if both guitars are in tune with each other. Tune before every take.`,
        },
        {
          type: 'table',
          title: 'Panning layouts that work',
          headers: ['Arrangement', 'Layout', 'Notes'],
          rows: [
            ['Rock / punk rhythm', 'Take 1 hard L, take 2 hard R', 'The classic. Leave the center for vocal, kick, snare, bass.'],
            ['Metal [[quad-tracking|quad]]', 'Takes 1+3 left (100% and ~80%), 2+4 right', 'Different amp or guitar for the second pair. Watch the low-mids: high-pass and EQ carefully.'],
            ['Acoustic strum + electric', 'Acoustic doubles at ±60–80%, electrics hard L/R', 'Keeps the layers separated in the stereo field.'],
            ['Lead / solo', 'Center or slightly off (±10–20%)', 'Usually one take, with delay/reverb for space. A doubled lead (harmony or unison) can sit ±30–50%.'],
            ['Clean arpeggio + rhythm', 'Arpeggio one side ~50%, rhythm doubles hard L/R', 'Or a single arpeggio center with a stereo delay.'],
          ],
        },
        {
          type: 'steps',
          title: 'Recording a tight double',
          items: [
            { title: 'Nail take 1 first', body: 'Comp or punch until the first take is great. It\'s the reference.' },
            { title: 'Record take 2 against take 1', body: 'Listen to take 1 in your headphones while you play take 2. Lock to the attacks and the stops.' },
            { title: 'Match the ends of notes', body: 'Sloppy endings (one side ringing, the other muted) are the most obvious tell. Agree on exactly where each chord stops.' },
            { title: 'Tighten only the problems', body: 'For metal, editing DI doubles to the grid is standard. For everything else, fix only the obvious flubs and let the small differences live: they ARE the width.' },
            { title: 'Mono check', body: 'Sum the mix to mono. Real doubles get thicker; problems (copy-paste, delay tricks, wrong polarity) get hollow or vanish.' },
          ],
        },
        {
          type: 'daw',
          title: 'Record a second take and pan the pair',
          steps: {
            bandlab: [
              'Duplicate the guitar track\'s **settings**, not its audio: add a new track with the same instrument/amp preset.',
              'Arm the new track and record the part again while listening to the first.',
              'Pan the first track to **L 100** and the second to **R 100** with each track\'s pan control.',
            ],
            reaper: [
              'Right-click the track > **Duplicate tracks**, then delete the items on the copy (keeps FX and routing).',
              'Arm the copy, record take 2.',
              'Drag the pan knobs to **100%L** and **100%R**. Use the master **Mono** button (in the master track\'s right-click menu or a mono plugin) to check mono.',
            ],
            garageband: [
              'Select the track and choose **Track > Duplicate Track** (copies the settings, not the audio).',
              'Record take 2 on the new track.',
              'Open each track\'s pan knob (in the track header) and set **−64** (left) and **+63** (right).',
            ],
            ableton: [
              'Right-click the track > **Duplicate**, then delete the clip on the copy.',
              'Arm and record take 2. Set the pan knobs to **50L** and **50R** (Live\'s pan knobs go to 50 = hard).',
              'Check mono with **Utility** on the master set to **Mono**.',
            ],
            fl: [
              'Route take 2 to its own mixer insert (with the same amp chain; save the chain as a mixer state to reuse).',
              'Record take 2 into the Playlist.',
              'Pan the inserts hard left and hard right. Check mono with Fruity Stereo Shaper or the mono button on the master.',
            ],
            logic: [
              'Select the track, **Track > New Track With Same Channel Strip** (or Cmd+D) and record take 2.',
              'Pan to **−64** and **+63**. For quick doubles while looping, use **cycle recording** and pick takes from the take folder.',
            ],
            cubase: ['**Project > Duplicate Tracks**, delete the events on the copy, record take 2.', 'Pan hard left and right; check mono with the Control Room mono button.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You copy-paste a guitar track and pan the two copies hard left and right. What do you hear?',
              choices: ['A wide stereo guitar', 'A louder guitar in the center (mono)', 'The guitar disappears', 'A doubled guitar with chorus'],
              answer: 1,
              explain: 'Identical signals in both speakers are mono by definition. You only get louder, not wider.',
            },
            {
              q: 'Why do two REAL takes sound wide?',
              choices: ['Because they\'re louder', 'Because tiny differences in timing, pitch and attack make the left and right signals different (decorrelated)', 'Because of the pan law', 'Because DAWs add reverb'],
              answer: 1,
              explain: 'Width = difference between left and right. Two performances are never identical, and that difference is the width.',
            },
            {
              q: 'Where does a guitar solo usually go?',
              choices: ['Hard left', 'Center or slightly off-center, with delay/reverb for space', 'Hard right, doubled', 'Behind the drums'],
              answer: 1,
              explain: 'Leads are a focal point like the vocal; the rhythm doubles hold the sides.',
            },
            {
              q: 'A good trick for an acoustic double that complements the first take?',
              choices: ['Play it exactly the same but louder', 'Play the same chords with a capo higher up using different shapes', 'Detune it a quarter tone', 'Copy-paste and reverse it'],
              answer: 1,
              explain: 'Same harmony, different voicings and sparkle, so the two sides blend into something richer than either.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Your first wall of guitar',
          body: `In BandLab (phone or browser) or any DAW: record a 4-bar rhythm part, then record it **again** on a second track. Pan them hard left/right. Now, on a third track, copy-paste take 1 and compare: mute take 2 and play take 1 + its copy panned L/R. Hear the difference? If you're feeling brave, add takes 3 and 4 with a different amp preset and tuck them in at ~80% left and right.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm07-gain-and-bass',
      title: 'Gain Is Less Than You Think (+ Recording Bass)',
      summary: 'Why lower gain sounds bigger in a mix, the common guitar-recording mistakes, and how to record bass guitar.',
      minutes: 13,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Hear why high gain sounds smaller in a full mix',
        'Use crest factor and the spectrum to judge distortion',
        'Avoid the classic guitar-recording mistakes',
        'Record bass guitar with DI, amp sims and a parallel split',
      ],
      steps: [
        {
          type: 'text',
          title: 'The bedroom trap',
          body: `Alone in your room, more gain feels **massive**: sustain forever, harmonics everywhere, every note blooming. Then you put that tone in a mix with drums, bass and a vocal, and it turns into a fuzzy, flat blanket that somehow sounds *smaller* than the band's clean-ish demo.

Here's why: distortion is **compression**. It squashes the transients (the pick attack that gives rhythm its punch), fills every gap with sustain and noise, and spreads energy across the whole spectrum, right where the cymbals, snare crack and vocal need to live. Lower gain keeps the attack, and attack is what sounds big in a mix.`,
        },
        {
          type: 'widget',
          widget: 'rec-gain-staging-amp',
          props: { startGain: 8.5 },
          title: 'Find the bigness sweet spot',
          caption: 'Start at gain 8.5 **in the mix**, then slowly bring the knob down to around 4–5. Watch the **crest factor**: high = punchy transients, low = squashed wall. Flip to **Guitars solo** to experience the trap: solo, high gain feels huge.',
        },
        {
          type: 'keyNumbers',
          title: 'Gain rules of thumb',
          items: [
            { label: 'Back off the gain', value: '20–30%', note: 'From where it feels best soloed. The forum consensus, and what most producers do.' },
            { label: 'Doubles add saturation', value: '×2', note: 'Two hard-panned tracks sound more distorted than one. Another reason to back off.' },
            { label: 'Palm-mute tightness', value: 'HPF 80–100 Hz', note: 'Plus a TS-style boost before the amp.' },
            { label: 'Fizz control', value: 'LPF 7–10 kHz', note: 'Most guitar energy above that is just noise in a mix.' },
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "More gain = heavier"',
          body: `Many of the heaviest-sounding metal records use **less** amp gain than you'd guess; the weight comes from tight playing, doubled/quad-tracked parts, a great IR, a boosted front end and a well-recorded bass. Producers often have guitarists record with less gain than they want, and the guitarists only complain until they hear the mix.`,
        },
        {
          type: 'table',
          title: 'Common guitar recording mistakes',
          headers: ['Mistake', 'Fix'],
          rows: [
            ['Recording too hot / clipping the DI', 'Peaks −12 to −6 dBFS. Headroom is free.'],
            ['Out of tune, old strings', 'Fresh (played-in) strings, check intonation, tune every take.'],
            ['Too much gain', 'Back off 20–30%. Judge in the mix, not soloed.'],
            ['Copy-pasted "doubles"', 'Play it twice. Pan the two real takes.'],
            ['No high/low-pass', 'HPF 80–100 Hz, LPF 7–10 kHz on distorted guitars.'],
            ['Amp sim baked in, no DI', 'Record the DI dry; keep the sim on an insert.'],
            ['Boomy soundhole mic on acoustic', 'Move to the 12th–14th fret.'],
            ['Latency making the player late', '64–128 sample buffer; direct monitoring; wired headphones (Bluetooth adds 100–300 ms).'],
          ],
        },
        {
          type: 'text',
          title: 'Recording bass guitar',
          body: `Bass is where guitarists-turned-producers win or lose a mix. The standard home method: **DI first, always**, through the interface's Hi-Z input, peaking around −12 to −6 dBFS.

Then shape it with:
- **A bass amp sim** (Ampeg SVT-style sims, Darkglass-style drive pedals/sims, many free NAM bass captures), or no amp at all: a clean DI with compression and EQ is a classic sound.
- **The parallel split** (the modern rock/metal secret): duplicate the bass. On track 1 keep only the **lows** (low-pass ~200–400 Hz, clean, compressed). On track 2 **high-pass** ~200–400 Hz and add distortion for grind and note definition. Blend. Clean, solid sub + growl you can hear on a phone speaker.
- **Compression** to even out notes (bass dynamics vary a lot from string to string): ratio 4:1, a few dB of gain reduction.

**Playing:** mute strings you're not playing (bass rings sympathetically), keep plucking position and strength consistent, and lock to the kick. Fresh strings for bright, punchy styles; old/flatwound strings for vintage thump.`,
        },
        {
          type: 'daw',
          title: 'Set up a parallel bass split',
          steps: {
            bandlab: [
              'Record the bass DI. Duplicate the track (track menu > **Duplicate**).',
              'On track 1 use an EQ effect to cut the highs (low-pass). On track 2 cut the lows and add a distortion/amp effect.',
              'Balance the two faders; check it on your phone speaker.',
            ],
            reaper: [
              'Record the DI. Create a new track and add a **send** from the bass track to it (drag the bass track\'s route button to the new track).',
              'Bass track: **ReaEQ** low-pass ~300 Hz + **ReaComp**. Send track: ReaEQ high-pass ~300 Hz + a drive/amp sim.',
              'Put both in a folder for one master bass fader.',
            ],
            garageband: [
              'Record the bass DI on an audio track; duplicate the track (**Track > Duplicate Track**) and copy the region onto it (Option-drag).',
              'Track 1: **Channel EQ** with the high cut on. Track 2: low cut on + **Bass Amp Designer** or a distortion plugin.',
              'Blend with the track volume sliders.',
            ],
            ableton: [
              'Put the bass DI in an **Audio Effect Rack** with two chains.',
              'Chain 1: **EQ Eight** low-pass ~300 Hz + **Compressor**. Chain 2: EQ Eight high-pass ~300 Hz + **Pedal** (Distortion) or **Amp**.',
              'Blend with the chain volumes. (Or use **Multiband Dynamics**-style splitting with a rack and filters.)',
            ],
            fl: [
              'Route the bass channel to two mixer inserts (use the routing arrows at the bottom of the mixer).',
              'Insert A: **Fruity Parametric EQ 2** low-pass + **Fruity Limiter** (compressor mode). Insert B: EQ high-pass + **Distructor** / an amp sim.',
              'Blend the two insert faders.',
            ],
            logic: [
              'Record the DI, then use **Bass Amp Designer** on one track and a duplicate track with **Channel EQ** low-pass.',
              'Or try Logic\'s **Multipressor** on a single track for band-split compression.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why does a super-high-gain guitar often sound SMALLER in a full mix?',
              choices: [
                'It\'s quieter',
                'Distortion squashes transients and smears energy across the spectrum, masking drums and vocals',
                'The DAW limits it',
                'Because of the cab IR',
              ],
              answer: 1,
              explain: 'Attack and space sound big in a mix. Heavy distortion removes both.',
            },
            {
              q: 'In a parallel bass split, what does each path usually do?',
              choices: [
                'Both paths distorted at different levels',
                'One clean low-passed path for the sub/lows, one high-passed distorted path for growl and definition',
                'One path reversed',
                'One path in mono, one in stereo',
              ],
              answer: 1,
              explain: 'The lows stay clean and solid, and the distortion only colors the upper range where it adds definition.',
            },
            {
              q: 'What does a low crest factor on a guitar bus tell you?',
              choices: ['The guitar is out of tune', 'Peaks and average level are close together: transients are squashed (heavily distorted/compressed)', 'The guitar is clipping', 'The guitar is in mono'],
              answer: 1,
              explain: 'Crest factor = peak vs average level. Distortion pulls the peaks down toward the average.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'The 20% test',
          body: `Take your favorite high-gain preset (BandLab, GarageBand, NAM, anything). Record a rhythm part over a drum loop with it. Now **lower the gain about 20–30%** and record (or reamp) the same part. Put both in the mix with the drum loop and a bass part, loudness-match them, and listen on your phone speaker and on headphones. Which sounds bigger? Which sounds heavier? Write down what you hear.`,
        },
      ],
    },
  ],
};

export default mod;
