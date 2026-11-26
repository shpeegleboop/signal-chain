import type { Module } from '../types';

const mod: Module = {
  id: 'm04',
  code: 'M4',
  title: 'Room Acoustics & Monitoring',
  tagline: 'Why your room lies to you, and how to fix it cheaply.',
  room: 'gear',
  color: '#22d3ee',
  icon: '🏠',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm04-why-small-rooms-lie',
      title: 'Why Small Rooms Lie',
      summary: 'Room modes, reflections, comb filtering and flutter: the four ways your bedroom edits your sound before you ever touch EQ.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Calculate axial room modes with f = c / 2L',
        'Explain how early reflections cause comb filtering',
        'Recognize flutter echo and long decay in small rooms',
        'Understand why moving your head 30 cm can change the bass by 10+ dB',
      ],
      steps: [
        {
          type: 'text',
          title: 'Your room is the last plugin in the chain',
          body: `Every sound you hear from speakers is a mix of the **direct sound** and the **room's answer** to it. In a concert hall that answer is slow, dense and flattering. In a 3 × 4 m bedroom it's fast, lumpy and lying to you.

The problem isn't "bad sound" in general. It's that the room adds **specific, predictable errors**: some bass notes boom, others vanish, the stereo image smears, and handclaps ring. If you mix through those errors, you EQ the room instead of the song, and your mix falls apart in the car.

There are four main liars: [[room mode|room modes]], [[early reflections]], [[comb filtering]] and [[flutter echo]].`,
        },
        {
          type: 'text',
          title: 'Liar #1: room modes (the bass monster)',
          body: `When a sound wave's half-wavelength fits exactly between two parallel walls, it bounces back and forth and reinforces itself: a [[standing wave]]. The room "rings" at that [[frequency]] and its multiples.

The axial mode formula is simple:

**f = c / (2 × L)**, where c ≈ **343 m/s** (speed of sound at 20 °C) and L is the wall-to-wall distance in meters.

A 4 m long room: 343 / 8 ≈ **43 Hz**, then 86, 129, 172 Hz… A 3.2 m width: ≈ **54 Hz**, 107, 161 Hz. A 2.5 m ceiling: ≈ **69 Hz**, 137 Hz. Where modes stack up you get **peaks** (boom). Between them, and wherever you sit in a pressure "null", you get **dips** that can be 15–20 dB deep.`,
        },
        {
          type: 'widget',
          widget: 'studio-room-sim',
          props: { length: 4, width: 3.2 },
          title: 'Room Simulator: see the lies',
          caption: 'Change the room size and watch the axial modes move on the bass response graph. Drag the chair along the room: notice how some notes boom and others disappear depending on where you sit. Then look at the reflection rays from each speaker.',
        },
        {
          type: 'keyNumbers',
          title: 'Room math worth memorizing',
          items: [
            { label: 'Speed of sound', value: '343 m/s', note: 'At ~20 °C. About 1,125 ft/s. Roughly 1 foot per millisecond.' },
            { label: 'Axial mode', value: 'f = c / 2L', note: '4 m → 43 Hz. 3 m → 57 Hz. 2.5 m → 69 Hz. Then whole-number multiples.' },
            { label: 'Schroeder-ish zone', value: '< 200–300 Hz', note: 'In small rooms, below here the bass behaves as modes (peaks/nulls), not as smooth reverb.' },
            { label: 'Null depth', value: '−15 to −20 dB', note: 'A note can almost vanish at the listening position. EQ boosts cannot fill a null.' },
            { label: 'Comb notch spacing', value: '1 / delay', note: 'A 1 ms reflection delay → notches every 1 kHz (first at 500 Hz).' },
            { label: 'Ideal small-room decay', value: '~0.2–0.4 s', note: 'Typical target RT60 for a control room; untreated bedrooms often ring longer in some bands.' },
          ],
        },
        {
          type: 'text',
          title: 'Liar #2 and #3: early reflections and comb filtering',
          body: `Sound from your speaker reaches your ear directly, and then a few milliseconds later bounces off the side wall, the desk, the ceiling. Those [[early reflections]] arrive within ~20 ms, too fast for your brain to hear as an echo, so it **fuses them with the direct sound**.

When a signal is added to a slightly delayed copy of itself, certain frequencies cancel and others reinforce. Plotted on a spectrum it looks like the teeth of a comb: [[comb filtering]]. The result: a hollow, phasey tone and a **smeared stereo image** (the phantom center wobbles, the vocal isn't pinned in the middle).

The same thing happens when you **record**: a mic 30 cm from a vocalist who's 50 cm from a bare wall picks up the voice plus the wall's echo, and that comb filtering is baked into the take forever.`,
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Hear comb filtering in 10 seconds',
          body: `Hold your phone (playing pink noise or a vocal) at arm's length and slowly move it toward a wall, or record yourself talking into your phone while slowly walking it toward a desk. Listen back: you'll hear a "jet plane" swoosh as the notches sweep. That's comb filtering, and it's why you never record with the mic pointed at a close, hard surface.`,
        },
        {
          type: 'text',
          title: 'Liar #4: flutter echo and uneven decay',
          body: `Clap your hands in an empty room with bare parallel walls. Hear that metallic "zzzing"? That's [[flutter echo]]: sound ping-ponging between two parallel hard surfaces. It colors vocals and acoustic guitar with a ringing tail.

Small rooms also decay **unevenly**: the highs get soaked up by the bed and curtains, but the low mids and bass keep ringing. So the [[rt60]] (time for sound to drop by 60 dB) is short in the treble and long in the bass. That's exactly the imbalance cheap foam makes worse: it kills the highs and leaves the boom.`,
        },
        {
          type: 'table',
          title: 'The four liars at a glance',
          headers: ['Problem', 'Frequency range', 'What you hear', 'Main fix'],
          rows: [
            ['Room modes', '20–300 Hz', 'Some bass notes boom, others vanish; bass changes as you move', 'Thick bass traps in corners, smart seat position'],
            ['Early reflections', 'Mostly 500 Hz – 10 kHz', 'Blurry stereo image, unstable center', 'Absorbers at first reflection points'],
            ['Comb filtering', 'Whole spectrum (notches)', 'Hollow, phasey, "tunnel" tone', 'Kill strong reflections; avoid mics/ears near hard surfaces'],
            ['Flutter echo', 'Mid–high', 'Metallic ring after claps and consonants', 'Break up parallel walls: panels, bookshelves, diffusion'],
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "My room sounds fine, I just need better monitors"',
          body: `Forum wisdom, repeated thousands of times: **the room affects what you hear more than the speakers do**, especially below 300 Hz. A $1,500 pair of monitors in an untreated cube will lie about the bass just as much as a $300 pair. Treat first, upgrade speakers later.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your room is 3.43 m long. What is the first axial mode along its length?',
              choices: ['25 Hz', '343 Hz', '100 Hz', '50 Hz'],
              answer: 3,
              explain: 'f = c / 2L = 343 / (2 × 3.43) = 343 / 6.86 = 50 Hz. Then 100, 150, 200 Hz…',
            },
            {
              q: 'A bass note almost disappears at your mix chair. What is the WORST fix?',
              choices: ['Move the chair', 'Add bass traps', 'Boost that note 12 dB with EQ', 'Check on headphones'],
              answer: 2,
              explain: 'A null is a cancellation at that spot. Boosting just pumps more energy into the cancellation (and into the rest of the room) and wrecks the mix elsewhere. Move, trap, or check on headphones.',
            },
            {
              q: 'Why do early reflections cause comb filtering rather than an audible echo?',
              choices: ['They arrive too late', 'They arrive within ~20 ms and fuse with the direct sound', 'They are only bass', 'They are absorbed by air'],
              answer: 1,
              explain: 'Reflections arriving within roughly 20 ms fuse with the direct sound (the precedence effect). The delayed copy sums with the original, producing a comb of notches and peaks.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Map your own room (phone only)',
          body: `1. Measure your room's length, width and ceiling height (a phone measuring app is fine). Compute the first axial mode for each: 343 / (2 × L).
2. Plug those dimensions into the Room Simulator above. Which frequencies stack up close together? That's where your boom will be.
3. Clap loudly in the middle of the room and record it on your phone. Listen back: any flutter "zing"? Note which walls are parallel and bare.
4. Play a song with a steady bass line on your phone or a speaker and walk slowly around the room. Write down where the bass gets huge and where it thins out. You just found your modes by ear.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm04-treatment-priorities',
      title: 'Treatment Priorities: Bass Traps, Reflections & the Foam Myth',
      summary: 'Spend your treatment budget in the right order: corners, first reflections, then the rest. And why egg-crate foam is the #1 waste of money.',
      minutes: 13,
      xp: 65,
      level: 'beginner',
      objectives: [
        'Prioritize treatment: bass traps, first reflection points, ceiling, rear wall',
        'Find first reflection points with the mirror trick',
        'Know why thin foam fails below ~500 Hz',
        'Spec a DIY panel: thickness, density, air gap',
      ],
      steps: [
        {
          type: 'text',
          title: 'Absorption is about thickness',
          body: `Absorbers work by forcing air molecules to rub through fibers, turning sound energy into a tiny bit of heat. They work best where the air **velocity** is highest, which is about a quarter-wavelength from a wall.

A 100 Hz wave is 3.43 m long, so its quarter-wavelength is ~86 cm. A 2.5 cm (1") foam tile glued flat to the wall is nowhere near that. That's the whole reason thin treatment can't touch bass: **it's too thin and too close to the wall**.

Rule of thumb: **thicker + air gap = lower frequencies absorbed.** 10 cm of dense [[mineral wool]] with a 5–10 cm air gap behind it works meaningfully down to ~150–200 Hz. Corner traps 15–30 cm deep (or straddling a corner, which creates a big air gap) get you lower still.`,
        },
        {
          type: 'steps',
          title: 'The forum-consensus treatment order',
          items: [
            { title: '1. Bass traps in the corners', body: `Every room mode has a pressure maximum in the corners, so [[bass trap|bass traps]] there touch all modes at once. Floor-to-ceiling in the two front corners first (behind the speakers), then the rear corners. Wall-ceiling corners (soffits) are a bonus.` },
            { title: '2. First reflection points', body: `Side walls left and right of your mix seat, plus a "cloud" on the ceiling above the desk. These panels clean up the stereo image immediately. Find the spots with the [[mirror trick]].` },
            { title: '3. Rear wall', body: `In small rooms the back wall is close, so its reflection comes back fast and loud. Thick absorption (10 cm+) there, or diffusion if the room is deep enough (diffusers need distance, ~2–3 m, to work well).` },
            { title: '4. Front wall behind the speakers', body: `Absorption here reduces the speaker boundary interference (the "SBIR" dip) and tightens the low mids.` },
            { title: '5. Break up flutter', body: `Anything that stops two bare parallel walls from facing each other: a panel, a bookshelf, a rug on a hard floor.` },
          ],
        },
        {
          type: 'text',
          title: 'The mirror trick',
          body: `Sit in your mix position. Have a friend slide a mirror flat along the side wall at speaker height. **Wherever you can see a speaker's tweeter in the mirror, that's a [[first reflection point]].** Mark it with tape. Repeat for both speakers on both walls, and for the ceiling (a mirror on a long stick, or a phone camera placed flat, facing down... or up).

Each speaker creates one reflection point per surface, so you end up with two marks per side wall. A 60 × 120 cm panel usually covers both.

The Room Simulator does this with math: it "mirrors" each speaker through the wall (the image-source method) and draws a straight line from the image to your ears. Where that line crosses the wall is the reflection point.`,
        },
        {
          type: 'widget',
          widget: 'studio-room-sim',
          title: 'Play the mirror-trick game',
          caption: 'Drag absorption panels onto the glowing first-reflection points. Rays that hit a panel dim out. Try to kill all side-wall reflections with as few panels as possible, then move the chair to the 38% seat.',
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Egg-crate foam treats a room"',
          body: `The #1 forum myth. Thin (2.5–5 cm) [[acoustic foam]] tiles absorb **almost nothing below ~500 Hz**. Covering a room with them sucks out the highs, leaves all the boomy low mids and bass, and makes the room sound *darker and boomier* than before. Foam has a place (thick foam bass traps, broadband foam with air gaps), but a wall of 1" squares is decoration. Spend the same money on 4–6 DIY rockwool panels.`,
        },
        {
          type: 'table',
          title: 'Absorber materials compared',
          headers: ['Material', 'Typical spec', 'Works down to (approx.)', 'Notes'],
          rows: [
            ['Thin acoustic foam tiles', '2.5–5 cm', '~500 Hz–1 kHz', 'Cheap-looking flutter fix at best. Not bass treatment.'],
            ['Mineral wool / rockwool panel', '10 cm, ~40–60 kg/m³', '~150–250 Hz (more with air gap)', 'The DIY king. Wrap in breathable fabric. Wear a mask and gloves while building.'],
            ['Fiberglass board (703-type)', '5–10 cm, ~48 kg/m³', '~200 Hz at 10 cm', 'Classic studio material. Same safety notes.'],
            ['Corner superchunk / thick trap', '15–60 cm deep', '~60–100 Hz', 'Triangular stacks or thick panels straddling corners.'],
            ['Moving blankets / duvets', '1–3 cm', '~1 kHz+', 'Great for recording booths (kill mid/high reflections), not bass.'],
            ['Bookshelf with mixed books', 'Varied depths', 'Scatters mids/highs', 'Poor man\'s diffuser. Breaks up flutter.'],
          ],
          caption: 'Frequencies are rough guides; real performance depends on density, mounting and air gap.',
        },
        {
          type: 'steps',
          title: 'Build a DIY broadband panel (~$25–40 each)',
          items: [
            { title: 'Frame', body: 'A simple wooden frame from 1×4 lumber, sized to a standard rockwool batt (e.g. 60 × 120 cm). Leave the back open or use a thin slat.' },
            { title: 'Fill', body: '10 cm of mineral wool (e.g. Rockwool Safe\'n\'Sound / Rockboard 40–60 / Owens Corning 703 equivalents). Wear gloves, long sleeves and a dust mask.' },
            { title: 'Wrap', body: 'Breathable fabric: blow through it; if air passes easily, sound will too. Burlap or speaker grille cloth works. Staple to the back of the frame.' },
            { title: 'Mount with a gap', body: 'Hang it 5–10 cm off the wall on picture hooks or Z-clips. The air gap extends low-frequency absorption for free.' },
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: treat before you buy',
          body: `"Treat your room before buying expensive monitors" is one of the commandments for a reason. A starter pair of monitors plus 6 DIY panels beats premium monitors in a bare room every time. And if you can't treat (renting, shared room), **mix mostly on good headphones** and use speakers for checks.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You have budget for 4 panels. Where do they go first?',
              choices: ['Front corners (bass) and side-wall first reflection points', 'Evenly spaced across the back wall', 'Ceiling only', 'Behind your chair, on the floor'],
              answer: 0,
              explain: 'Corners catch every mode; first reflection points clean up imaging. That\'s the forum-consensus top two priorities.',
            },
            {
              q: 'Why does a 2.5 cm foam tile glued to a wall fail at 100 Hz?',
              choices: ['Foam reflects bass', 'It only works on ceilings', 'Bass passes through foam unchanged because it is too loud', 'It is far thinner than a quarter-wavelength (~86 cm) and sits where air velocity is near zero'],
              answer: 3,
              explain: 'Porous absorbers need to be in the high-velocity region, about λ/4 from the wall. At 100 Hz that\'s ~86 cm. Thick material plus an air gap gets closer.',
            },
            {
              q: 'In the mirror trick, what marks a first reflection point?',
              choices: ['Where you can see your own face', 'Where the wall is warmest', 'Where you see the speaker\'s tweeter from the mix seat', 'The midpoint of the wall'],
              answer: 2,
              explain: 'If you can see the tweeter in the mirror from your listening position, sound can travel that path to your ears. Treat that spot.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Plan your treatment (no purchases yet)',
          body: `1. Sit where you would mix (even if that's just your bed with a phone). Use a phone or hand mirror along the side walls and mark where you'd see speakers placed in front of you.
2. Count your corners: which are free floor-to-ceiling? Those are bass-trap candidates.
3. Price out 4 DIY panels at your local hardware store (frame wood, one pack of mineral wool, fabric). Compare that total with a box of foam tiles. Write both numbers down.
4. Bonus: look around for "free treatment" you already own: a bookshelf, a thick duvet, a sofa, a rug.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm04-recording-vs-mixing-space',
      title: 'Recording Space vs Mixing Space',
      summary: 'Recording wants a dead, quiet spot around the mic. Mixing wants a balanced, symmetrical room. Here\'s how to get both on zero budget.',
      minutes: 11,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Explain why recording and mixing need different acoustics',
        'Build a closet or duvet vocal booth',
        'Know why you treat behind the singer, not behind the mic',
        'Choose a quiet spot and kill noise sources',
      ],
      steps: [
        {
          type: 'compare',
          title: 'Two different jobs',
          left: {
            title: 'Recording space',
            body: `Goal: capture the **source**, not the room. You want the area **around the mic and behind the performer** to be dry and quiet.

- Dead is good (you can add reverb later, you can never remove it)
- Asymmetry doesn't matter
- Noise matters a lot: fridge, fans, traffic, computer
- A closet full of clothes is a world-class vocal booth`,
          },
          right: {
            title: 'Mixing space',
            body: `Goal: hear the **speakers** accurately. You want a **symmetrical**, balanced room around your listening position.

- Not dead: an anechoic mix room feels unnatural and fatiguing
- Left/right symmetry is critical for a stable stereo image
- Bass control is the big job
- Headphones can replace it entirely if the room is hopeless`,
          },
        },
        {
          type: 'text',
          title: 'Treat behind the singer',
          body: `A [[polar pattern|cardioid]] mic is most sensitive at the front and rejects sound from behind. When you sing into it, the front of the mic faces **you**, and also everything behind you: the bare wall 60 cm back, bouncing your own voice right back into the mic's most sensitive side.

That's why **forum consensus** says a [[reflection filter]] (the half-moon shell behind the mic) gives a modest improvement at best, while hanging a duvet or a thick panel **behind the singer** makes a big, obvious difference. The mic's dead side is already facing the reflection filter's direction.`,
        },
        {
          type: 'widget',
          widget: 'studio-polar',
          props: { pattern: 'cardioid' },
          title: 'Why the wall behind you matters',
          caption: 'Put the singer in front of the mic, then imagine the noise source as the reflection off the wall behind the singer. It lands right in the front lobe. Now move the noise behind the mic: that\'s what a reflection filter blocks, and the cardioid was already rejecting it.',
        },
        {
          type: 'steps',
          title: 'Three zero-budget booths',
          items: [
            { title: 'The clothes closet', body: 'Open a closet packed with hanging clothes and sing *into* it, with the mic between you and the clothes, or stand inside with clothes around you. Hundreds of layers of fabric = a superb mid/high absorber. Many released vocals were cut exactly this way.' },
            { title: 'The duvet fort', body: 'Two mic stands (or a broom across two chairs, or a clothes rack) with a thick duvet or moving blankets hung **behind you** and to the sides. Moving blankets are ~$10–20 each and fold away.' },
            { title: 'The corner trick (reversed)', body: 'If you must sing in an open room, face the **room** (open space), with your back toward a bed, sofa or soft furnishings, so the reflections reaching the mic\'s front come from soft, far-away surfaces.' },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Never sing facing a close bare wall',
          body: `With the mic between you and a wall 30–50 cm away, the wall reflects your voice straight back into the mic with a ~2–3 ms delay, a textbook recipe for [[comb filtering]]. Turn around, or hang a duvet on that wall.`,
        },
        {
          type: 'checklist',
          title: 'Noise hunt before every session',
          items: [
            'Fridge, AC, dehumidifier or fans off (and a note on the fridge so you remember to turn it back on!)',
            'Phone in airplane mode / Do Not Disturb (stops beeps and GSM buzz in nearby gear)',
            'Windows closed, heating ticking noises checked',
            'Computer (later) as far from the mic as cables allow, behind the mic\'s dead side',
            'Clock ticking, pets, squeaky chair: remove or replace',
            'Record 10 seconds of "silence" and listen back on headphones at high volume',
          ],
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Closet vocals on hit records',
          body: `Plenty of famous home recordings were tracked in bedrooms and closets. Billie Eilish and FINNEAS cut much of *When We All Fall Asleep, Where Do We Go?* in FINNEAS's small bedroom studio. The lesson isn't "gear doesn't matter", it's that **a dry, quiet, close-miked vocal** in a small space is perfectly releasable.`,
        },
        {
          type: 'text',
          title: 'Guitar specifics',
          body: `**Acoustic guitar** is more room-sensitive than vocals because it's usually miked from 20–40 cm. A duvet behind and beside you helps; a carpet or rug under you kills the floor bounce.

**Guitar amps** are loud and close-miked (2–5 cm with an SM57-type [[dynamic mic]]), so the room barely matters. Put the amp on a chair or tilt it back to avoid the floor coupling boom, or deliberately use the room for a big sound.

**DI / amp sims** need no room at all, which is one of the reasons home guitarists love them.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You can afford one duvet. Where does it help a vocal recording most?',
              choices: ['Behind the mic', 'Behind the singer', 'On the ceiling', 'Under the desk'],
              answer: 1,
              explain: 'The cardioid\'s sensitive front faces the singer and everything behind them. Treat behind the singer first.',
            },
            {
              q: 'Why can a very dead recording space be good while a very dead mixing room is not ideal?',
              choices: ['Reverb can be added later to a dry recording, but mixing in a dead room feels unnatural and fatiguing', 'Dead rooms have more bass', 'Recording rooms must be symmetrical', 'Mixing rooms need no treatment'],
              answer: 0,
              explain: 'You can add space to a dry take but never remove it. A mix room should be controlled, not anechoic, and above all symmetrical.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'The closet A/B test',
          body: `Record the same vocal line (or spoken sentence) three times with your phone or USB mic at the same distance (~15–20 cm):
1. In the middle of your room, facing a bare wall.
2. Facing the room, with a duvet hung behind you.
3. In front of an open closet full of clothes.

Listen on headphones. Which sounds closest, driest, most "expensive"? Keep the winner as your default vocal spot, and label the files clearly (you'll compare them again in the vocal recording module).`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm04-monitor-placement-levels',
      title: 'Monitor Placement & Calibrated Levels',
      summary: 'The equilateral triangle, tweeter height, wall distance, the 38% seat, and why you should mix at a calibrated, moderate level.',
      minutes: 12,
      xp: 60,
      level: 'intermediate',
      objectives: [
        'Set up nearfield monitors in an equilateral triangle',
        'Place the desk and chair using the 38% rule and symmetry',
        'Calibrate monitoring level with an SPL meter app',
        'Know when (not) to add a subwoofer',
      ],
      steps: [
        {
          type: 'steps',
          title: 'The setup that works in 90% of rooms',
          items: [
            { title: 'Face the long dimension', body: 'Put the desk on the short wall so the speakers fire down the room\'s length. This gives the sound more distance before the back-wall reflection and keeps the side walls symmetrical.' },
            { title: 'Center left-to-right', body: 'The desk and chair should be exactly centered between the side walls. Symmetry = a stable center image.' },
            { title: 'Equilateral triangle', body: 'Speakers and your head form an [[equilateral triangle]]: if the speakers are 1.2 m apart, each is 1.2 m from your ears. Typical [[nearfield]] spacing is 0.8–1.5 m.' },
            { title: 'Toe-in', body: 'Angle each speaker ~30° inward so the tweeters aim at (or just behind) your ears.' },
            { title: 'Tweeter height', body: 'Tweeters at ear height when seated. If speakers sit low on a desk, tilt them up or use stands/isolation pads.' },
            { title: 'Off the walls', body: 'Ideally 30–60 cm+ from the front wall, or flush against it with the speaker\'s boundary/room EQ switch engaged. Avoid putting them in corners.' },
            { title: 'Off the desk surface', body: 'Bring the speakers to the front edge of the desk or onto stands to reduce desk-bounce comb filtering.' },
          ],
        },
        {
          type: 'widget',
          widget: 'studio-room-sim',
          props: { length: 4.2, width: 3.4 },
          title: 'Find the 38% seat',
          caption: 'Move the chair toward the 38% marker and watch the bass response flatten compared with dead center (50%), where many even-order length modes have a pressure null.',
        },
        {
          type: 'text',
          title: 'The 38% rule',
          body: `Sitting in the **exact middle** of the room's length is a classic mistake: you land in the null of the 2nd, 6th, 10th... axial length modes and in the peak of others. The [[38% rule|"38% rule"]] says: put your ears about **38% of the room length from the front wall**. It's a starting point that tends to avoid the worst nulls and peaks of the length modes. Then fine-tune by ear or with [[rew|REW]] measurements, moving in 5–10 cm steps.

In a 4 m room: 0.38 × 4 = **1.52 m** from the front wall.`,
        },
        {
          type: 'keyNumbers',
          title: 'Monitoring numbers',
          items: [
            { label: 'Triangle', value: '60°', note: 'Equilateral: each speaker 30° off center. Toe-in to match.' },
            { label: 'Nearfield distance', value: '0.8–1.5 m', note: 'Close enough that direct sound dominates the room.' },
            { label: 'Seat position', value: '38%', note: 'Of room length from the front wall, as a starting point.' },
            { label: 'Calibrated level', value: '79–85 dB SPL', note: 'C-weighted, slow, pink noise per speaker. Small rooms: aim ~73–79 dB.' },
            { label: 'Most of the mix', value: '~70–75 dB', note: 'Conversation level. Check loud briefly, check quiet often.' },
            { label: 'Hearing safety', value: '85 dB / 8 h', note: 'Every +3 dB halves the safe exposure time (NIOSH).' },
          ],
        },
        {
          type: 'text',
          title: 'Why calibrate your level?',
          body: `Our ears' frequency response changes with volume (the equal-loudness contours): **loud mixes sound bassier and brighter**, so if you mix loud you'll under-cook the lows and highs; quiet mixing does the reverse. Mixing at a **consistent** level means your decisions are consistent from day to day.

Film studios calibrate to 85 dB SPL in big rooms; for a small home room, **~73–79 dB SPL** is more comfortable and realistic. You'll spend most of your time a bit lower, around talking level, and briefly turn up to check energy.`,
        },
        {
          type: 'steps',
          title: 'Calibrate with a free SPL meter app',
          items: [
            { title: 'Generate pink noise', body: 'Put a pink noise track in your DAW (many DAWs have a generator plugin; or import a pink noise file) at around −20 dBFS RMS.' },
            { title: 'One speaker at a time', body: 'Mute or pan to one speaker. Hold the phone at your listening position, mic pointing at the ceiling or toward the speaker.' },
            { title: 'Set the meter', body: 'C-weighting, slow response. Phone SPL apps aren\'t lab-accurate (±2–3 dB is typical), but they\'re perfectly fine for consistency.' },
            { title: 'Turn the monitor controller', body: 'Adjust your interface\'s monitor knob until each speaker reads your target (e.g. 76 dB). Mark that knob position with tape. That\'s your "reference" level.' },
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Subwoofers: usually skip them',
          body: `In an untreated small room a sub mostly makes the [[room mode|modes]] louder. Pros add subs only after treatment and measurement, with careful crossover and level matching. For a bedroom studio, good 5"–7" monitors plus headphone checks of the low end are the smarter move.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: the reference trio',
          body: `Your monitors are not the only truth. Every serious home mixer checks on: **cheap earbuds** (what most listeners use), a **phone speaker or small Bluetooth speaker** (mono, no bass: does the vocal and riff still read?), and the **car**. If the mix [[translation|translates]] across these, you're done.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your speakers are 1.3 m apart. How far should each be from your ears?',
              choices: ['0.65 m', 'It doesn\'t matter', '2 m', '1.3 m'],
              answer: 3,
              explain: 'Equilateral triangle: all three sides equal. 1.3 m apart → 1.3 m to each ear.',
            },
            {
              q: 'Room length is 5 m. Where does the 38% rule put your ears?',
              choices: ['1.0 m from the front wall', '2.5 m (center)', '1.9 m from the front wall', '3.8 m'],
              answer: 2,
              explain: '0.38 × 5 = 1.9 m. Dead center (2.5 m) sits in nulls of several length modes.',
            },
            {
              q: 'Why mix at a consistent, moderate level?',
              choices: ['Speakers break at high volume', 'Ear frequency response changes with level, so consistent level gives consistent tonal decisions (and protects hearing)', 'LUFS requires it', 'It lowers latency'],
              answer: 1,
              explain: 'The equal-loudness effect means loud listening exaggerates bass and treble. Consistency (and safe hearing) matters more than any specific number.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Plan your desk (even before you own monitors)',
          body: `1. Measure your room length. Compute 38% of it. Mark that spot on the floor with tape.
2. Decide which short wall the desk would go on, and check it's centered between the side walls.
3. Install a free SPL meter app on your phone. Play a song on your phone speaker or a Bluetooth speaker at your normal "comfortable" listening level and read the meter. Is it above 85 dB? Most people are surprised.
4. Write your room plan in your studio notes: room size, desk wall, seat position, first reflection spots from the last lesson.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm04-mixing-on-headphones',
      title: 'Mixing on Headphones',
      summary: 'Headphones dodge every room problem, but bring their own lies. Crossfeed, correction curves and translation checks make them a legit mixing tool.',
      minutes: 11,
      xp: 55,
      level: 'intermediate',
      objectives: [
        'List the pros and cons of headphone mixing honestly',
        'Understand crossfeed and why headphone stereo feels exaggerated',
        'Use correction software and room-emulation wisely',
        'Run a translation check routine',
      ],
      steps: [
        {
          type: 'text',
          title: 'The renter\'s secret weapon',
          body: `If you can't treat your room (or don't own monitors yet, which is you right now), a good pair of headphones is the **most accurate monitoring you can afford**. No modes, no reflections, no neighbours complaining. Plenty of modern records are mixed largely on headphones, then checked on speakers.

But headphones have their own lies. Know them, and you can work around every one.`,
        },
        {
          type: 'compare',
          title: 'Headphones: the honest scorecard',
          left: {
            title: 'Pros',
            body: `- **No room problems**: what you hear is the driver, not your walls
- Incredible detail: clicks, noise, edits, tails, pitch issues
- Same sound anywhere: bedroom, train, friend's house
- Cheap: $100–400 gets reference-grade sound
- No neighbours, late-night friendly`,
          },
          right: {
            title: 'Cons',
            body: `- **Exaggerated stereo**: no [[crossfeed]], hard-panned parts sound "inside your head"
- Bass is hard to judge (you hear it but don't *feel* it; seal and fit change it)
- Reverb and quiet details sound louder than on speakers → mixes end up too dry or too busy
- Ear fatigue sneaks up, and it's easy to go too loud
- Each model has its own frequency curve`,
          },
        },
        {
          type: 'text',
          title: 'Crossfeed: why speakers sound "outside" and headphones "inside"',
          body: `With speakers, your left ear hears the left speaker **and** the right speaker (slightly later and duller, ~0.25–0.6 ms delay as sound wraps around your head). That natural blend is what puts the stereo image in front of you.

Headphones send left only to left, right only to right. A guitar panned hard left becomes a guitar *inside* your left ear. [[crossfeed|Crossfeed]] plugins feed a delayed, filtered bit of each side into the other to mimic speakers. Free options exist (e.g. many headphone utility plugins, plus correction tools with built-in crossfeed), and room emulators like Waves Nx / CLA Nx, dSONIQ Realphones or Slate VSX go further by simulating whole rooms.`,
        },
        {
          type: 'table',
          title: 'Headphone helpers',
          headers: ['Tool', 'What it does', 'Cost'],
          rows: [
            ['Crossfeed plugin', 'Blends a little of each channel into the other, delayed and low-passed', 'Free–$'],
            ['[[room correction|Correction]] (Sonarworks SoundID Reference, others)', 'Flattens the measured response of your headphone model', '$$'],
            ['AutoEQ-style profiles (via Equalizer APO on Windows)', 'Free model-specific EQ curves for listening', 'Free'],
            ['Room emulation (Waves Nx, Realphones, Slate VSX)', 'Simulates speakers in a real room, sometimes with head tracking', '$–$$$'],
            ['Reference tracks', 'Released songs you know well, level-matched, to calibrate your ears', 'Free'],
          ],
          caption: 'Put correction plugins on your master bus (or monitor path) only while monitoring: disable them before exporting!',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Bounce with the correction OFF',
          body: `The #1 headphone-mixing accident: exporting the final mix with the correction/crossfeed plugin still on the master. Some tools have a "bypass on export" feature; otherwise put it last on the master, label it in red, and make "correction off" step 1 of your export checklist.`,
        },
        {
          type: 'steps',
          title: 'A translation routine for headphone mixers',
          items: [
            { title: 'Mix at moderate volume', body: 'Lower than you think. If you can\'t talk over it, it\'s too loud. Take a 5–10 min break every hour.' },
            { title: 'Use a reference track', body: 'Import a pro song in the same genre, level-match it to your mix, and flip between them every few minutes. Especially for bass and vocal level.' },
            { title: 'Check mono', body: 'Collapse to [[mono]] for a few seconds. Does the vocal stay present? Do the guitars vanish? Phone speakers are often mono.' },
            { title: 'Check on a phone speaker and earbuds', body: 'Bass instruments should still be implied by their upper harmonics. The vocal and the riff must read.' },
            { title: 'Check in the car or on speakers', body: 'Take notes ("kick too loud, vocal S\'s sharp") and fix them back on headphones. Repeat until the notes stop.' },
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: learn ONE pair deeply',
          body: `Engineers say "it's not about flat, it's about familiar." Pick one good pair (open-back for mixing if possible: HD 600/650, DT 880/990, K702 class; closed-back like ATH-M50x or DT 770 also work) and listen to hundreds of reference songs on them. After a few months you'll know exactly how a great mix sounds on *your* pair.`,
        },
        {
          type: 'daw',
          title: 'Set up a headphone check chain on the master',
          intro: 'Put your crossfeed or correction plugin as the **last** insert on the master track, and toggle it while comparing to a reference track.',
          steps: {
            bandlab: [
              'Open your project in BandLab Studio (web or app). BandLab has no third-party plugin support, so rely on reference tracks and translation checks.',
              'Import a reference song onto its own track (drag an audio file in), and lower its track volume until it matches your mix by ear.',
              'Solo-switch between the reference track and your mix every few minutes.',
            ],
            reaper: [
              'Click the **FX** button on the **Master** track (or right-click Master > FX chain).',
              'Add your crossfeed/correction plugin at the **bottom** of the chain.',
              'Optional: use the **Monitoring FX** chain instead (View > Monitoring FX). It affects only what you hear and is never rendered. Ideal for correction!',
            ],
            garageband: [
              'Show the master track (Track > Show Master Track).',
              'Select it and open **Smart Controls** (B), then add a plugin slot in the master\'s Plug-ins area.',
              'Add your crossfeed/correction AU there, and remember to bypass before **Share > Export Song to Disk**.',
            ],
            ableton: [
              'Click the **Main** (Master) track in Session or Arrangement view.',
              'Drag your crossfeed/correction plugin from the Browser (Plug-ins) to the **end** of the Main track\'s device chain.',
              'Click the device\'s on/off button to compare. Turn it off before **File > Export Audio/Video**.',
            ],
            fl: [
              'Open the Mixer (F9) and select the **Master** insert.',
              'Load your crossfeed/correction plugin into the **last** effect slot of the Master.',
              'Toggle its slot on/off while comparing with a reference. Disable it before **File > Export**.',
            ],
            logic: [
              'Open the Mixer (X) and find the **Stereo Out** channel strip.',
              'Add your correction plugin in the last Audio FX slot.',
              'Bypass it before **File > Bounce > Project or Section**.',
            ],
            studiopro: [
              'Open the Mix view and select the **Main** output channel.',
              'Add the plugin as the last insert on the Main bus.',
              'Bypass before exporting via Song > Export Mixdown.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why do hard-panned guitars sound more extreme on headphones than on speakers?',
              choices: ['There is no crossfeed: each ear hears only its own channel', 'Headphones have more bass', 'Headphones are always mono', 'Speakers add distortion'],
              answer: 0,
              explain: 'On speakers both ears hear both speakers. On headphones, left goes only to the left ear, so panning feels exaggerated and "in your head".',
            },
            {
              q: 'What\'s the biggest risk of using a headphone correction plugin on the master?',
              choices: ['It raises latency', 'It changes the tempo', 'It makes the mix mono', 'Forgetting to bypass it on export, baking the correction curve into your mix'],
              answer: 3,
              explain: 'Correction compensates for YOUR headphones. Baked into the file, it makes the mix wrong for everyone else. Use a monitor-only FX path or bypass before bouncing.',
            },
            {
              q: 'Your headphone mix sounds great but the vocal disappears on a phone speaker. First check?',
              choices: ['Add more reverb', 'Boost 40 Hz', 'Collapse to mono and listen to the vocal level and any phase issues', 'Switch DAWs'],
              answer: 2,
              explain: 'Phone speakers are often mono and bass-light. A mono check reveals level and phase problems that headphones hide.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Build your reference playlist',
          body: `1. Pick 5 songs you love that are close to the music you want to make (at least 2 guitar-heavy).
2. Listen to all 5 on the headphones you own now (even earbuds) at a moderate level. Write one line each about the bass, vocal level and guitar width.
3. Listen to the same 5 on your phone speaker. What disappeared? What stayed?
4. Save these as your reference playlist. Download lossless/high-quality versions where you legally can, so you can import them into a DAW later.`,
        },
      ],
    },
  ],
};

export default mod;
