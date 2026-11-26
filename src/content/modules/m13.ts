import type { Module, Lesson } from '../types';

/* ================================================================== */
/* M13 · MIXING (the Mix Room)                                         */
/* ================================================================== */

const L1: Lesson = {
  id: 'm13-mix-mindset',
  title: 'Mix mindset & session prep',
  summary: 'Before you touch a plugin: goals, a tidy session, healthy levels, a reference track and rested ears.',
  minutes: 12,
  xp: 60,
  level: 'beginner',
  objectives: [
    'Know what a mix is actually for (and what it cannot fix)',
    'Prep a session: name, color, group, buses, returns, references',
    'Gain-stage tracks to ≈ −18 dBFS average with master peaks ≈ −6 dBFS',
    'Monitor at a sane level, take breaks, and pick a top-down or bottom-up workflow',
  ],
  steps: [
    {
      type: 'text',
      title: 'What a mix is for',
      body: `[[mixing|Mixing]] is turning a pile of recorded tracks into **one stereo performance** that serves the song. Three jobs, in this order:

1. **Balance:** can you hear everything that matters, at the right level, in the right place?
2. **Clarity & tone:** does each part have its own space, and does the whole thing sound good?
3. **Emotion & movement:** does the chorus lift, does the vocal grab you, does it *feel* like the song?

And a fourth job people forget: **[[translation]]**. A mix that only sounds good on your headphones is not done. It has to work on earbuds, a car, a phone speaker and a club.`,
    },
    {
      type: 'callout',
      tone: 'forum',
      title: 'Arrangement > mixing',
      body: `The single most repeated advice on every forum: **fix it at the source.** A great performance on a well-arranged song almost mixes itself. If two guitars play the same chord in the same octave as the keys, no EQ will make room for all three. Mute one. "Mixing problems" are very often arrangement problems wearing a disguise.`,
    },
    {
      type: 'steps',
      title: 'Session prep: the 15 minutes that save 3 hours',
      items: [
        { title: 'Name and color everything', body: `"Audio 07" is not a track name. Use **Kick, Snare, Bass DI, Gtr L, Gtr R, Lead Vox, BV 1…** and a color per family (drums one color, guitars another). Your eyes will find things 10× faster.` },
        { title: 'Order by family', body: 'Drums → bass → guitars → keys → vocals → FX returns. Same order every song, so muscle memory works.' },
        { title: 'Clean up', body: 'Delete silent regions and false starts, add short fades on edits, check doubled guitars and multi-mic drums for [[polarity]] problems.' },
        { title: 'Group into buses', body: `Route drums to a **Drum [[bus]]**, guitars to a **Guitar bus**, vocals to a **Vox bus**. Now one fader moves a whole family and one compressor can glue it.` },
        { title: 'Set up shared effect returns', body: `Create 2–3 [[return|FX returns]]: a short room, a vocal plate, a tempo-synced delay. 100% wet. Tracks [[send]] into them (Lesson 6).` },
        { title: 'Load a reference track', body: `Import a pro mix in your genre on its own track, routed so it skips your [[mix bus]] processing, and **turn it down** to match your mix's loudness ([[level matching]]). A mastered song is ~8–12 dB louder than your mix, and louder always sounds better.` },
        { title: 'Gain-stage', body: 'Set clip gain or a trim plugin so each track averages around −18 dBFS. Next step explains why.' },
      ],
    },
    {
      type: 'keyNumbers',
      title: 'Gain staging targets',
      items: [
        { label: 'Track average', value: '≈ −18 dBFS', note: 'RMS/average. The "0 VU" level most analog-modeled plugins are calibrated for.' },
        { label: 'Track peaks', value: '≈ −10 dBFS', note: 'Drums peak higher; that is fine. Nothing near 0.' },
        { label: 'Mix bus peaks', value: '≈ −6 dBFS', note: 'Leave headroom for mastering. Do not put a limiter on to fake loudness.' },
        { label: 'Monitoring level', value: '≈ 75–85 dB SPL', note: 'Conversation-loud. In a small bedroom, lean quieter (~70–78).' },
        { label: 'Break every', value: '45–60 min', note: 'Ears fatigue and highs dull. 5–10 min of silence resets them.' },
        { label: 'Faders + pan', value: '70–80%', note: 'How much of a good mix comes from a static balance alone.' },
      ],
    },
    {
      type: 'callout',
      tone: 'myth',
      title: '"Gain staging doesn\'t matter in a 32-bit float DAW"',
      body: `Half true. Inside a floating-point DAW you basically cannot clip a track internally; turn it down later and it is fine. **But:** analog-modeled plugins (compressors, saturators, 1176/LA-2A clones) react to input level exactly like hardware. Hit them at −2 dBFS and they distort and over-compress; at −18 dBFS they behave as designed. Your converter output and any fixed-point plugin will still clip. And sane levels keep your faders near 0 dB, where they have the finest resolution. Gain staging is about **plugins and sanity**, not internal clipping.`,
    },
    {
      type: 'widget',
      widget: 'mix-console',
      title: 'The Mix Room console',
      caption: `This is "Night Drive", an 8-bar demo song rendered as 8 raw stems. The levels are **deliberately uneven**, like real raw tracks. Press play, solo a few channels, then push the faders until you can hear every part. Watch the master meter: try to keep peaks around −6 dBFS.`,
    },
    {
      type: 'compare',
      title: 'Two ways to work',
      left: {
        title: 'Bottom-up',
        body: `Start with one element (often drums, or the vocal), get it sounding great, then add the next. **Pros:** methodical, easy to learn. **Cons:** you can spend an hour on a kick that turns out to be masked by the bass, and you tend to over-process things in solo.`,
      },
      right: {
        title: 'Top-down',
        body: `Start with **everything playing**: rough balance, then broad bus/mix-bus moves (a touch of glue, a tilt EQ), then fix only what still bothers you on individual tracks. **Pros:** fast, keeps you hearing the song. **Cons:** easy to paper over real problems. Most pros work as a **hybrid**: top-down to get the picture, bottom-up to fix details.`,
      },
    },
    {
      type: 'daw',
      title: 'Prep a mix session',
      intro: 'The same prep in each DAW. Where your DAW has no buses (BandLab), group by color and naming instead.',
      steps: {
        bandlab: [
          'Open the project in the **Mix Editor** (web Studio). Double-click each track name to rename it; use the track color menu to color by family.',
          'BandLab has no buses or aux returns, so keep effects per track and organize by **order and color**.',
          'Gain-stage with each track\'s **volume** in the track header and keep the master meter peaking around −6 dBFS.',
          'Import a reference song as an extra track (drag the file in), then pull its volume down until it matches your mix by ear. Mute it when you are not comparing.',
        ],
        reaper: [
          'Double-click a track name to rename; right-click the track → **Track color** to color it.',
          'Create a bus: insert a new track (**Ctrl+T**), name it "Drums", then drag the drum tracks just below it and indent them (click the folder icon on the Drums track) so they feed it as a folder; or send each one to it.',
          'For returns: new track "Plate", insert **ReaVerbate** (or ReaVerb) set 100% wet / 0 dry. On each source track, drag from its **Route** button onto the Plate track to create a send.',
          'Gain-stage: each item has a volume handle (drag the item\'s top edge) and **Item Properties (F2)** has item gain. Or insert **JS: Volume Adjustment** first in the FX chain.',
          'Reference: put the song on its own track and route it straight to the hardware output (Route → uncheck **Master send**, add a hardware output) so it skips your master FX.',
        ],
        garageband: [
          'Double-click track names to rename. GarageBand colors by track type; keep families together by dragging tracks into order.',
          'Group with **Track Stacks**: select tracks → **Track → Create Track Stack → Summing Stack**. The stack acts like a bus with its own plug-ins.',
          'Effect sends: GarageBand has two shared sends (**Master Echo** and **Master Reverb**) in each track\'s Smart Controls (press **B**) → Master Echo / Master Reverb sliders.',
          'Gain-stage with the track volume slider; show the master with **Track → Show Master Track** and watch its meter.',
        ],
        ableton: [
          'Rename tracks with **Ctrl+R**, color with right-click → color swatches.',
          'Group drums: select the tracks → **Ctrl+G** (Group Tracks). The group track is your Drum bus.',
          'Returns: **Create → Insert Return Track** (Ctrl+Alt+T). Put Reverb on it with **Dry/Wet 100%**. Each track now has a Send knob for it.',
          'Gain-stage with the clip **Gain** slider (Clip View) or a **Utility** device at the start of the chain.',
          'Reference: put it on a track with its output set to **Ext. Out** or a separate track, and keep your master processing off it (or toggle it with the track\'s Activator).',
        ],
        fl: [
          'In the Playlist, rename/color tracks (right-click the track header). In the **Mixer (F9)**, F2 renames an insert; right-click → color.',
          'Bus: route each drum insert to one "Drums" insert: select the source insert, then right-click the small arrow at the bottom of the target insert → **Route to this track only**.',
          'Returns: on a free insert load **Fruity Reeverb 2** (Dry 0, Wet up) and route sources to it with the arrow (left-click the arrow = a send with its own level knob).',
          'Gain-stage with each Channel Rack channel volume or the insert\'s **Fruity Balance** first in the chain.',
        ],
        logic: [
          'Name tracks (double-click), color with **Option+C**. Create a Summing Stack (**Shift+Cmd+D**) for drums/guitars: it creates an aux bus.',
          'Returns: click an empty **Send** slot → **Bus** → Logic creates an Aux; put ChromaVerb or Space Designer on it, Mix 100% wet.',
          'Gain-stage with region gain (Region inspector → Gain) or a **Gain** plug-in first in the chain.',
        ],
        studiopro: [
          'Name/color tracks in the track header. Select drum channels → right-click → **Add Bus for Selected Channels**.',
          'Right-click a channel\'s Sends area → **Add FX Channel** → choose Room Reverb; it is wet-only by default on an FX channel.',
          'Gain-stage with **Event Gain** (Inspector) or the channel Input gain/trim.',
        ],
        cubase: [
          'Create Group Channels: select tracks → right-click → **Add Track → Group Channel** and route the tracks\' outputs to it.',
          'Add an **FX Channel Track** with REVerence or RoomWorks; use each channel\'s Sends to feed it.',
          'Gain-stage with the channel **Pre-Gain** in the MixConsole or the event volume handle.',
        ],
        protools: [
          'Rename with a double-click; color via the Color Palette. Route drums to a new **Aux Input** via a bus (Output → New Track).',
          'Returns: click a Send slot → **New Track** → Aux Input, insert D-Verb, Mix 100%.',
          'Gain-stage with **Clip Gain** (the small fader on each clip; Ctrl+Shift+- / = in some versions) or a Trim plug-in.',
        ],
      },
    },
    {
      type: 'checklist',
      title: 'Before you mix, every time',
      items: [
        'Tracks named, colored and ordered by family',
        'Edits faded, silence removed, doubles checked for polarity',
        'Drum / guitar / vocal buses created',
        '2–3 shared effect returns set up, 100% wet',
        'Reference track loaded and level-matched',
        'Tracks average ≈ −18 dBFS; master peaks ≈ −6 dBFS',
        'Monitor volume set to conversation level and **left there**',
        'Timer set for a break in 45–60 minutes',
      ],
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'Why should you turn your reference track **down** before comparing?',
          choices: ['It is copyrighted', 'Mastered songs are much louder, and louder always sounds better to our ears', 'To protect your monitors', 'References should always be quieter than your mix'],
          answer: 1,
          explain: 'A mastered reference is often 8–12 dB louder than a mix. Our ears read louder as "fuller, brighter, better", so an unmatched A/B is rigged. Match loudness, then compare tone and balance.',
        },
        {
          q: 'Your 1176-style compressor plugin sounds crunchy and over-squashed on a vocal peaking at −1 dBFS. The best first fix?',
          choices: ['Use a different compressor', 'Lower the input (clip gain/trim) so the vocal averages ≈ −18 dBFS', 'Raise the threshold all the way', 'It is fine: float DAWs cannot clip'],
          answer: 1,
          explain: 'Analog-modeled plugins are calibrated around −18 dBFS ≈ 0 VU. Feed them a sane level and they behave like the hardware they model.',
        },
        {
          q: 'What do faders and pan alone typically get you?',
          choices: ['10–20% of the mix', 'About half', '70–80% of a good mix', 'Nothing until you add EQ'],
          answer: 2,
          explain: 'A strong static balance is most of the mix. Plugins refine it. If a mix is not working with faders and pan, it is usually the balance or the arrangement.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'Prep a real session',
      body: `Record (or reuse) a phone recording of you playing guitar and singing, plus a second guitar take. Import both into a free DAW (BandLab, REAPER's free evaluation, GarageBand or Ableton Live Lite). Then:

1. Name and color the tracks, and make a guitar bus if your DAW has buses.
2. Set the clip gain so each track averages around −18 dBFS (watch the meter: the bar should hover in the green, peaks well below 0).
3. Import a reference song you love in the same style and level-match it by ear.
4. Write down three things your reference has that your rough doesn't. That list is your mix plan.`,
    },
  ],
};

/* ------------------------------------------------------------------ */

const L2: Lesson = {
  id: 'm13-balance-panning',
  title: 'Balance & panning: the static mix',
  summary: 'Faders and pan do most of the work. Learn where things go, how to fake depth, and why mono still matters.',
  minutes: 13,
  xp: 70,
  level: 'beginner',
  objectives: [
    'Build a balance starting from the most important element',
    'Apply standard panning conventions (and LCR)',
    'Create front-to-back depth with level, high-frequency content and reverb',
    'Check mono compatibility and read a correlation meter',
  ],
  steps: [
    {
      type: 'text',
      title: 'Start with what matters most',
      body: `Pull every [[fader]] down. Bring up the **most important element first**: in a song, that is almost always the **lead vocal** (or the drums, if it is a riff-driven rock track). Get it sitting at a healthy level, then bring everything else up **around it**, in order of importance.

Why? If you start with the kick and build up, by the time the vocal arrives there is no room left, and you end up cranking it until the master clips. Build the house around the person who lives in it.

Work with your monitors **quiet**. At low volume, the balance problems jump out: if you can't hear the vocal words when it's quiet, it's too low.`,
    },
    {
      type: 'widget',
      widget: 'mix-console',
      props: { challenge: true },
      title: 'Balance Battle',
      caption: `Challenge mode: the stems start at random levels. Somewhere is a hidden "reference" balance. Toggle **A/B** to hear it (it's level-matched, so you're comparing balance, not loudness), then move the faders until yours matches. Your score is based on how many dB each stem is off. Overall level doesn't count, only the *relationships*.`,
    },
    {
      type: 'table',
      title: 'Panning conventions (starting points)',
      headers: ['Element', 'Typical pan', 'Why'],
      rows: [
        ['Kick, snare, bass, lead vocal', 'Center', 'The low end and the focal point: shared equally by both speakers, solid in mono, powerful.'],
        ['Doubled rhythm guitars', 'Hard L / hard R (100%)', 'Two **different** performances create a wide wall with a hole in the middle for the vocal. Never copy-paste a take and pan it: that is just mono.'],
        ['Drum overheads & toms', 'Spread, drummer or audience perspective', 'Pick one perspective and keep hi-hat, toms and overheads consistent with it.'],
        ['Hi-hat', 'Slightly off center (≈ 20–40%)', 'Where it would be in the kit; keeps the center clear.'],
        ['Keys / pads', 'Wide or stereo', 'Fill the sides behind the guitars.'],
        ['Backing vocals', 'Pairs L/R (40–80%)', 'Frames the lead without competing.'],
        ['Percussion, ear candy', 'Spread, often opposite each other', 'Balance the stereo field so it doesn\'t lean.'],
        ['Reverb/delay returns', 'Stereo', 'Space around everything.'],
      ],
    },
    {
      type: 'callout',
      tone: 'history',
      title: 'LCR and the Beatles\' weird stereo',
      body: `Early stereo mixes (mid-1960s) often had drums entirely on one side and vocals on the other, because 4-track tape forced choices and engineers cared mostly about the **mono** mix. Modern rock engineers revived a disciplined version called [[lcr panning|LCR]]: every track goes **Left, Center or Right**, nothing in between. It produces huge, punchy, uncluttered mixes and forces you to solve masking with arrangement and EQ instead of nudging pan knobs. Try it once; even if you don't stick with it, you'll learn a lot.`,
    },
    {
      type: 'widget',
      widget: 'mix-panner',
      title: 'Stage view: pan and depth',
      caption: `Drag each instrument left/right to [[panning|pan]] it and up/down to move it **back** on the stage. Moving back lowers the level, rolls off a little top end and adds a touch of reverb: exactly the three cues your brain uses for distance. Then hit **Mono** and watch the correlation readout.`,
    },
    {
      type: 'text',
      title: 'Depth: the third dimension',
      body: `Left-right is easy. **Front-to-back** is what separates a flat mix from a deep one. Things sound closer when they are:

- **Louder** (obviously)
- **Brighter**: highs are absorbed by air and furniture over distance, so a [[lpf|low-pass]] or gentle high-shelf cut pushes things back
- **Drier**: more direct sound vs reverb. Less reverb (or longer [[pre-delay]]) = closer
- **More transient**: sharp attacks sound near; softened ones far

So the lead vocal is loud, bright, fairly dry and upfront; pads and backing vocals are lower, darker and wetter, behind it.`,
    },
    {
      type: 'keyNumbers',
      title: 'Pan & mono numbers',
      items: [
        { label: 'Pan law', value: '−3 dB', note: 'Typical equal-power center attenuation. Others: −4.5, −6, 0 dB. It changes how loud centered things are vs panned ones.' },
        { label: 'Correlation +1', value: '+1', note: 'Left and right identical: mono. Totally safe.' },
        { label: 'Healthy stereo mix', value: '+0.3 to +0.9', note: 'Mostly positive with some width.' },
        { label: 'Danger zone', value: '< 0', note: 'Out-of-phase content that will cancel when summed to mono.' },
        { label: 'Keep mono below', value: '≈ 100–150 Hz', note: 'Bass and kick energy belongs in the center.' },
      ],
    },
    {
      type: 'callout',
      tone: 'warning',
      title: 'Check in mono. Seriously.',
      body: `Phone speakers, Bluetooth boxes, many club and PA systems and some smart speakers are **mono**. If your wide guitars or stereo synth vanish when summed, a big chunk of your audience never hears them. Put a mono switch on your master (or a [[correlation meter]]) and flip it every few minutes. Bonus: mono is also the best way to **hear balance and masking**: if things are fighting, mono makes it obvious.`,
    },
    {
      type: 'daw',
      title: 'Pan law, pan and a mono check',
      steps: {
        bandlab: [
          'Each track header has a **Pan** knob: drag it, or double-click to type a value.',
          'BandLab has no master mono switch; check mono by listening on a phone speaker or one earbud.',
        ],
        reaper: [
          'Pan with the track\'s pan knob (double-click to type, e.g. 100L). Right-click the pan knob for **pan mode** options.',
          'Pan law: **File → Project Settings → Advanced** → Pan law / Pan mode.',
          'Mono check: run the action **"Master track: Toggle stereo/mono (L+R)"** from the Actions list (? key) and assign it a shortcut, or insert a mono utility on the master.',
          'Insert **JS: Stereo Width** or a correlation meter (e.g. free Voxengo Correlometer) on the master to see correlation.',
        ],
        garageband: [
          'Pan with the track header pan knob (show it via **Track → Configure Track Header** if hidden).',
          'No master mono button: check on the iPhone/MacBook speaker, or with one AirPod.',
        ],
        ableton: [
          'Pan knob under each track\'s volume in Session or Arrangement mixer.',
          'Mono check: put **Utility** on the Master and press **Mono** (or set Width 0%). Newer Live versions also have **Bass Mono** in Utility to mono the lows.',
          'Ableton has no built-in correlation meter; free Voxengo Correlometer works.',
        ],
        fl: [
          'Pan with the insert\'s pan knob in the **Mixer** (or the channel pan in the Channel Rack).',
          'Mono check: on the Master insert, turn the **stereo separation** knob fully to merge (mono), or load **Fruity Stereo Shaper** and choose a mono preset.',
          'Pan law: **Options → Audio settings**/mixer settings have a pan law option in recent versions.',
        ],
        logic: [
          'Pan with each channel\'s pan knob. Pan law: **File → Project Settings → Audio** (0 dB, −3 dB, −3 dB compensated).',
          'Mono check: insert **Gain** on the Stereo Out and click Mono, or **Direction Mixer**. Logic\'s MultiMeter shows correlation.',
        ],
        studiopro: [
          'Pan in the mixer channel. Insert **Binaural Pan** on the Main and set Width to 0% for a mono check; **Phase Meter** shows correlation.',
        ],
        cubase: [
          'Pan law: **Project → Project Setup → Stereo Pan Law**. Use the Control Room **Mono** button (or StereoEnhancer width at 0) to check mono.',
        ],
        protools: [
          'Pan with each track\'s pan slider. Check mono with a mono plug-in such as **Trim** on a mono aux, or a third-party utility on the master.',
        ],
      },
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'Which element should you usually bring up **first** when building a balance?',
          choices: ['Kick drum', 'The most important element, usually the lead vocal', 'Hi-hats, to set the groove', 'The reverb returns'],
          answer: 1,
          explain: 'Build around the focal point so it always has room. Starting from the kick often leaves no space for the vocal later.',
        },
        {
          q: 'You copy a guitar track, pan one copy hard left and one hard right. What do you get?',
          choices: ['A wide double-tracked sound', 'A mono guitar in the center, just louder', 'Phase cancellation', 'An LCR mix'],
          answer: 1,
          explain: 'Identical signals in both speakers is the definition of mono. Real width needs two **different** performances (or at least different tones/timing).',
        },
        {
          q: 'Your correlation meter sits around −0.4 during the chorus. What does that mean?',
          choices: ['Perfectly mono', 'Healthy wide stereo', 'Out-of-phase content that will cancel in mono', 'The mix is too quiet'],
          answer: 2,
          explain: 'Negative correlation means left and right are working against each other. Check for polarity-flipped tracks, extreme wideners or Haas tricks.',
        },
        {
          q: 'Three cues push a sound further back. Which list is right?',
          choices: ['Louder, brighter, drier', 'Quieter, darker, wetter', 'Panned wider, compressed, distorted', 'Higher pitch, faster tempo'],
          answer: 1,
          explain: 'Distance = less level, fewer highs (air absorbs them) and more reverb relative to direct sound.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'The faders-only mix',
      body: `Take any multitrack you have (your phone guitar + vocal session from Lesson 1, or free practice multitracks; Cambridge-MT's "Mixing Secrets" library is a great free source). **No plugins allowed.** Faders and pan only, at low volume, starting with the vocal.

Then bounce it and play it on your phone speaker and one earbud. Does the vocal still read? Does anything disappear? Note what you'd fix. Many people find this "boring" mix is already better than their plugin-heavy attempts.`,
    },
  ],
};

/* ------------------------------------------------------------------ */

const L3: Lesson = {
  id: 'm13-eq-fundamentals',
  title: 'EQ fundamentals',
  summary: 'Filters, shelves, bells and Q, plus the frequency map every mixer carries in their head.',
  minutes: 14,
  xp: 70,
  level: 'beginner',
  objectives: [
    'Name and use every EQ band type: filters, shelves, bells, notches',
    'Understand Q, slopes, dynamic EQ and linear vs minimum phase',
    'Know the frequency map: sub, bass, mud, mids, presence, brilliance, air',
    'Use subtractive EQ first, and EQ in context instead of in solo',
  ],
  steps: [
    {
      type: 'text',
      title: 'EQ is a volume knob for frequencies',
      body: `An [[eq|EQ]] turns specific frequency ranges up or down. That's it. Every EQ plugin, from a $0 stock one to a $300 analog clone, does the same basic thing; they differ in **how** the curves are shaped and how they sound when pushed.

You use EQ for three reasons:

1. **Fix problems:** rumble, mud, harsh resonances, ringing
2. **Make room:** stop instruments fighting over the same frequencies ([[masking]])
3. **Shape tone:** more warmth, more bite, more air

The order matters: **fix and make room first (mostly cuts), then shape tone (gentle boosts).**`,
    },
    {
      type: 'table',
      title: 'The band types',
      headers: ['Band', 'What it does', 'Typical use'],
      rows: [
        ['[[hpf|High-pass (low-cut)]]', 'Removes everything below the cutoff. Slope = how steep: 6, 12, 18, 24, 48 dB/oct.', 'Clear rumble/mud from tracks with no useful lows (vocals ≈ 70–120 Hz, guitars ≈ 80–120 Hz).'],
        ['[[lpf|Low-pass (high-cut)]]', 'Removes everything above the cutoff.', 'Tame amp-sim [[fizz]], darken reverbs, push things back.'],
        ['[[shelving eq|Low / high shelf]]', 'Lifts or lowers everything below/above a point by the same amount.', 'Broad warmth (low shelf) or [[air]] (high shelf ≈ 10–12 kHz).'],
        ['[[bell filter|Bell / peak]]', 'Boosts or cuts around a center frequency; width set by [[q|Q]].', 'Almost everything: cut mud, add presence, scoop boxiness.'],
        ['Notch', 'An extremely narrow, deep bell cut.', 'Kill one ringing frequency, hum (50/60 Hz) or a resonance.'],
        ['Tilt', 'Tips the whole spectrum around a pivot: brighter top = less bottom.', 'Fast overall tone on buses/master.'],
        ['[[dynamic eq|Dynamic band]]', 'A band that only acts when that range gets loud.', 'Harshness that only appears on loud notes, boomy palm mutes, sibilance.'],
      ],
    },
    {
      type: 'keyNumbers',
      title: 'Q and slope cheat sheet',
      items: [
        { label: 'Broad, musical', value: 'Q 0.5–1', note: 'Tone shaping boosts. Covers about 1–2 octaves.' },
        { label: 'General purpose', value: 'Q 1–2', note: 'Most cuts and moderate boosts.' },
        { label: 'Surgical', value: 'Q 5–10+', note: 'Resonances, ring, hum. Cut only.' },
        { label: 'Gentle HPF', value: '12 dB/oct', note: 'Natural cleanup on vocals and acoustics.' },
        { label: 'Steep HPF', value: '24–48 dB/oct', note: 'Hard cleanup when the low end is pure junk.' },
        { label: 'Rule of thumb', value: 'Cut narrow, boost wide', note: 'Narrow boosts sound peaky and unnatural; wide boosts sound musical.' },
      ],
    },
    {
      type: 'table',
      title: 'The frequency map (approximate)',
      headers: ['Range', 'Name', 'Character', 'Typical moves'],
      rows: [
        ['20–60 Hz', 'Sub', 'Felt more than heard; rumble', 'HPF most non-bass tracks. Kick and 808 sub live here.'],
        ['60–250 Hz', 'Bass', 'Warmth, fullness, boom', 'Kick punch ≈ 60–100, bass body ≈ 80–120. Too much = boomy.'],
        ['250–500 Hz', 'Low mids ("[[mud]]")', 'Mud, boxiness, cardboard', 'The most common cut on guitars, vocals and drums.'],
        ['500 Hz–2 kHz', 'Mids', 'Body, honk, nasal (≈ 800 Hz–1.5 kHz)', 'Guitar character; snare crack ≈ 1–2 kHz; nasal vocals.'],
        ['2–5 kHz', '[[presence|Presence]]', 'Intelligibility, bite, harshness', 'The ear is most sensitive here. Vocal presence 3–5k; guitar bite 2–4k. Small moves!'],
        ['5–10 kHz', 'Brilliance', '[[sibilance|Sibilance]] (5–9k), clarity, cymbal sizzle', 'De-ess, low-pass guitar fizz around 8–10k.'],
        ['10–20 kHz', '[[air|Air]]', 'Sheen, breath, openness', 'Gentle shelf on vocals, acoustic guitar, overheads.'],
      ],
      caption: 'These are the same colors used on every spectrum in the app: violet sub, blue bass, cyan low-mids, green mids, yellow presence, orange brilliance, pink air.',
    },
    {
      type: 'widget',
      widget: 'mix-eq',
      title: 'Parametric EQ playground',
      caption: `A full [[parametric eq|parametric EQ]] over the live spectrum. Drag the glowing handles (frequency left-right, gain up-down), scroll to change **Q**, toggle **bypass** to A/B. Use **Listen** to solo just the band you're working on. Try: HPF the vocal at 100 Hz, cut 3 dB at 300 Hz, then a wide +2 dB at 4 kHz.`,
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Boost-and-sweep (with a warning label)',
      body: `To find a nasty resonance: set a narrow bell (Q ≈ 6–8), boost it **+10 dB**, sweep slowly until something rings or honks, then flip the boost into a **cut** of 2–6 dB. That's [[boost and sweep]].

**The warning:** *everything* sounds awful with a +10 dB narrow boost. Beginners find "problems" at every frequency and end up with an EQ that looks like a comb. Only cut what you could actually hear bothering you **before** you started sweeping, and always re-check in the full mix.`,
    },
    {
      type: 'callout',
      tone: 'myth',
      title: '"EQ every track in solo"',
      body: `Soloing a track to EQ it feels logical and is mostly wrong. A guitar that sounds thin and fizzy alone often sits **perfectly** in the full mix, and a guitar that sounds huge in solo turns to mud once the bass and keys come in. Solo briefly to **find** a problem, then make the decision **in context**. Nobody will ever hear your tracks soloed.`,
    },
    {
      type: 'compare',
      title: 'Minimum phase vs linear phase',
      left: {
        title: 'Minimum phase (the normal kind)',
        body: `Every analog EQ and the default mode of almost every plugin. **Zero latency.** Shifts phase slightly around each band, which is part of the familiar "EQ sound" and is usually inaudible on single tracks. Use it 95% of the time.`,
      },
      right: {
        title: '[[linear phase eq|Linear phase]]',
        body: `No phase shift between frequencies, but adds **latency** and can cause **pre-ringing** (a soft "pre-echo" before sharp transients) with steep or big low-end moves. Useful when EQing one mic of a multi-mic source (drum overheads vs close mics), on parallel paths, and in mastering. Not "higher quality", just different.`,
      },
    },
    {
      type: 'compare',
      title: 'Analog-style vs surgical',
      left: {
        title: 'Analog-style (Pultec, API 550, Neve 1073, SSL)',
        body: 'Few bands, fixed frequencies, broad musical curves and a bit of character (transformer/tube color). Fast, flattering, hard to make sound bad. Great for **tone shaping**.',
      },
      right: {
        title: 'Surgical (FabFilter Pro-Q, TDR Nova, ReaEQ, EQ Eight)',
        body: 'Any number of bands, any frequency, any Q, analyzers, dynamic and M/S modes. Clean and precise. Great for **fixing problems** and carving. Most mixers use both: surgical first, analog-style for color.',
      },
    },
    {
      type: 'widget',
      widget: 'mix-eq-hunter',
      title: 'EQ Hunter',
      caption: `Ear training: one band has been **boosted**. Click where you think it is. Start with octave bands and big boosts; as you get better, the game gets harder (smaller boosts, 1/3-octave bands). Five minutes a day of this beats any plugin purchase.`,
    },
    {
      type: 'daw',
      title: 'Insert an EQ and make your first moves',
      steps: {
        bandlab: [
          'Select the track → **FX** (Effects) panel → add **EQ** (BandLab\'s effects chain has editable EQ, Compressor, Reverb, Delay and more).',
          'Turn on the low band as a cut / high-pass and drag the curve point; use the bands to cut or boost.',
          'Use the effect\'s on/off toggle to A/B.',
        ],
        reaper: [
          'Click the track\'s **FX** button → search **ReaEQ** → add it.',
          'Each band has a type dropdown: set band 1 to **High Pass**, drag its node to ~100 Hz. Right-click a band tab to add/remove bands.',
          'Drag nodes on the graph; the **Bandwidth** slider sets the width (ReaEQ shows bandwidth in octaves rather than Q).',
          'Click the **bypass** checkbox in the FX window to A/B.',
        ],
        garageband: [
          'Select the track → press **B** for Smart Controls → click **EQ** to open **Channel EQ**.',
          'Click the low-cut button on the far left to enable the high-pass and drag its frequency; drag inside the graph to boost/cut bands.',
          'Toggle Channel EQ on/off with its power button to compare.',
        ],
        ableton: [
          'Browser → **Audio Effects → EQ Eight** → drag onto the track.',
          'Click band 1, set its filter type to **low cut** (48 or 12 dB/oct). Drag dots in the display; **Alt+drag** vertically changes Q.',
          'Click the device\'s on/off (activator) switch to A/B. Turn on **Adaptive Q** for a more analog-style behavior.',
        ],
        fl: [
          'In the Mixer, select the insert → click an empty FX slot → **Fruity Parametric EQ 2**.',
          "Drag a band handle to set frequency and gain. Use each band's **shape** selector (or right-click the handle) to switch between bell, shelf, notch and low/high cut.",
          'Scroll the mouse wheel over a handle to change bandwidth (Q). Use the slot\'s green light to bypass.',
        ],
        logic: [
          'Click an Audio FX slot → **EQ → Channel EQ**. Enable the low-cut band and drag; drag bands in the display. Turn on the **Analyzer** to see the spectrum.',
        ],
        studiopro: [
          'Drag **Pro EQ3** onto the channel. Enable LC (low cut) and drag; each band has Freq/Gain/Q. Turn on the spectrum display.',
        ],
        cubase: [
          'Use the channel strip EQ in the MixConsole or insert **Frequency 2** (8 bands, dynamic EQ and linear-phase modes in Pro).',
        ],
        protools: [
          'Insert **EQ III** (7-band) from Plug-in → EQ. Enable the HPF band and set frequency; each band has Freq/Gain/Q.',
        ],
      },
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'A vocal sounds boxy, like singing into a cardboard box. Where do you look first?',
          choices: ['40 Hz', '300–600 Hz', '3–5 kHz', '12 kHz'],
          answer: 1,
          explain: 'Boxiness and mud live in the low mids, roughly 250–600 Hz. Try a 2–4 dB cut with a moderate Q and sweep.',
        },
        {
          q: 'Which approach is generally best?',
          choices: ['Boost narrow, cut wide', 'Cut narrow, boost wide', 'Always boost, never cut', 'Only use high-pass filters'],
          answer: 1,
          explain: 'Narrow cuts remove problems surgically; wide boosts add tone without sounding peaky.',
        },
        {
          q: 'When is a linear-phase EQ a sensible choice?',
          choices: ['On every track, because it is higher quality', 'When EQing one of several mics on the same source, or in mastering', 'Only on reverb returns', 'When you need zero latency for tracking'],
          answer: 1,
          explain: 'Linear phase avoids phase shifts between related signals, at the cost of latency and possible pre-ringing. It is a tool, not an upgrade.',
        },
        {
          q: 'Your ear is most sensitive to which range, so small EQ moves there are very audible?',
          choices: ['20–60 Hz', '250–500 Hz', '2–5 kHz', '15–20 kHz'],
          answer: 2,
          explain: 'The ear canal resonates around 2–5 kHz. That is why presence boosts work so well, and why harshness there is so tiring.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'Find the mud, find the air',
      body: `On your own vocal or acoustic guitar phone recording:

1. Add a high-pass filter. Raise it until the sound gets thin, then back it off a little. Note the frequency (most phone vocals end up 80–120 Hz).
2. Do one boost-and-sweep in 200–600 Hz. If you find a boomy/boxy spot, cut 2–4 dB there.
3. Add a wide (Q ≈ 0.7) +2 dB at 3–5 kHz, or a high shelf +2 dB at 10 kHz. Bypass to A/B **at the same loudness**.

Write down your three settings. Phone mics often have a built-in presence bump already, so don't be surprised if you need less top than you expect.`,
    },
  ],
};

/* ------------------------------------------------------------------ */

const L4: Lesson = {
  id: 'm13-eq-in-practice',
  title: 'EQ in practice: carving a mix',
  summary: 'Instrument-by-instrument starting points, kick vs bass, guitars vs vocal, and how to stop amp-sim fizz.',
  minutes: 14,
  xp: 75,
  level: 'intermediate',
  objectives: [
    'Use starting-point EQ numbers for vocals, guitars, bass, kick and snare',
    'Diagnose and fix masking: kick vs bass, guitars vs vocal presence',
    'High-pass judiciously instead of blindly',
    'Control fizz and harshness on distorted and amp-sim guitars',
  ],
  steps: [
    {
      type: 'table',
      title: 'Instrument EQ cheat sheet (starting points, not rules)',
      headers: ['Instrument', 'Clean up', 'Character', 'Shine / control'],
      rows: [
        ['**Lead vocal**', 'HPF 70–120 Hz; cut 200–400 Hz if muddy/boxy; ≈ 800 Hz–1.2 kHz if nasal', 'Presence +2–3 dB at 3–5 kHz', 'Air shelf 10–12 kHz+; de-ess 5–9 kHz'],
        ['**Distorted electric guitar**', 'HPF 80–120 Hz; cut 200–400 Hz mud', 'Bite 2–4 kHz (careful, harsh fast)', 'LPF 8–12 kHz for fizz; notch whistling resonances'],
        ['**Acoustic guitar**', 'HPF 80–120 Hz (higher in a dense mix); cut boom 100–250 Hz', 'Body ≈ 200 Hz; pick harshness 2–4 kHz (cut if needed)', 'Sparkle 5–10 kHz'],
        ['**Bass**', 'HPF ≈ 30–40 Hz (remove inaudible sub junk)', 'Fundamentals 40–100 Hz; growl 700 Hz–1.5 kHz', 'Pick/string click 2–4 kHz'],
        ['**Kick**', 'Box cut 300–500 Hz', 'Sub 50–60 Hz; punch 80–100 Hz', 'Click/beater 2–5 kHz'],
        ['**Snare**', 'Box 400–800 Hz cut; ring notch (find it!)', 'Body 150–250 Hz; crack 1–3 kHz', 'Snap/air 5–10 kHz'],
      ],
      caption: 'Every source and every recording is different. Use these to know where to *look*, then let your ears decide.',
    },
    {
      type: 'text',
      title: 'Masking: why things disappear',
      body: `When two sounds share a frequency range, the louder one **hides** the quieter one. That's [[masking]]. It's why a vocal that sounds clear in solo disappears behind distorted guitars: both are packed with energy at 2–5 kHz, and the guitars are bigger.

You have four tools to fix it, in this order:

1. **Arrangement:** does that part need to be there, in that octave?
2. **Panning:** guitars hard L/R, vocal center. Already helps a lot.
3. **[[eq carving|EQ carving]]:** a gentle cut in one instrument where the other needs to speak.
4. **Dynamic carving:** a [[dynamic eq]] or [[sidechain]] dip that only happens while the other part plays.`,
    },
    {
      type: 'widget',
      widget: 'mix-masking',
      title: 'Masking lab: guitars vs vocal',
      caption: `Both spectra are overlaid in their own colors. Find where the vocal's presence energy lives, carve a 2–4 dB dip in the guitars there, and watch the **clarity meter** rise. Then try the dynamic mode: the dip only appears while the vocal sings, so the guitars stay big between phrases.`,
    },
    {
      type: 'steps',
      title: 'Kick vs bass: who owns the bottom?',
      items: [
        { title: 'Decide the roles', body: 'Usually one owns the **sub/fundamental** and the other the **punch**. Common rock split: kick owns ≈ 50–60 Hz sub thump, bass owns ≈ 80–120 Hz body. Modern pop/808 styles often flip it: the 808/bass owns the sub, the kick is a short click and punch.' },
        { title: 'Carve complementary dips', body: 'Small cut in the bass where the kick peaks (e.g. −2 dB at 60 Hz), small cut in the kick where the bass body sits (e.g. −2 dB at 100–120 Hz). Not both boosting the same spot!' },
        { title: 'Give each a different upper range', body: 'Kick: beater click at 2–5 kHz. Bass: growl at 700 Hz–1.5 kHz. Now each is recognizable even on a phone speaker that has no low end at all.' },
        { title: 'Sidechain if they still fight', body: 'A fast compressor on the bass keyed from the kick ducks the bass 2–4 dB for a few ms on each hit (Lesson 5).' },
      ],
    },
    {
      type: 'callout',
      tone: 'forum',
      title: '"High-pass everything at 100 Hz" (no)',
      body: `Forum wisdom says high-pass **judiciously**. The old advice to HPF every non-bass track at 100 Hz removes real warmth and body: an acoustic guitar or a male vocal has useful energy at 80–150 Hz, and ten tracks each losing a little "weight" adds up to a thin mix. Sweep each [[hpf|HPF]] up until you hear the sound change, then back it off. Use gentle slopes (12 dB/oct) on vocals and acoustics, steeper only on junk-filled tracks.`,
    },
    {
      type: 'widget',
      widget: 'mix-eq',
      props: { stem: 'gtrL' },
      title: 'Tame the guitar',
      caption: `The demo guitar is a distorted synth "amp". Try the classic rhythm-guitar EQ: HPF ≈ 90 Hz, −3 dB at ≈ 300 Hz, LPF ≈ 9 kHz for [[fizz]], then hit bypass. In solo it gets "smaller". Now imagine it next to a bass and a vocal: it just got out of their way.`,
    },
    {
      type: 'callout',
      tone: 'pro',
      title: 'Amp sim fizz control',
      body: `DI guitar through an amp sim often sounds like bees in a jar. The fix list:

- **Cab/IR first:** most fizz is a bad cab sim or IR. Try a different IR before EQ.
- **Low-pass at 8–10 kHz** (12–24 dB/oct): a real 12" guitar speaker barely produces anything above ~5–6 kHz anyway.
- **Hunt the whistle:** narrow cuts (Q 5–8) on 1–3 resonant peaks between 2–6 kHz.
- **Less gain:** high-gain tones sound massive alone and small in a mix. Double-track with less gain instead.
- **Dynamic EQ** on 2–5 kHz for harshness that only appears on loud chords.`,
    },
    {
      type: 'widget',
      widget: 'mix-eq-hunter',
      props: { source: 'stem' },
      title: 'EQ Hunter: on real material',
      caption: 'Same game, harder: the boost is on a music stem instead of pink noise, so you have to hear it **in context**, exactly like mixing.',
    },
    {
      type: 'daw',
      title: 'See what you\'re hearing',
      intro: 'A spectrum analyzer helps you confirm what your ears suspect (never replace them). Free option for every Windows DAW: **Voxengo SPAN**.',
      steps: {
        bandlab: [
          'BandLab\'s EQ effect shows its curve; there is no full analyzer, so rely on ears and A/B with the effect toggle.',
          'Carve: put an EQ on the guitars with a gentle cut at 2–4 kHz and A/B while the vocal plays.',
        ],
        reaper: [
          '**ReaEQ** has a built-in spectrum (right-click the graph for analyzer options). Insert **JS: Frequency Spectrum Analyzer** or SPAN for more detail.',
          'For dynamic carving, free **TDR Nova**: put it on the guitar bus, set a band at ≈ 3 kHz, enable its **sidechain** and send the vocal to the guitar bus\'s channels 3/4.',
        ],
        garageband: [
          'Channel EQ has an **Analyzer** button: click it to see the spectrum while playing.',
          'Carve with a wide dip at 2–4 kHz on the guitars while comparing the vocal clarity.',
        ],
        ableton: [
          '**EQ Eight** shows a live spectrum; **Spectrum** (Audio Effects) gives a bigger, more detailed view.',
          "EQ Eight has no sidechain. For vocal-triggered carving, use free **TDR Nova** on the guitars with its sidechain fed from the vocal, or a **Multiband Dynamics** band on the guitars' presence range keyed from the vocal (Sidechain section).",
        ],
        fl: [
          '**Fruity Parametric EQ 2** shows the live spectrum behind the curve. Wave Candy offers a separate spectrum view.',
          'For carving with a sidechain, **Fruity Limiter** in COMP mode can duck guitars keyed from the vocal insert, or use TDR Nova\'s sidechain input.',
        ],
        logic: [
          'Channel EQ\'s Analyzer shows pre or post EQ. For dynamic carving, Logic\'s **Multipressor** or a third-party dynamic EQ with side chain works.',
        ],
        studiopro: [
          'Pro EQ3 has a spectrum display and dynamic bands with **sidechain**: enable the sidechain and send the vocal to it to make the guitars dip only when the vocal sings.',
        ],
        cubase: [
          '**Frequency 2** has dynamic bands with side-chain input per band: route the vocal into it for vocal-triggered carving.',
        ],
        protools: [
          'Use **Pro-Q**/TDR Nova or any dynamic EQ with key input for vocal-triggered carving; EQ III for static cuts.',
        ],
      },
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'Your vocal is clear in solo but vanishes behind the guitars in the chorus. Best first EQ move?',
          choices: ['Boost the vocal +8 dB at 3 kHz', 'A gentle 2–3 dB cut in the guitars around the vocal\'s presence range (≈ 2–4 kHz)', 'High-pass the vocal at 300 Hz', 'Boost the guitars\' low end'],
          answer: 1,
          explain: 'Make room rather than piling on. A small carve in the competing part usually beats a big boost in the one you want to hear.',
        },
        {
          q: 'Kick and bass are fighting. A sensible split is:',
          choices: ['Boost both at 60 Hz', 'Kick owns the sub (≈ 50–60 Hz), bass owns body (≈ 80–120 Hz), each with a small dip where the other lives', 'High-pass the bass at 200 Hz', 'Pan the kick left and the bass right'],
          answer: 1,
          explain: 'Complementary roles + complementary dips. And keep both centered: low end belongs in the middle.',
        },
        {
          q: 'An amp-sim guitar is fizzy. Which is the **first** thing to try?',
          choices: ['A different cab IR / cab sim', 'A de-esser', 'More gain', 'A stereo widener'],
          answer: 0,
          explain: 'Most fizz comes from the cab/IR stage. After that, low-pass around 8–10 kHz and notch any whistling resonances.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'Carve a space for your voice',
      body: `Record a phone (or USB-mic) vocal over a distorted or strummed guitar part you recorded. Then:

1. Balance them with faders only until the vocal is *almost* clear.
2. On the guitar, try a 2–3 dB cut somewhere in 2–4 kHz (wide Q ≈ 1). Sweep it slowly while the vocal plays and leave it where the words pop out most.
3. High-pass both judiciously (sweep up until it changes, back off a bit).
4. Bypass everything and compare. Write down the frequencies you chose; you'll often reuse them on your voice and your guitar.`,
    },
  ],
};

/* ------------------------------------------------------------------ */

const L5: Lesson = {
  id: 'm13-compression',
  title: 'Compression & dynamics',
  summary: 'Threshold, ratio, attack, release: what they really do, the four classic compressor types, and parallel, sidechain and bus tricks.',
  minutes: 15,
  xp: 80,
  level: 'intermediate',
  objectives: [
    'Set threshold, ratio, attack, release, knee and makeup gain on purpose',
    'Know VCA, FET, opto and vari-mu compressors and when to reach for each',
    'Use serial, parallel (New York), sidechain and bus compression',
    'Pick the right dynamics tool: de-esser, gate, transient shaper, limiter, multiband',
  ],
  steps: [
    {
      type: 'text',
      title: 'A very fast hand on the fader',
      body: `A compressor is an automatic fader. When the signal goes above the **[[threshold]]**, it turns it down by an amount set by the **[[ratio]]**. With 4:1, a peak 8 dB over the threshold comes out only 2 dB over.

The result: the loud parts get quieter, so the **difference** between loud and quiet shrinks. Turn the whole thing back up with **[[makeup gain]]** and the quiet details get louder. A compressed vocal sits steadily in the mix instead of jumping out on loud words and hiding on soft ones.

The other two big knobs are about **time**:

- **[[attack]]:** how fast it clamps down once the signal crosses the threshold. Fast attack catches the [[transient]]; slow attack lets the punch through and grabs the body after it.
- **[[release]]:** how fast it lets go. Fast = denser, more aggressive, can pump or distort lows. Slow = smooth, but can stay "stuck" turning things down.

The **[[knee]]** sets how gradually it starts (soft = gentle, hard = assertive). The **[[gain reduction]] (GR) meter** shows how hard it is working. Watch it more than you watch the knobs.`,
    },
    {
      type: 'widget',
      widget: 'mix-compressor',
      title: 'Compressor visualizer',
      caption: `The graph is the **transfer curve**: input level across, output level up. Below the threshold it's a straight 1:1 line; above it, the line bends flatter by the ratio. The moving dot is the signal right now. Below, the red trace is gain reduction over the waveform. Try each preset on the vocal, snare and bass, and A/B with **level-matched** bypass (otherwise "louder = better" fools you).`,
    },
    {
      type: 'keyNumbers',
      title: 'Starting settings',
      items: [
        { label: 'Vocal ratio', value: '3:1–4:1', note: 'Gentle: 2:1. Heavy: 8:1. 20:1+ is limiting.' },
        { label: 'Vocal attack', value: '5–30 ms', note: 'Faster for control, slower to keep consonants alive.' },
        { label: 'Vocal release', value: '50–150 ms', note: 'Or auto. Should recover between words/phrases.' },
        { label: 'Vocal GR', value: '3–6 dB', note: 'On the loudest words. More than ~8 dB: use two compressors.' },
        { label: 'Bus glue', value: '1–3 dB GR', note: '2:1–4:1, attack ≈ 10–30 ms, auto release.' },
        { label: 'Drum smash (parallel)', value: '10–20 dB GR', note: 'Crushed on purpose, then blended in underneath.' },
      ],
    },
    {
      type: 'table',
      title: 'The four classic compressor types',
      headers: ['Type', 'Legends', 'Character', 'Reach for it on'],
      rows: [
        ['[[vca compressor|VCA]]', 'SSL G bus comp, dbx 160, API 2500', 'Clean, fast, precise, punchy', 'Drum bus, mix bus glue, snare, anything needing control without color'],
        ['[[fet compressor|FET]]', 'UREI / UA 1176', 'Very fast (attack down to 20 µs), aggressive, colorful, adds bite', 'Rock vocals, drums, room mics, bass, catching peaks'],
        ['[[opto compressor|Optical]]', 'Teletronix LA-2A, LA-3A', 'Smooth, slow, program-dependent; hard to make sound bad', 'Vocals (leveling), bass, acoustic guitar'],
        ['[[vari-mu|Variable-mu (tube)]]', 'Fairchild 660/670, Manley Vari-Mu', 'Slow, warm, gentle glue with tube color', 'Mix bus, mastering, vocals, buses'],
        ['Digital / transparent', 'FabFilter Pro-C, TDR Kotelnikov, ReaComp', 'Whatever you set: clean and flexible, lookahead, any timing', 'Everything, when you know what you want'],
      ],
    },
    {
      type: 'callout',
      tone: 'history',
      title: '1176 "all buttons in" & the SSL bus comp',
      body: `**The 1176** (Bill Putnam, 1967) has four ratio buttons: 4, 8, 12 and 20:1. Engineers discovered that pushing **all four in at once** ("British mode", "all buttons in") sends the circuit into an odd, overloaded state: the ratio goes wild, the attack gets weird, and it distorts and pumps gloriously. Famous on rock drum rooms and screaming vocals. Bonus trivia: its attack and release knobs work "backwards": fully clockwise is **fastest**.

**The SSL G-series bus compressor** lived in the center of the SSL 4000 consoles that recorded and mixed a huge share of 80s–90s hits. Classic setting: **2:1 or 4:1, 10 or 30 ms attack, Auto release, 2–4 dB GR** on the mix bus. That "glue" sound is why every DAW now ships a clone (Ableton's **Glue Compressor** is literally modeled on it).`,
    },
    {
      type: 'steps',
      title: 'The vocal leveling stack (do these in order)',
      items: [
        { title: '1. Clip gain', body: `Use [[clip gain]] to turn down the shouted words and turn up the whispered ones **before** any plugin. 5 minutes of this makes every later step easier.` },
        { title: '2. Ride it', body: `[[vocal riding|Ride the vocal]] with volume automation (or a vocal rider plugin) so the level follows the song. Lesson 8 covers automation.` },
        { title: '3. Compressor 1: peaks', body: 'A fast FET-style compressor catching only the loudest syllables: 4:1, fast attack, 2–4 dB GR on peaks.' },
        { title: '4. Compressor 2: leveling', body: 'An opto-style compressor smoothing the overall level: slow and gentle, 2–3 dB GR almost constantly. Two compressors each doing a little = [[serial compression]], far more natural than one doing 10 dB.' },
      ],
    },
    {
      type: 'widget',
      widget: 'mix-parallel-comp',
      title: 'New York (parallel) compression',
      caption: `The drums are split: a **dry** path and a **crushed** path (heavily compressed). Blend the crushed one in underneath. You keep the dry transients (the punch) and gain the crushed path's sustain and room (the size). That's [[parallel compression]], a staple of New York studios in the 70s–80s and on almost every rock drum mix since.`,
    },
    {
      type: 'widget',
      widget: 'mix-sidechain',
      title: 'Sidechain ducking',
      caption: `A [[sidechain]] lets one track control another's compressor. Here, every kick hit **ducks** the bass for a moment, so the kick punches through without turning everything up. Switch to **Pump** mode to hear the exaggerated EDM version on the keys. Watch the ducking envelope and play with depth and release.`,
    },
    {
      type: 'table',
      title: 'The rest of the dynamics family',
      headers: ['Tool', 'What it does', 'Classic use'],
      rows: [
        ['[[de-esser|De-esser]]', 'Compresses only the sibilant band (≈ 5–9 kHz)', '"S" and "sh" on vocals; harsh hi-hat bleed'],
        ['[[noise gate|Gate]] / expander', 'Turns signal down when it drops below a threshold (gate = mute, expander = gentler ratio)', 'Amp hiss between riffs, tom bleed, room noise in phone recordings'],
        ['Transient shaper', 'Boosts/cuts the attack or sustain of each hit regardless of level', 'More snap on drums or picked guitar, less room ring'],
        ['[[limiter|Limiter]]', 'Very fast, very high ratio: nothing passes the ceiling', 'Mastering, safety on a bus; rarely on single tracks'],
        ['[[multiband compression|Multiband]]', 'Compresses frequency bands separately', 'Only the palm-mute boom (150–400 Hz) on a guitar bus'],
        ['[[dynamic eq|Dynamic EQ]]', 'An EQ band that moves only when needed', 'Harshness on loud notes; resonances that come and go'],
        ['[[bus compression|Bus comp]]', 'Gentle compression on a group', 'Drums or the whole mix moving as one'],
      ],
    },
    {
      type: 'callout',
      tone: 'myth',
      title: '"Every track needs a compressor"',
      body: `No. Compression is for a reason: control, punch, sustain, glue or vibe. Your synth pad, a well-played DI bass or a programmed drum loop may already be perfectly even. Over-compressing is one of the most common beginner mistakes: lifeless, flat, pumping mixes with no dynamics. Ask "what problem am I solving?" before inserting one, and level-match your bypass.`,
    },
    {
      type: 'daw',
      title: 'Insert a compressor and set up a sidechain',
      intro: 'Sidechain = the compressor on the **bass** listens to the **kick**.',
      steps: {
        bandlab: [
          'Track → **FX** → add **Compressor**. Set Threshold so the GR meter moves 3–6 dB on loud words; adjust Ratio, Attack, Release, then Makeup/Output.',
          'BandLab does not support sidechain routing; for kick-vs-bass, use EQ carving or a volume dip instead.',
        ],
        reaper: [
          'Insert **ReaComp** (FX → ReaComp). Set Ratio, Threshold, Attack, Release; **Auto make-up** or the Wet slider for makeup. **Pre-comp** acts as lookahead.',
          'Sidechain: on the **bass** track click Route → set **Track channels: 4**.',
          'On the **kick** track, Route → **Add new send** to the bass track, and set the send\'s audio to channels **1/2 → 3/4**.',
          'In the bass ReaComp, set **Detector input: Auxiliary Input L+R**. Lower the threshold until each kick ducks the bass 2–4 dB.',
          'Parallel: duplicate route via a send to a "Drum Smash" bus with a heavy ReaComp, or use ReaComp\'s **Wet/Dry** sliders for in-plugin parallel.',
        ],
        garageband: [
          'Smart Controls (B) → turn up the **Compressor** knob for a quick version, or open the Plug-ins area and click the **Compressor** plug-in for Threshold, Ratio, Attack, Release, Gain.',
          'GarageBand has no user sidechain routing. Fake it with **volume automation** dips on the bass at each kick (A to show automation).',
        ],
        ableton: [
          'Drag **Compressor** onto the track. Threshold, Ratio, Attack, Release, Makeup (or **Makeup** auto button). Turn on the display to see the transfer curve or GR.',
          'Sidechain: click the **triangle** at the top-left of Compressor to unfold Sidechain → enable it → **Audio From: Kick**.',
          'Bus glue: **Glue Compressor** on the drum group, 2:1 or 4:1, Attack 10–30 ms, Release Auto, 2–3 dB GR. It has a **Dry/Wet** knob for parallel.',
        ],
        fl: [
          'Insert **Fruity Limiter**, switch to **COMP** mode (or use **Fruity Compressor**). Set Threshold, Ratio, Attack, Release, Gain.',
          'Sidechain: select the **kick** insert in the Mixer, then right-click the routing arrow at the bottom of the **bass** insert → **Sidechain to this track**.',
          'In the bass\'s Fruity Limiter (COMP mode), set the **SIDECHAIN** number to the kick insert number. Lower Threshold until it ducks.',
          'Parallel: route drums to two inserts, crush one with Fruity Limiter COMP or Maximus, blend with insert faders.',
        ],
        logic: [
          'Insert **Compressor** and choose a circuit type: **Studio VCA, Studio FET, Vintage VCA, Vintage FET, Vintage Opto, Classic VCA, Platinum Digital**. Mix knob for parallel.',
          'Sidechain: in the Compressor header, open the **Side Chain** menu and choose the kick track (or a bus the kick sends to).',
        ],
        studiopro: [
          'Insert **Compressor** (or Fat Channel). Click the **Sidechain** button in the plug-in header, then on the kick channel add a send to "Compressor - Bass" (sidechain).',
        ],
        cubase: [
          'Insert **Compressor** / **Vintage Compressor** (FET-style) / **Tube Compressor**. Activate **Side-Chain** on the plug-in, then add a send from the kick to the compressor\'s side-chain input.',
        ],
        protools: [
          'Insert **Dyn3 Compressor/Limiter**. For sidechain: send the kick to a bus, then set Dyn3\'s **Key Input** to that bus and enable the key (External Key) button.',
        ],
      },
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'With a 4:1 ratio, a signal goes 12 dB over the threshold. How far over is the output?',
          choices: ['12 dB', '4 dB', '3 dB', '0 dB'],
          answer: 2,
          explain: '12 ÷ 4 = 3 dB over. That is 9 dB of gain reduction on that peak.',
        },
        {
          q: 'Your snare has lost its punch after compression. What do you change first?',
          choices: ['Faster attack', 'Slower attack (≈ 10–30 ms) so the transient passes before the compressor clamps', 'Higher ratio', 'More makeup gain'],
          answer: 1,
          explain: 'A fast attack flattens the transient, which is the punch. Slow it down to let the crack through, then control the body.',
        },
        {
          q: 'Which compressor type is famous for smooth, program-dependent vocal leveling?',
          choices: ['FET (1176)', 'Optical (LA-2A)', 'Brickwall limiter', 'Gate'],
          answer: 1,
          explain: 'The LA-2A\'s light-and-photocell detector reacts smoothly with a two-stage release. Classic: 1176 first for peaks, LA-2A after for leveling.',
        },
        {
          q: 'What is parallel ("New York") compression?',
          choices: ['Two compressors in a row', 'Blending a heavily compressed copy with the uncompressed original', 'Compressing left and right separately', 'Sidechaining the kick to the bass'],
          answer: 1,
          explain: 'You keep the dry transients and add the crushed copy\'s density underneath. Serial = in a row; sidechain = keyed from another track.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'Level a phone vocal',
      body: `Take a vocal you recorded on your phone (or USB mic). In your DAW:

1. **Clip gain** first: lower the 3 loudest words and raise the 3 quietest by a few dB.
2. Insert a compressor: ratio 3:1–4:1, attack ≈ 10 ms, release ≈ 100 ms. Lower the threshold until the GR meter shows **3–6 dB** on loud words.
3. Set makeup so bypass on/off sounds **equally loud**. Now judge: steadier? Still alive?
4. Bonus: add a second, gentler compressor (2:1, slow) after it and pull both back so each does only 2–3 dB.

Phone recordings often have the phone's own auto-gain/compression baked in. If the vocal already sounds squashed, it may need very little.`,
    },
  ],
};

/* ------------------------------------------------------------------ */

const L6: Lesson = {
  id: 'm13-reverb-delay',
  title: 'Space: reverb & delay',
  summary: 'Rooms, plates, halls and echoes: build a shared space on sends, keep it clean, and sync delays to the song.',
  minutes: 15,
  xp: 80,
  level: 'intermediate',
  objectives: [
    'Know the reverb types and what each is for',
    'Set pre-delay, decay, damping and filter the return',
    'Use 2–3 shared reverbs on sends/returns, 100% wet, and duck them',
    'Calculate tempo-synced delay times with 60,000 / BPM, and use slapback, dotted-8th, ping-pong and throws',
  ],
  steps: [
    {
      type: 'text',
      title: 'Why space matters',
      body: `Dry tracks recorded in a bedroom sound like they were recorded in different closets. [[reverb|Reverb]] and [[delay]] put them in **one believable space**, create depth (Lesson 2), and add emotion: a long hall on a ballad vocal, a tight slapback on rockabilly guitar.

The pro habit that changes everything: put reverbs and delays on **[[return|returns]]** (aux/FX tracks) set **100% wet**, and [[send]] tracks to them. That way:

- several tracks share the **same space** (cohesion)
- one plugin instead of twenty (CPU)
- you can EQ, compress or duck the reverb itself
- you control **how much** of each track goes in with one send knob`,
    },
    {
      type: 'table',
      title: 'Reverb types',
      headers: ['Type', 'Sound', 'Classic use'],
      rows: [
        ['Room', 'Small, short (0.3–1 s), dense early reflections', 'Glue for drums and guitars; "recorded together" feel'],
        ['Hall', 'Big, smooth, slow-building, 1.5–3 s', 'Ballads, strings, depth for pads and backing vocals'],
        ['Chamber', 'A real reverberant room fed by a speaker and a mic', 'Classic Abbey Road / Capitol vocal sound'],
        ['[[plate reverb|Plate]]', 'Dense, bright, instant, no real early reflections', 'THE vocal and snare reverb'],
        ['[[spring reverb|Spring]]', 'Boingy, drippy, metallic', 'Surf and vintage guitar, dub'],
        ['[[gated reverb|Gated]]', 'A big burst chopped off abruptly', '80s snare'],
        ['[[convolution reverb|Convolution]]', 'A real space/device captured as an [[impulse response]]', 'Realistic rooms, vintage hardware recreations'],
        ['Algorithmic', 'Delay networks; smooth, flexible, modulated', 'Most modern plugins (Valhalla, Lexicon-style); creative long tails'],
      ],
    },
    {
      type: 'widget',
      widget: 'mix-reverb',
      title: 'Reverb space explorer',
      caption: `A single shared reverb on a return. Switch the IR type, stretch the decay and watch the space grow. Set [[pre-delay]] (20–60 ms keeps the vocal upfront), [[damping]] (darker tail = more natural), and filter the return (HPF ≈ 200–500 Hz, LPF ≈ 6–10 kHz). Use each stem's send knob to put things in the space. Overdo it on purpose and see the warning.`,
    },
    {
      type: 'keyNumbers',
      title: 'Reverb settings to know',
      items: [
        { label: 'Pre-delay (vocal)', value: '20–60 ms', note: 'Separates the dry voice from the tail: clarity with size. Or sync to 1/64–1/32 note.' },
        { label: 'Return HPF', value: '200–500 Hz', note: 'Low-end reverb = mud. Cut it.' },
        { label: 'Return LPF', value: '6–10 kHz', note: 'Dark reverbs sit behind the mix and hide sibilance splash.' },
        { label: 'Shared spaces', value: '2–3', note: 'Short room (glue), plate (vocal/snare), long hall (depth).' },
        { label: 'Return setting', value: '100% wet', note: 'Dry comes from the original track. Dry on the return = phasey doubling.' },
        { label: 'Room / plate / hall decay', value: '0.5 / 1.5 / 2.5 s', note: 'Ballpark starting points. Time the tail to the tempo.' },
      ],
    },
    {
      type: 'callout',
      tone: 'history',
      title: 'Abbey Road plates, chambers & the "Abbey Road trick"',
      body: `Abbey Road had a famous **echo chamber** (a tiled room with a speaker and mics) and several **EMT 140 plates**, 2-meter steel sheets in wooden frames. Engineers often fed the chamber through a tape machine first, giving a **tape pre-delay** (an early version of "STEED", Send Tape Echo Echo Delay).

The so-called **Abbey Road reverb trick**: filter the signal going into (or out of) the reverb with an HPF around **600 Hz** and an LPF around **10 kHz**. The tail becomes clean and airy, and never muddies the vocal. Try it in the widget: HPF ≈ 500–600 Hz, LPF ≈ 10 kHz on the return.

And **gated reverb** was an accident at The Townhouse, London (1979–80): Hugh Padgham and Phil Collins, working on Peter Gabriel's "Intruder", heard the drums through the SSL's heavily compressed, gated talkback mic. The 80s snare was born.`,
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Ducked reverb: big AND clear',
      body: `Put a compressor **on the reverb return**, [[sidechain|sidechained]] to the dry vocal. While the singer sings, the reverb [[ducking|ducks]] 3–6 dB; in the gaps it blooms back. You get a huge, lush tail between phrases with zero smear on the words. Same trick works on delays.`,
    },
    {
      type: 'text',
      title: 'Delay: echoes on purpose',
      body: `A delay plays the signal back later; **[[delay feedback|feedback]]** feeds the echo back in for more repeats. Musical delays are **synced to the tempo**, so the echoes groove instead of cluttering.

**The formula:** a quarter note lasts **60,000 ÷ BPM** milliseconds.

- 1/8 note = half of that, 1/16 = a quarter of it
- **dotted 1/8** = 0.75 × the quarter note (The Edge's signature)
- **1/8 triplet** = one third of the quarter note

The types you will use most:

- **[[slapback]]:** one echo at ≈ 80–150 ms, no feedback. 1950s Elvis and rockabilly; thickens a vocal or guitar without sounding "delayed".
- **Tempo-synced 1/4 or 1/8:** spacious vocal echo, ballad guitar leads.
- **[[dotted eighth|Dotted 1/8]]:** cascading rhythmic guitar delay.
- **Ping-pong:** repeats bounce L/R. Wide and fun.
- **Tape delay:** each repeat darker and warbly. Warm and vintage.
- **[[delay throw|Throws]]:** the send opens only on one word (usually the end of a line), so the echo is an event.`,
    },
    {
      type: 'keyNumbers',
      title: 'Delay times at the demo song tempo (96 BPM) and at 120 BPM',
      items: [
        { label: '1/4 note', value: '625 ms', note: '120 BPM: 500 ms' },
        { label: '1/8 note', value: '312.5 ms', note: '120 BPM: 250 ms' },
        { label: 'Dotted 1/8', value: '468.75 ms', note: '120 BPM: 375 ms' },
        { label: '1/8 triplet', value: '208.3 ms', note: '120 BPM: 166.7 ms' },
        { label: '1/16 note', value: '156.25 ms', note: '120 BPM: 125 ms' },
        { label: 'Slapback', value: '80–150 ms', note: 'Not tempo-synced. Single repeat.' },
      ],
    },
    {
      type: 'widget',
      widget: 'mix-delay',
      title: 'Delay lab & tap tempo',
      caption: `Tap the tempo (or leave it at the song's 96 BPM), pick a note value and watch the formula do the math. Add feedback, filter the repeats so they get darker and thinner (they stay out of the vocal's way), try ping-pong, then hit **Throw** right before a phrase ends to send just that phrase into the delay.`,
    },
    {
      type: 'callout',
      tone: 'warning',
      title: 'Haas widening & mono',
      body: `The [[haas effect]]: copy a mono track, pan one copy left, one right, and delay one side by **1–30 ms**. It sounds dramatically wide. But summed to mono, the two copies **comb-filter**: hollow, phasey, sometimes thin. Use it sparingly, keep it off bass and kick, and always check mono. Two real performances are always better.`,
    },
    {
      type: 'daw',
      title: 'Create a reverb return and a delay throw',
      steps: {
        bandlab: [
          'BandLab has no aux returns: add **Reverb** and **Delay** directly to a track\'s FX chain and use their **Mix** controls (keep them low).',
          'Throws: automate the delay effect\'s mix (or volume of a duplicated "throw" track with only the delay) where your DAW version supports effect automation.',
        ],
        reaper: [
          'Insert a new track "Plate", add **ReaVerbate** (algorithmic) or **ReaVerb** (convolution: load an IR). Set **Wet 0 dB, Dry −inf**.',
          'On each source track, drag from its **Route** button onto "Plate" to create a send, then set its level (post-fader by default).',
          'Delay return: new track with **ReaDelay**, Length in musical units (e.g. 1/8 dotted), Dry −inf, Feedback to taste, Lowpass/Highpass per tap.',
          'Throws: on the vocal, open Route → the delay send → click the send\'s **Envelope** (or "Send volume" envelope) and draw it up only on the last word.',
        ],
        garageband: [
          'Use the shared sends: Smart Controls (B) → **Master Echo** and **Master Reverb** amount per track.',
          'Choose the reverb/echo type on the **Master Track** (Track → Show Master Track → its plug-ins).',
          'For a throw, automate the track\'s echo/reverb send if your version shows it in the automation menu (A), otherwise automate a duplicated track.',
        ],
        ableton: [
          '**Create → Insert Return Track**, add **Reverb** (or **Hybrid Reverb** in Live 11+) with **Dry/Wet 100%**. Return B: **Delay** (Sync on, e.g. 3 = dotted 1/8 setting or pick the 16th count) at 100% wet.',
          'Turn up each track\'s **Send A/B** knobs. Use the Delay\'s **Filter** to keep repeats clean.',
          'Throws: show automation for **Send B** on the vocal track and draw it up on the last word of each line.',
        ],
        fl: [
          'Free insert → **Fruity Reeverb 2** (Dry 0, Wet up) → name it "Plate". Select the vocal insert, then **left-click the arrow** at the bottom of the Plate insert to create a send (the arrow turns into a knob for send level).',
          'Delay: another insert with **Fruity Delay 3** (Wet only, Time synced, Feedback, Filter).',
          'Throws: right-click the send knob → **Create automation clip**, then draw the clip up on the last word.',
        ],
        logic: [
          'Click a **Send** slot → **Bus 1** → Logic creates an Aux: insert **ChromaVerb** or **Space Designer**, Mix 100% wet. Delay: Stereo Delay or Tape Delay on another bus.',
          'Throws: show automation (A) → choose the **Send** parameter on the vocal and draw.',
        ],
        studiopro: [
          'Right-click the vocal\'s **Sends** → **Add FX Channel** → Room Reverb / Mixverb / OpenAIR. Another FX channel with **Analog Delay** synced.',
          'Throws: automate the send level (choose it in the automation lane).',
        ],
        cubase: [
          'Add an **FX Channel** with **REVerence** (convolution) or **RoomWorks**; another with **StereoDelay** or **PingPongDelay** synced. Use the channel sends.',
        ],
        protools: [
          'Send slot → **New Track** (Aux) → **D-Verb** at 100% wet. Another aux with **Mod Delay III** synced to tempo. Automate the send level for throws.',
        ],
      },
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'The song is at 100 BPM. How long is a dotted 1/8 delay?',
          choices: ['300 ms', '450 ms', '600 ms', '200 ms'],
          answer: 1,
          explain: '60,000 ÷ 100 = 600 ms per quarter. Dotted 1/8 = 0.75 × 600 = 450 ms.',
        },
        {
          q: 'Why set a reverb on a return track to 100% wet?',
          choices: ['It sounds brighter', 'The dry signal already comes from the original track; dry on the return doubles it and causes phasey smearing', 'It uses less CPU', 'Plugins require it'],
          answer: 1,
          explain: 'On a send/return setup, the return should contain only the effect. The send level sets how much of each track is in the space.',
        },
        {
          q: 'A vocal is drowning in reverb but sounds thin without it. Which combination helps most?',
          choices: ['More decay and no pre-delay', 'Pre-delay ≈ 30–60 ms, HPF/LPF the return, and duck the reverb under the vocal', 'A second reverb on the insert', 'Pan the reverb hard left'],
          answer: 1,
          explain: 'Pre-delay keeps the words dry and upfront, filtering keeps the tail clean, ducking makes it bloom only in the gaps.',
        },
        {
          q: 'What is a slapback delay?',
          choices: ['A dotted-8th with high feedback', 'A single short echo around 80–150 ms with little or no feedback', 'A reverb with a gate', 'A ping-pong delay at 1/4'],
          answer: 1,
          explain: 'The Sun Records sound: one quick repeat that thickens without sounding like an obvious echo.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'One space, two echoes',
      body: `In your session (phone vocal + guitar is perfect):

1. Create one **plate** return (100% wet, pre-delay ≈ 30 ms, decay ≈ 1.5 s, HPF 300 Hz, LPF 8 kHz). Send the vocal and a little guitar into it.
2. Create one **delay** return synced to your song: work out the 1/4 note with 60,000 ÷ BPM and set it (or use the DAW's sync). Feedback ≈ 20–30%, filter the repeats.
3. Automate one **delay throw** on the last word of your chorus.
4. Bounce with and without effects. If you notice the reverb only when you mute it, the level is probably right.`,
    },
  ],
};

/* ------------------------------------------------------------------ */

const L7: Lesson = {
  id: 'm13-color-width',
  title: 'Color, width & movement',
  summary: 'Saturation for weight and translation, modulation for motion, and stereo width that survives mono.',
  minutes: 13,
  xp: 70,
  level: 'intermediate',
  objectives: [
    'Hear what tape, tube, transistor and clipping saturation add (harmonics!)',
    'Use saturation for perceived loudness and small-speaker translation, level-matched',
    'Use chorus, flanger, phaser and micro-pitch doubling with purpose',
    'Control stereo width with M/S, keep the lows mono and avoid phase traps',
  ],
  steps: [
    {
      type: 'text',
      title: 'Saturation: musical distortion',
      body: `Push tape, a tube, a transformer or a console channel and it doesn't just get louder: it starts to round off peaks and **add [[harmonic distortion|harmonics]]**, new frequencies at 2×, 3×, 4×… the original. A little of that is called [[saturation]], and it's on almost every modern record.

Why it helps:

- **Weight & warmth:** even harmonics (2nd, 4th) thicken; odd ones (3rd, 5th) add edge.
- **Perceived loudness:** harmonics fill the spectrum and gently compress peaks, so it sounds louder at the same peak level.
- **Small-speaker translation:** a phone speaker can't reproduce a 55 Hz bass note, but it **can** play its harmonics at 110, 165, 220 Hz. Your brain fills in the missing fundamental. Saturated bass is audible on earbuds; clean sine bass disappears.`,
    },
    {
      type: 'widget',
      widget: 'mix-saturation',
      title: 'Saturation lab',
      caption: `Switch between tape, tube, transistor and hard-clip curves and push the drive. Use **Sine test** to see the harmonics appear as spikes on the spectrum (tube adds even ones; tape and transistor mostly odd). Then A/B with level-matching **on** and **off**: unmatched, more drive always "wins". Matched, you hear what it really does.`,
    },
    {
      type: 'table',
      title: 'Flavors of color',
      headers: ['Flavor', 'Character', 'Try it on', 'Free options'],
      rows: [
        ['Tape', 'Soft peak rounding, slight low bump, high-end softening, glue', 'Drum bus, mix bus, bass', 'Airwindows ToTape, Kilohearts / Melda freebies'],
        ['Tube', 'Even harmonics, warm, thick', 'Vocals, bass, keys', 'Klanghelm IVGI, Softube Saturation Knob'],
        ['Transistor / console', 'Grit and edge, subtle "analog sum"', 'Guitars, drums, every track lightly', 'Airwindows Console, Analog Obsession'],
        ['Clipper', 'Hard flat-topping, loud and aggressive', 'Drum transients, 808s, loudness', 'Stock clippers, Airwindows ClipOnly'],
        ['Parallel distortion', 'Blend a heavily distorted copy underneath', 'Bass and vocals for translation', 'Any distortion on a return'],
      ],
    },
    {
      type: 'callout',
      tone: 'myth',
      title: '"You need analog emulations for warmth"',
      body: `Analog-modeled plugins are lovely, but "warmth" is mostly **balance** (enough 150–500 Hz, not too much 2–5 kHz), a gentle low-pass on harsh things, and a touch of harmonic content, which any stock saturator can provide. Many great mixes are made with stock plugins only. Learn what saturation **does** on a free plugin before buying the $200 tape machine.`,
    },
    {
      type: 'table',
      title: 'Modulation effects',
      headers: ['Effect', 'How it works', 'Use it for'],
      rows: [
        ['[[chorus|Chorus]]', 'A copy delayed ≈ 10–30 ms with a slowly wobbling delay time', 'Shimmering clean guitars, 80s bass, widening pads'],
        ['Flanger', 'Shorter delay (≈ 1–10 ms) + feedback: a sweeping comb filter', 'Jet-plane sweeps, psychedelic guitar, drum buildups'],
        ['Phaser', 'Moving notches from swept all-pass filters', 'Swirly guitars and keys (Phase 90 vibe), subtle movement on pads'],
        ['Tremolo / auto-pan', 'Volume or pan modulated by an LFO', 'Vintage amp tremolo, moving ear candy'],
        ['[[micro-pitch|Micro-pitch doubling]]', 'Two copies detuned ≈ ±5–15 cents with short delays, panned L/R', 'Widening a lead vocal or a single guitar while the center stays solid'],
      ],
    },
    {
      type: 'text',
      title: 'Stereo width & Mid/Side',
      body: `Any stereo signal can be described as **[[mid-side|Mid and Side]]**:

- **Mid** = L + R: what both speakers share (vocal, kick, snare, bass)
- **Side** = L − R: the differences (wide guitars, stereo reverbs, room)

Turn the Side up and the mix gets wider; turn it down and it gets narrower, until at zero you have mono. M/S EQ lets you, for example, high-pass the **sides** below 150 Hz so all the low end is centered, or add air to the sides only.

**Rules of thumb for [[stereo width]]:**

- Keep everything below **≈ 100–150 Hz mono**: bass, kick, low synths. Vinyl cutting, club systems and mono speakers all need it.
- Width comes best from **arrangement and recording**: doubled guitars, stereo keys, panned percussion.
- Wideners are spices. The wider you push, the more you risk [[mono compatibility|mono collapse]].
- Watch the [[correlation meter]] and [[goniometer]] while you work.`,
    },
    {
      type: 'widget',
      widget: 'mix-width',
      title: 'Width & mono checker',
      caption: `The goniometer shows mono as a vertical line and width as a wider cloud. Turn the width knob, set "mono below" to ≈ 120 Hz, then spring the **trap**: a "super wide" guitar trick made with a polarity-flipped copy. It sounds enormous... now hit **Mono**.`,
    },
    {
      type: 'callout',
      tone: 'warning',
      title: 'The phase-flip "widener" trap',
      body: `Some cheap wideners (and a classic bedroom trick: duplicate a track, flip [[polarity]] on one copy, pan them opposite) create width by putting **opposite-polarity** signals in each speaker. On headphones it sounds incredibly wide. In mono, L + R = **silence**: the part disappears completely. If your correlation meter goes negative, find out why before you bounce.`,
    },
    {
      type: 'daw',
      title: 'Add color and keep the low end mono',
      steps: {
        bandlab: [
          'Add **Distortion**/**Overdrive**-type or **Saturation** effects from the FX chain at low drive (if your BandLab version offers them) and compare at the same volume.',
          'Add **Chorus** or **Phaser** from the FX list for movement.',
          'No M/S tools; keep bass and kick panned center.',
        ],
        reaper: [
          'Saturation: search the FX browser for "saturation" (there are JS saturation/distortion effects bundled), or use free Airwindows/Saturation Knob. Keep output matched to bypass.',
          'Width: **JS: Stereo Width** on a bus. For mono lows, a free tool like Airwindows or the bundled JS utilities that split by frequency; or high-pass the side with an M/S-capable EQ (TDR Nova has M/S).',
          'Modulation: **ReaDelay** with short LFO-modded taps, or JS chorus/flanger effects.',
        ],
        garageband: [
          'Plug-ins → **Distortion** (e.g. Overdrive, Distortion, Bitcrusher) at low settings, or Amp Designer for color.',
          'Modulation: **Chorus**, **Flanger**, **Phaser**, **Tremolo** in the Modulation plug-in category.',
          'Keep the bass and kick centered; GarageBand has limited M/S tools.',
        ],
        ableton: [
          '**Saturator** (Analog Clip, Soft Sine, Warm Tube modes; Dry/Wet for parallel). **Roar** in Live 12, **Pedal**, **Drum Buss**, **Amp**.',
          'Width: **Utility → Width**, plus **Bass Mono** (newer Live versions) set to ≈ 120 Hz on the master or a bus.',
          'Modulation: **Chorus-Ensemble**, **Phaser-Flanger** (Live 11+).',
        ],
        fl: [
          'Saturation: **Fruity Blood Overdrive**, **Fruity Soft Clipper**, **Fruity Fast Dist**, or Maximus as saturating compressor.',
          'Width: **Fruity Stereo Shaper** or **Fruity Stereo Enhancer**; the mixer\'s stereo separation knob. Keep bass in mono with Stereo Shaper or by making bass parts mono.',
          'Modulation: **Fruity Chorus**, **Fruity Flanger**, **Fruity Phaser**, **Vintage Chorus**.',
        ],
        logic: [
          'Color: **ChromaGlow** (Logic 11), **Phat FX**, **Overdrive**; the Compressor\'s Distortion section. Width: **Direction Mixer**, **Stereo Spread**. Modulation: **Chorus, Flanger, Phaser, Microphaser**.',
        ],
        studiopro: [
          'Color: **Red Light Distortion**, **Tricomp**, Fat Channel tube/tape models. Width: **Binaural Pan** (width) and **Splitter** for frequency splits. Modulation: Chorus, Flanger, Phaser, Rotor.',
        ],
        cubase: [
          'Color: **Magneto III** (tape), **Quadrafuzz**, **DaTube**. Width: **StereoEnhancer**, **Imager** (multiband width, Pro). Modulation: Chorus, Flanger, Phaser, StudioChorus.',
        ],
        protools: [
          'Color: **Lo-Fi**, **SansAmp**, Heat (console saturation, if available). Modulation: Mod Delay III for chorus/flange. Third-party M/S tools for width.',
        ],
      },
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'Why does lightly saturated bass translate better to phone speakers?',
          choices: ['It gets louder in the sub', 'It adds harmonics in a range small speakers can play, so your brain infers the fundamental', 'It removes the low end', 'It widens the bass'],
          answer: 1,
          explain: 'This is the "missing fundamental" effect: harmonics at 2×, 3×, 4× imply the bass note even when the speaker cannot reproduce it.',
        },
        {
          q: 'A saturation plugin makes your snare sound "better" every time you turn it on. What should you check first?',
          choices: ['The oversampling', 'Whether it is just louder: level-match the bypass', 'The plugin version', 'Your speaker cables'],
          answer: 1,
          explain: 'Saturation raises perceived loudness. Match levels before deciding.',
        },
        {
          q: 'Below roughly which frequency should a mix usually be mono?',
          choices: ['20 Hz', '100–150 Hz', '1 kHz', '5 kHz'],
          answer: 1,
          explain: 'Low frequencies carry the most energy and are least directional. Keep them centered for punch, mono systems and vinyl.',
        },
        {
          q: 'Your guitar sounds huge on headphones but disappears when summed to mono. Most likely cause?',
          choices: ['Too much compression', 'Opposite-polarity content between L and R (phase-flip widening or an aggressive widener)', 'The guitar is too quiet', 'The reverb is mono'],
          answer: 1,
          explain: 'L + R cancels when the sides are opposite polarity. The correlation meter would be negative.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'The phone-speaker bass test',
      body: `Take a bass part (DI bass, a synth bass, or your guitar pitched down an octave). Play your mix on your **phone speaker**. Can you hear the bass line? Now:

1. Add saturation to the bass (tape or tube), and level-match the bypass.
2. Raise drive until the bass line is clearly audible on the phone speaker, then back off a touch.
3. Check on headphones that the low end is still tight and centered.

Bonus: if your DAW has a width/mono-bass tool, mono everything below 120 Hz and note whether anything changes on headphones (usually: tighter, not narrower).`,
    },
  ],
};

/* ------------------------------------------------------------------ */

const L8: Lesson = {
  id: 'm13-automation-finishing',
  title: 'Automation, chains & finishing the mix',
  summary: 'Make the mix perform: automation, proven processing chains, translation checks, common mistakes and a free plugin kit.',
  minutes: 15,
  xp: 80,
  level: 'advanced',
  objectives: [
    'Ride vocals and throw sends with automation (Read / Touch / Latch / Write)',
    'Build a vocal chain in a sensible order and explain why',
    'Use proven chains on guitar, drum and mix buses',
    'Check translation, avoid classic mistakes and assemble a free plugin starter kit',
  ],
  steps: [
    {
      type: 'text',
      title: 'A mix is a performance',
      body: `A static mix is a photo. [[automation|Automation]] turns it into a film: the vocal lifts in the chorus, the guitar solo comes forward, the delay throws on the last word, the reverb grows in the bridge.

The most important automation by far is **vocal volume**. Even after compression, a vocal needs riding word by word and section by section so every line is heard. Pros spend a big chunk of every mix on this.

Other classics: **send throws**, **mute automation** to clean up noise between parts, **filter sweeps** into a drop, **pan moves**, **plugin bypass** for a different chorus sound, and the **master fade**.`,
    },
    {
      type: 'table',
      title: 'Automation modes',
      headers: ['Mode', 'What happens', 'Use it for'],
      rows: [
        ['Read', 'Plays back existing automation; moving the control does nothing permanent', 'Normal playback'],
        ['Touch', 'Writes only while you hold the control, then glides back to the existing curve', 'Vocal rides: fix one word without wrecking the rest'],
        ['Latch', 'Starts writing when you touch, keeps writing your last value until you stop playback', 'Setting a new level for a whole section'],
        ['Write', 'Overwrites everything from play to stop, touched or not', 'First pass only; dangerous later'],
        ['Draw / pencil', 'Draw points or lines with the mouse', 'Precise throws, fades, sweeps'],
      ],
      caption: 'Names vary: REAPER adds Trim/Read and Latch Preview; Cubase has Auto-Latch and Cross-Over; Ableton records automation while the Automation Arm button is on and you move a control (touch-like), and you draw with the Draw tool.',
    },
    {
      type: 'widget',
      widget: 'mix-automation',
      title: 'Make the chorus vocal sit',
      caption: `The band gets louder and denser in the chorus (bars 5–8), and the vocal gets buried. **Draw** a volume curve for the vocal (or ride the fader in Touch/Latch), play it back, and watch the fader follow your line. The meter tells you when the vocal sits at the same level relative to the band in both sections.`,
    },
    {
      type: 'widget',
      widget: 'mix-vocal-chain',
      title: 'Vocal chain builder',
      caption: `Drag the plugin cards into an order and hear the chain on the vocal live. The checker explains each choice. There's more than one acceptable order, but some are clearly wrong (for example, a de-esser before a compressor that then brings the "s" back up, or saturating before cleanup).`,
    },
    {
      type: 'steps',
      title: 'A typical vocal chain, and why',
      items: [
        { title: '1. Cleanup', body: 'Noise reduction, de-click, removing breaths/bleed (or a gentle [[noise gate|gate]]/expander). Problems first, before anything amplifies them.' },
        { title: '2. Pitch correction (optional)', body: 'Tuning wants a clean, unprocessed signal to detect pitch reliably, so it goes early.' },
        { title: '3. Subtractive EQ', body: `[[hpf|HPF]] and mud/boxiness cuts **before** compression, so the compressor doesn't work hard on rumble and low-mid boom.` },
        { title: '4. Compressor 1: FET, fast', body: 'Catches the peaks (2–4 dB GR).' },
        { title: '5. Compressor 2: opto, slow', body: 'Smooths the overall level (2–3 dB). [[serial compression|Serial]] = natural.' },
        { title: '6. De-esser', body: `After compression, because compression (with makeup gain) brings up the [[sibilance]]. Some put a second one later in the chain too.` },
        { title: '7. Tonal EQ', body: 'Presence and air boosts **after** dynamics, so the compressors don\'t react to them and the boosts stay predictable.' },
        { title: '8. Saturation', body: 'Color and density near the end (some put it before compression for a different feel: taste!).' },
        { title: '9. Sends: plate reverb, 1/4 or 1/8 delay', body: 'On returns, not inserts, so the effects are shared and can be EQ\'d and ducked.' },
      ],
    },
    {
      type: 'table',
      title: 'Bus chains that work',
      headers: ['Bus', 'Typical chain', 'Notes'],
      rows: [
        ['**Electric rhythm guitar bus**', 'HPF ≈ 80–100 Hz / LPF ≈ 8–12 kHz → resonance cuts (dynamic EQ on harsh 2–5 kHz) → light bus comp (1–2 dB) → optional multiband on 150–400 Hz for palm mutes', 'Double-tracked, panned hard L/R before the bus.'],
        ['**Acoustic guitar**', 'HPF → cut boom 100–250 Hz → gentle opto comp → presence/air → short room or plate send', 'Phone-recorded acoustics often need more boom cut.'],
        ['**Drum bus**', 'Glue comp (2:1, attack ≈ 30 ms, auto release, 2–3 dB) → parallel smash send → saturation → EQ', 'Parallel smash on its own return so you can blend.'],
        ['**Mix bus**', 'Optional: gentle glue comp (1–2 dB GR) → subtle EQ/tilt → tape. **No limiter** for the mix you send to mastering.', '"Mix into" the bus comp from the start, or add it at the end: both are valid. Leave peaks ≈ −6 dBFS.'],
      ],
    },
    {
      type: 'checklist',
      title: 'Translation checks before you call it done',
      items: [
        '**Mono:** does everything important survive? Vocal level the same?',
        '**Phone speaker:** can you hear the bass line and the vocal words?',
        '**Earbuds:** is the low end too big or the top harsh?',
        '**Car:** the classic test; bass and vocal level problems jump out',
        '**Laptop speakers / Bluetooth box:** any part vanish?',
        '**Quiet and loud:** at very low volume, is the vocal still on top? At loud volume, any harshness?',
        '**Level-matched A/B against your reference** at the same loudness',
        '**Fresh ears:** listened again the next day before final bounce',
        '**Bounce versions:** Song_mix_v1, v2, v3… and write notes per version',
      ],
    },
    {
      type: 'table',
      title: 'The most common mixing mistakes',
      headers: ['Mistake', 'The fix'],
      rows: [
        ['Too much reverb', 'Mute it: if you only notice it when it is gone, it is about right. Pre-delay, filter, duck.'],
        ['Over-compression', 'Watch GR, level-match bypass, use two gentle compressors instead of one hard one.'],
        ['Boosting everything', 'Cut first. If everything is boosted, nothing is.'],
        ['Mixing too loud', 'Fix the monitor level at ≈ conversation loudness; check quiet.'],
        ['Soloing too much', 'Find problems in solo, decide in context.'],
        ['Unmatched A/Bs', 'Level-match plugin bypass and references, always.'],
        ['Low-end mud', 'Judicious HPFs, low-mid cuts, kick/bass roles, mono lows.'],
        ['Harsh 2–5 kHz', 'Small cuts, dynamic EQ, de-esser, LPF on fizzy guitars; take breaks.'],
        ['Vocal too loud or buried', 'Ride it; check quiet and on a phone; compare to the reference.'],
        ['Plugin hoarding / preset surfing', 'Learn stock tools deeply; start from zero, not presets.'],
        ['Mixing an arrangement problem', 'Mute parts. Re-record. Arrangement > mixing.'],
        ['Ignoring mono', 'Mono switch on the master; check every session.'],
      ],
    },
    {
      type: 'table',
      title: 'Free plugin starter kit (Windows VST3)',
      headers: ['Plugin', 'What for', 'Why'],
      rows: [
        ['**TDR Nova**', 'Dynamic EQ (parametric + per-band dynamics, sidechain, M/S)', 'The best free dynamic EQ: harshness, de-essing, vocal-triggered carving.'],
        ['**TDR Kotelnikov**', 'Clean bus/mastering compressor', 'Transparent glue on the drum and mix bus.'],
        ['**Valhalla Supermassive**', 'Huge reverbs and delays', 'Lush, creative spaces; free and beloved.'],
        ['**Voxengo SPAN**', 'Spectrum analyzer', 'See what you hear; confirm masking and low-end buildup.'],
        ['**Youlean Loudness Meter 2**', 'LUFS / true-peak metering', 'Compare loudness with references; prep for mastering.'],
        ['**MeldaProduction MFreeFXBundle**', '30+ tools (EQ, comp, analyzer, MAutoPitch tuner…)', 'A whole toolbox in one install.'],
        ['**Airwindows**', 'Hundreds of open-source effects (ToTape, Console, Density…)', 'Great saturation and "console" color, tiny CPU.'],
        ['Klanghelm DC1A, Softube Saturation Knob', 'Simple comp, quick saturation', 'One-knob wins.'],
      ],
    },
    {
      type: 'table',
      title: 'Stock plugins that already cover 90% of mixing',
      headers: ['DAW', 'EQ', 'Compressor', 'Reverb / delay', 'Extras'],
      rows: [
        ['REAPER', 'ReaEQ', 'ReaComp, ReaXcomp (multiband)', 'ReaVerbate, ReaVerb (convolution), ReaDelay', 'ReaGate, ReaFIR, JS effects'],
        ['Ableton Live', 'EQ Eight, Channel EQ', 'Compressor, Glue Compressor, Multiband Dynamics', 'Reverb, Hybrid Reverb, Delay, Echo', 'Saturator, Utility, Drum Buss, Limiter'],
        ['FL Studio', 'Fruity Parametric EQ 2', 'Fruity Limiter (COMP mode), Fruity Compressor, Maximus', 'Fruity Reeverb 2, Fruity Convolver, Fruity Delay 3', 'Fruity Soft Clipper, Stereo Shaper'],
        ['GarageBand', 'Channel EQ', 'Compressor', 'Master Reverb / Echo, Track reverbs', 'Amp Designer, Pedalboard'],
        ['Logic Pro', 'Channel EQ, Linear Phase EQ', 'Compressor (7 models)', 'ChromaVerb, Space Designer, Tape Delay', 'Multipressor, ChromaGlow'],
        ['Fender Studio Pro', 'Pro EQ3', 'Compressor, Fat Channel, Tricomp', 'Room Reverb, OpenAIR, Analog Delay', 'Binaural Pan, Limiter2'],
        ['Cubase', 'Frequency 2, channel EQ', 'Compressor, Vintage Compressor, Tube Compressor', 'REVerence, RoomWorks, StereoDelay', 'Magneto III, Imager'],
        ['Pro Tools', 'EQ III', 'Dyn3 Compressor/Limiter', 'D-Verb, Mod Delay III', 'Channel Strip, Lo-Fi'],
        ['BandLab', 'EQ effect', 'Compressor effect', 'Reverb, Delay effects', 'Preset FX chains'],
      ],
    },
    {
      type: 'daw',
      title: 'Automate a vocal ride',
      steps: {
        bandlab: [
          'Select the vocal track → open its **Automation** lane (automation button in the track header) → choose **Volume**.',
          'Click on the lane to add points; drag segments up 1–3 dB on buried words and the chorus.',
        ],
        reaper: [
          'Click the track\'s **envelope/automation** button (Trim) → enable **Volume** (pre-FX or post-FX) envelope.',
          'Set the track\'s automation mode to **Touch** or **Latch** (same button), play, and ride the fader; or draw points with **Shift+click** on the envelope lane.',
          'Send throws: in the same envelope window, enable the **Send volume** envelope for your delay send.',
          'Switch back to **Trim/Read** when done so you do not overwrite by accident.',
        ],
        garageband: [
          'Press **A** to show automation → choose **Volume** in the track\'s automation menu.',
          'Click to add points and drag; select a range and drag to raise a whole section.',
        ],
        ableton: [
          'Press **A** to toggle Automation Mode in Arrangement View. Choose **Mixer → Track Volume** in the lane chooser.',
          'Draw with the **Draw tool (B)** or click to add breakpoints. To record moves, enable **Automation Arm** and move the fader while playing.',
          'Tip: automate a **Utility Gain** instead of the track volume if you want to keep the fader free for overall balance.',
        ],
        fl: [
          'Right-click the vocal insert\'s **volume fader** in the Mixer → **Create automation clip**. A clip appears in the Playlist; drag its points.',
          'To record moves live: enable **Record** with "Automation" in the recording filter and move the fader while playing.',
        ],
        logic: [
          'Press **A** to show automation. Choose **Volume**, set the track\'s mode to **Touch** or **Latch** to ride, or click with the Pencil to add points.',
        ],
        studiopro: [
          'Show automation (**A**), select Volume. Set the channel\'s Automation mode (Auto: Off/Read/Touch/Latch/Write) and ride, or draw with the Paint tool.',
        ],
        cubase: [
          'Enable **W** (write) and **R** (read) on the channel; choose the automation mode (Touch, Auto-Latch, Cross-Over, Overwrite) in the project toolbar. Or draw on the Volume lane.',
        ],
        protools: [
          'Choose the track\'s automation mode (**Off/Read/Touch/Latch/Write**) under the track name, ride the fader, then return it to Read. Draw with the Pencil in the Volume view.',
        ],
      },
    },
    {
      type: 'callout',
      tone: 'forum',
      title: 'Finish songs',
      body: `The forum commandment that matters most for you: **finish songs.** A mix is never perfect; it's done when the changes stop making it better. Set a deadline, bounce v1, sleep, listen on three systems, make a list, fix in one batch, bounce v2. After v3 or v4, release it and start the next one. Ten finished mixes will teach you more than one mix polished for a year.`,
    },
    {
      type: 'quiz',
      questions: [
        {
          q: 'You want to lift one buried word without changing the rest of the vocal automation. Which mode?',
          choices: ['Write', 'Touch', 'Latch', 'Off'],
          answer: 1,
          explain: 'Touch writes only while you hold the fader, then glides back to the existing curve.',
        },
        {
          q: 'Why does the de-esser usually go **after** the compressors?',
          choices: ['De-essers need a loud signal', 'Compression plus makeup gain raises sibilance, so you tame it afterwards', 'It must be the last plugin', 'Order does not matter at all'],
          answer: 1,
          explain: 'Compressors reduce the vowels more than the short "s" sounds, so sibilance gets relatively louder. Catch it after.',
        },
        {
          q: 'Which is NOT a good idea on the mix you send to a mastering engineer?',
          choices: ['Gentle bus compression of 1–2 dB', 'A limiter pushing it to streaming loudness', 'Peaks around −6 dBFS', 'A subtle tilt EQ'],
          answer: 1,
          explain: 'Leave the loudness and limiting to mastering. Send a dynamic mix with headroom (and if you master yourself, do it as a separate step).',
        },
        {
          q: 'Your mix sounds great on headphones but the vocal is buried in the car. Best next step?',
          choices: ['Buy better headphones', 'Raise and ride the vocal a little, then re-check on several systems and against a level-matched reference', 'Add a stereo widener', 'Boost 60 Hz'],
          answer: 1,
          explain: 'Translation problems are balance problems. Small, checked adjustments across systems is how you fix them.',
        },
      ],
    },
    {
      type: 'assignment',
      title: 'Finish one mix (v1 → v3)',
      body: `Take your phone guitar + vocal session all the way:

1. Static balance and panning (Lesson 2) → EQ cleanup and carving (3–4) → compression (5) → one plate + one delay on returns (6) → a touch of color (7).
2. **Automate** the vocal: draw or ride it so every word is heard; add one delay throw.
3. Bounce **v1**. Play it on your phone, earbuds and in the car (or any second system). Write 5 notes.
4. Fix the notes in one session, bounce **v2**. Next day, final checks against your reference, bounce **v3**.

Then share it, even if just with one friend. Finished is a skill.`,
    },
  ],
};

const mod: Module = {
  id: 'm13',
  code: 'M13',
  title: 'Mixing',
  tagline: 'Balance, EQ, compression, space and automation.',
  room: 'mix',
  color: '#ffb547',
  icon: '🎛️',
  lessons: [L1, L2, L3, L4, L5, L6, L7, L8],
};

export default mod;
