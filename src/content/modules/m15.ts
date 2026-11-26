import type { Module } from '../types';

const mod: Module = {
  id: 'm15',
  code: 'M15',
  title: 'Ear Training',
  tagline: 'Train your ears to hear frequencies, dynamics and space.',
  room: 'lounge',
  color: '#5dff9e',
  icon: '👂',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm15-why-train-ears',
      title: 'Golden Ears Are Trained, Not Born',
      summary: 'Why technical ear training works, how the pros practice, and how to set up for honest listening.',
      minutes: 8,
      xp: 45,
      level: 'beginner',
      objectives: [
        'Understand what technical ear training is and why it speeds up mixing',
        'Know the best existing tools (Harman How to Listen, SoundGym, TrainYourEars, Quiztones)',
        'Set up a safe, consistent listening environment',
      ],
      steps: [
        {
          type: 'text',
          title: 'Your ears already work. Your vocabulary doesn’t yet.',
          body: `As a guitarist you can already hear the difference between a Strat neck pickup and a humbucker bridge, or tell when a string is 5 cents flat. That’s **musical** ear training. **Technical** ear training is the same idea pointed at production: hearing "that’s a 3 dB boost around 250 Hz", "the compressor attack is too fast", "the reverb is too big".

The point isn’t party tricks. When you can *name* a problem in a second, you reach for the right tool instead of turning knobs for 20 minutes. Mixing speed and confidence come mostly from this.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'It’s been studied',
          body: `Ear training for engineers has a research pedigree. **Harman International** (Sean Olive and colleagues) built **How to Listen**, a free training program used to train listeners for their loudspeaker research: trained listeners were more reliable and more discriminating than untrained ones. Academic programs like McGill’s and the classic **David Moulton "Golden Ears"** course use similar drills: frequency identification, level differences, and processing detection.`,
        },
        {
          type: 'table',
          title: 'The best existing tools',
          headers: ['Tool', 'Cost (approx.)', 'Best for'],
          rows: [
            ['Harman How to Listen', 'Free (desktop)', 'Research-grade frequency, level and stereo drills'],
            ['SoundGym', 'Freemium (subscription)', 'Gamified daily workouts; huge variety'],
            ['TrainYourEars (EQ Edition)', 'Paid, one-time', 'Serious EQ recognition with your own music'],
            ['Quiztones', 'Cheap app (iOS/Android/desktop)', 'Frequency ID on your phone, anywhere'],
            ['iZotope Pro Audio Essentials', 'Free (web)', 'Frequency, compression and EQ basics'],
            ['Teoria / musictheory.net / Functional Ear Trainer', 'Free / cheap', 'Intervals, chords, scale degrees'],
            ['This app’s Listening Lounge', 'Free', 'Daily 5-minute drills with a streak'],
          ],
        },
        {
          type: 'steps',
          title: 'Set up for honest listening',
          items: [
            { title: 'Same gear every time', body: 'Use the same headphones (or speakers) for drills so your brain learns one reference. Closed-back studio headphones or decent earbuds are fine.' },
            { title: 'Moderate volume', body: 'Around conversation level (~70–80 dB SPL). Loud listening flattens your perception of the frequency balance (equal-loudness curves) and tires your ears fast.' },
            { title: 'Short sessions', body: '5–15 minutes, daily. Accuracy drops after ~20 minutes of focused listening. A streak beats a marathon.' },
            { title: 'Quiet room', body: 'Background noise masks highs and low-level details. Close the window, turn off the fan.' },
            { title: 'Turn off enhancements', body: 'Disable phone/laptop "spatial audio", EQ presets and Bluetooth loudness boosts during drills.' },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Protect the instrument',
          body: `Hearing damage is cumulative and permanent. Guitarists are at risk from loud rehearsals and gigs. Use musician’s earplugs (flat-response, about 15–25 dB attenuation) at loud shows, and keep headphone drills at moderate volume. Tinnitus is the most common thing you can’t un-mix.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom',
          body: `"Ear training is the one plugin that works in every DAW." Engineers on Gearspace and r/audioengineering repeatedly say a few weeks of daily frequency drills changed their mixing more than any purchase. The catch: it only works if you do it daily for a while. Treat it like practicing scales.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why keep ear-training sessions short and daily?',
              choices: ['Long sessions are boring', 'Accuracy drops with fatigue, and daily repetition builds memory faster', 'The apps time out', 'No reason'],
              answer: 1,
              explain: 'Listening fatigue sets in after roughly 15–20 minutes of concentrated work. Spaced daily practice is how memory for frequencies forms.',
            },
            {
              q: 'Why should drills be done at a moderate level, not loud?',
              choices: ['Loud changes perceived tonal balance and fatigues ears', 'Loud is more accurate', 'Headphones break', 'It doesn’t matter'],
              answer: 0,
              explain: 'Equal-loudness contours mean bass and treble seem louder at high levels. Moderate, consistent volume = consistent judgment (and safe ears).',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Start the streak',
          body: `Go to the Listening Lounge and do one round of any drill today. Then set a daily reminder on your phone ("5 min ears"). Note which headphones you’ll use for all future sessions.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm15-frequency-recognition',
      title: 'Frequency Recognition',
      summary: 'Learn the nine octave bands from 63 Hz to 16 kHz with memory anchors, then drill boosts until they’re instant.',
      minutes: 12,
      xp: 70,
      level: 'beginner',
      objectives: [
        'Name the standard octave bands and what lives in each',
        'Build memory anchors (vowels, instruments, problems) for each band',
        'Identify a boosted band by ear with adaptive difficulty',
      ],
      steps: [
        {
          type: 'text',
          title: 'The octave ladder',
          body: `Engineers use **[[octave band|octave bands]]**: each center frequency is double the previous one. Nine of them cover almost everything that matters musically:

**63 · 125 · 250 · 500 · 1k · 2k · 4k · 8k · 16k Hz**

Doubling is how our ears hear pitch: 110 Hz to 220 Hz is the same "distance" (one octave) as 2 kHz to 4 kHz. That’s why EQs and spectrum analyzers use a log scale, and why this ladder is the right first map. Once the nine are solid, advanced drills split them into **third-octaves** (31 bands).`,
        },
        {
          type: 'table',
          title: 'Memory anchors',
          headers: ['Band', 'Sounds like (boosted)', 'Guitar-world anchor', 'Common problem'],
          rows: [
            ['63 Hz', 'Sub thump, felt more than heard', 'Kick drum chest punch; below your low E', 'Rumble, boom on small speakers'],
            ['125 Hz', 'Warm, round, full', 'Bass guitar body; palm-mute "chug" weight', 'Boomy, muddy low end'],
            ['250 Hz', 'Thick, woolly, "blanket"', 'Body of acoustic guitar; low E fundamental region (82–330 Hz)', 'Mud, boxiness'],
            ['500 Hz', 'Hollow, "oh" vowel, cardboard', 'Boxy acoustic; honky clean amp', 'Boxy, honky'],
            ['1 kHz', 'Nasal, "ah", telephone', 'The midrange "honk" of a cocked wah', 'Nasal, cheap'],
            ['2 kHz', 'Tinny, "eh", forward', 'Pick bite; edge of a crunch tone', 'Harsh, tin-can'],
            ['4 kHz', 'Presence, "ee", aggressive', 'Distorted guitar fizz zone starts; snare crack', 'Harsh, fatiguing'],
            ['8 kHz', 'Sizzle, sibilance "sss"', 'String noise, cymbals; amp-sim fizz', 'Sibilance, hiss'],
            ['16 kHz', 'Air, sparkle, "breath"', 'Shimmer on acoustic strums', 'Brittle, noise'],
          ],
          caption: 'The vowel trick: say "oo-oh-ah-eh-ee" and your mouth sweeps roughly from low to high formants. Many engineers anchor 500 Hz = "oh", 1 kHz = "ah", 2 kHz = "eh", 4 kHz = "ee".',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Start with pink noise',
          body: `**[[pink noise|Pink noise]]** has equal energy per octave, so it sounds "even" to our ears and a boost in any band pops out clearly. It’s the classic training signal. Once pink noise is easy, switch to real music (the demo stems), which is harder because the boost only shows up when an instrument has energy in that band.`,
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'frequency', difficulty: 1 },
          title: 'Drill: which band is boosted?',
          caption: 'Play the flat reference, then the boosted version. Pick the band. It starts with 3 choices and adds more as your streak grows.',
        },
        {
          type: 'text',
          title: 'How to listen for a boost',
          body: `- **Toggle fast.** Your auditory memory for timbre is short (a few seconds). Flip A/B quickly rather than listening to each for a long time.
- **Find the octave first**, then refine. "Is it low, mid or high?" → "upper mids or lower highs?" → band.
- **Listen for character, not volume**: a 250 Hz boost doesn’t sound "louder", it sounds *thicker*; 4 kHz sounds *closer and edgier*.
- **Neighbours confuse each other.** 2k vs 4k and 125 vs 250 are the classic mix-ups. If you miss, replay both and say the anchor word aloud.`,
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'frequency', difficulty: 2 },
          title: 'Level 2: more bands, smaller boosts',
          caption: 'Smaller boosts and all nine bands. 70% accuracy here is genuinely good.',
        },
        {
          type: 'keyNumbers',
          title: 'Bands to know cold',
          items: [
            { label: 'Low E open string', value: '82 Hz', note: 'Standard tuning fundamental' },
            { label: 'Mud zone', value: '200–400 Hz', note: 'Cut here before boosting elsewhere' },
            { label: 'Harshness zone', value: '2–5 kHz', note: 'Ears are most sensitive here' },
            { label: 'Sibilance', value: '5–9 kHz', note: 'De-esser territory' },
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Some people just have golden ears"',
          body: `Some people have more training, healthier hearing or better attention, but frequency identification is a learnable skill. Studies of trained listeners show steady improvement with practice. Your high-frequency hearing does decline with age (most adults can’t hear much above ~15–17 kHz), but the critical mixing range, 100 Hz to 8 kHz, stays trainable for life.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'A boost makes the guitar sound "boxy, like it’s inside a cardboard box." Most likely band?',
              choices: ['63 Hz', '500 Hz', '4 kHz', '16 kHz'],
              answer: 1,
              explain: 'Boxy/hollow/"oh" lives around 400–800 Hz, centered near 500 Hz.',
            },
            {
              q: 'Why is pink noise used for frequency drills?',
              choices: ['It sounds nice', 'It has equal energy per octave, so every band is equally exposed', 'It has no high frequencies', 'It’s louder'],
              answer: 1,
              explain: 'Pink noise rolls off 3 dB per octave, matching how we hear pitch spacing, so a boost in any band stands out equally.',
            },
            {
              q: 'You confuse 2 kHz and 4 kHz. Best practice tip?',
              choices: ['Give up on highs', 'Toggle A/B quickly and use anchor words ("eh" vs "ee"), replaying both after a miss', 'Turn the volume way up', 'Use only third-octave drills'],
              answer: 1,
              explain: 'Short-term timbre memory fades fast; quick switching and verbal anchors build the distinction.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Anchor your own guitar',
          body: `Record (phone is fine) 10 seconds of your guitar: one clean strum, one crunch riff. Import it into BandLab or your DAW, put an EQ on it, and sweep a narrow +9 dB boost slowly from 60 Hz to 16 kHz. Stop at each octave band and write one word describing how *your* guitar sounds there. Those are your personal anchors.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm15-dynamics-and-space',
      title: 'Hearing Dynamics & Space',
      summary: 'Level differences, compression, reverb size, delay note values, panning and phase: the rest of the technical ear.',
      minutes: 14,
      xp: 75,
      level: 'intermediate',
      objectives: [
        'Detect level differences down to about 1 dB',
        'Hear compression on/off and fast vs slow attack',
        'Identify reverb size, delay note values and pan position, and recognise phase problems',
      ],
      steps: [
        {
          type: 'text',
          title: 'Level: the most underrated skill',
          body: `The just-noticeable difference for loudness is around **1 dB** under good conditions (less for trained listeners on steady signals). This matters because:
- **Balance** is mixing, and balance is 1–2 dB decisions.
- **Louder sounds better**: if you can’t hear a 1 dB difference consciously, you’ll still *prefer* it unconsciously, and fool yourself in every A/B.

Train it and you’ll start level-matching everything automatically.`,
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'db' },
          title: 'Drill: which is louder?',
          caption: 'A vs B, differences from 6 dB down to 1 dB. Harder levels shrink the gap.',
        },
        {
          type: 'text',
          title: 'Compression: listen to the front of the note',
          body: `[[compression|Compression]] is hard to hear at first because it doesn’t change the tone much. Where to listen:
- **The attack of each note** (pick hit, snare crack). A **fast attack** (under ~5 ms) clamps it: notes sound flatter, softer-fronted, sometimes dull. A **slow attack** (~20–50 ms) lets the transient through before clamping: punchier, more "snap".
- **The sustain and room**: heavy compression lifts tails, room sound and breaths between notes.
- **Movement**: listen for "pumping" (the level ducking and swelling with the beat) when release is short.`,
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'compression' },
          title: 'Drill: compressed or not?',
          caption: 'The two versions are level-matched, so loudness won’t give it away. Listen to transients and sustain.',
        },
        {
          type: 'text',
          title: 'Space: reverb size and delay timing',
          body: `**[[reverb|Reverb]] size** is mostly heard in the **decay time** and the **early reflection spacing**: a small room gives a short, dense "slap" that thickens the sound; a hall gives a long, smooth bloom that pushes the source back.

**[[delay|Delay]] note values** tie echoes to the tempo. The formula: **quarter note (ms) = 60,000 ÷ BPM**. At 120 BPM a quarter is 500 ms, an eighth 250 ms, a **dotted eighth 375 ms** (the classic "U2 / The Edge" rhythmic delay), a sixteenth 125 ms. Listen for whether the echo lands *on* the beat (quarter), *between* (eighth), or skips in a galloping pattern (dotted eighth).`,
        },
        {
          type: 'table',
          title: 'Delay times cheat sheet',
          headers: ['BPM', '1/4', '1/8', 'Dotted 1/8', '1/16'],
          rows: [
            ['90', '667 ms', '333 ms', '500 ms', '167 ms'],
            ['96 (demo song)', '625 ms', '313 ms', '469 ms', '156 ms'],
            ['120', '500 ms', '250 ms', '375 ms', '125 ms'],
            ['140', '429 ms', '214 ms', '321 ms', '107 ms'],
          ],
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'reverb' },
          title: 'Drill: small, medium or large?',
          caption: 'Same dry source, three spaces. Listen to the tail after each hit.',
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'delay' },
          title: 'Drill: what note value is the delay?',
          caption: 'Tap your foot to the click, then hear where the echoes land.',
        },
        {
          type: 'text',
          title: 'Panning and phase',
          body: `**Panning** drills train you to place sounds precisely in the stereo field (hard left, 50% left, center…). Use headphones *and* speakers: headphones exaggerate width.

**Phase** problems sound like a **hollow, thin, "phasey" or comb-filtered** tone: low end disappears, highs get swishy. You hear it when two mics on a guitar cab are at different distances, or when a stereo widener collapses in mono. Quick test: switch your mix to mono. If something gets thin or vanishes, you’ve got a phase/correlation issue.`,
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'panning' },
          title: 'Drill: where is it panned?',
          caption: 'Headphones recommended. Start with left/center/right, then finer positions.',
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'A compressor makes your pick attack sound duller and flatter. What’s the likely setting?',
              choices: ['Very slow attack', 'Very fast attack', 'Low ratio', 'Long release'],
              answer: 1,
              explain: 'A fast attack grabs the transient before it gets through, softening the front of each note.',
            },
            {
              q: 'At 120 BPM, a dotted-eighth delay is…',
              choices: ['250 ms', '375 ms', '500 ms', '750 ms'],
              answer: 1,
              explain: 'Quarter = 60,000 / 120 = 500 ms. Eighth = 250 ms. Dotted eighth = 250 × 1.5 = 375 ms.',
            },
            {
              q: 'Your double-mic’d guitar sounds thin and hollow. What should you suspect?',
              choices: ['Too much reverb', 'Phase cancellation between the two mics', 'The guitar is out of tune', 'Clipping'],
              answer: 1,
              explain: 'Two mics at different distances capture the same sound at different times; summed, some frequencies cancel (comb filtering). Flip polarity or align the tracks.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Space map of a favorite song',
          body: `Listen to one song you love on headphones. Write down: where each instrument is panned (L/C/R and roughly how far), whether the vocal reverb is small/medium/large, whether you can hear a delay and what note value it seems to be (tap along). Then check it in mono on your phone speaker: what changed?`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm15-musical-ear',
      title: 'The Musical Ear for Guitarists + Daily Plan',
      summary: 'Intervals with fretboard anchors, chord qualities, pitch matching, and a 10-minute daily practice routine.',
      minutes: 13,
      xp: 70,
      level: 'beginner',
      objectives: [
        'Identify intervals using fretboard-distance and character anchors (no song crutches)',
        'Recognise major, minor, diminished, augmented, sus and seventh chord qualities',
        'Follow a daily ear-training plan that mixes technical and musical drills',
      ],
      steps: [
        {
          type: 'text',
          title: 'Why song anchors only take you so far',
          body: `A lot of interval training uses song openings ("Here Comes the Bride" = perfect 4th). They work, but they’re slow (you have to "play the song in your head"), culture-dependent, and break when the interval goes downward. As a guitarist you have a better tool: **the fretboard**. Every [[interval]] is a fixed number of frets, and you already know what those shapes sound like under your fingers. Pair that with the *character* of each interval and you get instant recognition.`,
        },
        {
          type: 'table',
          title: 'Intervals: frets + character',
          headers: ['Interval', 'Semitones / frets', 'Character', 'Fretboard anchor'],
          rows: [
            ['Minor 2nd', '1', 'Tense rub, horror-movie', 'One fret up'],
            ['Major 2nd', '2', 'Step, open, "walking"', 'Two frets up, scale step'],
            ['Minor 3rd', '3', 'Sad, bluesy', 'Minor pentatonic box: root to b3'],
            ['Major 3rd', '4', 'Bright, sunny', 'Same fret, G string → B string (the tuning quirk)'],
            ['Perfect 4th', '5', 'Open, "unfinished", hymn-like', 'Same fret on the next string (except G→B)'],
            ['Tritone', '6', 'Unstable, wants to resolve', 'Root to b5: the "blue note"'],
            ['Perfect 5th', '7', 'Hollow, powerful', 'The power chord'],
            ['Minor 6th', '8', 'Bittersweet', 'Inverted major 3rd'],
            ['Major 6th', '9', 'Warm, nostalgic', 'Inverted minor 3rd'],
            ['Minor 7th', '10', 'Bluesy, dominant pull', 'Octave shape minus 2 frets'],
            ['Major 7th', '11', 'Dreamy, almost-octave tension', 'One fret below the octave'],
            ['Octave', '12', 'Same note, higher', 'Octave shape / 12th fret'],
          ],
          caption: 'Inversions mirror each other: m3 ↔ M6, M3 ↔ m6, P4 ↔ P5, m2 ↔ M7. Learn one, get the other cheap.',
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'interval' },
          title: 'Drill: name the interval',
          caption: 'A plucked-string tone plays two notes. Start with the big contrasts (m3/M3/P5/octave); more intervals unlock as you improve.',
        },
        {
          type: 'text',
          title: 'Chord qualities',
          body: `Every [[chord quality]] has a fingerprint built from stacked 3rds:
- **Major** (1–3–5): stable, bright.
- **Minor** (1–♭3–5): darker, sad, serious.
- **Diminished** (1–♭3–♭5): tense, crunchy, unstable (two minor 3rds).
- **Augmented** (1–3–♯5): dreamy, floating, unresolved (two major 3rds; symmetrical).
- **Sus2 / Sus4** (1–2–5 / 1–4–5): no 3rd at all, so neither happy nor sad: open, "waiting". Very guitar-friendly (think open-string drones).
- **Dominant 7** (1–3–5–♭7): bluesy, wants to move to the IV or I. Every 12-bar blues.
- **Major 7** (1–3–5–7): lush, jazzy, soft.
- **Minor 7** (1–♭3–5–♭7): smooth, mellow, funk/R&B staple.

The fastest first split: **is there a 3rd?** (no → sus) → **major or minor 3rd?** → **is the 5th normal?** (no → dim/aug) → **is there a 7th?**`,
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'chord' },
          title: 'Drill: name the chord quality',
          caption: 'Root position chords first, then more qualities as your accuracy grows.',
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Pitch matching: the producer version',
          body: `For tuning vocals and doubled guitars you need to hear **"sharp, flat or in tune"** fast. Drill it with a tuner: play a note, hum it, check the tuner. Then detune a string slightly by ear and bring it back without looking. Most listeners notice around 5–10 cents in isolation; in a dense mix, doubled guitars a few cents apart sound wide, while 15–20 cents sounds out of tune.`,
        },
        {
          type: 'steps',
          title: 'The 10-minute daily plan',
          items: [
            { title: 'Minute 0–3: Frequency', body: 'One round of frequency ID (pink noise on weekdays, music on weekends). Move up a level when you’re above ~80%.' },
            { title: 'Minute 3–5: Level or dynamics', body: 'Alternate days: dB difference, then compression on/off.' },
            { title: 'Minute 5–7: Space', body: 'Reverb size, delay note value or panning, rotating.' },
            { title: 'Minute 7–9: Musical', body: 'Intervals or chord qualities. Sing the answer back before checking.' },
            { title: 'Minute 9–10: Active listening', body: 'Play one commercial song and name three things: one frequency feature, one dynamics feature, one space feature. Log it in your Studio Log.' },
          ],
        },
        {
          type: 'keyNumbers',
          title: 'Targets for week 4',
          items: [
            { label: 'Octave-band ID (pink noise)', value: '≥ 80%', note: 'At level 2' },
            { label: 'Level difference', value: '2 dB', note: 'Reliably, then 1 dB' },
            { label: 'Intervals', value: 'All 12', note: 'Ascending, then descending' },
            { label: 'Streak', value: '20+ days', note: 'Consistency beats volume' },
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'A chord sounds open and "waiting" with no clear happy or sad quality. Most likely?',
              choices: ['Major', 'Minor', 'Sus2 or Sus4', 'Diminished'],
              answer: 2,
              explain: 'Sus chords replace the 3rd (which carries the major/minor color) with a 2nd or 4th, so they sound neutral and unresolved.',
            },
            {
              q: 'On guitar, a perfect 5th is how many frets?',
              choices: ['5', '7', '4', '12'],
              answer: 1,
              explain: '7 semitones = 7 frets: the root-to-fifth of a power chord.',
            },
            {
              q: 'What distinguishes a dominant 7 from a major 7?',
              choices: ['The 3rd', 'The 5th', 'The 7th: ♭7 (10 semitones) vs major 7 (11 semitones)', 'Nothing'],
              answer: 2,
              explain: 'Both have a major triad. Dominant 7 adds the flat 7th (bluesy pull); major 7 adds the natural 7th (lush, one semitone below the octave).',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Sing, play, check',
          body: `Pick 5 intervals at random (write them on paper). For each: play the root on your guitar, *sing* the target note, then play it to check. Then record a 30-second voice memo of you naming chord qualities from a song you know by ear, and check with a chord chart. Do the 10-minute daily plan for 7 days straight and watch your Lounge accuracy.`,
        },
      ],
    },
  ],
};

export default mod;
