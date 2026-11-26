import type { Module } from '../types';

const mod: Module = {
  id: 'm09',
  code: 'M9',
  title: 'Editing',
  tagline: 'Comping, crossfades, timing, tuning and cleanup.',
  room: 'control',
  color: '#f472b6',
  icon: '✂️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm09-comping',
      title: 'Comping: The Best of Every Take',
      summary: 'Build one great performance from several good ones, using your DAW\'s take lanes, playlists or folders.',
      minutes: 13,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Understand comping and when to use it',
        'Comp takes in your DAW (take lanes, folders, playlists)',
        'Choose phrases by pitch, timing, level, noise and feeling',
        'Crossfade every seam',
      ],
      steps: [
        {
          type: 'text',
          title: 'What comping is (and isn\'t)',
          body: `**[[comping|Comping]]** (from "compositing") means picking the best phrase, word or even syllable from several [[take|takes]] and stitching them into one performance. Nearly every vocal on every record you love is a comp. Guitar solos too, often.

It isn't cheating, and it isn't about making a robot. The aim is a performance that feels like **one great take**: consistent tone, consistent energy, the best emotion at every moment. That only works if the takes were recorded with the same mic, distance and gain (M8).`,
        },
        {
          type: 'widget',
          widget: 'rec-comping',
          title: 'Comping Game',
          caption: 'Four takes, four phrases. Click any phrase to hear it and drop it into the comp lane at the bottom. Every phrase has exactly one clean take. Score your comp, then look at the labels: which flaws did you catch by ear?',
        },
        {
          type: 'table',
          title: 'What to listen for, phrase by phrase',
          headers: ['Check', 'Listen for', 'Common choice'],
          rows: [
            ['**Feeling**', 'Does it mean it? Energy, attitude, the "goosebump" factor', 'Feeling wins ties, and often wins outright'],
            ['**Pitch**', 'Sour notes, flat sustains, sharp high notes', 'Small issues can be tuned; big ones, pick another take'],
            ['**Timing**', 'Late entries, rushed consonants, mismatched endings', 'Small slips can be nudged; pick the groove that sits'],
            ['**Level & tone**', 'Off-mic, quiet or harsh phrases that jump out', 'Match the takes around it'],
            ['**Noise**', 'Chair creaks, coughs, breaths in the wrong place, headphone bleed', 'Pick a clean take or repair it'],
            ['**Continuity**', 'Does the breath before the line match the phrase after it?', 'Comp at natural gaps and breaths'],
          ],
        },
        {
          type: 'steps',
          title: 'A comping workflow',
          items: [
            { title: 'Listen to every take once, all the way through', body: 'Don\'t edit yet. Mark a lyric sheet: ✓ for great lines, ✗ for bad ones, ★ for magic.' },
            { title: 'Pick a "base" take', body: 'The take with the best overall vibe becomes the backbone. Comp other takes INTO it.' },
            { title: 'Work line by line', body: 'Audition the same line across all takes (solo the take lanes in turn). Choose, move on. Don\'t agonize: first instinct is usually right.' },
            { title: 'Cut at natural gaps', body: 'Edit points belong in silence, breaths or right before a hard consonant (P, T, K), where seams hide.' },
            { title: 'Crossfade every seam', body: 'A few ms at each edit (next lesson). Most DAWs do it automatically when comping.' },
            { title: 'Listen to the comp in the mix, then consolidate', body: 'Play it with the music, without looking at the screen. Then flatten/consolidate it to a single clean region and keep the takes hidden, not deleted.' },
          ],
        },
        {
          type: 'daw',
          title: 'Comp in your DAW',
          intro: 'Every DAW calls it something different (see [[take lanes]]), but the idea is the same: record takes into stacked lanes, then select the best section of each.',
          steps: {
            bandlab: [
              'Record multiple takes (looping the section or one take per track).',
              'If your takes are on separate tracks: **split** each take at the line boundaries (Split tool or S), **mute** the bad regions, and drag the keepers onto one "Comp" track.',
              'Add short fades at each seam with the region\'s fade handles, then mute or delete the leftover take tracks.',
            ],
            reaper: [
              'Record with loop on: each pass becomes a take. In REAPER 7, enable **fixed item lanes** on the track (right-click track > **Fixed item lanes**, or the lanes button) so takes appear as lanes.',
              'Use the **comp** feature: create a comp lane, then **swipe** across the best part of each lane (the selected area plays and is copied into the comp lane).',
              'Classic method (also works in older versions): **Ctrl+L** shows takes in lanes; split items at phrase boundaries (**S**) and click the best take for each piece (or press **T** to cycle takes).',
              'When happy: right-click > **Take > Crop to active take**, or glue the comp (**Ctrl+G**).',
            ],
            garageband: [
              'Record with **Cycle** on; each pass becomes a take in a take region.',
              'Click the **take number** at the top-left of the region and choose the best take.',
              'GarageBand chooses whole takes rather than swiping phrases: to comp phrase by phrase, split the region at phrase boundaries (**Cmd+T** at the playhead) and pick a take for each piece.',
            ],
            ableton: [
              'Record in the Arrangement with the loop on. Right-click the track > **Show Take Lanes** (Live 11+).',
              'In a take lane, highlight the best part of a phrase and press **Enter** to copy it to the main lane (or switch to Draw Mode **B** and "paint" selections across the lanes). Repeat for each phrase.',
              'Live adds short fades at the boundaries. When done, consolidate the main lane (**Ctrl/Cmd+J**).',
            ],
            fl: [
              'Record with loop recording: each pass goes to a new playlist track or takes group (depending on your version\'s recording settings).',
              'Slice each take at phrase boundaries (Slice tool **C**) and mute the bad slices (or delete them).',
              'Move the keepers to one "Comp" playlist track, add fades with the clip\'s fade handles, then render/consolidate the comp (**Consolidate this clip** / render to audio).',
            ],
            logic: [
              'Record with **Cycle** on: you get a **take folder**.',
              'Turn on **Quick Swipe Comping** (the button at the top-left of the take folder) and drag across the best phrase in each take.',
              'Logic crossfades seams automatically. **Flatten** or **Flatten and Merge** when done (take folder menu).',
            ],
            cubase: [
              'Use **Cycle Record Mode: Stacked**. Show lanes with the track\'s **Show Lanes** button.',
              'Use the **Comp** tool to swipe across the best sections; selected sections play.',
              'Select the lanes and use **Audio > Advanced > Delete Overlaps** or bounce to make it one event.',
            ],
            protools: [
              'Enable **Loop Record** and record; then show **playlist lanes** (track view selector > **Playlists**).',
              'Select the best range on a playlist lane and press the **up-arrow (Copy Selection to Main Playlist)** button, or Ctrl+Option+V (Mac) / Start+Alt+V (Win).',
              'Repeat per phrase, then crossfade seams (select across the edit, press **F**).',
            ],
            studiopro: [
              'Record with **Record Takes to Layers** on, then expand the layers.',
              'Select ranges on layers and double-click (or press Enter) to promote them to the main layer; crossfades are added at seams.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Comping on tape: commit and pray',
          body: `On tape you couldn't swipe. Engineers recorded takes on several spare tracks, then "bounced" the best bits to one final track by riding mutes and faders in real time, with every bounce losing a little quality. On a 16- or 24-track machine, every comp also cost you tracks. Digital editing (and eventually Pro Tools playlists, 1990s) made non-destructive comping normal, and now a phone app can do it.`,
        },
        {
          type: 'text',
          title: 'Punch-ins: fix it at the source',
          body: `If no take has a good version of a line, don't build Frankenstein syllables: **[[punch-in|punch in]]**. Set the punch range over the line, start playback 1–2 bars early ([[pre-roll]]) so the singer catches the groove, and the DAW records only inside the range. Match the original distance and energy so the new line blends. Most DAWs record punches as new takes, so you can still comp.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Where is the best place to put a comp edit?',
              choices: ['In the middle of a sustained vowel', 'In a gap, a breath or just before a hard consonant', 'Exactly on the downbeat, always', 'Anywhere, crossfades hide everything'],
              answer: 1,
              explain: 'Silence and consonant attacks mask seams. Mid-vowel edits are the hardest to hide.',
            },
            {
              q: 'Take 2 has the best feeling but one flat note; take 4 has the note perfect but sounds bored. Common choice?',
              choices: ['Take 4 for the whole line', 'Take 2, with the note tuned or that one word comped from another take', 'Delete both', 'Average them'],
              answer: 1,
              explain: 'Keep the feeling, fix the detail.',
            },
            {
              q: 'What should happen to unused takes after you comp?',
              choices: ['Delete them immediately to save space', 'Hide or keep them (non-destructively) until the song is finished', 'Bounce them into the comp', 'Reverse them'],
              answer: 1,
              explain: 'You may change your mind in the mix. Disk space is cheap; performances aren\'t.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Comp your M8 takes',
          body: `Take the four takes you recorded in **M8: Performance & Takes** (or record four quick takes of a verse now). Using your lyric sheet, comp the best line from each into one performance with your DAW's comping tools (or the split-mute-move method in BandLab). Listen to the comp in the mix. Does it sound like one person singing one great take?`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm09-fades-crossfades',
      title: 'Fades & Crossfades',
      summary: 'Why every edit clicks, how fades fix it, and when equal-power beats equal-gain.',
      minutes: 11,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Explain why hard cuts click',
        'Use zero crossings and short fades',
        'Choose between equal-power and equal-gain crossfades',
        'Set up default fades in your DAW',
      ],
      steps: [
        {
          type: 'text',
          title: 'Why edits click',
          body: `Audio is a waveform moving smoothly up and down. If you cut it at an arbitrary point and butt it against another clip, the waveform **jumps** from one value to another in a single sample. A jump that fast contains energy at every frequency: you hear it as a **click** or a pop. Cut in the middle of a loud sustained note and it can be very obvious.

There are two fixes: cut where the waveform crosses zero ([[zero crossing]]), or, much more reliably, apply a short **[[fade]]** or **[[crossfade]]** so the level ramps instead of jumping.`,
        },
        {
          type: 'widget',
          widget: 'rec-crossfade-clinic',
          title: 'Crossfade Clinic',
          caption: 'Start with **No fade** and play the edit: hear the click, and zoom in to see the jump. Try **Snap to zero crossings**. Then switch to **Crossfade** and try the three curves at short and long lengths. Watch the "level through the crossfade" graph: that dip or bump is what you hear on long crossfades.',
        },
        {
          type: 'keyNumbers',
          title: 'Fade numbers',
          items: [
            { label: 'Invisible edit fade', value: '2–10 ms', note: 'Removes the click on most material without audibly fading anything.' },
            { label: 'Seam inside a sustained note', value: '10–50 ms', note: 'Crossfade (overlapping), not two butt fades.' },
            { label: 'Linear crossfade dip', value: '−3 dB', note: 'At the midpoint, between two DIFFERENT (uncorrelated) signals.' },
            { label: 'Equal-power bump', value: '+3 dB', note: 'At the midpoint, between two IDENTICAL, phase-aligned signals.' },
            { label: 'Room tone fade-out', value: '50–500 ms', note: 'At the end of a take, so noise doesn\'t cut off abruptly.' },
          ],
        },
        {
          type: 'compare',
          title: 'Equal-power vs equal-gain',
          left: {
            title: 'Equal-power (sine/cosine)',
            body: 'Keeps the **loudness** constant when the two sides are **different audio**: two takes of a vocal, two different guitar notes, a comp seam. Unrelated signals add by power, so this curve compensates. **The default choice for comping** (see [[equal-power crossfade]]).',
          },
          right: {
            title: 'Equal-gain (linear)',
            body: 'Keeps the **amplitude** constant when the two sides are **the same, phase-aligned audio**: a loop crossfade, an edit inside a single continuous take, drum edits across multi-mics. Identical signals add by amplitude, so equal-power would bump +3 dB.',
          },
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'S-curves and fade shapes',
          body: `**S-curves** start and end gently and move quickly in the middle: smooth, natural for longer musical fades. **Exponential/log fade-outs** sound more natural to the ear than linear ones for song endings (linear fade-outs seem to "fall off a cliff" at the end). For tiny anti-click fades, the shape barely matters: length does.`,
        },
        {
          type: 'daw',
          title: 'Fades and crossfades in your DAW',
          steps: {
            bandlab: [
              'Select a region and drag the small **fade handles** at its top-left/top-right corners inward.',
              'For a seam, overlap the two regions slightly and fade one out while the other fades in.',
            ],
            reaper: [
              'Turn on **auto-crossfade** (toolbar button, or **Options > Auto-crossfade media items when editing**): overlapping items crossfade automatically.',
              'Set default fade length in **Preferences > Project > Media Item Defaults** (a few ms is typical).',
              'Drag an item\'s top corner to fade; right-click the fade to choose its **shape** (equal-power, linear, S-curve…).',
            ],
            garageband: [
              'GarageBand has no per-region fade handles on Mac. Turn on the track\'s **volume automation** (press **A**) and draw a quick ramp at the edit, or',
              'use **Edit > Join** on adjacent regions where appropriate, and keep edits in silent gaps.',
              'For the whole song, **Mix > Create Volume Fade-Out** adds an automatic ending fade.',
            ],
            ableton: [
              'Live adds 4 ms anti-click fades automatically when **Create Fades on Clip Edges** is on (Settings > Record, Warp & Launch).',
              "In the Arrangement, drag the fade handles at the clip's top corners (make the track taller if you can't see them).",
              'Select across the boundary of two adjacent clips and use **Create Crossfade** (Ctrl/Cmd+Alt+F).',
            ],
            fl: [
              'Hover a playlist audio clip\'s top corners and drag the **fade handles** (newer FL versions), or',
              'open the clip\'s **Channel settings** and use **Fade in / Fade out** and enable **declicking** mode.',
              'For seams, overlap clips and fade them against each other.',
            ],
            logic: [
              'Use the **Fade tool** (from the tool menu) and drag across a region boundary to create a fade or crossfade.',
              'Or set **Fade In / Fade Out** and **Curve** in the Region inspector; choose **X** for crossfades.',
              'Comping and region merges can add automatic crossfades (Settings > Audio > Editing).',
            ],
            cubase: ['Select two overlapping/adjacent events and press **X** for a crossfade; double-click it to edit curves (equal power / equal gain options).', 'Drag the blue handles at event corners for fades.'],
            protools: ['Select across an edit (or at a clip edge) and press **Cmd/Ctrl+F**: the fade dialog has **Equal Power** and **Equal Gain** options.', 'Or use the **Smart Tool** at clip corners for quick fades.'],
            studiopro: ['Overlap events and press **X** for a crossfade.', 'Drag the fade handles at event corners; drag the curve handle to shape it.'],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"Fade everything. Every edit, every time."',
          body: `Mastering engineers report that tiny clicks and abrupt starts are among the most common problems in home mixes they receive. The fix is a habit: add a short fade to the start and end of every clip and every edit point, or set your DAW to do it automatically. It takes seconds and you'll never hear those clicks on someone else's speakers.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why does a hard cut in the middle of a note click?',
              choices: ['The DAW adds a click', 'The waveform jumps from one value to another instantly, which is broadband energy', 'Because of reverb', 'Because the file is MP3'],
              answer: 1,
              explain: 'An instant jump is a step, and a step contains all frequencies: a click.',
            },
            {
              q: 'You crossfade between two DIFFERENT vocal takes over 80 ms with a linear curve. What happens in the middle?',
              choices: ['A +3 dB bump', 'About a −3 dB dip', 'Nothing', 'It clicks'],
              answer: 1,
              explain: 'Uncorrelated signals sum by power; linear fades leave the middle about 3 dB low. Use equal-power.',
            },
            {
              q: 'When is equal-gain (linear) the right crossfade?',
              choices: ['Between two different takes', 'When both sides are the same, phase-aligned audio (e.g. a loop point in one continuous recording)', 'Never', 'Only for drums'],
              answer: 1,
              explain: 'Identical signals sum by amplitude, so linear keeps the level constant; equal-power would bump.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Click hunt',
          body: `Open any project with edits (or make some: chop a guitar take into four pieces and butt them together). Solo it on headphones at a decent volume and listen for clicks at each edit. Fix each one with a 5 ms fade or a crossfade. Then set up your DAW's automatic fades so it never happens again.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm09-timing',
      title: 'Timing: Slicing, Quantizing & Stretching',
      summary: 'Fix the flubs, keep the feel: transient slicing, quantize strength, swing and every DAW\'s stretch tools.',
      minutes: 13,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Slice audio at transients and nudge it',
        'Use quantize strength and swing',
        'Know each DAW\'s time-stretch tool',
        'Avoid over-tightening organic performances',
      ],
      steps: [
        {
          type: 'text',
          title: 'Two ways to fix timing',
          body: `**Cut and move:** split the audio just before a note's [[transient]] (the attack), and slide the piece earlier or later (or let the DAW [[quantize]] the pieces). Then crossfade the seam. It's sample-accurate and artifact-free, and it's how drums and rhythm guitars were tightened for decades.

**Stretch:** place [[warp markers|warp/stretch markers]] on transients and drag them; the DAW [[time stretching|time-stretches]] the audio between markers. Faster and more flexible, but stretching too far creates warbly or smeared artifacts.

Either way, the goal is the same: **fix the flubs, keep the feel**.`,
        },
        {
          type: 'widget',
          widget: 'rec-timing',
          title: 'Timing Trainer',
          caption: 'A bar of drums and guitar with some hits early or late. **Red** hits are flubs (more than 20 ms off). Drag hits to the grid, or set the [[quantize strength|Strength]] knob and press **Quantize**. Then try 100% strength and listen: perfect, but stiff. Can you get zero flubs while keeping some human feel? Play with [[swing|Swing]] too.',
        },
        {
          type: 'keyNumbers',
          title: 'Timing numbers',
          items: [
            { label: 'Noticeably late/early', value: '> 20–30 ms', note: 'Most listeners hear a flam or a lazy hit beyond this, depending on tempo and instrument.' },
            { label: 'Human feel', value: '±5–15 ms', note: 'Great drummers and guitarists push and pull within this range on purpose.' },
            { label: 'Quantize strength', value: '50–80%', note: 'Pulls hits toward the grid but keeps some of their position: tighter, still human.' },
            { label: 'Straight / triplet swing', value: '50% / ~66%', note: 'Swing = how late the off-beat 8th (or 16th) lands.' },
            { label: '1 ms', value: '≈ 34 cm', note: 'Of sound travel. Useful for aligning multi-mic sources.' },
          ],
        },
        {
          type: 'table',
          title: 'Each DAW\'s timing tools',
          headers: ['DAW', 'Slice / detect transients', 'Stretch & quantize audio'],
          rows: [
            ['REAPER', '**Dynamic split** (Item > Item processing)', '**Stretch markers**, **Quantize item positions**, transient-guided editing'],
            ['Logic Pro', 'Flex markers / Split at transients', '**Flex Time** (Monophonic / Slicing / Rhythmic / Polyphonic) + region **Quantize** with **Q-Strength**'],
            ['GarageBand (Mac)', 'Flex markers in the Track editor', '**Enable Flex** in the audio editor, then drag transients or use **Time Quantize**'],
            ['Ableton Live', 'Transients / **Slice to New MIDI Track**', '**Warp** markers (Clip View) + **Quantize** (Ctrl/Cmd+U) with an **Amount** %'],
            ['FL Studio', '**Slicex**, Edison beat detection', '**Newtone** (pitch & time), playlist clip stretch modes'],
            ['Cubase', '**Hitpoints**', '**AudioWarp** + Quantize Panel (with iterative/strength options)'],
            ['Pro Tools', '**Beat Detective**', '**Elastic Audio** (Polyphonic / Rhythmic / Monophonic / Varispeed / X-Form)'],
            ['Fender Studio Pro', 'Bend markers (transient detection)', '**Audio Bend** + Quantize (with percentage)'],
            ['BandLab', 'Manual split (snap on/off)', 'No transient quantize: split and nudge by hand'],
          ],
          caption: 'Mode names matter: rhythmic/slicing modes suit drums and chugs; monophonic suits single-note lines; polyphonic suits chords/mixes.',
        },
        {
          type: 'daw',
          title: 'Tighten a rhythm guitar or drum take',
          steps: {
            bandlab: [
              'Zoom in on the waveform and turn **snap** on.',
              'Split just before the late or early hit (Split tool), drag that piece onto the grid line, and add a short fade at the cut.',
              'Fix only the hits you can hear are wrong.',
            ],
            reaper: [
              'Select the item, **Item > Item processing > Dynamic split items…**: split at transients.',
              'Then **Item > Quantize item positions to grid…** with a **strength** below 100%.',
              'Or use **stretch markers** (add with **Shift+W**, or via transient detection) and drag them, keeping the item intact.',
              'Enable auto-crossfade so split points don\'t click.',
            ],
            garageband: [
              'Double-click the region to open the **Audio editor**, tick **Enable Flex**.',
              'Drag transient markers to the grid, or set **Time Quantize** (Region inspector) to 1/8 or 1/16 and adjust the **Strength** slider.',
            ],
            ableton: [
              'Open the clip, make sure **Warp** is on and the mode suits the material (**Beats** for drums/chugs, **Tones** for single notes, **Complex** for chords).',
              'Select the clip and press **Ctrl/Cmd+Shift+U** for **Quantize Settings**: choose the grid and the **Amount** (e.g. 60%).',
              'Or drag individual **warp markers** (double-click a transient to create one).',
            ],
            fl: [
              'For drums/loops: drop the audio in **Slicex** (it slices at transients) and re-sequence the slices in the Piano roll.',
              'For melodic lines: open in **Newtone**, which shows notes as blobs you can move in time.',
              'Or slice the playlist clip with the Slice tool (**C**) and nudge pieces with snap.',
            ],
            logic: [
              'Click **Show/Hide Flex** (Cmd+F), choose **Flex Time** mode (Slicing for guitar chugs, Rhythmic for drums, Monophonic for single notes).',
              'Set the region\'s **Quantize** in the Region inspector and lower **Q-Strength** below 100%.',
              'Or drag individual flex markers.',
            ],
            cubase: ['Open the Sample Editor, calculate **Hitpoints**, then quantize with **AudioWarp** via the Quantize Panel.', 'Use **Iterative Quantize** for partial moves.'],
            protools: ['Enable **Elastic Audio** (Rhythmic or Polyphonic) on the track, then quantize clips (Event > Event Operations > Quantize) with strength settings.', 'For drums: **Beat Detective** separates and conforms clips with crossfades.'],
            studiopro: ['Open the **Audio Bend** panel, detect bend markers, then **Quantize** with a percentage (e.g. Quantize 50%).'],
          },
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Don\'t over-tighten',
          body: `A perfectly gridded performance can sound **stiff, mechanical and smaller**. Funk, blues, jazz, indie and acoustic music live on micro-timing: the snare a hair behind the beat, the guitar pushing into the chorus. Metal and EDM often want machine-tight; most everything else wants **tight but human**. Fix the hits that distract, not every hit that isn't on a grid line. And edit relative to the **drums**, not only to the grid, if the drummer is the groove.`,
        },
        {
          type: 'text',
          title: 'Stretch artifacts and how to avoid them',
          body: `Time-stretching algorithms analyze and resynthesize audio. Small moves (a few % or a few ms) are transparent. Big moves cause **warbling** on sustained notes, **flamming/doubling** on drum hits and **smearing** of transients. To stay clean:

- Pick the right **mode** for the material (rhythmic for drums, monophonic for single-note lines).
- Prefer **cut and move** for drums and chugs (no stretching at all).
- Edit **before** you add time-based effects (delays and reverbs on edited audio follow the edits).
- For multi-mic drums, edit all mics **together** (grouped) or the phase relationships break.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'What does a quantize strength of 50% do?',
              choices: ['Moves half of the notes', 'Moves each hit halfway toward the grid', 'Quantizes to half notes', 'Halves the tempo'],
              answer: 1,
              explain: 'Each hit keeps half of its original offset: tighter, but still human.',
            },
            {
              q: 'Which approach is the most artifact-free for a tight metal rhythm guitar DI?',
              choices: ['Stretch every note in polyphonic mode', 'Slice at transients, move pieces to the grid, crossfade the seams', 'Pitch-shift it', 'Add reverb'],
              answer: 1,
              explain: 'Cut-and-move doesn\'t stretch anything. Crossfades hide the cuts. (Then reamp the edited DI.)',
            },
            {
              q: 'A blues guitar take has a few flubs but a great laid-back feel. Best edit?',
              choices: ['Quantize everything at 100%', 'Fix only the obvious flubs; leave the feel', 'Swing quantize at 75%', 'Re-record it to a click'],
              answer: 1,
              explain: 'Over-tightening kills the groove that makes the genre work.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Tight but human',
          body: `Record (phone or USB mic is fine) 8 bars of a palm-muted riff to a click, on purpose a little sloppy. Then fix it two ways: (1) quantize at 100%, (2) fix only the worst 3–4 hits by hand or quantize at ~60%. Listen to both with a drum loop. Which grooves more? Which sounds "real"?`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm09-pitch-correction',
      title: 'Pitch Correction: Melodyne, Auto-Tune & Friends',
      summary: 'Transparent tuning vs the robot effect: retune speed, note editing, keeping vibrato, and the ethics of tuning.',
      minutes: 13,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Understand automatic vs graphical pitch correction',
        'Use retune speed and keep vibrato and scoops',
        'Know the built-in and free tuning tools in each DAW',
        'Tune in context and make an informed aesthetic choice',
      ],
      steps: [
        {
          type: 'text',
          title: 'Two kinds of pitch correction',
          body: `**Automatic (real-time):** [[auto-tune|Auto-Tune]]-style plugins listen continuously, detect the pitch and pull it toward the nearest note of a chosen key/scale. The key control is **[[retune speed]]**: how fast it pulls. Slow = gentle correction; instant = the hard-tuned "robot" effect.

**Graphical (note-by-note):** [[melodyne|Melodyne]]-style editors analyze the whole take and show each note as a **blob** you can drag up or down, lengthen, shorten, or reshape (vibrato, pitch drift, transitions). Slower to use, far more transparent: you only fix the notes that need it.

Both are [[pitch correction]]; the craft is knowing which notes need help and how much.`,
        },
        {
          type: 'widget',
          widget: 'rec-pitch-lab',
          title: 'Pitch Lab',
          caption: 'A synthesized sung phrase with several notes 20–60 cents off. In **Manual** mode, drag the blobs onto their note lines (or turn on **Snap to note**) and press play: the vibrato survives. Then switch to **Auto** and turn **Retune speed** down to 0 ms. Hear the robot? Watch the cyan pitch line turn into stairs.',
        },
        {
          type: 'callout',
          tone: 'history',
          title: '1998: "Believe" and the birth of an effect',
          body: `Auto-Tune was created by **Andy Hildebrand**, a geophysicist who had used signal-processing math to interpret seismic data for oil exploration. Antares released it in **1997** as a subtle correction tool. A year later, producers Mark Taylor and Brian Rawling set the retune speed to its fastest setting on **Cher's "Believe" (1998)**, and the stepped, robotic vocal became a worldwide hit (they reportedly kept the trick quiet for a while). In the 2000s **T-Pain** made hard tuning his signature, and today it's a standard color in hip-hop, pop and beyond.`,
        },
        {
          type: 'compare',
          title: 'Melodyne vs Auto-Tune',
          left: {
            title: 'Melodyne (Celemony)',
            body: 'Graphical, note-by-note. Edit pitch center, drift, vibrato, timing, formant and level per note. The industry standard for **transparent** vocal tuning. Editions: Essential, Assistant, Editor, Studio. Integrates via **ARA** in Studio Pro, Cubase, Logic, REAPER, Pro Tools and others (no real-time transfer needed).',
          },
          right: {
            title: 'Auto-Tune (Antares)',
            body: 'Real-time, automatic, low latency: you can sing through it while tracking. **Retune speed** and **humanize** control how natural it sounds; key/scale set the targets. Versions include Pro, Artist, Access and EFX+ (plus a graphical mode in Pro). The go-to for the **stylistic** hard-tuned sound.',
          },
        },
        {
          type: 'table',
          title: 'Tuning tools you already have (or can get free)',
          headers: ['Where', 'Tool', 'Notes'],
          rows: [
            ['Logic Pro', '**Flex Pitch**', 'Graphical, Melodyne-like blobs in the Audio Track editor'],
            ['GarageBand', '**Pitch Correction** slider', 'Automatic, with **Limit to Key**. Simple but useful.'],
            ['Cubase (Pro/Artist)', '**VariAudio**', 'Graphical note editing in the Sample Editor'],
            ['Fender Studio Pro', '**Melodyne** integration (ARA)', 'Melodyne Essential has historically been bundled or offered as a trial'],
            ['FL Studio', '**Newtone** (graphical) + **Pitcher** (real-time)', 'Pitcher also does hard-tune and harmonies'],
            ['REAPER', '**ReaTune**', 'Automatic correction plus a manual correction tab'],
            ['BandLab', '**AutoPitch** effect', 'Automatic tuning with styles from subtle to robotic'],
            ['Ableton Live', 'No built-in note tuner', 'Use a plugin (Melodyne, MAutoPitch, Graillon); Live can convert melody to MIDI'],
            ['Free plugins', '**MAutoPitch** (MeldaProduction), **Graillon** free edition (Auburn Sounds)', 'Automatic tuning with speed/depth; Graillon also does formant/pitch effects'],
          ],
        },
        {
          type: 'text',
          title: 'How to tune so nobody notices',
          body: `- **Tune in context.** Listen with the music, not soloed. Notes that sound off alone are often fine in the track, and vice versa.
- **Fix the center, keep the movement.** Correct a note's average pitch but keep its **[[vibrato]]**, scoops into notes and natural drift. Flattening everything is what makes tuning audible.
- **Leave transitions alone.** The slides between notes are part of the singer's style.
- **Only fix what's wrong.** Many notes need nothing. A note 5–10 cents off may be expressive; 25+ cents is usually a problem; 50 cents is a different note.
- **Slow retune for automatic tools.** For transparent real-time correction, use slower retune speeds (tens of milliseconds or more) and the correct key. Wrong key = wrong notes, fast.
- **Mind the [[formant|formants]].** Big shifts (more than a couple of semitones) sound unnatural without formant preservation.`,
        },
        {
          type: 'daw',
          title: 'Fix one sour note',
          steps: {
            bandlab: [
              'Add the **AutoPitch** effect to the vocal track, set the correct **key**, and choose a subtle style/amount.',
              'For a single note only: split the region around that note and apply AutoPitch on a duplicate track containing just that piece.',
            ],
            reaper: [
              'Add **ReaTune** to the vocal; in the **Correction** tab set the key/scale for automatic mode, or',
              'use the **Manual correction** tab to draw corrections for specific notes. With Melodyne installed, use it as an **ARA** item FX.',
            ],
            garageband: [
              'Open the vocal region in the **Audio editor**, tick **Limit to Key**, and raise **Pitch Correction** until the sour note is fixed but the voice still sounds natural.',
            ],
            ableton: [
              'Load **MAutoPitch** or **Graillon** (free) on the track, set the key, keep the speed moderate.',
              'For note-by-note editing, use Melodyne as a plugin and transfer the audio.',
            ],
            fl: [
              'Right-click the audio clip > open in **Newtone**: notes appear as blobs; drag the sour one to the right pitch and keep its vibrato ("pitch drift" controls).',
              'Or put **Pitcher** on the vocal insert for real-time correction with a key and speed.',
            ],
            logic: [
              'Show Flex, choose **Flex Pitch** mode, open the **Audio Track editor**, and drag the note blob to its line (or double-click to snap it to pitch).',
              'Use the blob\'s hotspots to adjust **pitch drift** and **vibrato** separately.',
            ],
            cubase: ['Open the Sample Editor > **VariAudio** > **Pitch & Warp**, analyze, then drag the segment to pitch; use **Straighten Pitch** sparingly.'],
            studiopro: ['Select the event and choose **Edit with Melodyne** (ARA); drag the blob to pitch.'],
            protools: ['Use Melodyne via ARA on the clip (Pro Tools supports ARA 2), or Auto-Tune in graphical mode.'],
          },
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Real singers never use tuning"',
          body: `Pitch correction is used on the majority of commercial vocals across pop, rock, country and R&B, including on singers with excellent pitch, usually transparently and on a handful of notes. That doesn't make it compulsory. **The ethics are about honesty and taste**, not purity: using hard tuning as an effect is a creative choice; heavily tuning a "live, raw, unedited" record and marketing it as such is not. And no tuning plugin can fix a performance with no feeling.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'What happens when you set an automatic tuner\'s retune speed to 0 ms?',
              choices: ['It turns off', 'Pitch snaps instantly to each note: vibrato flattens and slides become steps (the "robot" effect)', 'It becomes more natural', 'It only corrects timing'],
              answer: 1,
              explain: 'Instant correction is the famous Cher/T-Pain sound: great as an effect, obvious as a "fix".',
            },
            {
              q: 'You tune a note in Melodyne-style editing. What should you usually preserve?',
              choices: ['Nothing, flatten it all', 'The note\'s vibrato and its natural scoops and transitions', 'Only the consonants', 'The noise floor'],
              answer: 1,
              explain: 'Move the pitch center, keep the human movement.',
            },
            {
              q: 'Why tune "in context"?',
              choices: ['It\'s faster', 'Because how in-tune a note sounds depends on the chords and instruments around it', 'Tuners need the drums', 'It uses less CPU'],
              answer: 1,
              explain: 'A note can sound sour soloed and fine in the track, or the other way round. Judge it where the listener will hear it.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Subtle vs robot',
          body: `Record one vocal line (any mic). Make two versions: (1) a **transparent** tune, fixing only the 2–3 worst notes (Newtone, Flex Pitch, VariAudio, ReaTune manual, GarageBand's slider kept low, or BandLab AutoPitch subtle); (2) a **hard-tuned** version with the fastest retune and the right key. Play both to a friend without telling them which is which. Could they hear the subtle one was tuned?`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm09-cleanup',
      title: 'Cleanup: Gates, Breaths, Clip Gain & Noise',
      summary: 'Strip silence, set a gate that doesn\'t chatter, tame breaths, ride clip gain before compression, and repair noise.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Remove noise between phrases with strip silence or a gate',
        'Set threshold, attack, hold, release and range without chatter',
        'Turn breaths down instead of deleting them',
        'Use clip gain before compression',
        'Use noise reduction and spectral repair (and phone-specific fixes)',
      ],
      steps: [
        {
          type: 'text',
          title: 'Clean the gaps, keep the life',
          body: `Raw takes contain things between the music: hum and hiss, headphone bleed, chair creaks, breaths, mouth clicks, the fridge. Individually small, but across 20 tracks they add up to a muddy, noisy mix, and compression later pulls all of it **up**.

Cleanup is quiet work: remove what's **between** the phrases, gently tame what's **inside** them, and never make it sound edited.`,
        },
        {
          type: 'widget',
          widget: 'rec-noise-gate',
          title: 'Noise Gate Lab',
          caption: 'Guitar phrases with single-coil hum and hiss underneath. Start with the **Chattery** preset: hear the gate flutter? Try **Choked**: the chord tails get chopped. Then find your own sweet spot: threshold just above the noise, some **hold**, a musical **release**, and maybe a partial **range** so the noise ducks instead of vanishing.',
        },
        {
          type: 'table',
          title: 'Gate controls',
          headers: ['Control', 'What it does', 'Starting point'],
          rows: [
            ['**Threshold**', 'Level above which the gate opens', 'Just above the noise floor, below the quietest note you want to keep'],
            ['**Attack**', 'How fast it opens', '0.1–1 ms for drums/guitar; a few ms for vocals (avoid clicks)'],
            ['**Hold**', 'Minimum time it stays open', '20–100 ms: stops chatter on decaying notes'],
            ['**Release**', 'How fast it closes', '50–300 ms: musical decay instead of a chop'],
            ['**Range / floor**', 'How far it turns down', 'Full mute for drums; −15 to −30 dB for vocals/guitars sounds more natural'],
            ['**[[hysteresis|Hysteresis]]** / return', 'Close threshold lower than open threshold', 'A few dB stops signals hovering at the threshold from chattering'],
          ],
        },
        {
          type: 'text',
          title: 'Strip silence: the editing version of a gate',
          body: `A gate works in real time. **[[strip silence|Strip silence]]** does the same thing as an *edit*: it detects the quiet parts and splits/removes them, leaving clean regions you can see. It's great for vocals, tom tracks and guitar overdubs with gaps. Add short fades to the regions it creates (most DAWs offer this in the dialog), and set a little pre-attack so the start of each phrase isn't clipped.`,
        },
        {
          type: 'text',
          title: 'Breaths: turn them down, don\'t delete them',
          body: `A vocal with every breath removed sounds unnatural: words start out of nowhere. Breaths are part of the performance and tell the listener a human is singing.

- **[[breath editing|Turn breaths down 6–12 dB]]** with clip gain (select the breath, lower its gain), rather than deleting.
- **Delete** only breaths that are distracting: huge gasps, breaths that cut across another instrument's moment, or breaths in a stack/double (keep them only on the lead).
- Compression and limiting later will make breaths louder, which is another reason to tame them first.`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Clip gain before compression',
          body: `Pros spend a surprising amount of time doing **[[clip gain]]** rides: turning individual loud words down and quiet words up on the audio region itself, **before** the compressor. Then the compressor only has to do gentle work and sounds transparent, instead of pumping on every loud word. It's tedious, it's invisible, and it's one of the biggest differences between amateur and pro vocal mixes.`,
        },
        {
          type: 'text',
          title: 'Mouth clicks, noise reduction and spectral repair',
          body: `**[[mouth clicks|Mouth clicks]]** (lip smacks, saliva ticks) get exaggerated by close mics and compression. Fix them with a de-click tool (iZotope RX **Mouth De-click**), by drawing a tiny clip-gain dip over each one, or with sips of water (and green apple slices, a classic voice-over trick) during the session.

**[[noise reduction|Noise reduction]]** learns a noise print and subtracts it: **Audacity**'s Noise Reduction (free), **REAPER ReaFIR** in Subtract mode, **iZotope RX** Spectral/Voice De-noise. Use gently: more than ~6–12 dB of reduction often adds swirly "underwater" artifacts. This is why you record **[[room tone]]**: a few seconds of silence at the start of every take gives the tool a clean sample.

**[[spectral repair|Spectral repair]]** shows audio as a spectrogram (time × frequency), so a cough, a phone ring or a chair squeak appears as a visible shape you can select and attenuate without touching the voice around it: iZotope RX, Steinberg SpectraLayers, Acon Acoustica.`,
        },
        {
          type: 'steps',
          title: 'Audacity noise reduction (free, works on any computer)',
          items: [
            { title: 'Select 1–2 seconds of pure noise', body: 'The room tone you recorded at the start of the take, with no voice or guitar in it.' },
            { title: 'Get Noise Profile', body: '**Effect > Noise Removal and Repair > Noise Reduction…** and click **Get Noise Profile**.' },
            { title: 'Select the whole take', body: 'Ctrl/Cmd+A, then open Noise Reduction again.' },
            { title: 'Go gently', body: 'Start with **Noise reduction (dB)** around 6–12, Sensitivity ~6, Frequency smoothing 3. Preview.' },
            { title: 'Check for artifacts', body: 'Listen on headphones for swirling, metallic or "underwater" sounds. If you hear them, back off. Keep the original file.' },
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Phone recording noise tips',
          body: `- **Airplane mode** kills the RF chirps and buzzes ("GSM buzz") that phones induce into nearby mics, pickups and speakers.
- **Turn off** the recording app's own noise reduction and "enhance": they pump and swirl, and you can't undo them. Clean up later, gently, with real tools.
- **Handling noise** (low thumps) is the #1 phone problem: use a tripod clamp, and put it on a soft surface (a folded towel) if it's on a desk.
- Record **5 seconds of room tone** at the start of each take for noise reduction.
- Wind and breath blasts: a foam windscreen or a sock over the phone's mic end.`,
        },
        {
          type: 'daw',
          title: 'Strip silence, gates and clip gain in your DAW',
          steps: {
            bandlab: [
              'Split regions around the gaps and delete or turn down the noisy parts, adding short fades.',
              'Use a gate/noise-reduction style effect if your BandLab version offers one; otherwise edit the gaps by hand.',
              'Lower a loud word: split around it and reduce that region\'s gain/volume.',
            ],
            reaper: [
              '**Item > Item processing > Auto trim/split items (remove silence)…** = strip silence (set threshold, pre/post padding, fades).',
              'Gate: **ReaGate** (with hysteresis and hold). Noise reduction: **ReaFIR** in **Subtract** mode (tick "Automatically build noise profile" while playing room tone, then untick).',
              'Clip gain: select an item and adjust the volume handle at the top of the item, or add a **take volume envelope** to ride words.',
            ],
            garageband: [
              'Add the **Noise Gate** plug-in on the track (or use the Noise Gate in the track\'s plug-ins/Smart Controls) and set the threshold just above the noise.',
              'For breaths and loud words, split the region (**Cmd+T**) and lower the region\'s gain in the inspector, or use volume automation.',
            ],
            ableton: [
              'Use the **Gate** device: Threshold, **Return** (hysteresis), Attack, Hold, Release and **Floor** (range).',
              'Clip gain: in the clip view, adjust the clip\'s **Gain** slider, or split the clip around a word and lower that piece.',
            ],
            fl: [
              'Gate: **Fruity Limiter** has a gate section (Noise gate), or use a free gate like ReaGate.',
              'Noise reduction: open the audio in **Edison**, select noise, **Acquire noise profile**, then use the **Denoise** tool.',
              'Clip gain: slice the clip and adjust the slice volume (or use Edison\'s amplify on a selection).',
            ],
            logic: [
              '**Functions > Strip Silence** (Ctrl+X) on the selected region; set threshold, minimum time, pre/post attack.',
              'Gate: **Noise Gate** plug-in. Clip gain: **Region Gain** in the region inspector, or volume automation in region mode.',
            ],
            cubase: ['**Audio > Advanced > Detect Silence**; gate with the **Gate** plug-in.', 'Clip gain: event volume handle, or draw event envelopes with the Draw tool.'],
            protools: ['**Edit > Strip Silence** (Cmd/Ctrl+U).', 'Clip gain: the clip gain line (show it with Ctrl+Shift+-) and the fader icon on each clip.'],
            studiopro: ['**Audio > Strip Silence**; gate with **Gate**.', 'Clip gain: drag the event\'s volume envelope handle, or use event envelopes.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your gate flutters on and off as a guitar chord decays. What fixes it?',
              choices: ['Faster release, no hold', 'Add hold (and/or hysteresis) and a slower release; set the threshold a little lower', 'Raise the threshold to the maximum', 'Turn off the attack'],
              answer: 1,
              explain: 'Chatter happens when the signal hovers at the threshold and the gate can close instantly. Hold, release and hysteresis smooth it out.',
            },
            {
              q: 'What should you usually do with a singer\'s breaths?',
              choices: ['Delete all of them', 'Turn them down 6–12 dB and only delete the distracting ones', 'Boost them', 'Pitch-correct them'],
              answer: 1,
              explain: 'Breaths make a vocal sound human; compression will bring them back up, so tame them first.',
            },
            {
              q: 'Why ride clip gain BEFORE the compressor?',
              choices: ['It\'s required by DAWs', 'So the compressor works gently and transparently instead of slamming loud words', 'It adds warmth', 'It reduces latency'],
              answer: 1,
              explain: 'Pre-leveling the performance means less, and better-sounding, compression.',
            },
            {
              q: 'Heavy noise reduction made your vocal sound swirly and underwater. Next move?',
              choices: ['Apply it twice', 'Back off the reduction amount (or use a better noise profile from room tone)', 'Add reverb to hide it', 'Convert to MP3'],
              answer: 1,
              explain: 'Too much reduction creates artifacts. Gentle settings, a clean noise profile and fixing noise at the source are the cure.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Clean one track like a pro',
          body: `Take one vocal or guitar track you've recorded (phone files work). In order: (1) remove or gate the noise between phrases, (2) turn breaths down 6–12 dB, (3) clip-gain the 3–5 loudest words down and the quietest up, (4) if there's steady noise, try gentle noise reduction using room tone (Audacity is free). Compare before/after in the mix with a compressor on: the cleaned version should sound smoother, not "processed".`,
        },
      ],
    },
  ],
};

export default mod;
