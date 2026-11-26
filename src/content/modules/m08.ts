import type { Module } from '../types';

const mod: Module = {
  id: 'm08',
  code: 'M8',
  title: 'Recording Vocals',
  tagline: 'Placement, headphone mixes, takes, doubles and harmonies.',
  room: 'live',
  color: '#facc15',
  icon: '🎤',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm08-space-and-placement',
      title: 'The Space & the Mic Position',
      summary: 'Your room is half the vocal sound. Treat behind the singer, pick the right mic, and keep the distance consistent.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Choose and improve a recording spot in an untreated home',
        'Build a closet or duvet vocal booth',
        'Set mic height, angle, pop filter and distance',
        'Pick dynamic vs condenser for your room',
      ],
      steps: [
        {
          type: 'text',
          title: 'A vocal mic hears the room',
          body: `A vocal is usually the loudest, most exposed thing in a song, and it's recorded with the mic pointing at a person standing in a room. Everything the room adds, short boxy reflections, flutter between bare walls, a fridge humming, is printed into the vocal **forever**. You can add reverb later. You can't really remove the bathroom you recorded in.

Good news: vocals are the easiest thing to record well at home, because the source is small and close to the mic. Fixing the **space right around the singer** gets you 80% of a studio vocal.`,
        },
        {
          type: 'text',
          title: 'Treat BEHIND the singer',
          body: `A cardioid mic is most sensitive at the front, and the front faces **the singer and the wall behind them**. Sound from your voice hits that wall and bounces straight back into the mic a few milliseconds later. So the most important surface to soften is **behind the singer**, not behind the mic.

- Hang a thick duvet, moving blanket or sleeping bag behind you (and around the sides if you can).
- Stand facing *into* the room's center or toward an open wardrobe, not facing a bare wall 30 cm away.
- Avoid small, hard, boxy rooms (bathrooms, kitchens, empty bedrooms). A room full of soft furniture is your friend.
- Turn off HVAC, fans and the fridge (put your keys in the fridge so you remember to turn it back on).`,
        },
        {
          type: 'steps',
          title: 'Build a closet or duvet booth',
          items: [
            { title: 'Find the clothes', body: 'A walk-in closet or open wardrobe full of clothes is one of the best-sounding home vocal booths there is. Lots of soft, irregular absorption.' },
            { title: 'Put the clothes behind and around you', body: "Stand with your back to the hanging clothes (they absorb the reflections that would bounce from behind you into the mic's front), with more soft stuff at the sides. The mic faces you, its back toward the open room." },
            { title: 'No closet? Make a duvet fort', body: 'Two mic stands or a clothes rack, a duvet or two moving blankets draped in a U shape behind and beside you. Even a duvet over a door helps.' },
            { title: 'Check with your ears', body: 'Clap once. A bare room rings ("ting"); a good booth just goes "thud". Then talk into the mic with headphones on: you should hear your voice, not the room.' },
            { title: 'Don\'t over-deaden a tiny box', body: 'A 1 m² closet with thin foam can sound boxy and muffled. Thick, soft, irregular material (clothes, duvets) beats thin foam squares.' },
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Foam on the walls soundproofs my room"',
          body: `Foam **absorbs some reflections** (mostly mids and highs) inside the room. It does almost nothing to stop sound getting **in or out**: soundproofing needs mass, airtight seals and decoupling (heavy walls, rooms within rooms). So foam won't stop traffic noise or neighbors, but a duvet behind you *will* make your vocal sound drier and closer. Different problems, different fixes.`,
        },
        {
          type: 'keyNumbers',
          title: 'Placement numbers',
          items: [
            { label: 'Singer to mic', value: '10–20 cm', note: 'About one or two hand-widths. Closer = bassier and more intimate; farther = more room.' },
            { label: 'Pop filter to mic', value: '5–10 cm', note: 'Sing from just behind it. It doubles as a distance guide.' },
            { label: 'USB dynamic mics', value: '3–10 cm', note: 'They\'re less sensitive and like it close, with a foam windscreen.' },
            { label: 'Mic height', value: 'mouth or a bit above', note: 'Angled slightly down toward the mouth: fewer plosives, less nasal tone, singer keeps the chin up.' },
            { label: 'Off-axis trick', value: '10–20°', note: 'Aim slightly to the side of the mouth to dodge plosive blasts.' },
            { label: 'Phone', value: '15–25 cm', note: 'Bottom edge (mic hole) toward the mouth, slightly off-axis, with a sock or DIY pop filter.' },
          ],
        },
        {
          type: 'compare',
          title: 'Dynamic or condenser for a home vocal?',
          left: {
            title: 'Dynamic (SM58, SM7B, Q2U, ATR2100x, MV7+, PodMic)',
            body: 'Less sensitive, picks up **less room**. Forgiving in untreated bedrooms and with loud singers. Needs to be close (3–10 cm) and needs more gain. Strong [[proximity effect]] up close, so back off a little for a natural tone. Most USB podcast mics are dynamic: **your podcast mic is a good vocal mic for a home room.**',
          },
          right: {
            title: 'Condenser (large-diaphragm, many USB "studio" mics)',
            body: 'More detail and "air", more sensitive, so it also hears **the room**, the computer fan and the street. Shines in a treated space or a good closet booth. Needs [[phantom power]] (XLR) or USB power. 15–20 cm with a pop filter.',
          },
        },
        {
          type: 'widget',
          widget: 'rec-mic-studio',
          title: 'Test your spot',
          caption: 'Enable your mic and press **Measure room noise** in two or three different spots (bedroom corner, in front of the wardrobe, under a duvet). Then record the same sentence at 5 cm, 15 cm and 40 cm from the mic and play the takes back: hear the proximity bass and the room change with distance.',
        },
        {
          type: 'daw',
          title: 'Create a proper vocal track',
          intro: 'Vocals are recorded in mono (one mic = one channel), usually at 24-bit. No compression or tuning printed on the way in.',
          steps: {
            bandlab: [
              'Add a **Voice/Mic** track. Choose your USB mic as the input (on web, allow mic access in the browser).',
              'Pick a clean, effect-free preset (or turn the effects off) so you record dry.',
            ],
            reaper: [
              'Insert a track, set input to **Mono > Input 1** (your USB mic or interface channel).',
              'Check **Options > Preferences > Audio > Recording** (or the project settings) for 24-bit WAV.',
              'Arm the track and set record monitoring as needed.',
            ],
            garageband: [
              'Create an **Audio > Microphone** track, choose your input and keep the input **mono**.',
              'Pick the **No Effects** patch (or a clean one) for a dry recording. GarageBand records 24-bit by default.',
            ],
            ableton: [
              'Create an audio track, set **Audio From** to your mic input (mono channel 1).',
              'Set **Preferences > Record/Warp/Launch > Bit Depth** to 24.',
            ],
            fl: [
              'Select a mixer insert, choose your mic input (mono) at the top right of the mixer.',
              'Arm the insert and record into the Playlist (or into **Edison** for quick takes).',
            ],
            logic: [
              'New audio track, **mono** format, your input selected, 24-bit in **Settings > Recording**.',
              'Leave inserts empty (or for monitoring only); nothing is printed.',
            ],
            cubase: ['Create a **mono** audio track with the right input bus.', 'Check **Project > Project Setup** for 24-bit (or 32-bit float).'],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You can only hang one duvet. Where does it help a cardioid vocal mic the most?',
              choices: ['Behind the mic', 'Behind the singer', 'On the ceiling', 'Under the floor'],
              answer: 1,
              explain: 'The mic faces the singer and the wall behind them. Reflections from that wall go straight into the front of the mic.',
            },
            {
              q: 'In a noisy, untreated bedroom, which mic usually gives the cleaner vocal?',
              choices: ['A sensitive large-diaphragm condenser at 40 cm', 'A dynamic mic (e.g. your USB podcast mic) at 5–10 cm', 'The laptop\'s built-in mic', 'A condenser pointed at the window'],
              answer: 1,
              explain: 'Dynamic mics pick up less room and noise, and being close means your voice is much louder than the room.',
            },
            {
              q: 'Why keep the singer-to-mic distance consistent?',
              choices: ['It looks professional', 'Distance changes the tone (proximity bass, room amount) and level, so a consistent distance keeps the vocal consistent', 'The mic overheats', 'It reduces latency'],
              answer: 1,
              explain: 'Every few cm changes bass and room. Use the pop filter as a "touch line" so every take matches.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Three-spot shootout',
          body: `Record the same verse (phone or USB mic, same distance, same gain) in **three places**: a bare corner, the middle of your room facing the bed/couch, and in front of an open wardrobe or under a duvet fort. Listen on headphones. Which sounds closest and least "roomy"? That's your vocal spot. Take a photo of the setup.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm08-levels-and-headphone-mix',
      title: 'Levels & the Headphone Mix',
      summary: 'Peaks around −10 to −6 dBFS, zero-latency monitoring, and a headphone mix that makes the singer sing better.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Set vocal input gain with headroom for belting',
        'Build a headphone mix with a touch of reverb',
        'Use direct monitoring on a USB mic or interface',
        'Avoid latency, bleed and the "hearing yourself twice" flam',
      ],
      steps: [
        {
          type: 'text',
          title: 'Set the gain on the LOUDEST part',
          body: `Have the singer perform the **loudest line of the song**, full voice, at real performance distance, not a polite "check one two". Set the gain so those peaks land around **−10 to −6 dBFS**. Quiet verses will sit lower, and that's fine: recording at 24-bit gives you a noise floor far below anything your room or mic produces.

If a singer has huge dynamics (whisper verse, screaming chorus), it's normal to record the chorus with slightly less gain, or to take a "safety" pass with the gain turned down. Clipping is permanent; quiet is fixable.`,
        },
        {
          type: 'widget',
          widget: 'rec-mic-studio',
          props: { bpm: 80 },
          title: 'Gain coach',
          caption: 'Sing your loudest line and watch the meter: the green band is the −18 to −6 dBFS target zone. The coach tells you if you\'re too quiet, perfect or too hot. Record a take, check its peak value, and download the WAV if you like it.',
        },
        {
          type: 'keyNumbers',
          title: 'Vocal level & monitoring numbers',
          items: [
            { label: 'Vocal peaks', value: '−10 to −6 dBFS', note: 'On the loudest note. Leave room for the unexpected belt.' },
            { label: 'Bit depth', value: '24-bit', note: '~144 dB theoretical range. No need to "record hot".' },
            { label: 'Comfortable latency', value: '< 10 ms', note: 'Singers hear their own voice through bone conduction: delays above ~10 ms feel like an echo.' },
            { label: 'Bluetooth latency', value: '100–300 ms', note: 'Unusable for recording. Always wired headphones.' },
            { label: 'Buffer while tracking', value: '64–256', note: 'Samples. Raise it again for mixing.' },
            { label: 'Cue reverb', value: 'a touch', note: 'A short plate/room on a send, felt more than heard.' },
          ],
        },
        {
          type: 'text',
          title: 'The headphone mix is a performance tool',
          body: `A singer who can't hear themselves sings **sharp and pushes**. One who hears themselves too loudly sings **flat and timid**. Getting the [[headphone mix]] right is one of the cheapest ways to improve pitch and feel.

- **Their own voice clear**, slightly louder than they'd expect, with **a bit of reverb** (via a [[send]] to a reverb bus, or the interface's DSP reverb). Reverb makes singers relax and sustain notes better. It's only in the headphones: you still record dry.
- **Enough music to feel the groove**, especially the instruments that carry pitch (guitar, keys, bass).
- **Click at a comfortable level.** Too loud and it bleeds into the mic.
- **Closed-back headphones** so the track and click don't leak into the vocal mic.
- **One ear off:** many singers pull one cup slightly off to hear their natural voice in the room. Totally fine (turn the off-ear side down to reduce bleed).`,
        },
        {
          type: 'text',
          title: 'Direct monitoring and latency',
          body: `When you monitor **through the computer**, your voice goes in, through the driver and the DAW, and back out: that round trip is [[latency]]. At small [[buffer size|buffer sizes]] it's fine; at large ones it's a disorienting echo.

**[[direct monitoring|Direct monitoring]]** sends the mic straight to the headphone jack inside the hardware: zero latency. Most USB podcast mics (Shure MV7+, Samson Q2U, ATR2100x, Rode PodMic USB) have a headphone jack with direct monitoring, and every audio interface has a direct-monitor knob or switch. Use it, and **turn off software monitoring** in the DAW for that track.

On a phone, use wired headphones (a USB-C or Lightning adapter is fine). BandLab and GarageBand monitor in real time with wired headphones; Bluetooth adds a huge delay.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'The flam: hearing yourself twice',
          body: `If you hear a slightly "doubled" or phasey version of your own voice, you're monitoring twice: once directly (USB mic jack / interface) and once through the DAW a few ms later. Turn off the DAW's input monitoring on that track (or turn off direct monitoring and use a small buffer). Pick one.`,
        },
        {
          type: 'daw',
          title: 'Add reverb to the headphones (not to the recording)',
          intro: 'Create a reverb bus, send the vocal to it, and keep the vocal track itself dry. Inserts and sends are not printed, so the recorded file stays clean.',
          steps: {
            bandlab: [
              'Add a light **reverb** effect to the vocal track while you record; BandLab effects are not baked into the recording, so you can remove it afterward.',
              'Use the input monitoring button on the track with wired headphones (or the USB mic\'s headphone jack and leave monitoring off).',
            ],
            reaper: [
              'Insert a new track called "Cue Verb" with **ReaVerbate** (100% wet).',
              'Drag from the vocal track\'s **Route** button to the reverb track to create a send; set it to around −15 dB.',
              'Arm the vocal with record monitoring on, or turn it off if you use direct monitoring (and then the reverb won\'t be heard).',
            ],
            garageband: [
              'In the vocal track\'s **Smart Controls**, raise the **Reverb** amount a little (it\'s a send to the master reverb, not printed).',
              'Turn monitoring on (the ear/monitor button on the track header) only if you aren\'t using direct monitoring.',
            ],
            ableton: [
              'Use **Return A** with a **Reverb** (Live sets include one by default).',
              'Turn up the vocal track\'s **Send A** to taste. Set the track **Monitor** to **In** or **Auto**.',
            ],
            fl: [
              'Route the vocal insert to a reverb insert (**Fruity Reeverb 2** or **Fruity Convolver**) using the send knob at the bottom of the mixer.',
              'Record on the vocal insert as usual; the send doesn\'t print.',
            ],
            logic: [
              'Click a **Send** slot on the vocal track > **Bus 1**; put **ChromaVerb** on the aux it creates.',
              'For low-latency monitoring, enable **Low Latency Mode** (Record menu) if plugins add delay.',
            ],
            cubase: ['Create an FX channel with **REVelation** or **RoomWorks**; send the vocal to it.', 'Use **Control Room** cue mixes for separate headphone mixes if needed.'],
            protools: ['Create an aux track with a reverb, send the vocal to it on a bus.', 'Use **Low Latency Monitoring** (Options menu) where available.'],
          },
        },
        {
          type: 'table',
          title: 'Headphones for tracking',
          headers: ['Type', 'Bleed into the mic', 'Use'],
          rows: [
            ['Closed-back over-ear (Sony MDR-7506, ATH-M50x, Beyerdynamic DT 770, AKG K371)', 'Low', 'Tracking vocals and acoustic guitar. The standard.'],
            ['Open-back (DT 990, HD 600)', 'High', 'Mixing, not tracking near a mic.'],
            ['Wired in-ear buds', 'Very low', 'Fine for phone recording; seal them well.'],
            ['Bluetooth anything', 'n/a', 'Too much latency (100–300 ms). Not for recording.'],
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Where should the loudest vocal peaks land when setting gain?',
              choices: ['0 dBFS exactly', 'Around −10 to −6 dBFS', 'Around −40 dBFS', 'It doesn\'t matter at 24-bit'],
              answer: 1,
              explain: 'Plenty of level and headroom for an unexpected belt. 24-bit makes the noise floor a non-issue.',
            },
            {
              q: 'You add reverb on a send so the singer hears it in their headphones. Is it recorded into the vocal file?',
              choices: ['Yes, always', 'No: sends and inserts affect playback, the recorded file stays dry', 'Only in mono', 'Only if you bounce'],
              answer: 1,
              explain: 'That\'s why cue reverb is free: performance boost, no commitment.',
            },
            {
              q: 'The singer hears a doubled, phasey version of their voice. Cause?',
              choices: ['Bad mic', 'Monitoring through both direct monitoring and the DAW at once', 'The pop filter', 'Too much reverb'],
              answer: 1,
              explain: 'Two monitor paths with slightly different delays = flam/comb filtering. Use one or the other.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Sing with and without reverb',
          body: `Record two takes of the same chorus: one with a completely dry headphone mix, one with a touch of reverb in the cans (BandLab reverb effect, GarageBand Smart Controls reverb, or a send in your DAW). Don't listen back until both are done. Compare pitch, sustain and how relaxed you sound. Most people sing noticeably better with the reverb.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm08-performance-and-takes',
      title: 'Performance & Takes',
      summary: 'Warm up, record 3–6 takes, coach the delivery, ride the mic, and remember: emotion beats perfection.',
      minutes: 11,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Warm up and prepare a voice for recording',
        'Run a take session: full takes, then punch-ins',
        'Give and use specific producer cues',
        'Use mic technique: riding the mic, dodging plosives',
      ],
      steps: [
        {
          type: 'text',
          title: 'The vocal is the song',
          body: `Listeners forgive a lot: a slightly dull snare, a cheap guitar, a mix that's not quite balanced. They don't forgive a vocal that doesn't **mean it**. The goal of a vocal session isn't a perfect waveform; it's a believable performance that you can then tidy up.

That's why the producer's rule is **emotion over perfection**: if take 3 has a pitchy note but gives you goosebumps, and take 5 is perfect and boring, you keep take 3 and fix the note.`,
        },
        {
          type: 'steps',
          title: 'Warm-up & voice care (10 minutes before you hit record)',
          items: [
            { title: 'Lip trills and humming', body: 'Lip trills ("brrr") and humming through your range, 2–3 minutes. Gentle, not loud.' },
            { title: 'Sirens', body: 'Slide from your lowest to highest note and back on "ng" or "oo". Smooths out the break between chest and head voice.' },
            { title: 'Sing the song once through, half voice', body: 'Wakes up the melody and the lyrics without burning your best take.' },
            { title: 'Hydrate', body: 'Room-temperature water, sipped through the session. Common advice: avoid dairy, very cold drinks and lots of caffeine right before. Everyone is different; notice what works for you.' },
            { title: 'Rest', body: 'Voices tire. Plan the hardest songs/parts early, and stop before you\'re hoarse: a tired voice sounds tired.' },
          ],
        },
        {
          type: 'keyNumbers',
          title: 'Take numbers',
          items: [
            { label: 'Full takes', value: '3–6+', note: 'Then [[comping|comp]] the best phrases. More for hard songs.' },
            { label: 'Punch-in pre-roll', value: '1–2 bars', note: 'Enough to catch the groove before the [[punch-in]].' },
            { label: 'Breaks', value: 'every 20–30 min', note: 'Ears and voices both need them.' },
            { label: 'First take', value: 'keep it', note: 'Often the most natural. Never record over it.' },
          ],
        },
        {
          type: 'widget',
          widget: 'rec-comping',
          title: 'Listen for the keeper',
          caption: 'Four takes of the same line, each with problems in different places: a sour note, a late entry, a quiet off-mic phrase, a sharp phrase, a chair creak. Click each phrase to audition it and build the best comp. This is why you record several takes: no single take is perfect, but together they are.',
        },
        {
          type: 'text',
          title: 'Producer cues that actually work',
          body: `"Sing it better" helps nobody. Specific, physical, emotional cues do:

- **"Smile on this line."** Brightens the tone instantly.
- **"More breath / closer to the mic, like you're telling a secret."** Intimacy for verses.
- **"Attack the consonant."** Fixes lazy, late-sounding words. (Hit the T, the K, the P.)
- **"Sing it to one person."** Less performance, more meaning.
- **"Lean into the end of the line / let it fall off."** Phrasing direction.
- **"Don't think about the high note, think about the word."** Takes pressure off.

Record a **[[scratch track|scratch vocal]]** early in the song's life, even badly: it guides the arrangement and often contains the most honest phrasing you'll ever sing.`,
        },
        {
          type: 'text',
          title: 'Mic technique',
          body: `- **[[riding the mic|Ride the mic]]:** lean back (or turn slightly) on big loud notes, lean in on quiet ones. You're acting as a human compressor, so the levels and tone stay even.
- **[[plosive|Plosives]]:** turn your head a few degrees off-axis on P- and B-heavy words, or aim the mic at your nose/chin instead of your mouth.
- **Consistent distance:** use the [[pop filter]] as a touch line. Movement of 5 cm can change the tone more than any EQ.
- **Don't hold the mic** (handling noise) and don't touch the stand during a take.
- **Lyrics** printed or on a screen at eye level (looking down chokes your throat). Mark breaths and tricky words.`,
        },
        {
          type: 'daw',
          title: 'Loop-record takes or punch in a line',
          intro: 'Two workflows: record several full passes (loop/cycle recording into takes), or fix one line with a punch-in. Comping the takes is covered in M9.',
          steps: {
            bandlab: [
              'Set a loop/cycle region over the section and record: each pass can be kept as a take (or record each take on a new track if your version doesn\'t stack takes).',
              'To redo one line, split the region before and after the line and re-record only that part on a new track.',
            ],
            reaper: [
              'Set a time selection, enable **repeat/loop** and record: REAPER creates a new take (or a new fixed lane in REAPER 7) each pass.',
              'For a punch-in: set a time selection over the line, choose **Record mode: time selection auto punch** (the dropdown on the record button), start playback a bar or two before.',
            ],
            garageband: [
              'Turn on **Cycle** over the section and record several passes: each pass becomes a take in the same region (a take number appears at its top-left corner).',
              'Click that take number to choose which take plays. For a single line, set the cycle area over just that line and record again.',
            ],
            ableton: [
              'In the Arrangement, turn on the **Loop** brace over the section and record: Live 11+ stores each pass in a **take lane** (right-click the track > **Show Take Lanes**).',
              'For a punch-in, enable the **punch-in/punch-out** switches next to the loop controls.',
            ],
            fl: [
              'Set a loop region in the Playlist; with loop recording enabled in the recording options, each pass is kept (on new playlist tracks or as takes, depending on your version).',
              'For one line, set a time selection and record over just that section.',
            ],
            logic: [
              'Turn on **Cycle** and record: passes go into a **take folder**.',
              'For a punch-in, enable **Autopunch** and set the punch locators over the line.',
            ],
            cubase: ['Enable **Cycle** and choose **Cycle Record Mode: Stacked** to record each pass into lanes.', 'Use the **Punch In/Out** buttons and locators for a single line.'],
            protools: ['Enable **Loop Record** (Options menu) and record: each pass becomes an alternate playlist/take.', 'For a punch, select the range and use **QuickPunch** or a normal record with pre-roll enabled.'],
            studiopro: ['Set the loop and choose **Record Takes** (and **Takes to Layers**) in the Record panel.', 'Use **Auto Punch** with the loop range for a punch-in.'],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"The best take is usually one of the first three"',
          body: `A common observation from producers and engineers: early takes are fresh and unselfconscious; by take 12 the singer is tired and thinking. Record a few full passes while the energy is high, then fix specific lines with punch-ins instead of endless full takes. And never, ever delete take 1.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Take 3 has one pitchy note but huge emotion. Take 5 is perfect but flat. Which do you build the vocal around?',
              choices: ['Take 5', 'Take 3, then fix or comp that one note', 'Neither, record 20 more', 'Average them'],
              answer: 1,
              explain: 'Emotion over perfection. Tuning or comping one note is easy; adding feeling to a dull take is impossible.',
            },
            {
              q: 'The singer\'s loud chorus notes are distorting, verses are fine. Best technique fix?',
              choices: ['Sing closer on the chorus', 'Ride the mic: back off on loud notes, lean in on quiet ones', 'Turn the headphones up', 'Remove the pop filter'],
              answer: 1,
              explain: 'Distance is a volume control. Riding the mic keeps levels even (and you can also set gain for the chorus).',
            },
            {
              q: 'Which is the most useful producer cue?',
              choices: ['"Sing it better."', '"Attack the T in \'tonight\'."', '"Be more professional."', '"Don\'t mess up."'],
              answer: 1,
              explain: 'Specific and physical cues give the singer something to DO.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'A real take session',
          body: `Warm up for 10 minutes. Then record **four full takes** of one verse and chorus (phone in BandLab, or USB mic in any DAW), without listening back in between. Take a 5-minute break, then listen to all four and mark the best take **for each line** on a lyric sheet. You'll comp them in M9.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm08-vocal-layers',
      title: 'Vocal Layers: Doubles, Harmonies, Stacks & Throws',
      summary: 'From a single lead to a wall of voices: doubles, 3rds, 5ths and octaves, stacks, ad-libs, whispers and throws.',
      minutes: 12,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Record tight doubles and know when to use them',
        'Build harmonies in 3rds, 5ths and octaves',
        'Arrange stacks and ad-libs in the stereo field',
        'Use whisper doubles and throws as production tricks',
      ],
      steps: [
        {
          type: 'text',
          title: 'Layers are arrangement',
          body: `A modern pop or rock chorus can have anywhere from 4 to 30+ vocal tracks. Verses often have one. That **contrast** is a big part of why choruses feel like they lift. Vocal layers are an arrangement tool, just like adding a second guitar or opening up the drums.

The core layers: **lead**, **double**, **harmonies**, **[[vocal stack|stacks]]**, **[[ad-lib|ad-libs]]**, **whisper doubles**, and **[[vocal throw|throws]]**.`,
        },
        {
          type: 'table',
          title: 'The vocal layer menu',
          headers: ['Layer', 'What it is', 'Where it sits'],
          rows: [
            ['**Lead**', 'The main take (comped)', 'Center, loudest'],
            ['**Double**', 'The same line sung again as identically as possible', 'Center under the lead, or a pair at ±20–40%, 6–10 dB lower'],
            ['**Harmony**', 'A different note, usually a 3rd above/below, a 5th, or an octave', 'Panned off-center (±30–70%), lower than the lead'],
            ['**Stack**', '4–8 takes of the harmony/unison, for choruses', 'Spread wide, in pairs L/R, heavily blended'],
            ['**Ad-libs**', 'Improvised "ohs", answers and fills', 'Off-center, often with delay; lower in the mix'],
            ['**Whisper double**', 'The lead line whispered', 'Tucked under the lead for texture and consonants'],
            ['**Throw**', 'One word sent to a big delay or reverb', 'An effect send, automated per word'],
          ],
        },
        {
          type: 'text',
          title: 'Doubles: same rule as guitar',
          body: `Vocal doubles work exactly like guitar doubles (M7): the width and thickness come from **two real performances**. Copy-pasting the lead and nudging it just gives you comb filtering.

- Sing the double **listening to the lead** in your headphones, matching every consonant start and **word ending** (S, T and K endings are where doubles fall apart).
- Tight doubles thicken a chorus; a slightly looser double gives a "gang" feel.
- Doubles usually sit **6–10 dB below** the lead, or as a pair panned ±20–40%.
- Tools like Synchro Arts **VocAlign** align doubles' timing to the lead automatically; many producers still prefer singing them tight.`,
        },
        {
          type: 'widget',
          widget: 'rec-double-track',
          title: 'Why real doubles beat copy-paste (any instrument)',
          caption: 'This demo uses guitars, but the physics is identical for voices: identical copies panned apart = a louder mono image. Two real performances = width. Try the **Nudge copy 15 ms** toggle to hear the hollow "fake double".',
        },
        {
          type: 'text',
          title: 'Harmonies: 3rds, 5ths and octaves',
          body: `- **3rds** (the next-but-one note in the key: over an A in A minor, a 3rd up is C): the sweetest, most common harmony. Parallel 3rds above the melody are the sound of countless pop and country choruses.
- **6ths** (a 3rd below, an octave up): similar sweetness, slightly more open.
- **5ths** (over A, the E): powerful and open, a bit "medieval" if used alone. Great for rock choruses and gang vocals.
- **Octaves** (the same note, higher or lower): adds weight (below) or brightness (above) without new harmony. Easy to sing and very effective.

**Tip:** stay in the key, not exact intervals: a "3rd above" is sometimes a major 3rd and sometimes a minor 3rd depending on the chord. Sing the harmony against the chords, not just against the melody. If you can, play the harmony line on guitar first and sing along.`,
        },
        {
          type: 'steps',
          title: 'Build a chorus stack',
          items: [
            { title: 'Comp the lead first', body: 'Everything is sung against the final lead, so it needs to be done (or nearly).' },
            { title: 'Record a double of the lead', body: 'Tight. Then record a second double if you want a stereo pair.' },
            { title: 'Harmony 1: a 3rd above, twice', body: 'Two takes, panned roughly −50% and +50%.' },
            { title: 'Harmony 2: a 5th or an octave, twice', body: 'Panned wider, ±70–100%, a bit lower in level.' },
            { title: 'Optional low octave', body: 'One or two takes an octave below the melody, centered, quiet: adds chest and weight.' },
            { title: 'Treat the stack as one instrument', body: 'Route all stack tracks to a vocal bus: one EQ (often cut lows and some 2–4 kHz), one compressor, shared reverb.' },
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Whisper doubles and throws',
          body: `**Whisper doubles:** sing (whisper) the lead line on a separate track, tucked well below the lead. It adds air and crisp consonants without sounding like a second voice. A secret weapon in modern pop and hip-hop.

**Throws:** pick one word, usually the last word of a line or the hook, and send *only that word* to a big delay or long reverb (by automating the send, or by copying the word to a separate "throw" track that feeds the effect). It creates space and drama without washing out the whole vocal.`,
        },
        {
          type: 'daw',
          title: 'Route your stack to a vocal bus',
          steps: {
            bandlab: [
              'BandLab has no buses; keep stack tracks grouped together, set similar effects presets, and balance with the track faders.',
              'Pan pairs left/right with each track\'s pan control.',
            ],
            reaper: [
              'Select all stack tracks, right-click > **Move tracks to new folder**. The folder track is your bus: put EQ/compression/reverb on it.',
            ],
            garageband: [
              'Select the stack tracks and choose **Track > Create Track Stack** (Summing Stack): the stack\'s main track works like a bus.',
            ],
            ableton: [
              'Select the stack tracks and press **Ctrl+G** (Cmd+G) to group them; put effects on the **Group** track.',
            ],
            fl: [
              'Route every stack insert to one new mixer insert (select inserts, then right-click the arrow on the target insert > **Route to this track only**), and process that insert.',
            ],
            logic: ['Select the tracks, **Track > Create Track Stack > Summing Stack**.'],
            cubase: ['Select the tracks, right-click > **Add Track > Group Channel to Selected Channels**.'],
            studiopro: ['Select the channels, right-click > **Add Bus for Selected Channels**.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Over an A note in A minor, what is a diatonic 3rd above?',
              choices: ['B', 'C', 'E', 'A an octave up'],
              answer: 1,
              explain: 'A–B–C: two scale steps up is C (a minor 3rd here). The 5th would be E.',
            },
            {
              q: 'Where do vocal doubles most often fall apart?',
              choices: ['On vowels', 'On word endings and consonants (S, T, K)', 'On the breath', 'They never do'],
              answer: 1,
              explain: 'Mismatched consonants make doubles sound sloppy ("ssss-ss"). Match the endings, or edit them.',
            },
            {
              q: 'What is a vocal "throw"?',
              choices: ['A loud scream', 'Sending one chosen word to a big delay/reverb as an effect', 'Panning the vocal hard left', 'Deleting a take'],
              answer: 1,
              explain: 'Throws add drama and space on specific words without drowning the whole vocal.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Stack one chorus',
          body: `Take any chorus you can sing (yours or a cover). Record: lead, a double, a 3rd above (twice), and a whisper double. Pan the 3rds ±50%, tuck the double and whisper under the lead. Compare the chorus with only the lead vs the full stack. Then mute everything except the lead in the verse: hear the lift?`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm08-phone-usb-vocal-session',
      title: 'A Full Phone / USB-Mic Vocal Session',
      summary: 'Step by step from an empty room to comp-ready takes, plus the mistakes that wreck home vocals.',
      minutes: 14,
      xp: 80,
      level: 'beginner',
      objectives: [
        'Run a complete vocal session with a phone or USB mic',
        'Set up a dry, low-latency recording chain',
        'Avoid the most common home vocal mistakes',
      ],
      steps: [
        {
          type: 'text',
          title: 'The whole session, start to finish',
          body: `This is the walkthrough to follow the first ten times you record a vocal. It assumes a phone (BandLab, GarageBand iOS, or a WAV recorder app) or a USB podcast mic into a computer. The same steps apply when you upgrade to an interface and an XLR mic later.`,
        },
        {
          type: 'steps',
          title: 'The session',
          items: [
            { title: '1. Prep the room (10 min)', body: 'Pick your best-sounding spot (closet, duvet fort, soft corner). Fans, AC, fridge off. Phone in **airplane mode + Do Not Disturb** (even if it\'s not the recording device: notifications buzz into mics).' },
            { title: '2. Set up the mic', body: '**USB mic:** on a stand or boom arm, not held. Pop filter or foam windscreen. Mouth 5–10 cm from a dynamic, 15–20 cm from a condenser. **Phone:** on a tripod clamp, bottom edge toward your mouth at 15–25 cm, slightly off-axis, with a sock or DIY pop filter over the mic end.' },
            { title: '3. Kill the processing', body: '**USB mic apps** (Shure MOTIV/Plus, Rode Central/Connect, etc.): turn off auto-level, compression, EQ presets and noise reduction. **Phone:** Voice Memos > Lossless on; in other apps choose WAV, 44.1 or 48 kHz, auto-gain off, "enhance" off. In the OS, disable "voice isolation" or similar mic modes if your phone has them.' },
            { title: '4. Create the track', body: 'Mono vocal track, dry preset, 24-bit if available. Load the instrumental (or guitar demo) on another track. Set tempo and click if you need one.' },
            { title: '5. Headphones and monitoring', body: '**Wired, closed-back** headphones (or sealed wired buds). With a USB mic, plug them into the **mic\'s headphone jack** for zero-latency direct monitoring and turn off DAW monitoring. Add a touch of reverb on a send if your setup can (or BandLab\'s reverb effect).' },
            { title: '6. Set the gain', body: 'Sing the **loudest** line at performance distance. Peaks around −10 to −6 dBFS. On a phone you often can\'t set gain: test the loudest line, and if it crunches or pumps, back away.' },
            { title: '7. Warm up, then record 3–6 takes', body: 'Ten minutes of warm-up. Then full takes without stopping for small mistakes. Clap once at the start of a take if you record on a separate device, so you can line it up later.' },
            { title: '8. Fix lines with punch-ins', body: 'After the full takes, punch in any line that\'s missing a good version in every take, with 1–2 bars of pre-roll.' },
            { title: '9. Record the extras', body: 'Doubles, harmonies, ad-libs and whispers while the voice is warm and the headphone mix is set.' },
            { title: '10. Back up and label', body: 'Name takes clearly ("Verse1_take3"). Save, then copy the WAVs or project somewhere else (BandLab cloud, Google Drive, AirDrop to a computer). Keep the original WAVs, never only the MP3.' },
          ],
        },
        {
          type: 'widget',
          widget: 'rec-mic-studio',
          props: { bpm: 90 },
          title: 'Run a mini-session right here',
          caption: 'Use this booth to practice the routine: measure room noise, set your gain with the coach, enable the 1-bar count-in, record three takes of one line, compare them, and download the best as a WAV.',
        },
        {
          type: 'table',
          title: 'Common vocal recording mistakes',
          headers: ['Mistake', 'What it sounds like', 'Fix'],
          rows: [
            ['Reflective room', 'Boxy, hollow, "bathroom"', 'Duvet behind the singer, closet booth, dynamic mic close'],
            ['Distance changes between takes', 'Tone and level jump between phrases', 'Pop filter as a touch line, mark the floor with tape'],
            ['Clipped belts', 'Harsh crackle on the loudest notes', 'Set gain on the loudest line; ride the mic; safety take'],
            ['No pop filter', 'Thumps on P and B', 'Pop filter, sock, or aim slightly off-axis'],
            ['Laptop fan / fridge / traffic', 'Hiss and rumble under every phrase', 'Turn things off, move the computer away, record at night'],
            ['Singer can\'t hear themselves', 'Pitchy, pushed or timid', 'Better headphone mix, a little reverb, one ear off'],
            ['Processing printed (auto-gain, denoise, tuning)', 'Pumping, swirly artifacts, robotic edges you can\'t undo', 'Record dry; process in the mix'],
            ['Too few takes', 'Nothing to comp from', '3–6 full takes, then punch-ins'],
            ['Bluetooth headphones', 'Singer drags behind the beat', 'Wired headphones only'],
          ],
        },
        {
          type: 'checklist',
          title: 'Before you press record',
          items: [
            'Phone (and any other phone in the room) on airplane mode / Do Not Disturb',
            'Fans, AC, fridge off; door and window closed',
            'Mic on a stand, pop filter in place, distance marked',
            'All mic/app processing off (auto-gain, noise reduction, enhance, voice isolation)',
            'Recording format WAV / lossless, 44.1 or 48 kHz, 24-bit where possible',
            'Wired closed-back headphones; only ONE monitoring path on',
            'Gain set on the loudest line (peaks −10 to −6 dBFS)',
            'Water, lyrics at eye level, warm-up done',
          ],
        },
        {
          type: 'daw',
          title: 'USB mic on a computer: pick the driver and input',
          intro: 'On Windows, use the mic\'s own ASIO driver if it has one; otherwise ASIO4ALL or FlexASIO, or WASAPI (exclusive mode) in DAWs that support it. On Mac, Core Audio just works.',
          steps: {
            bandlab: ['In the browser, allow microphone access when asked, then pick the USB mic in the input selector of the track.', 'BandLab in the browser handles the driver for you; use the mic\'s headphone jack for monitoring.'],
            reaper: ['**Options > Preferences > Audio > Device**: choose ASIO (mic driver, ASIO4ALL or FlexASIO) or WASAPI.', 'Select the USB mic as the input device, set the buffer to 128–256 samples.'],
            garageband: ['**GarageBand > Settings > Audio/MIDI**: set **Input Device** to the USB mic.', 'Set the track\'s input to channel 1 (mono).'],
            ableton: ['**Preferences > Audio**: Driver Type **ASIO** (or MME/DirectX if you must), Audio Input Device = your USB mic.', 'On Mac, choose the mic under Core Audio. If input and output are different devices on Mac, create an Aggregate Device.'],
            fl: ['**Options > Audio settings**: choose **FL Studio ASIO** or the mic\'s own ASIO driver.', 'In the mixer, set the vocal insert\'s input to the USB mic.'],
            logic: ['**Settings > Audio > Devices**: Input Device = USB mic.', 'If your headphones are on a different device, create an Aggregate Device in Audio MIDI Setup (or monitor from the mic\'s jack).'],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You\'re recording vocals on a phone. Which setting matters MOST to turn off?',
              choices: ['Dark mode', 'Auto-gain / noise reduction / "enhance" processing', 'Screen rotation', 'Location services'],
              answer: 1,
              explain: 'Automatic processing pumps the level and adds swirly artifacts that can\'t be removed later. Record dry.',
            },
            {
              q: 'With a USB mic that has a headphone jack, what\'s the best monitoring setup?',
              choices: ['Bluetooth earbuds', 'Wired headphones in the mic\'s jack (direct monitoring), DAW monitoring off', 'Laptop speakers', 'Monitoring through the DAW at a 2048-sample buffer'],
              answer: 1,
              explain: 'Zero latency, no feedback, no flam.',
            },
            {
              q: 'Why keep the original WAVs instead of only exporting an MP3?',
              choices: ['MP3s are bigger', 'MP3 is lossy: you lose quality every time you re-encode, and you can\'t re-edit cleanly', 'WAVs have lyrics', 'DAWs can\'t open MP3s'],
              answer: 1,
              explain: 'Keep lossless originals for editing and mixing; make MP3s only for sharing.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Your first complete vocal session',
          body: `Follow the 10 steps above for one song section (verse + chorus). Use the checklist. Record at least three lead takes, one double and one harmony. Back up the files. Then write down the **one thing** that went wrong (noise? level? headphones?) and how you'll fix it next time. That list is your personal studio manual.`,
        },
      ],
    },
  ],
};

export default mod;
