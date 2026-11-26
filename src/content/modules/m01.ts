import type { Module } from '../types';

const mod: Module = {
  id: 'm01',
  code: 'M1',
  title: 'The Physics of Sound',
  tagline: 'Frequency, amplitude, phase, harmonics: what sound actually is.',
  room: 'physics',
  color: '#35e0ff',
  icon: '〰️',
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: 'm01-waves-frequency-pitch',
      title: 'Waves, Frequency & Pitch',
      summary: 'Sound is air pressure wiggling. How fast it wiggles is the note you hear, and how long the wave is explains why bass is so hard to tame.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Describe sound as a pressure wave traveling at ~343 m/s',
        'Relate frequency, pitch, octaves and wavelength (λ = v / f)',
        'Know the key numbers: 20 Hz–20 kHz, A4 = 440 Hz, low E = 82.41 Hz',
      ],
      steps: [
        {
          type: 'text',
          title: 'What is sound, physically?',
          body: `Pick a string. It swings back and forth, shoving the air molecules next to it: squeezing them together (**compression**), then leaving a gap (**rarefaction**). Those molecules shove their neighbors, and a pattern of high and low pressure ripples outward. That traveling pattern is a [[sound wave]].

The air itself barely moves (a few micrometers); the *pattern* races across the room at the [[speed of sound]]: about **343 meters per second** at room temperature. That's roughly **34 cm per millisecond**, a number you'll use constantly when placing mics.`,
        },
        {
          type: 'text',
          title: 'Frequency = pitch',
          body: `The number of full back-and-forth cycles per second is the [[frequency]], measured in [[hertz]] (Hz). Your ear hears frequency as [[pitch]]: faster wiggle, higher note.

- Human hearing spans roughly **20 Hz to 20,000 Hz (20 kHz)**. The top end drops with age and noise exposure: many adults top out at 14–16 kHz.
- Concert pitch is **A4 = 440 Hz** (the A above middle C; the 5th fret of your high E string).
- Your guitar's **low E string is 82.41 Hz**; the high E open string is 329.63 Hz.
- An **[[octave]] is a doubling**: A3 = 220, A4 = 440, A5 = 880. Our pitch sense is logarithmic: every doubling sounds like the same "step".`,
        },
        {
          type: 'widget',
          widget: 'physics-oscillator',
          props: { startFreq: 82.41, startWave: 'sine' },
          title: 'Oscillator Playground',
          caption: 'Start on the low E (82.41 Hz). Hit "Octave ↑" a few times and watch the frequency double each time. Then try the find-the-pitch challenge. ⚠️ Keep your volume moderate, especially above 2 kHz.',
        },
        {
          type: 'text',
          title: 'Wavelength: how long a wave is',
          body: `Since sound moves at a fixed speed, every frequency has a physical size, its [[wavelength]]:

**λ = v / f** (wavelength = speed of sound ÷ frequency)

Low notes are huge; high notes are tiny. This one formula explains a lot about recording rooms: bass waves are as big as the room itself, so they pile up in corners and build "boomy" spots, and thin foam panels do nothing to them.`,
        },
        {
          type: 'table',
          title: 'Wavelengths you should know (343 m/s)',
          headers: ['Frequency', 'Wavelength', 'What lives there'],
          rows: [
            ['41 Hz', '8.4 m', 'Low E on a bass guitar'],
            ['82.41 Hz', '4.16 m', 'Low E on your guitar'],
            ['100 Hz', '3.43 m', 'Body of a kick drum, guitar chug'],
            ['440 Hz', '78 cm', 'A4 tuning reference'],
            ['1 kHz', '34.3 cm', 'Center of the mids'],
            ['3 kHz', '11.4 cm', 'Ear’s most sensitive zone, pick bite'],
            ['10 kHz', '3.4 cm', 'Cymbal shimmer, "air"'],
          ],
          caption: 'Rule of thumb: halve the frequency, double the wavelength.',
        },
        {
          type: 'keyNumbers',
          items: [
            { label: 'Speed of sound (20 °C)', value: '343 m/s', note: '≈ 34 cm per ms ≈ 1 ft per ms' },
            { label: 'Human hearing range', value: '20 Hz – 20 kHz', note: 'Upper limit drops with age' },
            { label: 'Tuning reference', value: 'A4 = 440 Hz' },
            { label: 'Guitar low E', value: '82.41 Hz', note: 'λ ≈ 4.16 m' },
            { label: 'One octave', value: '× 2', note: 'Each semitone ≈ × 1.0595' },
            { label: 'Period of 1 kHz', value: '1 ms', note: 'Period = 1 / frequency' },
          ],
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Why 440?',
          body: `Tuning pitch wandered for centuries: Baroque orchestras often tuned around A = 415 Hz, and some 19th-century orchestras went as high as 450+. A 1939 international conference in London settled on A = 440 Hz, later confirmed as the ISO 16 standard (1955/1975). Claims that 432 Hz is "the natural frequency of the universe" are internet folklore: there's no physics behind it.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Bass travels farther because it’s stronger"',
          body: `Bass carries through walls and down the street because long wavelengths **bend around** obstacles (diffraction) and walls absorb highs more than lows. It's not "stronger"; the highs are just getting filtered out on the way. That's also why your neighbor hears your kick drum and not your hi-hats.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'A3 is 220 Hz. What is A2?',
              choices: ['440 Hz', '110 Hz', '200 Hz', '55 Hz'],
              answer: 1,
              explain: 'One octave down = half the frequency: 220 ÷ 2 = 110 Hz (that’s your open A string).',
            },
            {
              q: 'What is the wavelength of a 343 Hz tone in air?',
              choices: ['34.3 cm', '1 m', '3.43 m', '10 cm'],
              answer: 1,
              explain: 'λ = v / f = 343 / 343 = 1 m.',
            },
            {
              q: 'Why do small bedrooms struggle with bass?',
              choices: ['Bass is quieter', 'Low-frequency wavelengths are as big as the room, so they build up in standing waves', 'Microphones can’t record bass', 'Bass travels slower'],
              answer: 1,
              explain: 'An 82 Hz wave is over 4 m long. In a 3–4 m room it reflects and stacks into boomy peaks and dead nulls.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Find your low E on a spectrum',
          body: `Install a free spectrum analyzer app on your phone (search "spectrum analyzer" or "spectroid" on Android, "SpectrumView" or similar on iOS). Play your open low E string and look for the tallest spike near **82 Hz**. Then play the 12th fret: the spike should jump to ~165 Hz (one octave up). Note the other spikes above it: those are harmonics, which is the next-but-one lesson.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm01-amplitude-decibels',
      title: 'Amplitude & Decibels',
      summary: 'Why audio uses a logarithmic scale, what +3, +6 and +10 dB really mean, and the four different "dBs" you’ll meet.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Explain why decibels are logarithmic',
        'Know that +6 dB = 2× amplitude, +3 dB = 2× power, +10 dB ≈ 2× loudness',
        'Tell dB SPL, dBu/dBV and dBFS apart',
      ],
      steps: [
        {
          type: 'text',
          title: 'Amplitude = how big the pressure swing is',
          body: `[[amplitude|Amplitude]] is how far the wave swings from silence. Bigger swing, louder sound. But your ears handle a mind-bending range: the loudest sound you can stand has about **a million times** the pressure of the quietest you can hear.

Writing those numbers on a linear scale would be useless, so audio uses the [[db|decibel]], a **logarithmic ratio**. Every fixed step in dB is a fixed *multiplication*, which also happens to match how your ears perceive loudness.`,
        },
        {
          type: 'table',
          title: 'Decibel cheat sheet',
          headers: ['Change', 'Amplitude (voltage, pressure)', 'Power', 'Perceived loudness'],
          rows: [
            ['+1 dB', '× 1.12', '× 1.26', 'Barely noticeable'],
            ['+3 dB', '× 1.41', '× 2', 'Clearly noticeable'],
            ['+6 dB', '× 2', '× 4', 'Clearly louder (~1.5×)'],
            ['+10 dB', '× 3.16', '× 10', '≈ **twice as loud**'],
            ['+20 dB', '× 10', '× 100', '≈ 4× as loud'],
            ['−6 dB', '× 0.5', '× 0.25', 'Half the amplitude'],
          ],
          caption: 'Amplitude: dB = 20·log10(ratio). Power: dB = 10·log10(ratio). Loudness ≈ doubles every +10 dB (a common rule of thumb, from the sone scale).',
        },
        {
          type: 'widget',
          widget: 'physics-db-ladder',
          props: { startDiff: 6 },
          title: 'dB Ladder',
          caption: 'Flip between A and B at +1, +3, +6 and +10 dB. Then play the ear test and see how small a difference you can catch. Use headphones at a moderate level.',
        },
        {
          type: 'text',
          title: 'The many flavors of dB',
          body: `A decibel always compares *two* things, so every dB scale needs a reference point. The letters after "dB" tell you the reference:

- **[[db spl|dB SPL]]**: sound in the air, relative to 20 µPa (the threshold of hearing). A quiet room is ~30 dB SPL, a conversation ~60, a cranked guitar amp 100–110.
- **[[dbu]] / [[dbv]]**: analog voltage in cables. Pro line level +4 dBu; consumer −10 dBV.
- **[[dbfs]]**: digital level, relative to **full scale**. 0 dBFS is the ceiling; everything real is negative.
- **[[lufs]]**: perceived loudness over time, used for streaming targets (mastering module).`,
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'The inverse square law: free volume control',
          body: `In open space, every **doubling of distance** from a source drops its level by about **6 dB** (the [[inverse square law]]). Mic at 10 cm → 20 cm: −6 dB. 20 → 40 cm: another −6 dB. That's why moving a mic a few centimeters changes a vocal so much close up, and barely matters far away.`,
        },
        {
          type: 'keyNumbers',
          items: [
            { label: 'Double amplitude', value: '+6 dB', note: '20·log10(2) = 6.02' },
            { label: 'Double power', value: '+3 dB', note: '10·log10(2) = 3.01' },
            { label: 'Twice as loud (perceived)', value: '≈ +10 dB' },
            { label: 'Smallest audible change', value: '≈ 1 dB', note: 'On steady sounds, trained ears' },
            { label: 'Double the distance', value: '−6 dB', note: 'Inverse square law, free field' },
            { label: '0 dB SPL', value: '20 µPa', note: 'Threshold of hearing at 1 kHz' },
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "A 100-watt amp is twice as loud as a 50-watt amp"',
          body: `Double the power is only +3 dB: noticeable, but nowhere near "twice as loud". To sound twice as loud you need **10×** the power. A 100 W amp vs a 10 W amp is the real "twice as loud" pair (all else equal; speaker efficiency matters a lot more than people think).`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Louder always sounds better (so don’t trust it)',
          body: `In A/B tests, the louder option almost always "wins", even by 0.5–1 dB that you don't consciously notice. Every serious engineer **level-matches** before comparing two mics, two plugins or two mixes. Your future self, comparing a mix to a reference track, will thank you for learning this now.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You turn a track up by 6 dB. What happened to its amplitude?',
              choices: ['It doubled', 'It went up 6%', 'It quadrupled', 'It went up 10×'],
              answer: 0,
              explain: '+6 dB ≈ 2× amplitude (voltage or pressure). It’s 4× the power.',
            },
            {
              q: 'Which scale has its maximum at 0 and every real level below zero?',
              choices: ['dB SPL', 'dBu', 'dBFS', 'dBA'],
              answer: 2,
              explain: '0 dBFS is digital full scale: the largest number the system can store.',
            },
            {
              q: 'A singer moves from 15 cm to 30 cm from the mic. Roughly how much quieter is the recording?',
              choices: ['1 dB', '3 dB', '6 dB', '20 dB'],
              answer: 2,
              explain: 'Double the distance ≈ −6 dB (inverse square law).',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Hear the inverse square law',
          body: `Record a short sentence or a strummed chord on your phone or USB mic at **10 cm, 20 cm, 40 cm and 80 cm**, keeping your performance the same. Play them back to back. Notice: it gets quieter by similar steps each time, and the farther takes sound more like the **room**. That second part (direct vs reflected sound) is a big theme in the recording modules.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm01-harmonics-timbre',
      title: 'Harmonics & Timbre',
      summary: 'Why a guitar and a piano playing the same A sound nothing alike: the secret recipe of overtones stacked above every note.',
      minutes: 13,
      xp: 65,
      level: 'beginner',
      objectives: [
        'Explain fundamentals, harmonics and overtones',
        'Connect the four basic waveforms to their harmonic recipes',
        'Understand even vs odd harmonics and why guitar strings ring with overtones',
      ],
      steps: [
        {
          type: 'text',
          title: 'One note is never one frequency',
          body: `When you play an open A (110 Hz), the string doesn't just vibrate as one big arc. It also vibrates in halves (220 Hz), thirds (330 Hz), quarters (440 Hz) and so on, all at the same time. The lowest one is the [[fundamental]] and it sets the pitch. The others are [[harmonics]]: whole-number multiples of the fundamental.

How loud each harmonic is, relative to the others, is the sound's **harmonic recipe**, and that recipe is most of what we call [[timbre]] (tone color).`,
        },
        {
          type: 'table',
          title: 'The harmonic series of your open A string (110 Hz)',
          headers: ['Harmonic', 'Frequency', 'Musical interval above the root', 'Guitar trick'],
          rows: [
            ['1 (fundamental)', '110 Hz', 'Root (A2)', 'The open string'],
            ['2', '220 Hz', 'Octave (A3)', 'Natural harmonic at the 12th fret'],
            ['3', '330 Hz', 'Octave + fifth (E4)', 'Harmonic at the 7th fret'],
            ['4', '440 Hz', 'Two octaves (A4)', 'Harmonic at the 5th fret'],
            ['5', '550 Hz', 'Two octaves + major 3rd (≈C#5)', 'Harmonic near the 4th fret'],
            ['6', '660 Hz', 'Two octaves + fifth (E5)', 'Harmonic near the 3rd fret (3.2)'],
          ],
          caption: 'Natural harmonics work by touching a node: you silence the fundamental and every harmonic that would move at that point, leaving the ones that have a node there.',
        },
        {
          type: 'widget',
          widget: 'physics-oscillator',
          props: { startFreq: 110, startWave: 'sawtooth', challenge: false },
          title: 'See the recipes: same note, four waveforms',
          caption: 'Switch between sine, triangle, square and saw at 110 Hz and watch the spectrum: sine = one spike; square = odd harmonics only; saw = every harmonic.',
        },
        {
          type: 'table',
          title: 'The four classic waveforms',
          headers: ['Waveform', 'Harmonics', 'Level of the nth harmonic', 'Sound'],
          rows: [
            ['[[sine wave|Sine]]', 'None (fundamental only)', '-', 'Pure, flute-like, "test tone"'],
            ['[[triangle wave|Triangle]]', 'Odd only (1, 3, 5…)', '1/n² (falls fast)', 'Soft, mellow'],
            ['[[square wave|Square]]', 'Odd only', '1/n', 'Hollow, buzzy, clarinet-ish'],
            ['[[sawtooth wave|Sawtooth]]', 'All (1, 2, 3, 4…)', '1/n', 'Bright, brassy, string-ish'],
          ],
        },
        {
          type: 'widget',
          widget: 'physics-harmonics',
          props: { fundamental: 110 },
          title: 'Harmonic Builder: paint a timbre',
          caption: 'Load the presets and look at the bars. "Guitar-ish" is a string plucked 1/5 of the way along: notice harmonics 5, 10 and 15 are missing. Then take the challenge: match a mystery timbre by ear.',
        },
        {
          type: 'text',
          title: 'Why your guitar sounds like a guitar',
          body: `A plucked string is rich in harmonics, and *where* you pluck and *where* the pickup sits decide which ones you get:

- **Pick position:** plucking at a point kills every harmonic that has a node there. Pick near the bridge and you excite lots of high harmonics (bright, twangy); pick over the neck and the upper harmonics are weaker (round, warm).
- **Pickup position:** the bridge pickup sits near the end of the string, where high harmonics still move a lot, so it sounds brighter. The neck pickup sees more of the fundamental.
- **Strings & body:** old strings lose high harmonics fast (dull); acoustic bodies resonate and boost some ranges.
- Real strings are slightly stiff, so upper overtones run a touch sharp (**inharmonicity**): part of why piano tuners "stretch" octaves.`,
        },
        {
          type: 'compare',
          title: 'Even vs odd harmonics',
          left: {
            title: 'Even (2nd, 4th, 6th…)',
            body: `[[even harmonics|Even harmonics]] are octaves and consonant intervals of the root. Adding them makes a sound fuller and "warmer". **Asymmetric** distortion (single-ended tube stages, tape at moderate drive) produces mostly even harmonics: one reason "tube warmth" is a thing.`,
          },
          right: {
            title: 'Odd (3rd, 5th, 7th…)',
            body: `Odd harmonics include intervals like the 5th-above-the-octave and a sharp-ish minor 7th (the 7th harmonic). They sound edgier and hollower. **Symmetric** clipping (most fuzz, transistor and hard digital clipping) produces odd harmonics: the waveform squares off.`,
          },
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'The missing fundamental (how bass survives on a phone)',
          body: `Your phone's speaker can't reproduce a 41 Hz bass note at all, yet you still "hear" the bass line. Your brain reconstructs the fundamental from the spacing of the harmonics ([[missing fundamental]]). Mix engineers exploit this: adding a little saturation to bass creates harmonics that make it audible on small speakers.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Fourier’s big idea (1807)',
          body: `French mathematician Joseph Fourier showed that **any** repeating waveform can be built by adding up sine waves at whole-number multiples of a fundamental. Every spectrum analyzer, EQ, MP3 encoder and the Harmonic Builder above is built on that insight, more than 200 years old.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your open low E is 82.41 Hz. What frequency is its 3rd harmonic?',
              choices: ['164.8 Hz', '247.2 Hz', '329.6 Hz', '27.5 Hz'],
              answer: 1,
              explain: '3 × 82.41 ≈ 247.2 Hz. (The 2nd is 164.8, the 4th is 329.6, the same pitch as your open high E.)',
            },
            {
              q: 'Which waveform contains only odd harmonics at 1/n level?',
              choices: ['Sine', 'Sawtooth', 'Square', 'Noise'],
              answer: 2,
              explain: 'A square wave = fundamental + 1/3 of the 3rd + 1/5 of the 5th… Heavy symmetric clipping pushes any signal toward a square.',
            },
            {
              q: 'Why does the bridge pickup sound brighter than the neck pickup?',
              choices: ['It has more windings', 'Near the end of the string, high harmonics still move a lot relative to the fundamental', 'It’s closer to the amp', 'It only picks up the high strings'],
              answer: 1,
              explain: 'Near the bridge the fundamental barely moves, but the shorter high-harmonic loops still swing, so the mix of harmonics tilts brighter.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Three pick positions',
          body: `Record the same open chord three times on your phone or USB mic: picking **right at the bridge**, **in the middle**, and **over the end of the neck**. Same strength, same mic spot. Listen back (and look at a spectrum analyzer app if you have one). You just did an EQ move with your hands. Pros do this before they reach for a plugin.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm01-envelopes-transients',
      title: 'Envelopes & Transients',
      summary: 'A note isn’t a steady tone: it has a shape over time. The first few milliseconds (the transient) carry a shocking amount of identity.',
      minutes: 11,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Describe a sound’s envelope with ADSR',
        'Explain what a transient is and why it matters for punch and clarity',
        'Recognise how playing technique shapes the envelope',
      ],
      steps: [
        {
          type: 'text',
          title: 'Sounds have a shape in time',
          body: `Hit a palm-muted chug and a sustained power chord: same notes, totally different sound. The difference is the [[envelope]], how the level changes over the life of the note. Synths describe it with four stages, [[adsr|ADSR]]:

- **Attack**: how fast it rises from silence to peak
- **Decay**: how fast it falls from the peak to the sustain level
- **Sustain**: the level it holds while the note is held (a *level*, not a time)
- **Release**: how long it takes to fade after you let go`,
        },
        {
          type: 'widget',
          widget: 'physics-envelope',
          title: 'Envelope Lab',
          caption: 'Hold the string buttons (or keys 1–6). Compare the Pluck, Organ, Pad and Bowed presets, drag the handles, and toggle the pick-noise transient on and off. Then play "name that envelope".',
        },
        {
          type: 'text',
          title: 'The transient: the most important 10 ms',
          body: `The [[transient]] is the sharp spike at the very start of a sound: the pick snapping off the string, the stick hitting the drumhead, a hard consonant like "t" or "k". It's short (often under 10–20 ms) but it carries:

- **Identity**: chop the first 50 ms off a recording of a piano, a guitar and a trumpet and people struggle to tell them apart.
- **Location**: your brain uses sharp onsets to work out where a sound is coming from.
- **Punch and groove**: the transient is what you feel as the beat.

Transients are also the **loudest peaks** in a recording, which is why they're the first thing to clip if your gain is too hot (Module 2).`,
        },
        {
          type: 'table',
          title: 'Real-world envelopes',
          headers: ['Sound', 'Attack', 'Sustain', 'Character'],
          rows: [
            ['Picked electric guitar (clean)', 'Very fast (1–5 ms) + pick click', 'None: decays', 'Snappy, then rings out'],
            ['High-gain chug', 'Fast', 'Compressed by the distortion', 'Wall of sound; palm mute shortens decay'],
            ['Fingerpicked acoustic', 'Fast but softer than a pick', 'None', 'Round, warm onset'],
            ['Volume-knob swell', 'Slow (you control it)', 'Holds', 'Violin-like, no transient'],
            ['Kick / snare', '< 1–3 ms', 'None', 'Almost all transient + short body'],
            ['Organ', 'Fast', 'Full', 'Starts and stops like a switch'],
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Every mixing tool is an envelope tool',
          body: `Compressors with slow attack let the transient through and squash what follows (more punch). Fast attack shaves the transient off (smoother, further back). Transient shapers, gates, expanders and even reverb decay are all about envelopes. You'll meet all of them in the mixing module; now you know what they are actually shaping.`,
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Your pick is an envelope control',
          body: `Thin picks flex: softer attack, more "slap". Thick or pointed picks: hard, defined transients that cut through a mix. Picking angle, pick material, and how much flesh touches the string all reshape the first few milliseconds. When a guitar disappears in a dense mix, a harder attack often fixes it better than EQ.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Sustain pedals and compressors add sustain"',
          body: `A compressor doesn't make a string vibrate longer. It turns the **loud attack down** (and, with makeup gain, the quiet tail up), so the tail is closer in level to the attack. The envelope looks flatter, so it *feels* like more sustain. Real sustain comes from the instrument, the strings, and gain/feedback in the amp.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'In ADSR, which stage is a level rather than a time?',
              choices: ['Attack', 'Decay', 'Sustain', 'Release'],
              answer: 2,
              explain: 'Sustain is the level held while the key/note is held. Attack, decay and release are durations.',
            },
            {
              q: 'Which part of a recorded guitar note is most likely to clip if the gain is too high?',
              choices: ['The release tail', 'The transient (pick attack)', 'The sustain', 'The silence before the note'],
              answer: 1,
              explain: 'Transients are the highest peaks. Set gain with your hardest picking in mind.',
            },
            {
              q: 'A pad sound with a 1.5-second attack will…',
              choices: ['Have a sharp click at the start', 'Swell in slowly with no real transient', 'Be louder than a pluck', 'Stop immediately on release'],
              answer: 1,
              explain: 'A long attack is a slow fade-in: no transient, like a bowed string or a volume-knob swell.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Five envelopes, one guitar',
          body: `Record five versions of the same note or chord on your phone: (1) hard pick, (2) soft thumb, (3) palm-muted, (4) let ring as long as possible, (5) a volume-knob swell (pick with the volume at zero, then roll it up). Open the recording in BandLab or any app with a waveform view and **look** at the five shapes. You'll see the envelopes you just heard.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm01-phase-comb-filtering',
      title: 'Phase, Polarity & Comb Filtering',
      summary: 'Two perfectly good signals can wreck each other. The physics behind thin two-mic guitar sounds, hollow DI+amp blends, and the mysterious Ø button.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Define phase and polarity, and tell them apart',
        'Explain how a time delay causes comb filtering and predict the first notch',
        'Know the practical fixes for two-mic and DI+amp recordings',
      ],
      steps: [
        {
          type: 'text',
          title: 'Phase: where a wave is in its cycle',
          body: `A wave repeats: up, back through zero, down, back to zero. [[phase|Phase]] describes where it is in that cycle, in degrees: 0° start, 90° peak, 180° halfway, 360° = back to the start.

When two copies of the same sound are combined, what matters is whether their pushes and pulls line up:

- **In phase (0°)**: peaks meet peaks. They add up: **+6 dB** for two equal signals.
- **180° out of phase**: every peak meets a trough. They **cancel**, completely if they're identical.
- In between: partial reinforcement or partial cancellation.`,
        },
        {
          type: 'widget',
          widget: 'physics-phase',
          props: { mode: 'waves' },
          title: 'Phase Lab: two waves',
          caption: 'Turn the phase knob to 180° and listen to the sum vanish. Reset to 0°, then hit the Ø polarity toggle instead: same silence, different cause. Find both "silences".',
        },
        {
          type: 'compare',
          title: 'Phase vs polarity (they’re not the same thing)',
          left: {
            title: 'Phase shift (time)',
            body: `Caused by a **time delay** (or a filter). A delay of 1 ms is 180° at 500 Hz but 360° (back in phase!) at 1 kHz. So a delay affects **every frequency differently**.`,
          },
          right: {
            title: 'Polarity flip (Ø)',
            body: `[[polarity|Polarity]] inversion flips the waveform upside down: + becomes −. It affects **every frequency equally** and involves no time shift. The button on your preamp or DAW labelled "Ø" or "phase" is actually a polarity switch.`,
          },
        },
        {
          type: 'text',
          title: 'Comb filtering: delay + original = notches',
          body: `Now the important part for recording. Put two mics on a guitar amp, one at 15 cm and one at 60 cm. The far mic hears the same sound **1.3 ms later** (45 cm ÷ 343 m/s). Mix them and, for each frequency, that 1.3 ms is a different number of degrees:

- At frequencies where the delay equals half a cycle, they **cancel** (notches).
- Where it equals a whole cycle, they **reinforce** (peaks).

Plotted on a spectrum, you get a row of evenly spaced notches that looks like a hair comb: [[comb filtering]]. The first notch is at **1 ÷ (2 × delay)**, and then every **1 ÷ delay** above that. It sounds hollow, thin, phasey, "like a flanger stuck in place".`,
        },
        {
          type: 'widget',
          widget: 'physics-phase',
          props: { mode: 'comb' },
          title: 'Phase Lab: comb filter (two mics on one amp)',
          caption: 'Move mic 2 and watch the notches slide. Toggle mic 2 on/off to hear the hollowness appear. Try the presets, including the DI + amp case and the 3:1 rule.',
        },
        {
          type: 'table',
          title: 'Delay → first notch',
          headers: ['Extra distance', 'Delay', 'First notch', 'Then every'],
          rows: [
            ['3.4 cm', '0.1 ms', '5 kHz', '10 kHz'],
            ['17 cm', '0.5 ms', '1 kHz', '2 kHz'],
            ['34 cm', '1 ms', '500 Hz', '1 kHz'],
            ['1 m', '2.9 ms', '171 Hz', '343 Hz'],
            ['DI vs amp sim/mic (~3 ms)', '3 ms', '167 Hz', '333 Hz'],
          ],
          caption: 'Notches are deepest when the two signals are close in level. A much quieter second signal makes only gentle ripples.',
        },
        {
          type: 'steps',
          title: 'How engineers fix phase problems',
          items: [
            { title: 'Use one mic', body: `Seriously. A single well-placed mic has no phase problems. For your USB-mic setup, this is the default.` },
            { title: 'Equal distances', body: `Two mics on one speaker? Put both capsules the same distance from the cone (line them up with a tape measure or a ruler).` },
            { title: 'The 3:1 rule', body: `For mics on **different** sources, keep the second mic at least 3× as far from the first source as the first mic is. The bleed is then ~10 dB down and the comb is mild. See [[3:1 rule]].` },
            { title: 'Check polarity', body: `Flip Ø on one track and listen. Whichever setting has more low end and body is usually right.` },
            { title: 'Nudge in the DAW', body: `Zoom into the waveforms and slide the later track earlier until the peaks line up (DI + mic'd amp is the classic case). Some plugins do this automatically.` },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Hidden comb filters',
          body: `You don't need two mics to get a comb: a **desk, a wall or a music stand** near the mic reflects a delayed copy into it. A phone lying flat on a table records direct sound plus the table bounce. Lift it up on a stand or put a towel down. Same deal with a podcast mic on a desk stand close to the desktop surface.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: "Check it in mono"',
          body: `Wide stereo guitar sounds made of two mics, or a track copied and delayed a few ms, can sound huge in stereo and then collapse into a thin, phasey mess on a mono phone speaker or club system. Always check your mix in mono. If something disappears, you've got a phase problem.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Two mics are 34 cm apart in distance from the amp. Where is the first comb-filter notch?',
              choices: ['About 50 Hz', 'About 500 Hz', 'About 1 kHz', 'About 5 kHz'],
              answer: 1,
              explain: '34 cm ≈ 1 ms delay. First notch = 1 / (2 × 0.001 s) = 500 Hz, right in the guitar’s body.',
            },
            {
              q: 'What does the "Ø" button on a preamp actually do?',
              choices: ['Delays the signal by half a cycle', 'Inverts polarity (flips the waveform)', 'Turns on phantom power', 'Removes the comb filter automatically'],
              answer: 1,
              explain: 'It’s a polarity inversion: every frequency flipped equally, no time shift.',
            },
            {
              q: 'You blend a DI guitar with a mic’d amp and the result sounds thin. Best first fix?',
              choices: ['Add more reverb', 'Boost the bass on the master', 'Line up the waveforms (nudge the later one) and check polarity', 'Record at 96 kHz'],
              answer: 2,
              explain: 'The mic’d amp arrives later than the DI. Align them in time and try the polarity flip; the low end comes back.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Make (and fix) a comb filter',
          body: `In BandLab (or any DAW), record or import any guitar clip. Duplicate the track and slide the copy about **1 ms** later (zoom way in). Play both: hollow! Now slide it to 0.1 ms, 3 ms and 15 ms and listen to how the character changes (by ~15 ms you get a doubling/slap effect: that's the Haas zone, next lesson). Then line them back up perfectly and flip polarity on one: near-silence.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm01-psychoacoustics-hearing',
      title: 'Psychoacoustics & Hearing Safety',
      summary: 'Your ears are not a flat microphone. They lie, they mask, they fuse echoes and they’re irreplaceable. Learn their quirks and protect them.',
      minutes: 13,
      xp: 65,
      level: 'beginner',
      objectives: [
        'Explain equal-loudness contours and why mixing level matters',
        'Understand masking and the Haas (precedence) effect',
        'Know the NIOSH 85 dBA / 3 dB exchange rule and protect your hearing',
      ],
      steps: [
        {
          type: 'text',
          title: 'Hearing is a brain thing',
          body: `**Psychoacoustics** is the study of how we *perceive* sound, which is very different from what a measurement mic records. Your ear canal resonates, your brain fills in missing information, loud sounds hide quiet ones, and your sensitivity to bass changes with volume. Every one of these quirks shows up in the studio.`,
        },
        {
          type: 'text',
          title: 'Equal-loudness: your ears aren’t flat',
          body: `In 1933, Harvey Fletcher and Wilden Munson at Bell Labs measured how loud tones at different frequencies need to be to *sound* equally loud. The result, refined since into the **ISO 226** standard, is the set of [[equal-loudness contours]]:

- We are **most sensitive around 2–5 kHz** (partly the ear canal's resonance near 3 kHz: the range of a baby's cry and the consonants of speech).
- We are **much less sensitive to bass**, and to extreme treble.
- At **low volumes**, bass and treble seem to vanish much faster than the mids. Turn a mix up and it suddenly sounds fuller and brighter.`,
        },
        {
          type: 'widget',
          widget: 'physics-oscillator',
          props: { startFreq: 3000, startWave: 'sine', challenge: false },
          title: 'Equal-loudness, by ear',
          caption: 'Keep the level knob fixed and quiet. Jump between 82 Hz (low E), 440 Hz, 3 kHz and 12 kHz. Same electrical level; 3 kHz sounds far louder and 82 Hz far weaker. (Your headphones also aren’t flat, but the ear effect is much bigger.)',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Mix at a moderate, consistent level',
          body: `Because of equal-loudness, mixes made loud tend to come out bass-light and dull when played quietly, and vice versa. Common practice: do most mixing at a **moderate level** (often quoted around 75–85 dB SPL in a treated room; at home, "conversation level" is a good guide), check briefly loud and often **quiet**. A cheap SPL meter app gives you a ballpark.`,
        },
        {
          type: 'text',
          title: 'Masking: loud hides quiet',
          body: `[[masking|Masking]] is when one sound makes another harder (or impossible) to hear. It's strongest when the two are **close in frequency**, and the louder sound masks upward in frequency more than downward. Two distorted guitars, a bass and a kick all piled into 80–300 Hz will mask each other into mud. That's why mixing EQ is mostly about carving out space so each part owns its range. (MP3 and AAC encoders literally use a masking model to decide what to throw away.)`,
        },
        {
          type: 'text',
          title: 'The Haas (precedence) effect',
          body: `When the same sound reaches you twice, less than about **30–40 ms** apart, your brain fuses the two into **one** sound and places it where the **first** arrival came from: the [[haas effect]] (Helmut Haas, 1949). Longer than that and you hear a distinct echo.

Producers use it for width: a guitar in the left speaker with a copy delayed by 10–20 ms in the right sounds like one big wide guitar, still heard from the left. Downside: sum it to mono and the delay becomes a comb filter (previous lesson). Real double-tracking (playing the part twice) avoids that.`,
        },
        {
          type: 'table',
          title: 'NIOSH recommended exposure limits (3 dB exchange rate)',
          headers: ['Level (dBA)', 'Max time per day', 'Examples'],
          rows: [
            ['85', '8 hours', 'Busy traffic, a loud mixing session'],
            ['88', '4 hours', ''],
            ['91', '2 hours', 'Loud headphones on the bus'],
            ['94', '1 hour', 'Band practice (often louder!)'],
            ['97', '30 minutes', 'Cranked tube amp in a small room'],
            ['100', '15 minutes', 'Drummer’s seat, club PA'],
            ['103', '7.5 minutes', ''],
            ['106', 'under 4 minutes', 'Front row at a rock concert (often 105–110+)'],
          ],
          caption: 'Every +3 dB halves the safe time. (OSHA’s legal workplace limit is laxer: 90 dBA / 5 dB exchange. NIOSH is the health-based recommendation.)',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Tinnitus is forever',
          body: `Noise-induced hearing loss and [[tinnitus]] are permanent: the hair cells in your cochlea don't grow back. For a musician, your ears are the instrument. Wear **musician's earplugs** (flat-attenuation, ~15–25 dB) at rehearsals and gigs, keep headphone sessions moderate, take breaks every hour (your ears also *fatigue* and start lying to you), and if your ears ring after a session, that was too loud.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "My hearing recovers, so it’s fine"',
          body: `The muffled feeling after a loud gig (temporary threshold shift) does fade, but research since 2009 (Kujawa & Liberman) shows loud exposure can permanently damage the nerve connections in the ear even when hearing tests later look normal ("hidden hearing loss"). It shows up as trouble hearing in noisy places. Recovery isn't proof of no damage.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You mix very quietly at night. On a loud system the next day the mix is likely to sound…',
              choices: ['Exactly the same', 'Bass-heavy and boomy (you over-boosted the lows you couldn’t hear)', 'Completely silent', 'Mono'],
              answer: 1,
              explain: 'At low volume you hear less bass, so you compensate by boosting it. Turned up, that boost becomes obvious.',
            },
            {
              q: 'Per NIOSH, how long can you safely be exposed to 94 dBA per day?',
              choices: ['8 hours', '4 hours', '1 hour', '15 minutes'],
              answer: 2,
              explain: '85 dBA = 8 h, and every +3 dB halves it: 88 = 4 h, 91 = 2 h, 94 = 1 h.',
            },
            {
              q: 'A copy of a sound arrives 15 ms after the original from the other speaker. You hear…',
              choices: ['A clear separate echo', 'One fused sound, located toward the first arrival', 'Total silence', 'A sound exactly in the middle'],
              answer: 1,
              explain: 'Under ~30–40 ms, the precedence (Haas) effect fuses the two and localizes to the first arrival.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Measure your world',
          body: `Install a free SPL meter app (NIOSH publishes one for iOS called **NIOSH SLM**; on Android, try any well-rated "sound meter"). Phone mics aren't calibrated, so treat readings as ±3–5 dB ballpark. Measure: your amp at your usual practice volume (at your ear position), your headphones (hold the phone mic against the earcup), and your room's silence. Write the numbers in your studio log, and check them against the NIOSH table. Then get some earplugs if band practice scared you.`,
        },
      ],
    },
  ],
};

export default mod;
