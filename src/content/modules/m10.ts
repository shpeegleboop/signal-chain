import type { Module } from '../types';

const mod: Module = {
  id: 'm10',
  code: 'M10',
  title: 'MIDI, Synths & Drums',
  tagline: 'MIDI, virtual instruments, synthesis and drum programming.',
  room: 'beatlab',
  color: '#8b5cf6',
  icon: '🎹',
  lessons: [
    /* ================================================================ */
    {
      id: 'm10-midi-basics',
      title: 'MIDI: sheet music for machines',
      summary: `MIDI isn't sound. It's a stream of instructions, and that's its superpower.`,
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Explain the difference between a MIDI track and an audio track',
        'Know what note on/off, velocity, CC and pitch bend carry',
        'Recognize the GM drum map numbers and .mid file types',
      ],
      steps: [
        {
          type: 'text',
          title: 'Notes, not noise',
          body: `When you record your guitar, the DAW stores **audio**: 44,100+ measurements of air pressure per second. When you record a keyboard part as [[midi]], the DAW stores **instructions**: *"key 60 down, velocity 92, at bar 3 beat 2... key 60 up 0.4 s later."*

No sound lives in a MIDI track. The sound comes from whatever instrument the instructions are sent to: a piano plugin, a drum sampler, a synth. Swap the instrument and the same part becomes strings, a bass, or a drum kit.

That's why MIDI is magic for a guitarist with no drummer or bass player: you can **write** parts, then fix a single wrong note, change the tempo, change the key, or change the drum kit, without re-recording anything.`,
        },
        {
          type: 'compare',
          title: 'Audio track vs MIDI track',
          left: {
            title: 'Audio (your guitar)',
            body: `- Stores the actual sound wave\n- Big files (≈10 MB/min at 24-bit/48k mono)\n- Edit = cut, move, fade, stretch (with artifacts)\n- Changing key or tempo degrades quality\n- Captures *everything*: tone, room, feel`,
          },
          right: {
            title: 'MIDI (programmed drums, keys)',
            body: `- Stores performance data only\n- Tiny files (a whole song ≈ 20–100 KB)\n- Edit any note's pitch, timing, length, velocity\n- Change tempo/key losslessly\n- Sound depends on the instrument plugin`,
          },
        },
        {
          type: 'table',
          title: 'What a MIDI stream actually carries',
          headers: ['Message', 'Range', 'What it does'],
          rows: [
            ['[[note on|Note On / Note Off]]', 'note 0–127, velocity 1–127', 'Starts/stops a note. Middle C = 60. A4 (440 Hz) = 69. Low E on guitar = 40.'],
            ['[[velocity|Velocity]]', '0–127', 'How hard the key was hit. Usually loudness + brightness + sample layer.'],
            ['[[cc|CC1]] Mod wheel', '0–127', 'Usually vibrato depth or a filter/timbre morph.'],
            ['CC7 Volume', '0–127', 'Channel volume (mix level of that instrument).'],
            ['CC10 Pan', '0–127', '64 = center.'],
            ['CC11 Expression', '0–127', 'Swells *within* a part (strings, brass). Think volume pedal.'],
            ['CC64 Sustain', '0–63 off, 64–127 on', 'The piano sustain pedal.'],
            ['[[pitch bend|Pitch bend]]', '0–16,383 (center 8192)', 'Smooth bends; range set on the synth (default ±2 semitones).'],
            ['Program Change', '0–127', 'Switch preset/patch.'],
            ['Aftertouch', '0–127', 'Pressure after the key is down (channel-wide or per key).'],
          ],
          caption: 'Every message is sent on one of 16 [[midi channel|MIDI channels]].',
        },
        {
          type: 'widget',
          widget: 'music-velocity-painter',
          props: { preset: 'flat' },
          title: 'Hear velocity do its thing',
          caption: `Start robotic (every hit at the same velocity), then paint accents on the beat and softer offbeats. Same notes, same timing: only velocity changed, and suddenly it grooves.`,
        },
        {
          type: 'keyNumbers',
          title: 'The General MIDI drum map',
          items: [
            { label: 'Kick', value: '36', note: 'C1 in most DAWs (C2 in some: octave naming varies!)' },
            { label: 'Snare', value: '38', note: 'D1. 40 = electric snare / rimshot alt.' },
            { label: 'Closed hi-hat', value: '42', note: 'F#1. 44 = pedal hat.' },
            { label: 'Open hi-hat', value: '46', note: 'A#1' },
            { label: 'Crash', value: '49', note: 'C#2. 57 = crash 2.' },
            { label: 'Ride', value: '51', note: 'D#2. 53 = ride bell.' },
          ],
        },
        {
          type: 'text',
          title: 'Timing, channels and files',
          body: `**Timing:** MIDI time is counted in ticks. [[ppq|PPQ]] (pulses per quarter note) is the resolution, commonly 480 or 960. At 480 PPQ a 16th note is 120 ticks, so tiny human pushes and drags survive.

**Channels:** 16 per port. [[general midi|General MIDI]] reserves **channel 10 for drums**, which is why a .mid drum file usually plays drums in any DAW.

**Files:** a [[standard midi file]] (.mid) is how MIDI moves between apps. **Type 0** squashes everything into one track; **Type 1** keeps separate tracks (drums, bass, keys). Export Type 1 when you can.

**The future:** [[mpe|MPE]] gives every note its own channel so each can bend independently (like a guitar string), and [[midi 2.0|MIDI 2.0]] (2020) raises resolution to 32-bit while staying backward compatible.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: '1983: the handshake that changed music',
          body: `Before MIDI, a Roland synth couldn't talk to a Sequential one. In January 1983 at the NAMM show, a Sequential Circuits Prophet-600 and a Roland Jupiter-6 were connected with a 5-pin cable and played each other. Dave Smith (Sequential) and Ikutaro Kakehashi (Roland) later shared a Technical Grammy for it. The 1.0 spec runs at a leisurely **31,250 bits per second**, and it's still in your DAW four decades later.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: `Myth: "MIDI sounds cheesy"`,
          body: `MIDI has no sound. The cheesy sound you remember is the cheap General MIDI synth chip in 90s sound cards. The same MIDI file played through a modern sampled drum kit or piano is indistinguishable from a recording to most listeners. Most of the drums on modern rock records you love were at least *triggered* by MIDI.`,
        },
        {
          type: 'daw',
          title: 'Create a MIDI track and load an instrument',
          steps: {
            bandlab: ['In the Studio, click **+ Add Track** and choose an instrument type (e.g. **Instrument** / virtual keyboard instruments, or the drum machine).', 'Pick a sound, then use the on-screen keyboard or your computer keys to play.', 'Click record to capture MIDI; double-click the region to open the MIDI editor.'],
            reaper: ['**Track > Insert virtual instrument on new track...**', 'Pick **ReaSynth** (built in) or **ReaSamplOmatic5000**, or any VSTi like Vital/Surge XT.', 'Arm the track, set its input to your MIDI device (or **View > Virtual MIDI keyboard**, Alt+B), and record.'],
            garageband: ['**Track > New Track > Software Instrument**.', 'Choose a patch from the Library on the left.', '**Window > Show Musical Typing** (Cmd+K) turns your computer keys into a keyboard.'],
            ableton: ['**Create > Insert MIDI Track** (Ctrl/Cmd+Shift+T).', 'Drag an instrument from the Browser (e.g. **Instruments > Drift** or **Drum Rack**) onto the track.', 'Press **M** to toggle the Computer MIDI Keyboard, arm the track, and play.'],
            fl: ['In the **Channel Rack**, click **+** and choose an instrument (FLEX, FL Keys, FPC...).', 'Right-click the channel > **Piano roll** (or select it and press F7).', 'Enable **Options > Typing keyboard to piano** to play from your computer keys.'],
            logic: ['**Track > New Software Instrument Track** (Opt+Cmd+S).', 'Choose a patch in the Library.', '**Window > Show Musical Typing** (Cmd+K).'],
            studiopro: ['Drag an instrument from the **Browser > Instruments** tab into the arrange view; a MIDI (instrument) track is created.', 'Pick your MIDI keyboard as the track input, arm and record.'],
            cubase: ['**Project > Add Track > Instrument**, choose e.g. HALion Sonic or Groove Agent SE.', 'Arm and record; **Studio > On-Screen Keyboard** (Alt+K) if you have no controller.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            { q: 'You recorded a keyboard part as MIDI with a piano sound. You now want it on strings. What do you do?', choices: ['Re-record it', 'Swap the instrument plugin on the track', 'Convert it to audio first', 'Pitch-shift the track'], answer: 1, explain: `MIDI is just instructions. Point them at a different instrument and the same performance plays strings.` },
            { q: 'Which MIDI note number is the kick drum in the General MIDI drum map?', choices: ['38', '42', '36', '49'], answer: 2, explain: `36 = kick, 38 = snare, 42 = closed hat, 49 = crash.` },
            { q: 'What does CC64 control?', choices: ['Volume', 'Pan', 'Sustain pedal', 'Mod wheel'], answer: 2, explain: `CC64 is the sustain pedal: values 64+ = pedal down. CC7 is volume, CC10 pan, CC1 mod wheel.` },
            { q: 'You want to send a song idea with separate drum, bass and keys parts to a friend using a different DAW. Best file?', choices: ['A Type 0 .mid', 'A Type 1 .mid', 'An MP3', 'Your DAW project file'], answer: 1, explain: `Type 1 keeps the parts on separate tracks, and every DAW can open a .mid file.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Spot MIDI in the wild (phone OK)',
          body: `Open GarageBand (iOS) or BandLab (any phone). Create one instrument track, play 4 bars on the on-screen keys, then open the editor and **drag one note to a different pitch** and **change one note's velocity**. Now switch the instrument to a completely different sound. You just did the two things audio can never do cleanly: edit a single note and re-orchestrate after recording.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm10-piano-roll',
      title: 'The piano roll: drawing music',
      summary: 'Draw, quantize, swing, humanize: the editor where most modern music is built.',
      minutes: 13,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Draw, move, resize and delete notes',
        'Use quantize, quantize strength, swing and humanize musically',
        'Use scale lock, chord and arpeggiator tools to write faster',
      ],
      steps: [
        {
          type: 'text',
          title: 'Read it like a fretboard turned sideways',
          body: `The [[piano roll]] is a grid: **pitch goes up** (piano keys on the left), **time goes right** (bars and beats on top). Each note is a bar: where it starts, how long it lasts, how high it is. Velocity usually shows as a lane underneath or as the note's color.

Guitarist translation: each row is one semitone, exactly like one fret. Moving a note up 7 rows = moving up 7 frets = a perfect 5th. Your fretboard knowledge transfers directly.`,
        },
        {
          type: 'widget',
          widget: 'music-piano-roll',
          props: { root: 'A', scale: 'minor pentatonic', preset: 'melody', bpm: 96 },
          title: 'Piano roll playground',
          caption: `Click to draw, drag to move, drag the right edge to resize, right-click (or erase mode) to delete. Turn on scale lock: rows outside A minor pentatonic dim out, just like the box shape you already know.`,
        },
        {
          type: 'table',
          title: 'Same tools, different names',
          headers: ['Concept', 'What it does', 'Typical names'],
          rows: [
            ['[[quantize|Quantize]]', 'Snaps notes to the grid', 'Quantize (Q in Logic, Cubase, Studio Pro; Ctrl+U in Ableton; Alt+Q quick quantize in FL)'],
            ['Quantize strength', 'Moves notes only part-way (e.g. 60%)', 'Strength / Amount / Q-Strength'],
            ['[[swing|Swing]]', 'Delays every 2nd 8th or 16th', 'Swing knob (FL channel rack), Groove Pool (Ableton), Swing in Quantize (Logic, Cubase)'],
            ['[[humanize|Humanize]]', 'Randomizes timing/velocity slightly', 'Humanize (Studio Pro, Logic), Randomize (FL Alt+R), Humanize action (REAPER)'],
            ['[[scale lock|Scale lock]]', 'Highlights/forces in-key notes', 'Scale mode (Ableton 12), Scale Quantize (Logic), Scale highlighting (FL), Key Editor scale assistant (Cubase)'],
            ['Chord tools', 'Stamp a whole chord with one click', 'Chord stamps (FL), Chord Track (Cubase), Chord Trigger (Logic), Chord / MIDI tools (Ableton 12)'],
            ['[[arpeggiator|Arpeggiator]]', 'Turns held chords into patterns', 'Arpeggiator (Ableton MIDI effect, Logic MIDI FX), Arp in FL channel settings'],
          ],
        },
        {
          type: 'compare',
          title: 'Quantize: 100% vs feel',
          left: {
            title: '100% quantize',
            body: `Every note dead on the grid. Perfect for electronic music, 808 hats and arpeggios. On a "played" part (piano, bass, drums meant to sound like a band) it can sound stiff and lifeless.`,
          },
          right: {
            title: '50–80% strength + a little swing',
            body: `Notes move most of the way toward the grid but keep a bit of the original push and pull. This is how most producers tighten real performances. Add 52–58% swing on 16ths for a subtle bounce.`,
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: quantize to what you played',
          body: `If your part has 16th notes, quantizing to 8ths will drag half of them onto the wrong beat. Set the grid to the **smallest note value you actually played** (and use a triplet grid for triplets). Also: quantize **before** you add humanize, never after.`,
        },
        {
          type: 'steps',
          title: 'A fast workflow for writing a part',
          items: [
            { title: 'Set the key first', body: `Turn on scale lock/highlighting for your song's key so wrong notes are obvious.` },
            { title: 'Play it in, even badly', body: `Use a MIDI keyboard, the computer keys, or a phone app. Played parts start with real feel.` },
            { title: 'Fix pitches, then quantize', body: `Drag wrong notes to the right row, then quantize at ~70% strength.` },
            { title: 'Shape velocity', body: `Accent downbeats and important notes; pull fills and passing notes down.` },
            { title: 'Check lengths', body: `Legato parts (pads, bass) should touch the next note; plucky parts should be short. Most DAWs have a "legato" command.` },
          ],
        },
        {
          type: 'daw',
          title: 'Open the editor, quantize and swing',
          steps: {
            bandlab: ['Double-click a MIDI region to open the editor at the bottom.', 'Click to add notes, drag to move, drag edges to resize.', 'Use the **Quantize** option in the editor toolbar and choose a grid value.'],
            reaper: ['Double-click a MIDI item to open the **MIDI editor**.', 'Select notes (Ctrl+A), then **Edit > Quantize...** to choose grid, strength and swing.', 'Set the grid with the dropdown at the bottom; enable **Key snap** and pick a scale in the bottom bar to highlight in-key rows.'],
            garageband: ['Double-click a green region to open the **Piano Roll** editor.', 'In the Region inspector on the left, use **Time Quantize** (e.g. 1/16 Note) and the **Strength** slider.', 'The same menu has swing options like **1/16 Swing Light/Heavy**.'],
            ableton: ['Double-click a MIDI clip to open it. Press **B** to toggle Draw Mode.', 'Select notes and press **Ctrl/Cmd+U** to quantize; **Ctrl/Cmd+Shift+U** opens Quantize settings (grid + amount).', 'For swing, drag a groove from **Browser > Grooves** onto the clip (or into the Groove Pool) and adjust Amount.'],
            fl: ['Open the **Piano roll** (F7). Left-click draws, right-click deletes, drag the right edge of a note to resize.', '**Alt+Q** = quick quantize; **Tools > Quantize** (Ctrl+Q) for strength options.', "Turn the channel's **Swing** knob in the Channel Rack for step-sequenced patterns; **Tools > Randomize** (Alt+R) to humanize."],
            logic: ['Double-click a region to open the **Piano Roll**.', 'Select notes and press **Q** to quantize using the value in the inspector; adjust **Strength** and **Swing** there.', '**Scale Quantize** in the inspector snaps notes to a key.'],
            studiopro: ['Double-click a part to open the editor. **Q** quantizes at 100%, **Alt+Q** at 50%.', 'Open the Quantize panel (the Q button in the toolbar) for grid, swing and strength; **Action > Humanize** adds variation.'],
            cubase: ['Double-click a MIDI part to open the **Key Editor**.', 'Choose the grid in the **Quantize Presets** dropdown, select notes and press **Q**.', '**Edit > Quantize Panel** has Swing and iQ (strength) settings.'],
          },
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Write chords as a guitarist would',
          body: `Pianists stack chords in close position; guitar chords are **spread out** (an open E chord spans two octaves). When you program guitar-like parts or pads, copy your real voicings: put the root low, spread the 3rd and 5th upward, and slightly stagger note starts (5–20 ms) low-to-high to fake a strum.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Your 16th-note hi-hat part sounds stiff after quantizing. What is the most musical fix?', choices: ['Quantize again at 1/32', 'Lower quantize strength and add slight swing + velocity variation', 'Delete half the notes', 'Turn up the reverb'], answer: 1, explain: `Feel comes from small timing offsets and dynamics. Partial strength keeps some timing; swing and velocity variation add groove.` },
            { q: 'Moving a note up 5 rows in the piano roll equals what on guitar?', choices: ['5 strings', '5 frets (a perfect 4th)', 'An octave', 'A whole step'], answer: 1, explain: `Each row is one semitone = one fret. 5 semitones is a perfect 4th.` },
            { q: 'You quantize a part containing 16th-note fills to a 1/8 grid. What happens?', choices: ['Nothing changes', 'Some 16ths get dragged onto 8th positions, colliding or shifting', 'They become triplets', 'It gets swung'], answer: 1, explain: `Notes snap to the nearest grid line, so every off-grid 16th moves to an 8th position. Always quantize to the smallest value you played.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Steal your own riff',
          body: `Pick a guitar riff you know by heart (anything, even 2 bars). Draw it into a piano roll (BandLab on your phone works), one note per fret position. Turn on scale lock for its key. Quantize at 100% and listen; then undo and try 60%. Then export or save it: next lesson you'll put a synth on it.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm10-synthesis',
      title: 'Synthesis: build a sound from scratch',
      summary: 'Oscillator, filter, envelope, LFO. Four blocks and you can make almost anything.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Name the blocks of a subtractive synth and what each does',
        'Shape sounds with filter cutoff, resonance and ADSR',
        'Know the main synthesis types and which free synths to get',
      ],
      steps: [
        {
          type: 'text',
          title: 'Your guitar rig is already a synth',
          body: `A guitar string is an [[oscillator]]. Your tone knob is a low-pass [[filter cutoff|filter]]. A wah pedal is a resonant filter you sweep with your foot. Picking hard vs soft, then letting a note ring, is an envelope. A tremolo pedal is an [[lfo|LFO]] on volume.

[[subtractive synthesis|Subtractive synthesis]] works exactly like that: start with a bright, buzzy waveform, **subtract** with a filter, and **shape** over time with envelopes.`,
        },
        {
          type: 'table',
          title: 'The signal path of a subtractive synth',
          headers: ['Block', 'Key controls', 'Guitar equivalent'],
          rows: [
            ['[[oscillator|Oscillator]]', 'Waveform (sine, triangle, saw, square), octave, detune, [[unison]]', 'The string + pickup'],
            ['Filter', '[[filter cutoff|Cutoff]], [[resonance]], type (low-pass, high-pass, band-pass), env amount, key tracking', 'Tone knob / wah'],
            ['Amp envelope', '[[adsr|ADSR]]: attack, decay, sustain, release', 'Pick attack and how long it rings'],
            ['Filter envelope', 'Its own ADSR + amount', 'An auto-wah / envelope filter pedal'],
            ['[[lfo|LFO]]', 'Rate, depth, shape, destination (pitch/filter/amp), tempo sync', 'Vibrato / tremolo pedal'],
            ['[[glide|Glide]]', 'Glide time', 'Slide guitar'],
          ],
        },
        {
          type: 'widget',
          widget: 'music-synth-builder',
          props: { preset: 'init' },
          title: 'Synth Builder',
          caption: `Play with the A–K keys on your keyboard. Watch the signal pulse through the cables. Try: saw wave, cutoff low, resonance up, filter envelope amount up = instant squelchy bass.`,
        },
        {
          type: 'keyNumbers',
          title: 'Starting points that just work',
          items: [
            { label: 'Pluck', value: 'A 0 · D 200 ms · S 0', note: 'Short decay, no sustain. Filter env does the same.' },
            { label: 'Pad', value: 'A 0.5–2 s · R 1–3 s', note: 'Slow in, slow out, lots of unison.' },
            { label: 'Bass', value: 'Cutoff 200–800 Hz', note: 'Saw or square, mono, short decay on the filter env.' },
            { label: 'Vibrato', value: '5–6 Hz', note: 'LFO on pitch, depth ~10–30 cents. Like a singer or a good finger vibrato.' },
            { label: 'Supersaw', value: '5–7 voices', note: '10–25 cents of detune, spread wide.' },
            { label: 'Pitch bend', value: '±2 st', note: 'The default range; set ±12 for dive-bomb effects.' },
          ],
        },
        {
          type: 'table',
          title: 'Synthesis types (and the free synths to try)',
          headers: ['Type', 'How it works', 'Sounds', 'Free/cheap to try'],
          rows: [
            ['[[subtractive synthesis|Subtractive]]', 'Rich wave → filter → envelopes', 'Basses, leads, brass, pads', 'Surge XT (free), Vital (free), DAW stock synths'],
            ['[[fm synthesis|FM]]', 'One oscillator modulates another at audio rate', 'E-pianos, bells, metallic, punchy bass', 'Dexed (free DX7 clone), Ableton Operator'],
            ['[[wavetable synthesis|Wavetable]]', 'Oscillator morphs through a table of waves', 'Modern EDM, evolving pads, growls', 'Vital (free tier), Surge XT, Serum 2 (paid)'],
            ['[[granular synthesis|Granular]]', 'Tiny grains of a sample, re-sprayed', 'Shimmer, textures, frozen ambience', 'Surge XT has granular-ish options; Ableton Granulator III (Suite)'],
            ['Additive / physical modeling', 'Sum of sines / simulated strings, tubes', 'Organs, plucked strings, bowed sounds', 'Ableton Collision/Tension, some stock synths'],
          ],
          caption: `Vital and Surge XT both run on Windows and Mac and are genuinely pro-level. Install those two and you won't need to buy a synth for a long time.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Moog and the voltage-controlled revolution',
          body: `Robert Moog's modular synthesizers (1964 onward) made the oscillator-filter-envelope chain a playable instrument, and his **ladder filter** (24 dB/oct low-pass) is still the most imitated filter on earth. The portable **Minimoog** (1970) put it all in one box. Wendy Carlos's *Switched-On Bach* (1968) proved it could make real music. Every "subtractive" synth plugin you'll use is basically a Minimoog descendant.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: you need presets because synthesis is too hard',
          body: `Presets are great, but 90% of the sounds in a pop or rock production come from turning the same five knobs: waveform, cutoff, resonance, attack, release. Learn those and you can tweak any preset into *your* sound instead of the same one everyone downloaded.`,
        },
        {
          type: 'widget',
          widget: 'music-synth-builder',
          props: { preset: 'init', challenge: true },
          title: 'Challenge: recreate this sound',
          caption: `Listen to the target, then rebuild it from the init patch. Score points for matching wave, filter and envelope. Ear training and synthesis in one.`,
        },
        {
          type: 'daw',
          title: 'Load a synth and play it',
          intro: `Every DAW ships with at least one subtractive synth. Find the cutoff, resonance and ADSR controls on yours: they are the same five knobs you just used. When you get a PC, install **Vital** and **Surge XT** (both free) as your first third-party synths.`,
          steps: {
            bandlab: [
              'In BandLab Studio click **+ Add Track → Instrument**.',
              'Open the instrument browser and pick a sound from a **Synth** category (pads, leads, basses).',
              'Play it with the on-screen keyboard or your computer keyboard. BandLab web does not load third-party VST plugins, so learn the built-in sounds here and the knobs in the Synth Builder above.',
            ],
            reaper: [
              '**Track → Insert virtual instrument on new track…** and choose **ReaSynth** (stock) or, once installed, **Vital** / **Surge XT**.',
              'If a new plugin is missing: **Options → Preferences → Plug-ins → VST**, add its folder, then **Re-scan**.',
              'Arm the track, set its input to **MIDI → All MIDI inputs**, or open **View → Virtual MIDI keyboard** to play with your computer keys.',
            ],
            garageband: [
              '**Track → New Track → Software Instrument**.',
              'In the Library choose **Synthesizer** and pick a Bass, Lead or Pad patch.',
              'Open **Smart Controls** (press **B**) for cutoff, resonance and envelope style controls. **Window → Show Musical Typing** (Cmd+K) lets you play from the keyboard.',
            ],
            ableton: [
              'From the Browser, drag **Drift** (included in every Live 12 edition) or **Analog/Wavetable** (Standard/Suite) onto a MIDI track.',
              'Press **M** to toggle the Computer MIDI Keyboard and play with the A–K row.',
              'In Drift, the Filter section has Frequency (cutoff) and Resonance; the Envelope section is your ADSR.',
            ],
            fl: [
              'In the Channel Rack click **+** and add **3x Osc** (every edition) or **FLEX** with a synth preset.',
              'Turn on **Options → Typing keyboard to piano** to play from your computer keys.',
              'For hands-on cutoff and resonance with 3x Osc, put **Fruity Filter** on the channel’s Mixer insert.',
            ],
            logic: [
              'Create a **Software Instrument** track and load **Retro Synth** (simplest), **ES2** or **Alchemy**.',
              'Use **Musical Typing** (Cmd+K) to play. Retro Synth’s Analog mode is a textbook osc → filter → amp layout.',
            ],
            studiopro: [
              'Open the **Browse** panel → **Instruments** and drag **Mai Tai** (subtractive) onto an empty area of the arrangement.',
              'Arm the track and play from your controller or the on-screen keyboard.',
            ],
            cubase: [
              '**Project → Add Track → Instrument** and choose **Retrologue** (subtractive).',
              'Open the on-screen keyboard (Alt+K) to play from your computer keys.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Your synth pad clicks in abruptly when you press a key. Which control fixes that?', choices: ['Raise resonance', 'Increase amp envelope attack', 'Raise LFO rate', 'Lower sustain'], answer: 1, explain: `Attack is the time to reach full level. A longer attack fades the pad in smoothly.` },
            { q: 'Which combo gives a classic squelchy acid/funk bass?', choices: ['Sine wave, filter open', 'Saw wave, low cutoff, high resonance, filter envelope with short decay', 'Square wave, long attack', 'Noise, high-pass filter'], answer: 1, explain: `A bright saw, a low resonant filter, and a fast filter envelope that "opens" on each note: that's the wah-like squelch.` },
            { q: 'An LFO set to 5.5 Hz routed to pitch at small depth produces...', choices: ['Tremolo', 'Vibrato', 'Distortion', 'Glide'], answer: 1, explain: `LFO on pitch = vibrato. LFO on amplitude = tremolo.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Three sounds, five knobs',
          body: `In any synth (GarageBand's Alchemy/Retro Synth, BandLab's synth instruments, or Vital/Surge XT when you have a computer) start from an init/default patch and make: **1)** a pluck (fast attack, short decay, zero sustain), **2)** a pad (slow attack, long release, detune/unison), **3)** a bass (saw, low cutoff, mono). Play your riff from the last lesson through each. Write down the settings in your studio log.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm10-samplers-instruments',
      title: 'Samplers & virtual instruments',
      summary: 'Real recorded instruments under your MIDI: drums, pianos, strings, even guitars.',
      minutes: 11,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Explain multisamples, round robins, velocity layers and keyswitches',
        'Choose a sampler and drum plugin (free and paid)',
        'Load a drum kit and play a .mid groove through it',
      ],
      steps: [
        {
          type: 'text',
          title: 'Synths make sound, samplers play recordings',
          body: `A [[sampler]] maps recordings onto keys. Press C3, it plays a recording of a piano's C3. Good sampled instruments are built from thousands of recordings:

- **[[multisample|Multisamples]]**: a recording every few semitones (or every note), so nothing is stretched far from its real pitch.
- **[[velocity layer|Velocity layers]]**: separate recordings at soft, medium and hard dynamics. A soft snare hit is a *different sound*, not just a quieter one.
- **[[round robin|Round robins]]**: 2–8 alternate takes of the same hit, rotated so repeated 16ths don't sound like a machine gun.
- **[[keyswitch|Keyswitches]]**: low keys that change articulation (legato, staccato, palm-mute, slide).`,
        },
        {
          type: 'widget',
          widget: 'music-velocity-painter',
          props: { preset: 'human' },
          title: 'Why velocity layers matter',
          caption: `These hats use different tones for soft and hard hits. Paint some ghosty soft notes between accents and notice the soft ones get darker, not just quieter. That's what velocity layers do in a real drum library.`,
        },
        {
          type: 'table',
          title: 'Samplers and instrument platforms',
          headers: ['Name', 'Price', 'Why you care'],
          rows: [
            ['Kontakt (Native Instruments)', 'Free Player / paid full', 'The industry-standard sample player; thousands of third-party libraries. Kontakt Player runs many free libraries.'],
            ['Decent Sampler', 'Free', 'Lightweight player with a big catalog of free instruments (pianos, guitars, oddities).'],
            ['Spitfire LABS', 'Free', 'Beautiful free instruments: soft piano, strings, choirs, textures.'],
            ['Stock DAW samplers', 'Included', 'Ableton Simpler/Sampler, FL FPC/DirectWave, Logic Sampler/Quick Sampler, Studio Pro SampleOne/Impact, REAPER ReaSamplOmatic5000.'],
            ['TX16Wx / Sitala', 'Free', 'A full free sampler / a simple free drum sampler.'],
          ],
        },
        {
          type: 'table',
          title: 'Drum plugins for guitarists',
          headers: ['Plugin', 'Price', 'Best for'],
          rows: [
            ['MT Power Drum Kit 2', 'Free', 'Solid rock kit with a groove library. Great first drum VST (Windows/Mac).'],
            ['Steven Slate Drums 5.5 Free', 'Free', 'Punchy modern rock/metal samples.'],
            ['EZdrummer 3 (Toontrack)', '$$', 'Songwriters: huge genre MIDI libraries, "Bandmate" finds grooves that fit your riff.'],
            ['Superior Drummer 3', '$$$', 'Deep mixing control, multi-mic kits, enormous library.'],
            ['Addictive Drums 2 (XLN)', '$$', 'Fast, great-sounding, buy kits à la carte.'],
            ['GetGood Drums', '$$', 'Modern metal/prog kits, pre-mixed.'],
            ['Logic Drummer / Session Players', 'Included (Mac)', 'Virtual drummer that follows your arrangement.'],
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'GM-ish is not GM',
          body: `Most drum plugins put kick on 36 and snare on 38, but articulations (hat tightness levels, rimshots, cymbal chokes, ride bell) live on different notes in each product. When a .mid groove sounds wrong in a new plugin, look for its **MIDI mapping** or **map preset** setting (EZdrummer, Superior, SSD and Addictive Drums all have one), or remap notes in your DAW's drum editor.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: library size is not tone',
          body: `"A 2 GB library played well beats a 200 GB library played badly." The realism of sampled drums comes mostly from **velocity variation, ghost notes and realistic limb choices** (next lesson). Grab one free kit and learn to program it before buying anything.`,
        },
        {
          type: 'daw',
          title: 'Load a drum instrument and import a .mid groove',
          steps: {
            bandlab: ['**+ Add Track** and choose the drum machine / drum instrument option.', 'To use a groove file, drag a .mid file onto the timeline in the web Studio (or record your own pattern).'],
            reaper: ['**Track > Insert virtual instrument on new track** and choose your drum VSTi (e.g. MT Power Drum Kit 2).', 'Drag a .mid file from Explorer onto that track (or **Insert > Media file...**).'],
            garageband: ['Use **Track > New Track > Drummer** for a virtual drummer, or a Software Instrument with a Drum Kit patch.', 'Drag a .mid file from Finder into the tracks area; GarageBand creates a region on an instrument track.'],
            ableton: ['Drag a **Drum Rack** kit (or drum VST) onto a MIDI track.', 'Drag a .mid file from the Browser (Places or your Downloads) into a clip slot or the Arrangement.'],
            fl: ['Add **FPC** or your drum VST in the Channel Rack.', '**File > Import > MIDI file...** or drag the .mid onto the channel; choose the target channel in the import dialog.'],
            logic: ['Create a Software Instrument track with a Drum Kit Designer or Drum Machine Designer patch.', 'Drag the .mid file into the Tracks area (or **File > Import > MIDI File**).'],
            studiopro: ['Drag **Impact XT** or your drum VST into the arrange view.', 'Drag the .mid file from the Browser **Files** tab onto that track.'],
            cubase: ['Add an Instrument track with **Groove Agent SE**.', '**File > Import > MIDI File...** or drag it onto the track.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Repeated snare 16ths in a fill sound like a robotic "machine gun". Which sampler feature solves this?', choices: ['Keyswitches', 'Round robins', 'Glide', 'Unison'], answer: 1, explain: `Round robins rotate between alternate recordings of the same hit, so no two consecutive hits are identical.` },
            { q: 'Why do soft hits in a good drum library sound darker as well as quieter?', choices: ['A filter is always applied', 'Separate velocity layers were recorded at soft dynamics', 'MIDI velocity changes pitch', 'Round robins'], answer: 1, explain: `Real drums hit softly are darker. Libraries capture that with separate recordings per dynamic: velocity layers.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Pick your free toolkit',
          body: `Make a shopping list (all free) for your future PC: **one drum plugin** (MT Power Drum Kit 2 or SSD Free), **one sampler** (Decent Sampler or Spitfire LABS), **two synths** (Vital, Surge XT), plus **Dexed** for FM keys. On your phone today, find the drum kit options in GarageBand or BandLab and play the same beat through three kits. Note which suits your guitar tone.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm10-drum-programming',
      title: 'Programming drums that sound human',
      summary: `Two hands, two feet, dynamics and genre grooves. Make the drummer you don't have.`,
      minutes: 15,
      xp: 80,
      level: 'intermediate',
      objectives: [
        'Program the core genre grooves from rock to trap',
        'Use velocity, ghost notes and fills for realism',
        'Avoid patterns no human drummer could play',
      ],
      steps: [
        {
          type: 'text',
          title: 'Think like a drummer',
          body: `The fastest way to spot programmed drums: **impossible limbs** and **flat velocities**. A drummer has two hands and two feet. Right hand usually rides the hats or ride, left hand plays the snare, right foot the kick, left foot the hi-hat pedal. So:

- Hats + snare + a crash on the same 16th? That's three hands. Drop the hat on crash hits (drummers do).
- Open hat → it stays open until the foot closes it (a pedal hat hit or the next closed hat).
- Fast fills move **around** the kit; hands can't be on hats during a tom fill.`,
        },
        {
          type: 'widget',
          widget: 'music-step-sequencer',
          props: { preset: 'rock', bpm: 110 },
          title: 'Beat Lab: 16-step drum machine',
          caption: `Click pads to toggle, shift-click (or use the velocity lane) to set velocity. Try the presets, then watch the limb check light up when you program something a human couldn't play. Export to .mid and drag it into any DAW.`,
        },
        {
          type: 'table',
          title: 'Genre grooves cheat sheet (16 steps = one bar of 16ths)',
          headers: ['Groove', 'Tempo', 'Kick', 'Snare', 'Hats / notes'],
          rows: [
            ['Rock [[backbeat]]', '90–140', '1, 3 (+ "and" of 3)', '2, 4', '8ths, accent on beats'],
            ['[[half-time|Half-time]]', '70–90 feel', '1 (+ syncopations)', '3 only', '8ths or quarters'],
            ['[[four on the floor|Four-on-the-floor]] house', '120–128', 'Every beat', 'Clap on 2, 4', 'Open hat on every offbeat "and"'],
            ['Boom bap', '85–95', '1, "and" of 2, 3-ish', '2, 4 (heavy)', '8ths or 16ths, swung 55–62%'],
            ['Trap', '130–150 (half-time feel)', 'Sparse, follows the [[808]]', 'Beat 3 (or 2 & 4 at half tempo)', '16ths with 1/32 and triplet rolls'],
            ['Reggaeton [[dembow]]', '90–100', 'Every beat', '"a" of 1, "and" of 2, "a" of 3, "and" of 4 (3+3+2)', 'Optional'],
            ['DnB two-step', '170–175', '1, "and" of 3', '2, 4', 'Busy 8ths/16ths'],
            ['[[shuffle|Shuffle]] / 12/8', '70–130', '1, 3', '2, 4', 'Triplet long-short swing'],
            ['Punk', '160–200+', '1, 3 or every 8th', '2, 4 (or every offbeat "skank")', 'Driving 8ths, crash-ride'],
            ['Metal double kick', '140–220', 'Constant 16ths (two feet)', '2, 4 or beat 3', 'Crash/china on quarters'],
          ],
        },
        {
          type: 'widget',
          widget: 'music-step-sequencer',
          props: { preset: 'boombap', bpm: 90 },
          title: 'Swing it',
          caption: `Boom bap lives on swing. Set swing to 50% (straight), then 58%, then 66% (full triplet shuffle). Find the point where your head starts nodding.`,
        },
        {
          type: 'keyNumbers',
          title: 'Velocity zones that sound real',
          items: [
            { label: 'Backbeat snare', value: '100–127', note: 'Big and consistent. Vary by only ±5.' },
            { label: 'Ghost notes', value: '20–50', note: `Quiet snare taps between backbeats. Felt more than heard.` },
            { label: 'Hats on the beat', value: '90–110', note: 'Accent quarters...' },
            { label: 'Hats off the beat', value: '60–85', note: '...softer "ands" and "e/a"s.' },
            { label: 'Kick', value: '95–120', note: 'Slightly softer on pickups/syncopations.' },
            { label: 'Fill build', value: '+ ramp', note: 'Crescendo velocities into the next section.' },
          ],
        },
        {
          type: 'steps',
          title: 'From loop to drummer in five moves',
          items: [
            { title: 'Groove', body: `Program the core 1-bar pattern for the verse.` },
            { title: 'Dynamics', body: `Shape hat velocities, add 1–3 [[ghost note|ghost notes]] per bar on the snare.` },
            { title: 'Variation', body: `Every 4th bar, change the kick slightly or open the hat on the last offbeat.` },
            { title: 'Fills', body: `Put a [[fill]] in the last beat (or bar) before every new section. Then a crash on beat 1 of the new section (and no hat on that 16th).` },
            { title: 'Section changes', body: `Verse on closed hats, chorus on ride or open hats, bridge in half-time. Drums are your #1 arrangement tool.` },
          ],
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'The TR-808: a flop that became a foundation',
          body: `Roland's TR-808 (1980) was a commercial disappointment: its synthesized drums sounded nothing like a real kit, and about 12,000 were made before it was discontinued in 1983. Then cheap used units fell into the hands of hip-hop, electro and Miami bass producers. Its booming kick, tuned long and used as a bass, became the "808" at the core of trap and modern hip-hop.`,
        },
        {
          type: 'daw',
          title: 'Program drums in your DAW',
          steps: {
            bandlab: ['Add a drum machine track and use its step grid, or open a drum MIDI region in the editor.', 'Set velocity per hit in the editor and use quantize if you played it in.'],
            reaper: ['Open the MIDI item, then **View > Mode: Named notes** (or load a note-name map) so rows show Kick/Snare names.', 'Draw hits; adjust velocities in the CC lane below set to **Velocity**.', 'Use **Edit > Quantize...** for swing.'],
            garageband: ['Use a **Drummer** track for instant human grooves and edit complexity/loudness on the XY pad, or draw hits on a Drum Kit software instrument.', 'Mac version: the **Step Sequencer**-style Pattern regions are available in newer versions; on iOS use the Beat Sequencer.'],
            ableton: ['Use a **Drum Rack**; in the clip, each pad gets its own row.', 'Hold **Alt/Option** and drag notes vertically in the velocity lane to change velocity; or use **Velocity Range** randomize in Live 12.'],
            fl: ['Use the **Channel Rack step sequencer** for the pattern; right-click steps for graph editor velocity.', 'Use the **Swing** knob in the channel rack; open in the Piano roll for ghost notes and fills.'],
            logic: ['Create a **Drummer** track, or a Drum Machine Designer track and use the **Step Sequencer** (Logic 10.5+).', 'Step Sequencer rows each have their own velocity and note repeat (for hat rolls).'],
            studiopro: ['Load **Impact XT**; double-click the part and switch the editor to **Drum** view, or create a **Pattern**.', 'Patterns have per-step velocity and a swing control.'],
            cubase: ['Open the part in the **Drum Editor** (assign a drum map like GM Map).', 'Use the **Beat Designer** MIDI effect for step programming with swing.'],
          },
        },
        {
          type: 'widget',
          widget: 'music-step-sequencer',
          props: { preset: 'trap', bpm: 140 },
          title: 'Trap hats and rolls',
          caption: `Trap is written at ~140 BPM but feels like 70: snare on beat 3. The hats carry the energy with 1/32 rolls and triplets. Try moving rolls around; just don't roll on every beat.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'You have a crash, closed hat and snare all on beat 1. What would a drummer actually do?', choices: ['Exactly that', 'Play the crash with the right hand and skip the hat on that hit', 'Use a third arm', 'Play the hat with the foot only'], answer: 1, explain: `The right hand moves from hats to the crash. Delete the closed hat where the crash lands.` },
            { q: 'In a half-time groove, where does the snare usually land?', choices: ['Beats 2 and 4', 'Every beat', 'Beat 3', 'Only on fills'], answer: 2, explain: `Half-time moves the backbeat to beat 3, so the groove feels half as fast at the same tempo.` },
            { q: 'Ghost notes on the snare typically sit at which velocities?', choices: ['120–127', '90–110', '20–50', 'Exactly 64'], answer: 2, explain: `Ghosts are very quiet taps that add groove between the main backbeats.` },
          ],
        },
        {
          type: 'assignment',
          title: 'A drummer for your riff',
          body: `Record a 4-bar guitar riff into your phone (voice memo is fine) and note its tempo with a metronome app. In the Beat Lab above (or BandLab/GarageBand), set that BPM and build a verse groove and a chorus groove (switch hats to ride/open hats, add a crash on the downbeat and a fill before it). Export the .mid. Play along with the beat: does the kick lock to your palm-mutes?`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm10-bass-for-guitarists',
      title: 'Bass lines for guitarists',
      summary: 'Roots on the downbeat, lock with the kick, then make it move.',
      minutes: 11,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Write a bass line that supports the chords',
        'Lock bass rhythm to the kick drum',
        'Use octaves, fifths and approach notes for movement',
      ],
      steps: [
        {
          type: 'text',
          title: `Bass isn't low guitar`,
          body: `A guitarist's instinct is to play *more*. A bassist's job is to make the **chord changes feel inevitable** and glue the drums to the harmony. The bass is tuned exactly like your bottom four strings (E A D G), one octave lower, so every shape you know works. But the rules are different:

1. **Root on the downbeat** of every chord change. That's what tells the ear what the chord is.
2. **Lock with the kick.** Bass notes that start with kick hits make one big punchy sound. Bass notes that fight the kick make mud.
3. **Leave space.** Rests are part of the groove.`,
        },
        {
          type: 'widget',
          widget: 'music-progression-builder',
          props: { root: 'G', preset: 'axis', bpm: 100, style: 'strum' },
          title: 'Hear the bass under the chords',
          caption: `The builder plays chords, drums and a simple root bass. Mute and unmute the bass in your head: notice how the chords feel weaker without it? The bass defines the harmony.`,
        },
        {
          type: 'table',
          title: 'Five levels of bass movement',
          headers: ['Level', 'What you play', 'Feels like'],
          rows: [
            ['1. Whole-note roots', 'Root once per chord', 'Ballads, big choruses, pads'],
            ['2. Root 8ths', 'Root on every 8th note', 'Punk, pop-punk, driving rock'],
            ['3. Root + octave', 'Root, then the octave above (12 frets / 2 strings + 2 frets)', 'Disco, dance, funk-lite'],
            ['4. Root + fifth', 'Root, then the 5th (one string up, two frets up, like a power chord)', 'Country, folk, classic rock'],
            ['5. Approach notes', 'A note one fret (or one scale step) above/below the next root, on the last 8th before the change', 'Motown, walking lines, everything melodic'],
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'The kick-bass handshake',
          body: `Write the kick pattern first, then copy its rhythm into the bass track and assign pitches (the root of each chord). This one trick makes programmed bass sound professional. In the mix, the kick usually owns 50–80 Hz punch and the bass owns 80–250 Hz body and the harmonics above (see the mixing module).`,
        },
        {
          type: 'widget',
          widget: 'music-piano-roll',
          props: { root: 'A', scale: 'minor', preset: 'bass', bpm: 96 },
          title: 'Program a bass line',
          caption: `This line plays roots on the downbeats. Add an approach note on the last 8th of each bar (one semitone below the next root) and hear it pull forward. Switch the synth to the bass patch for a fat sound.`,
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Guitar-to-bass cheats',
          body: `- No bass? Record guitar, then pitch it down an octave with your DAW's pitch shifter (or a "bass" octave pedal). Works surprisingly well for demos.\n- Playing bass on guitar: use the neck pickup, roll off the tone, palm-mute lightly, pick near the neck.\n- Keep the bass line mostly **below the guitar's lowest note** (under ~E2, 82 Hz) so they don't fight.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: the bass has to be busy to be good',
          body: `Some of the most famous bass lines are just roots and octaves. Busy lines compete with the vocal and guitars. A good rule: the busier the guitar part, the simpler the bass. Save the fills for the gaps in the vocal.`,
        },
        {
          type: 'daw',
          title: 'Program a bass line in your DAW',
          intro: `Draw roots on the downbeats first, line them up with the kick, then add octaves and one approach note per bar. Keep it on a 1/8 grid until it grooves.`,
          steps: {
            bandlab: [
              '**+ Add Track → Instrument** and pick a preset from a **Bass** category.',
              'Create a MIDI region and open it in the piano-roll editor.',
              'Draw the root of each chord on beat 1, add notes that match your kick pattern, then tweak velocities so the downbeats are strongest.',
            ],
            reaper: [
              'Insert a virtual instrument (a free bass VST, or ReaSynth set to a low octave).',
              '**Insert → New MIDI item**, then double-click it to open the MIDI editor.',
              'Set the grid to **1/8** at the bottom of the editor and draw notes with left-click-drag.',
            ],
            garageband: [
              '**Track → New Track → Software Instrument** and choose a sound from the **Bass** category in the Library.',
              'Cmd-click in the track area to create an empty MIDI region, then double-click it to open the **Piano Roll**.',
              'Cmd-click to draw notes, then fix timing with the Time Quantize menu in the editor.',
            ],
            ableton: [
              'Drag a bass preset from the Browser’s **Sounds → Bass** onto a MIDI track.',
              'Double-click an empty Session slot (or select a range in Arrangement and press Cmd/Ctrl+Shift+M) to create a MIDI clip.',
              'Press **B** for Draw mode and draw on the 1/8 grid; adjust velocity in the lane below the notes.',
            ],
            fl: [
              'Add a bass instrument to the Channel Rack (for example **BooBass**, included in every edition).',
              'Right-click the channel → **Piano roll**. Choose the Paint tool and set Snap to **1/2 step** or **Step**.',
              'Set velocity in the Control lane at the bottom of the piano roll.',
            ],
            logic: [
              'New **Software Instrument** track → Library → **Bass** (e.g. a Studio Bass patch).',
              'Create a MIDI region with the Pencil tool and open the **Piano Roll** (P).',
              'Draw notes, then use **Time Quantize** in the inspector if you played them in live.',
            ],
            studiopro: [
              'Drag a bass instrument from **Browse → Instruments** into the arrangement.',
              'Draw an empty part with the Paint tool, double-click to open the editor, and draw on a 1/8 grid.',
            ],
            cubase: [
              'Add an Instrument track with a bass sound (HALion Sonic has plenty).',
              'Draw a MIDI part with the Draw tool and double-click it to open the **Key Editor**.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            { q: 'The chord changes from Am to F on beat 1. What is the safest bass note on that beat?', choices: ['A', 'E', 'F', 'C'], answer: 2, explain: `The root of the new chord on the downbeat tells the ear the chord has changed.` },
            { q: 'Why copy the kick rhythm into the bass?', choices: ['It saves CPU', 'Kick and bass hit together, creating one punchy low-end event instead of clashing', 'It is required by MIDI', 'It makes the bass quieter'], answer: 1, explain: `When the kick and bass start together they reinforce each other; when they're out of sync they smear the low end.` },
            { q: 'What is an approach note?', choices: ['The first note of a song', 'A note a step above or below the next chord root, played just before the change', 'A note held with sustain', 'A harmonic'], answer: 1, explain: `Approach notes lead into the next root, creating forward motion.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Bass for your own song',
          body: `Take a 4-chord progression you play. In a piano roll or on your guitar's low strings, write: **(a)** roots in 8ths, **(b)** roots + octaves, **(c)** roots with an approach note into each change. Record each over the same drum loop and pick the one that best fits the vibe. Bonus: line the bass rhythm up with the kick from your Beat Lab groove.`,
        },
      ],
    },
  ],
};

export default mod;
