import type { Module } from '../types';

const mod: Module = {
  id: 'm11',
  code: 'M11',
  title: 'Theory & Songwriting',
  tagline: 'Scales, chords, progressions and song structure for guitarists.',
  room: 'beatlab',
  color: '#34d399',
  icon: '🎼',
  lessons: [
    /* ================================================================ */
    {
      id: 'm11-notes-intervals-fretboard',
      title: 'Notes, intervals & the fretboard map',
      summary: 'Twelve notes, one fret per semitone. The whole system fits on your neck.',
      minutes: 12,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Name every note on the low E and A strings',
        'Recognize intervals by fret distance and by sound',
        'Find octaves and roots anywhere on the neck',
      ],
      steps: [
        {
          type: 'text',
          title: 'Only twelve notes',
          body: `Western music uses 12 notes, then repeats them an octave higher:

**A · A#/Bb · B · C · C#/Db · D · D#/Eb · E · F · F#/Gb · G · G#/Ab** → A again.

Each step is a [[semitone]] (half step) = **one fret**. Two frets = a whole step. The distance between any two notes is an [[interval]]. Note the two "natural" half steps with no sharp between them: **B→C** and **E→F**. Memorize those and you can name any fret by counting from the open string.

At fret 12 everything repeats an octave higher. That's why fret 12 has the double dot.`,
        },
        {
          type: 'widget',
          widget: 'music-fretboard',
          props: { view: 'scale', root: 'C', scale: 'major', tuning: 'standard' },
          title: 'The glowing neck',
          caption: `Click any fret to hear it. Colors show the interval from the root (root glows brightest). Flip to left-handed if that's how you play, and try alternate tunings: notice how Drop D only changes the low string.`,
        },
        {
          type: 'table',
          title: 'Intervals: the distances that make music',
          headers: ['Interval', 'Semitones (frets)', 'On guitar', 'Sound'],
          rows: [
            ['Minor 2nd', '1', 'Next fret', 'Tense, horror-movie'],
            ['Major 2nd', '2', 'Two frets', 'Step, open'],
            ['Minor 3rd', '3', 'Three frets', 'Sad, bluesy'],
            ['Major 3rd', '4', 'Four frets', 'Happy, bright'],
            ['Perfect 4th', '5', 'Same fret, next string up (not G→B)', 'Open, hymn-like'],
            ['Tritone', '6', 'b5', 'Unstable, metal'],
            ['Perfect 5th', '7', 'Power chord: next string, +2 frets', 'Strong, stable'],
            ['Minor 6th', '8', '', 'Bittersweet'],
            ['Major 6th', '9', '', 'Sweet, nostalgic'],
            ['Minor 7th', '10', '', 'Bluesy, unresolved'],
            ['Major 7th', '11', 'One fret below the octave', 'Dreamy, jazzy'],
            ['Octave', '12', 'Two strings up, +2 frets (+3 across the B string)', 'Same note, higher'],
          ],
          caption: `Standard tuning is all perfect 4ths (5 frets) except G→B, which is a major 3rd (4 frets). That's the one quirk that shifts every shape on the B and high E strings.`,
        },
        {
          type: 'keyNumbers',
          title: 'Fretboard landmarks',
          items: [
            { label: 'Low E string', value: 'E F G A B C D', note: 'Frets 0, 1, 3, 5, 7, 8, 10' },
            { label: 'A string', value: 'A B C D E F G', note: 'Frets 0, 2, 3, 5, 7, 8, 10' },
            { label: 'Octave shape', value: '+2 str +2 fr', note: 'E/A/D strings. Across the B string: +3 frets.' },
            { label: 'Same note', value: '5th fret', note: 'Low E fret 5 = open A. That is how you tune by ear.' },
            { label: 'A4', value: '440 Hz', note: 'High E string, fret 5 (MIDI 69).' },
            { label: 'Low E', value: '82.4 Hz', note: 'E2, MIDI 40.' },
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Learn the neck with root shapes',
          body: `You don't have to memorize 132 frets. Learn the notes on the **E and A strings** (frets 0–12), then use octave shapes to find the same note on the other strings. Every barre chord and scale box hangs off those two strings anyway.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: theory kills creativity',
          body: `Theory is a description of what already sounds good, not a set of rules. You already "know" a lot of it by feel. Naming it just lets you do it on purpose, communicate with other musicians, and get out of ruts faster.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'What note is at the 7th fret of the A string?', choices: ['D', 'E', 'F', 'F#'], answer: 1, explain: `A (0) → B (2) → C (3) → D (5) → E (7). It's also a perfect 5th above A, which is why the power-chord shape works.` },
            { q: 'Which pair of natural notes has only one fret between them?', choices: ['C–D', 'F–G', 'E–F', 'A–B'], answer: 2, explain: `E–F and B–C are half steps with no sharp/flat between them.` },
            { q: 'How many semitones is a perfect 5th?', choices: ['5', '7', '4', '12'], answer: 1, explain: `7 semitones = 7 frets. On guitar: the next string up, two frets higher.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Five-minute fretboard drill',
          body: `With your guitar and a timer: say the note names out loud as you play every natural note on the low E string from fret 0 to 12, then the A string. Then pick a random note (say "G") and find it on all six strings in under 10 seconds. Do this daily for a week and the neck stops being a mystery.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm11-scales-modes',
      title: 'Scales & modes: your mood palette',
      summary: 'Major, minor, pentatonic, blues and the modes, explained by how they feel.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Build the major and natural minor scales from formulas',
        'Use pentatonic and blues scales and know where they come from',
        'Choose a mode for a mood',
      ],
      steps: [
        {
          type: 'text',
          title: 'The major scale: W W H W W W H',
          body: `A [[scale]] is a set of notes picked from the 12. The major scale is built with this step pattern from the root:

**Whole · Whole · Half · Whole · Whole · Whole · Half**

From C: C D E F G A B C (no sharps). From G: G A B C D E **F#** G. On one string that's frets 0-2-4-5-7-9-11-12.

Every other scale is described as changes to the major scale. **Natural minor** = 1 2 **b3** 4 5 **b6** **b7** (W H W W H W W). A minor has the same notes as C major, just starting on A: it's C major's [[relative minor]].`,
        },
        {
          type: 'widget',
          widget: 'music-fretboard',
          props: { view: 'scale', root: 'A', scale: 'minor pentatonic', tuning: 'standard' },
          title: 'Pentatonic: your home base',
          caption: `A minor pentatonic, the "box" at fret 5 you probably already know. Switch to blues to add the b5, then to natural minor to see the two extra notes (2 and b6) the pentatonic leaves out. Switch to major pentatonic: same shape, moved down 3 frets, for C major.`,
        },
        {
          type: 'table',
          title: 'Scale formulas',
          headers: ['Scale', 'Formula', 'In A', 'Feel'],
          rows: [
            ['Major (Ionian)', '1 2 3 4 5 6 7', 'A B C# D E F# G#', 'Bright, resolved'],
            ['Natural minor (Aeolian)', '1 2 b3 4 5 b6 b7', 'A B C D E F G', 'Sad, epic'],
            ['[[pentatonic|Minor pentatonic]]', '1 b3 4 5 b7', 'A C D E G', 'Rock, blues: no wrong notes'],
            ['Major pentatonic', '1 2 3 5 6', 'A B C# E F#', 'Country, sweet, open'],
            ['[[blues scale|Blues]]', '1 b3 4 b5 5 b7', 'A C D Eb E G', 'Gritty, the "blue note"'],
            ['Harmonic minor', '1 2 b3 4 5 b6 7', 'A B C D E F G#', 'Neoclassical, exotic, dark drama'],
          ],
        },
        {
          type: 'table',
          title: 'Modes as a mood palette',
          headers: ['Mode', 'Change vs major / minor', 'Mood', 'Try it over'],
          rows: [
            ['Lydian', 'Major with #4', 'Dreamy, floating, film-score wonder', 'I–II (e.g. D–E)'],
            ['Ionian (major)', '—', 'Happy, settled', 'I–IV–V'],
            ['Mixolydian', 'Major with b7', 'Bluesy major, classic rock, jam band', 'I–bVII–IV (e.g. A–G–D)'],
            ['Dorian', 'Minor with natural 6', 'Cool, soulful minor, funk', 'i–IV (e.g. Am–D)'],
            ['Aeolian (natural minor)', '—', 'Sad, epic', 'i–VI–VII'],
            ['Phrygian', 'Minor with b2', 'Dark, Spanish, metal', 'i–bII (e.g. Em–F)'],
            ['Locrian', 'Minor with b2 and b5', 'Unstable, rarely used as a home key', 'Metal riffs, tension'],
          ],
          caption: `Ordered brightest to darkest. Each [[mode]] is the major scale started on a different degree, but think of it as "a familiar scale with one or two notes changed".`,
        },
        {
          type: 'widget',
          widget: 'music-backing-track',
          props: { root: 'A', mode: 'dorian', preset: 'dorian', bpm: 92, style: 'funk' },
          title: 'Jam over it',
          caption: `Change the mode and preset, hit play, and solo with the scale shown. Try A minor pentatonic over the Dorian vamp, then add the F# (the Dorian 6th) and hear the color change.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: modes are about the chords underneath',
          body: `Playing the A minor scale starting on D does not make it "D Dorian" if the band is still playing in A minor. Mode is defined by the **tonal center** (the chord that feels like home). Want Dorian? Vamp a minor chord with a major IV (Am–D). Want Mixolydian? Vamp a major chord with a bVII (A–G).`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Harmonic minor and the major V',
          body: `In natural minor, the v chord is minor (Em in A minor), which feels weak. Raise the 7th (G → G#) and you get **harmonic minor**, whose V is **E major**, a powerful pull home. That raised 7th is the exotic sound in neoclassical metal shred.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Using W W H W W W H from G, which note is sharp?', choices: ['C#', 'F#', 'G#', 'D#'], answer: 1, explain: `G A B C D E F# G. The 7th step needs a whole step from E, so F becomes F#.` },
            { q: 'Which mode is "major with a b7"?', choices: ['Dorian', 'Lydian', 'Mixolydian', 'Phrygian'], answer: 2, explain: `Mixolydian: the bluesy major sound of classic rock.` },
            { q: 'What does the blues scale add to the minor pentatonic?', choices: ['The 2nd', 'The b5', 'The major 7th', 'The 6th'], answer: 1, explain: `1 b3 4 b5 5 b7. The b5 is the "blue note".` },
            { q: 'A minor and C major share the same notes. They are...', choices: ['Parallel keys', 'Relative keys', 'Enharmonic keys', 'Modes of harmonic minor'], answer: 1, explain: `Relative major/minor share key signatures. Parallel keys share a root (A major vs A minor).` },
          ],
        },
        {
          type: 'assignment',
          title: 'Mode moods on your phone',
          body: `Use the backing track above (or a drone app / YouTube drone in A). Improvise 1 minute each in A Mixolydian, A Dorian and A Phrygian. Record a voice memo and write one word for each mood. Then write a 4-bar riff in the mode you liked most.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm11-chords-voicings',
      title: 'Chords, voicings & inversions on guitar',
      summary: 'Triads, 7ths, sus, add9, power chords, and why your voicing choice matters in a mix.',
      minutes: 13,
      xp: 65,
      level: 'intermediate',
      objectives: [
        'Build triads and 7th chords from intervals',
        'Use sus, add9 and power chords on purpose',
        'Choose inversions and voicings that fit a mix',
      ],
      steps: [
        {
          type: 'text',
          title: 'Chords are stacked thirds',
          body: `A [[triad]] is a root plus a 3rd plus a 5th:

- **Major** = root + major 3rd (4 frets) + perfect 5th (7). C E G.
- **Minor** = root + **minor 3rd** (3) + perfect 5th. A C E.
- **Diminished** = root + minor 3rd + **b5** (6). B D F.
- **Augmented** = root + major 3rd + **#5** (8). C E G#.

Stack one more 3rd and you have a **7th chord**. The 3rd is the note that decides major vs minor, which is why a [[power chord]] (root + 5th, no 3rd) is "neither" and why it survives heavy distortion: fewer notes, fewer clashing distortion products.`,
        },
        {
          type: 'widget',
          widget: 'music-fretboard',
          props: { view: 'chord', root: 'C', chord: 'maj', tuning: 'standard' },
          title: 'Chord tones on the neck',
          caption: `See every C, E and G on the neck. Spot the open C and barre shapes inside the pattern. Then switch to maj7, m7, sus2, add9 and watch which single note moves.`,
        },
        {
          type: 'table',
          title: 'The chord vocabulary',
          headers: ['Chord', 'Formula', 'Example (C)', 'Vibe / use'],
          rows: [
            ['Major', '1 3 5', 'C E G', 'Happy, stable'],
            ['Minor (m)', '1 b3 5', 'C Eb G', 'Sad, serious'],
            ['Power (5)', '1 5 (8)', 'C G C', 'Rock/metal: survives distortion'],
            ['Dominant 7 (7)', '1 3 5 b7', 'C E G Bb', 'Bluesy, wants to resolve'],
            ['Major 7 (maj7)', '1 3 5 7', 'C E G B', 'Dreamy, jazzy, neo-soul'],
            ['Minor 7 (m7)', '1 b3 5 b7', 'C Eb G Bb', 'Smooth, mellow minor'],
            ['Half-dim (m7b5)', '1 b3 b5 b7', 'C Eb Gb Bb', 'The ii in minor keys'],
            ['sus2 / sus4', '1 2 5 / 1 4 5', 'C D G / C F G', 'Open, ambiguous, no 3rd'],
            ['add9', '1 3 5 9', 'C E G D', 'Shimmery major, indie and worship staple'],
            ['Diminished (dim)', '1 b3 b5', 'C Eb Gb', 'Tense passing chord'],
          ],
        },
        {
          type: 'text',
          title: 'Inversions and voicings',
          body: `An [[inversion]] puts a note other than the root in the bass. **C/E** (first inversion, 3rd in the bass) or **C/G** (second inversion). Inversions make bass lines walk smoothly: C – G/B – Am is a descending line using just one inversion.

A [[voicing]] is how you arrange the notes: open chords ring wide over two octaves, triads on the top three strings are tight and bright, barre chords are full and heavy.

**The producer angle:** in a full mix, a thick 6-string barre chord fights the bass, the keys and the vocal. Small voicings (triads on strings 1–3, or 2–4) leave room. Many great records use a big open voicing on one guitar and a small high triad on the second.`,
        },
        {
          type: 'compare',
          title: 'Two guitars, one chord',
          left: {
            title: 'Both play full barre chords',
            body: `Same notes, same register, stacked in the 200 Hz–2 kHz zone. Loud but blurry. The bass and vocal have to fight for space.`,
          },
          right: {
            title: 'Gtr 1 open chord, Gtr 2 capo 7 or high triads',
            body: `Different registers and voicings, so the two parts interlock. Sounds wider and bigger *without* being louder.`,
          },
        },
        {
          type: 'widget',
          widget: 'music-fretboard',
          props: { view: 'arpeggio', root: 'A', chord: 'm7', tuning: 'standard' },
          title: 'Arpeggios: chords played one note at a time',
          caption: `An [[arpeggio]] uses only chord tones, so it outlines the harmony in a solo. Target the 3rd of each chord on the change and your solos instantly sound "inside" the progression.`,
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Alternate tunings change voicings for free',
          body: `Open G (D G D G B D) gives you ringing slide-friendly chords; DADGAD gives droning sus sounds; Drop D gives one-finger power chords on the low strings. Try them on the fretboard widget and see how the chord tones rearrange.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Which note makes a chord major or minor?', choices: ['Root', '3rd', '5th', '7th'], answer: 1, explain: `Major 3rd (4 semitones) = major, minor 3rd (3) = minor. The 5th is the same in both.` },
            { q: 'Why do power chords sound cleaner than full chords with heavy distortion?', choices: ['They are louder', 'Root and 5th have a simple ratio, so distortion adds fewer dissonant intermodulation tones', 'They use thinner strings', 'They have no root'], answer: 1, explain: `Distortion creates sum and difference tones. A 3:2 fifth makes harmonically related ones; a major 3rd (≈5:4) adds muddier clashing products.` },
            { q: 'What is C/E?', choices: ['C chord with E in the bass', 'C and E power chords', 'C minor', 'E chord with C melody'], answer: 0, explain: `Slash chords name the chord, then the bass note. C/E is a first-inversion C major.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Voicing swap',
          body: `Take any 4-chord progression you play. Record it on your phone with open/barre chords. Then play the same chords as **triads on the top 3 strings** (or with a capo at 5 or 7, using different shapes). Layer both recordings in BandLab or GarageBand, pan them apart, and listen. That's the arranger's version of "make it bigger".`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm11-keys-harmony',
      title: 'Keys, Roman numerals & the circle of fifths',
      summary: `Learn one key's chords and you know every key. Plus capo tricks for the singer.`,
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Build the seven diatonic chords of any major key',
        'Read and use Roman numeral analysis',
        'Use the circle of fifths, relative keys and capo to change keys',
      ],
      steps: [
        {
          type: 'text',
          title: 'Every major key has the same seven chord qualities',
          body: `Build a triad on each note of the major scale, using only notes from the scale, and you always get the same pattern:

**I · ii · iii · IV · V · vi · vii°**
major · minor · minor · major · major · minor · diminished

In C: **C · Dm · Em · F · G · Am · B°**. In G: **G · Am · Bm · C · D · Em · F#°**.

That's [[roman numerals|Roman numeral]] thinking: **"I–V–vi–IV"** describes a progression in every key at once. Upper case = major, lower case = minor, ° = diminished. Once you think in numbers, transposing for a singer is trivial.`,
        },
        {
          type: 'widget',
          widget: 'music-chord-wheel',
          props: { root: 'C' },
          title: 'The Chord Wheel',
          caption: `Click a key on the [[circle of fifths]] to see its [[diatonic]] chords, Roman numerals, relative minor and key signature. Click chords to hear them strummed. Notice the I, IV and V are always the key and its two neighbors on the wheel.`,
        },
        {
          type: 'table',
          title: 'Diatonic chords in guitar-friendly keys',
          headers: ['Key', 'I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
          rows: [
            ['C', 'C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°'],
            ['G', 'G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#°'],
            ['D', 'D', 'Em', 'F#m', 'G', 'A', 'Bm', 'C#°'],
            ['A', 'A', 'Bm', 'C#m', 'D', 'E', 'F#m', 'G#°'],
            ['E', 'E', 'F#m', 'G#m', 'A', 'B', 'C#m', 'D#°'],
          ],
          caption: `G, D, A, E and C are guitar keys because their I, IV and V are open chords (or close to it).`,
        },
        {
          type: 'keyNumbers',
          title: 'Circle of fifths facts',
          items: [
            { label: 'Clockwise', value: '+1 ♯', note: 'C → G → D → A → E → B → F#. Each step up a 5th adds a sharp.' },
            { label: 'Counter-clockwise', value: '+1 ♭', note: 'C → F → Bb → Eb → Ab → Db. Each step adds a flat.' },
            { label: 'Relative minor', value: 'vi', note: '3 semitones below the major root. C ↔ Am, G ↔ Em.' },
            { label: 'Neighbors', value: '6 of 7', note: 'Adjacent keys share 6 of 7 notes: smoothest key changes.' },
            { label: 'Order of sharps', value: 'F C G D A E B', note: '"Father Charles Goes Down And Ends Battle".' },
            { label: 'Total keys', value: '12 × 2', note: '12 major + 12 relative minor keys.' },
          ],
        },
        {
          type: 'text',
          title: 'Capo & finding the singer’s key',
          body: `A [[capo]] [[transpose|transposes]] everything up one semitone per fret while you keep the same shapes. G shapes with capo 2 = A major. Shapes in your hand: **I–V–vi–IV**. Sounding key: whatever the capo says.

**Finding a singer's best key:**
1. Find the song's **highest and lowest sung note**. Most untrained voices are comfortable across about an octave and a half.
2. Sing the chorus peak line. Straining? Drop the key 1–2 semitones (capo down, or a different shape). Mumbly and weak in the verse? Raise it.
3. The best key often puts the chorus peak **just below** the top of the singer's comfortable range: it should feel exciting, not painful.
4. Write the Roman numerals once, then the chords for any key fall out of the table.

In a DAW, MIDI parts transpose losslessly (select all → move up/down). Audio guitar needs re-recording or pitch shifting (fine for ±2 semitones, noticeable beyond).`,
        },
        {
          type: 'table',
          title: 'Capo cheat sheet (sounding key)',
          headers: ['Shapes in', 'Capo 1', 'Capo 2', 'Capo 3', 'Capo 4', 'Capo 5', 'Capo 7'],
          rows: [
            ['G', 'Ab', 'A', 'Bb', 'B', 'C', 'D'],
            ['C', 'Db', 'D', 'Eb', 'E', 'F', 'G'],
            ['D', 'Eb', 'E', 'F', 'F#', 'G', 'A'],
            ['E', 'F', 'F#', 'G', 'Ab', 'A', 'B'],
            ['A', 'Bb', 'B', 'C', 'Db', 'D', 'E'],
          ],
        },
        {
          type: 'daw',
          title: 'Transpose MIDI in your DAW',
          steps: {
            bandlab: ['Open the MIDI region in the editor, select all notes and drag them up/down; or use the region/track **pitch/transpose** setting if shown.'],
            reaper: ['In the MIDI editor, select all (**Ctrl+A**) and drag the notes up or down (or search "transpose" in the **Actions** list).', 'For audio items, open **Item Properties** (F2) and set **Pitch adjust** in semitones.'],
            garageband: ['Select a region and change **Transpose** in the Region inspector (Mac); MIDI transposes perfectly, audio uses pitch shifting.'],
            ableton: ['Open the clip, select all notes (Ctrl/Cmd+A) and press **Up/Down** (Shift+Up/Down = octave). For audio clips, use the **Transpose** knob in Clip View.'],
            fl: ['In the Piano roll, **Ctrl+A**, then **Up/Down** arrows (Ctrl+Up/Down = octave).'],
            logic: ['Select notes and use **Option+Up/Down**, or set the region **Transpose** parameter in the Region inspector.'],
            studiopro: ['Open the part, select all notes and drag them up or down, or use the transpose option in the editor/event Inspector.'],
            cubase: ['**MIDI > Transpose Setup...** for interval and scale-correct transposing, or drag notes.'],
          },
        },
        {
          type: 'callout',
          tone: 'myth',
          title: `Myth: "This key just sounds sadder"`,
          body: `In equal temperament every key has identical interval ratios, so E major isn't inherently happier than F major. What does change: **open strings** (E and A keys ring), **the singer's register** (higher = more intense), and the **instrument's resonances**. Choose keys for the voice and the instrument, not for mythical moods.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'What are the I, IV and V chords in D major?', choices: ['D, G, A', 'D, F#, A', 'D, Em, A', 'D, G, Bm'], answer: 0, explain: `D E F# G A B C#: I = D, IV = G, V = A.` },
            { q: 'What is the relative minor of G major?', choices: ['Gm', 'Am', 'Em', 'Bm'], answer: 2, explain: `The vi chord of G is Em, three semitones below G.` },
            { q: 'You play G-shape chords with capo 3. What key does it sound in?', choices: ['A', 'Bb', 'B', 'C'], answer: 1, explain: `G + 3 semitones = Bb (G → Ab → A → Bb).` },
            { q: 'In any major key, which chord is diminished?', choices: ['ii', 'iii', 'vi', 'vii°'], answer: 3, explain: `The triad on the 7th degree is diminished: B° in C major.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Move a song to fit a voice',
          body: `Pick a song you play. Write its chords as Roman numerals. Sing (or ask a friend to sing) the chorus. Try it in three keys using a capo (e.g. capo 0, 2, 4) and record each on your phone. Choose the one where the high note sounds exciting but not strained, and write the final chord chart in that key.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm11-progressions',
      title: 'Progressions everyone uses (and why they work)',
      summary: 'The I–V–vi–IV family, minor epics, the 12-bar blues, borrowed chords and secondary dominants.',
      minutes: 15,
      xp: 75,
      level: 'intermediate',
      objectives: [
        'Play and recognize the most common progressions',
        'Use cadences to create tension and release',
        'Add borrowed chords and secondary dominants for color',
      ],
      steps: [
        {
          type: 'text',
          title: 'Why some progressions are everywhere',
          body: `Progressions aren't copyrightable, and a few are used in thousands of hits because they balance **home (I)**, **away (IV)**, **tension (V)** and **emotion (vi)**. The magic is not the chords, it's the melody, rhythm, sound and lyric you put on top. Knowing the families means you can write faster and hear what other songs are doing.`,
        },
        {
          type: 'table',
          title: 'The progressions to know',
          headers: ['Name', 'Numerals', 'In G (or E minor)', 'Character'],
          rows: [
            ['"Axis" / pop', 'I–V–vi–IV', 'G–D–Em–C', 'Uplifting, anthemic: the most-used pop loop'],
            ['"Sensitive" / emo pop', 'vi–IV–I–V', 'Em–C–G–D', 'Same chords starting on vi: wistful, yearning'],
            ['Rock & roll', 'I–IV–V', 'G–C–D', 'Simple, strong, three-chord rock and folk'],
            ['Jazz turnaround', 'ii–V–I', 'Am7–D7–Gmaj7', 'The core cadence of jazz; smooth voice leading'],
            ['Doo-wop / 50s', 'I–vi–IV–V', 'G–Em–C–D', 'Nostalgic, sweet'],
            ['Minor epic', 'i–VI–III–VII', 'Em–C–G–D', 'Cinematic, powerful minor (same chords as Axis, new home!)'],
            ['Andalusian cadence', 'i–VII–VI–V', 'Em–D–C–B', 'Flamenco, surf, dramatic descent (V is major via harmonic minor)'],
            ['12-bar blues', 'I–I–I–I / IV–IV–I–I / V–IV–I–V', 'G7 ×4, C7 ×2, G7 ×2, D7 C7 G7 D7', 'The root of rock, blues, early rock and roll'],
            ['Mixolydian rock', 'I–bVII–IV–I', 'G–F–C–G', 'Borrowed bVII: big classic-rock swagger'],
          ],
          caption: `Same four chords, different starting point, totally different feeling. That's the power of where "home" is.`,
        },
        {
          type: 'widget',
          widget: 'music-progression-builder',
          props: { root: 'G', preset: 'axis', bpm: 100, style: 'strum' },
          title: 'Progression Builder',
          caption: `Drag Roman numeral blocks into the slots, pick a key, tempo and style, and hear chords + bass + drums. The guitar chord names and shapes update for any key. Load the presets, then export the .mid to your DAW.`,
        },
        {
          type: 'text',
          title: 'Tension and release: cadences',
          body: `A [[cadence]] is how a phrase ends:

- **V → I (authentic):** the full stop. The leading tone (7th degree) pulls up to the root.
- **IV → I (plagal):** the soft "amen" ending.
- **ending on V (half cadence):** a question mark. Great at the end of a pre-chorus.
- **V → vi (deceptive):** you expect home, get a minor surprise. Great for keeping a chorus going.`,
        },
        {
          type: 'text',
          title: 'Color: borrowed chords & secondary dominants',
          body: `**[[borrowed chord|Borrowed chords]]** come from the parallel minor key. In G major, borrowing from G minor gives you **bVII (F)**, **iv (Cm)**, **bVI (Eb)**. The **iv** in a major key (C → Cm before G) is the instant tear-jerker; **bVII** is the rock swagger.

**[[secondary dominant|Secondary dominants]]** temporarily treat another chord as "home" and play *its* V7 first. In C: **A7 → Dm** (V/ii), **E7 → Am** (V/vi), **D7 → G** (V/V). The out-of-key note (C# in A7) creates a strong pull into the target chord.`,
        },
        {
          type: 'widget',
          widget: 'music-progression-builder',
          props: { root: 'C', preset: 'borrowed', bpm: 84, style: 'pad' },
          title: 'Hear the borrowed iv',
          caption: `Listen for the moment the IV turns minor. Then load "secondary" and hear the dominant chords pull into their targets.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: `Forum wisdom: "Every song uses the same 4 chords" is half true`,
          body: `Yes, the I–V–vi–IV family is everywhere. No, that doesn't make songs interchangeable. Producers and writers make the same chords sound new by changing **rhythm** (where chords change), **voicing**, **bass note** (try I–V/vii–vi–IV), **tempo** and, mostly, **melody**. Don't avoid common progressions; own them.`,
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Guitarist hack: the minor-epic and Axis are the same chords',
          body: `G–D–Em–C (I–V–vi–IV in G) and Em–C–G–D (i–VI–III–VII in E minor) use identical chords. Which one sounds like "home" depends on where you start, end and put the bass. Try ending your chorus on Em instead of G and feel the song go dark.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'What is vi–IV–I–V in A major?', choices: ['F#m–D–A–E', 'A–E–F#m–D', 'Bm–E–A–D', 'F#m–E–D–A'], answer: 0, explain: `A major: I A, IV D, V E, vi F#m.` },
            { q: 'In C major, which chord is the secondary dominant V/V?', choices: ['G7', 'D7', 'A7', 'E7'], answer: 1, explain: `V of C is G; the V of G is D. D7 → G pulls strongly.` },
            { q: 'Which ending feels like a question that needs an answer?', choices: ['V → I', 'IV → I', 'Ending on V', 'I → I'], answer: 2, explain: `A half cadence ends on V, leaving tension. Perfect at the end of a pre-chorus.` },
            { q: 'The Andalusian cadence in A minor is...', choices: ['Am–G–F–E', 'Am–F–C–G', 'Am–Dm–E–Am', 'A–D–E–A'], answer: 0, explain: `i–VII–VI–V: a stepwise descent. E major (not minor) comes from harmonic minor.` },
          ],
        },
        {
          type: 'assignment',
          title: 'One progression, three songs',
          body: `Pick I–V–vi–IV in a key you like. Write three 4-bar ideas over it: **1)** slow ballad with whole-note chords, **2)** palm-muted 8ths at 160 BPM, **3)** syncopated funk strums. Record each on your phone. Then swap one chord for a borrowed chord (bVII or iv) and note how the mood changes.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm11-rhythm-structure-songwriting',
      title: 'Rhythm, structure & songwriting craft',
      summary: 'Tempo by genre, song forms that work, hooks, prosody and writing tricks pros use.',
      minutes: 15,
      xp: 75,
      level: 'intermediate',
      objectives: [
        'Choose a tempo and feel for a genre',
        'Lay out sections with a clear structure',
        'Use hooks, prosody, title-first writing, object writing and rhyme types',
      ],
      steps: [
        {
          type: 'text',
          title: 'Rhythm basics for writers',
          body: `- **[[time signature|Time signature]]:** 4/4 dominates pop and rock. 3/4 waltzes. 6/8 and 12/8 feel in 2 or 4 with triplet subdivisions (slow blues, many ballads).
- **Subdivision:** quarters, 8ths, 16ths, triplets. A strumming pattern is just a subdivision with some hits left out.
- **[[syncopation|Syncopation]]:** accenting the "ands". Pushing a chord change an 8th early ("anticipation") makes a chorus hit harder.
- **[[swing|Swing]] & [[shuffle]]:** long-short pairs. Blues shuffle = triplet swing.
- **Polyrhythm:** two pulses at once (3 against 2). Shows up in Afrobeat, prog, math rock.`,
        },
        {
          type: 'table',
          title: 'Tempo ranges by genre',
          headers: ['Genre', 'Typical BPM', 'Notes'],
          rows: [
            ['Ballad', '60–80', 'Often 6/8 or 12/8'],
            ['Hip-hop / boom bap', '80–100', 'Swung 16ths'],
            ['Reggaeton', '88–100', 'Dembow rhythm'],
            ['Pop', '100–128', 'Sweet spot ~ 110–120'],
            ['Rock', '100–140', 'Classic rock often 110–130'],
            ['House', '120–128', 'Four on the floor'],
            ['Techno', '125–140', ''],
            ['Trap', '130–150', 'Felt in half-time (65–75)'],
            ['Punk', '160–200+', ''],
            ['Drum and bass', '170–175', ''],
            ['Metal', '90–220+', 'Wide: doom is slow, thrash is fast'],
          ],
        },
        {
          type: 'widget',
          widget: 'music-step-sequencer',
          props: { preset: 'halftime', bpm: 140 },
          title: 'Same tempo, different feel',
          caption: `This is 140 BPM in half-time. Now load the punk preset at the same BPM. The tempo didn't change, the feel did. Pick tempos by how the groove should *feel*.`,
        },
        {
          type: 'table',
          title: 'Song sections and their jobs',
          headers: ['Section', 'Typical length', 'Job'],
          rows: [
            ['Intro', '4–8 bars', 'Set the vibe fast. Streaming listeners skip in seconds.'],
            ['Verse', '8–16 bars', 'Tell the story; lower energy; details and images.'],
            ['[[pre-chorus|Pre-chorus]]', '4–8 bars', 'Build tension; often ends on V or a stop.'],
            ['Chorus', '8 bars', 'The [[hook]] and title; highest melody; biggest energy.'],
            ['Post-chorus', '4–8 bars', 'A chant/riff hook after the chorus (common in modern pop).'],
            ['Bridge', '4–8 bars', 'Contrast: new chords, new perspective, a break before the last chorus.'],
            ['Outro', '4–8 bars', 'Land the plane or fade.'],
          ],
          caption: `Classic form: Verse–Chorus–Verse–Chorus–Bridge–Chorus (ABABCB). Sections are almost always 4, 8 or 16 bars.`,
        },
        {
          type: 'steps',
          title: 'Songwriting craft: tools that actually work',
          items: [
            { title: 'Title first', body: `Start with a strong title (a phrase people say, with a twist). Make it the chorus's first or last line. Every verse then sets up the title from a new angle.` },
            { title: 'Object writing', body: `Pat Pattison's Berklee exercise: pick an object, write for 10 minutes using all senses (sight, sound, smell, taste, touch, body, motion). Do it daily. Your verses get concrete images instead of clichés. "Show, don't tell."` },
            { title: 'Prosody', body: `[[prosody|Prosody]] = music matching meaning. Put stressed syllables on strong beats ("to-NIGHT", not "TO-night"). Unstable lyric moments → unresolved chords or odd phrase lengths; resolved moments → land on I.` },
            { title: 'Contrast', body: `Verse low and wordy, chorus high and simple. Change rhythm, register, chord speed or lyric density between sections.` },
            { title: 'Hooks everywhere', body: `Melodic hook, lyric hook, guitar riff hook, rhythm hook. Repetition makes a hook; the chorus should repeat its title 2–4 times.` },
            { title: 'Finish, then fix', body: `Write a bad complete song before a perfect verse. You can rewrite a finished song; you can't release half of one.` },
          ],
        },
        {
          type: 'table',
          title: 'Rhyme types (from strongest to loosest)',
          headers: ['Type', 'Example', 'Effect'],
          rows: [
            ['Perfect', 'night / light', 'Strong closure; can feel predictable'],
            ['Family', 'night / ride / life', 'Similar vowel, related consonants: natural, less cliché'],
            ['Additive / subtractive', 'see / seed, cold / coal', 'One consonant added or removed'],
            ['Assonance', 'night / time', 'Same vowel only: modern, conversational'],
            ['Consonance', 'night / note', 'Same consonants, different vowel: unstable, tense'],
          ],
          caption: `Pattison's point: looser rhymes give you more word choices and more honest lines. Use perfect rhymes where you want things to feel resolved.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: real songwriters wait for inspiration',
          body: `Working writers schedule sessions. Co-writing rooms in Nashville and LA often finish a song in a single 3-hour session. Inspiration shows up more when you're already working: daily object writing and a "voice memo idea folder" beat waiting.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'A trap beat at 140 BPM usually feels like...', choices: ['280 BPM', '140 BPM double-time', '70 BPM half-time', '100 BPM'], answer: 2, explain: `Trap puts the snare on beat 3, so it's felt at half tempo while the hats run fast.` },
            { q: 'Good prosody means...', choices: ['Rhyming every line', 'Music that matches the meaning and natural stress of words', 'Using big words', 'Always ending on I'], answer: 1, explain: `Stresses on strong beats, emotional moments matched by harmony and melody.` },
            { q: '"Night" and "time" are an example of...', choices: ['Perfect rhyme', 'Assonance', 'Consonance', 'No rhyme'], answer: 1, explain: `Same vowel sound, different consonants: assonance.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Write a song skeleton in 30 minutes',
          body: `1) 10 minutes of object writing about something on your desk. 2) Pick a title from a phrase in that writing. 3) Choose a progression from the last lesson and a tempo from the table. 4) Map it: Intro 4 / Verse 8 / Pre 4 / Chorus 8 / Verse 8 / Pre 4 / Chorus 8 / Bridge 8 / Chorus 8. 5) Voice-memo a chorus melody that starts or ends on the title. Done: you have a song plan for the arrangement module.`,
        },
      ],
    },
  ],
};

export default mod;
