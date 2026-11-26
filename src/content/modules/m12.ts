import type { Module } from '../types';

const mod: Module = {
  id: 'm12',
  code: 'M12',
  title: 'Arrangement',
  tagline: 'Energy, contrast and space: making sections hit.',
  room: 'beatlab',
  color: '#3b82f6',
  icon: '🧱',
  lessons: [
    /* ================================================================ */
    {
      id: 'm12-energy-curve',
      title: 'The energy curve',
      summary: 'Great songs breathe: build, release, build higher. Plot it, then design it.',
      minutes: 13,
      xp: 65,
      level: 'beginner',
      objectives: [
        'Describe a song as an energy curve over time',
        'Know the levers that raise or lower energy',
        'Build a full arrangement from an 8-bar loop',
      ],
      steps: [
        {
          type: 'text',
          title: 'Loop-itis: the #1 home-studio problem',
          body: `You have a killer 8-bar loop. You copy it for 3 minutes, add vocals, and... it's boring. Nothing changed, so nothing feels like an event.

[[arrangement|Arrangement]] is the fix: deciding **which parts play in which sections** so the song has an [[energy curve]]. The classic shape: start medium-low, lift into the first chorus, dip for verse 2 (but not as low as verse 1), lift higher, drop at the bridge, then hit the **highest point at the final chorus**.`,
        },
        {
          type: 'table',
          title: 'Energy levers',
          headers: ['Lever', 'Lower energy', 'Higher energy'],
          rows: [
            ['Density', 'Fewer parts', 'More parts / doubles'],
            ['Drums', 'Closed hats, sidestick, half-time', 'Open hats, ride, crashes, full kit, double-time'],
            ['Rhythm', 'Long notes, whole-note chords', '8ths, 16ths, driving strums'],
            ['Register', 'Low and mid', 'Higher melody, higher guitar parts'],
            ['Width', 'Mono / centered', 'Wide doubled guitars'],
            ['Harmony speed', 'One chord per 2 bars', 'Chord every bar or half bar'],
            ['Dynamics', 'Soft playing', 'Hard playing (not just louder faders)'],
          ],
        },
        {
          type: 'widget',
          widget: 'music-arrangement-lab',
          props: { preset: 'flat' },
          title: 'Arrangement Lab: fix the flat song',
          caption: `Every stem plays in every section: a flat line. Toggle stems per section to shape the energy curve, play it through, then hit "compare to pro" to see how close you got.`,
        },
        {
          type: 'keyNumbers',
          title: 'Rules of thumb',
          items: [
            { label: 'Change something every', value: '4–8 bars', note: 'A new part, a drop-out, a fill, a variation.' },
            { label: 'Final chorus', value: 'Peak', note: 'The biggest moment of the song. Save something for it.' },
            { label: 'Verse 2', value: '> Verse 1', note: 'Slightly busier than verse 1 so the song keeps moving.' },
            { label: 'Intro', value: '≤ 10–15 s', note: 'For streaming, get to the voice or hook quickly.' },
            { label: 'Bridge', value: 'Dip or twist', note: 'Contrast before the last chorus.' },
            { label: 'Sections', value: '4/8/16 bars', note: 'Odd lengths are a deliberate surprise.' },
          ],
        },
        {
          type: 'widget',
          widget: 'music-arrangement-lab',
          props: { preset: 'empty' },
          title: 'Build it from scratch',
          caption: `Start empty. Design your own curve: what's the one element that starts the song? What enters at the pre-chorus? What drops out in the bridge?`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Subtraction is the secret weapon',
          body: `A chorus feels big partly because of what was *missing* before it. Pros often pull the bass or kick for the last bar of the pre-chorus, or strip verse 1 to vocal + one guitar. The ear judges loudness and size relative to what came before.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: a bigger chorus means turning it up',
          body: `Turning the chorus up 3 dB makes it louder, not bigger (and the mastering limiter will flatten it anyway). Bigger = more parts, wider guitars, higher register, open cymbals, a lift in melody. Arrange the size in; don't fader it in.`,
        },
        {
          type: 'daw',
          title: 'Turn a loop into a song layout',
          steps: {
            bandlab: ['Duplicate your loop regions across the timeline (copy/paste or loop-drag the region edge).', 'Mute or split and delete regions per section to create drop-outs.'],
            reaper: ['Add **regions** for each section (select time, then **Markers > Insert region from time selection**, Shift+R) and name them.', 'Copy items across; delete items or mute them (right-click > **Item properties** > Mute) per section.'],
            garageband: ['Turn on the **Arrangement track** (**Track > Show Arrangement Track**) and add sections (Intro, Verse, Chorus).', 'Drag arrangement markers to duplicate or reorder whole sections, then delete regions per section.'],
            ableton: ['Record or drag clips from Session View into Arrangement View, or use **Locators** (Set button) to mark sections.', 'Select a time range and use **Ctrl/Cmd+D** to duplicate; deactivate clips with **0** to mute them per section.'],
            fl: ['Paint patterns into the **Playlist**; give each section a time marker (**Add time marker**, Alt+T).', 'Leave gaps where instruments drop out; use the playlist mute tool or delete pattern clips.'],
            logic: ['Use the **Arrangement track** (**Track > Global Tracks > Show Arrangement Track**) and add markers like Verse/Chorus.', 'Duplicate or move entire sections by dragging markers; mute regions with **Ctrl+M**.'],
            studiopro: ['Show the **Arranger track** and create sections; drag sections to copy or reorder the whole song.', 'Mute events per section with **Shift+M**.'],
            cubase: ['Add an **Arranger Track** and create events for each section.', 'Build a chain in the Arranger editor to test different orders without moving events.'],
          },
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Where is the energy usually highest in a pop/rock song?', choices: ['Intro', 'Verse 1', 'Bridge', 'Final chorus'], answer: 3, explain: `The last chorus is typically the peak: often with extra layers, a key change, ad-libs or double-time drums.` },
            { q: 'Your chorus does not feel bigger than the verse. Best first fix?', choices: ['Turn the chorus up 3 dB', 'Strip the verse down and add layers/open cymbals in the chorus', 'Add reverb to everything', 'Speed up the tempo'], answer: 1, explain: `Contrast makes size. Remove elements before the chorus and add new ones in it.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Draw your song',
          body: `Take a song you love (any genre) and listen once with a pen. Each time a section changes, write its name and give it an energy score 1–10. Draw the line. Then do the same for one of your own demos. Where is yours flat? Write one change that would make each flat section rise or fall.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm12-frequency-rhythm-real-estate',
      title: 'Frequency & rhythmic real estate',
      summary: 'Every part needs its own space in pitch and in time. Arrange it so the mix mixes itself.',
      minutes: 12,
      xp: 60,
      level: 'intermediate',
      objectives: [
        'Assign each part a frequency zone and register',
        'Interlock rhythms so parts don’t collide',
        'Apply the 3–5 elements rule to stop clutter',
      ],
      steps: [
        {
          type: 'text',
          title: 'Mixing problems are often arrangement problems',
          body: `If you need 12 EQ moves to make the guitars and keys stop fighting, the problem was written in, not recorded in. [[frequency real estate|Frequency real estate]] means each part owns a zone:

- **Bass & kick:** 40–250 Hz (and the bass's harmonics up to ~1 kHz)
- **Rhythm guitars:** 100 Hz–5 kHz, power concentrated 200 Hz–2 kHz
- **Keys/pads:** pick a register the guitars aren't in
- **Vocal:** 200 Hz–5 kHz, with the crucial 1–4 kHz presence zone
- **Hats & cymbals:** 5–16 kHz air

Two parts in the **same register with the same rhythm** will mask each other no matter how you EQ them.`,
        },
        {
          type: 'table',
          title: 'Who lives where',
          headers: ['Part', 'Fundamental range', 'Arranging tip'],
          rows: [
            ['Kick', '50–100 Hz punch, 2–5 kHz click', 'Decide: kick owns the sub, or the 808/bass does.'],
            ['Bass guitar', 'E1 41 Hz – ~G3 196 Hz', 'Stay below the guitar’s lowest notes.'],
            ['Guitar (standard)', 'E2 82 Hz – ~E6 1.3 kHz (fundamentals)', 'Use capo/high voicings on the 2nd guitar.'],
            ['Piano', 'A0 27.5 Hz – C8 4.2 kHz', 'Left hand fights the bass: thin it out or drop it.'],
            ['Male vocal', '~ 100–400 Hz fundamentals', 'Keep guitars busier where the vocal rests.'],
            ['Female vocal', '~ 180–1000 Hz fundamentals', 'Avoid busy high guitar lines under the chorus melody.'],
            ['Hi-hats / cymbals', '5–16 kHz', 'Fewer cymbals in busy sections; let them sparkle.'],
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'The 3–5 elements rule',
          body: `At any moment, the listener can follow the **lead** (usually vocal) plus roughly **2–4 supporting ideas** (e.g. drums, bass, one guitar, one pad). More than that and parts merge into a blur. When a section feels cluttered, count the *ideas* (not tracks: a doubled guitar is one idea). Over 5? Mute something.`,
        },
        {
          type: 'widget',
          widget: 'music-arrangement-lab',
          props: { preset: 'flat' },
          title: 'Clutter check',
          caption: `Look at the energy graph and active-layer count. Try a verse with just kick, hats, bass and one guitar under the vocal. Then a chorus with both guitars and keys. Does the vocal pop out more in the sparse verse?`,
        },
        {
          type: 'text',
          title: 'Rhythmic real estate',
          body: `Parts can share a frequency range if they **don't share the same moments**. Ideas:

- **Call and response:** the guitar fills only when the vocal breathes.
- **Interlocking:** one guitar on downbeats, the other on offbeats (funk and reggae live on this).
- **Long vs short:** sustained pad + choppy guitar coexist; two choppy parts on the same 8ths smear.
- **Kick-bass lock:** bass follows the kick rhythm (see the bass lesson), then guitars avoid low notes on those hits.`,
        },
        {
          type: 'widget',
          widget: 'music-backing-track',
          props: { root: 'E', mode: 'minor', preset: 'epic', bpm: 120, style: 'indie' },
          title: 'Find your gap',
          caption: `Jam a guitar part over this track that avoids what's already there: if the track is busy on 8ths, play long notes; if it's low, play high. Your part should sound clear without turning up.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: `Forum wisdom: "Mute the part you love most"`,
          body: `A classic mixing-forum test: mute each track one at a time during the chorus. If the song doesn't get worse when a track is muted, it wasn't helping. Producers call it "arranging with the mute button". It hurts, and it works.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Two guitars play the same barre chords in the same position and rhythm. What is the best arrangement fix?', choices: ['EQ both heavily', 'Move one to a different voicing/register (capo, triads) or rhythm', 'Pan both center', 'Add more distortion'], answer: 1, explain: `Different register or rhythm = different real estate. EQ is a band-aid for an arrangement clash.` },
            { q: 'Roughly how many distinct ideas can a listener follow at once?', choices: ['1', 'The lead plus 2–4 supporting parts', '10+', 'Unlimited with good EQ'], answer: 1, explain: `The "3–5 elements" rule: lead plus a few supporting parts.` },
            { q: 'Where should a busy guitar lick usually go relative to the vocal?', choices: ['Right on top of the vocal melody', 'In the gaps when the vocal rests', 'Only in the intro', 'Under the kick'], answer: 1, explain: `Call and response: fill the space between vocal phrases.` },
          ],
        },
        {
          type: 'assignment',
          title: 'The mute-button audit',
          body: `On your latest demo (or a phone multitrack in BandLab), solo through each section and count the ideas playing. In any section over 5, mute the weakest one. In any section where two parts share register and rhythm, re-record one of them an octave up, with a capo, or with a different rhythm. Compare before/after.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm12-contrast-ear-candy',
      title: 'Contrast tools & ear candy',
      summary: 'Half-time, stops, filter sweeps, risers, key changes, throws: the moves that make sections land.',
      minutes: 13,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Use contrast tools to mark section changes',
        'Add transitions: fills, risers, stops, reverse cymbals',
        'Sprinkle ear candy every 4–8 bars without clutter',
      ],
      steps: [
        {
          type: 'text',
          title: 'Tell the listener something changed',
          body: `Every section change is a promise. Contrast tools make the change obvious; transitions make it smooth (or deliberately abrupt). [[ear candy|Ear candy]] keeps the listener rewarded inside sections. Use a few well, not all at once.`,
        },
        {
          type: 'table',
          title: 'The contrast toolbox',
          headers: ['Tool', 'How', 'Where'],
          rows: [
            ['Add / remove layers', 'Mute or add whole parts', 'Everywhere: the default tool'],
            ['[[half-time|Half-time]] switch', 'Snare moves from 2 & 4 to 3', 'Bridge, final chorus, breakdown'],
            ['Double-time', 'Hats/snare twice as busy', 'Last chorus, outro'],
            ['Filter sweep', 'Low-pass the mix/instrument, then open it', 'Intros, pre-chorus build into the drop'],
            ['[[breakdown|Breakdown]]', 'Strip to 1–2 elements', 'Before the last chorus'],
            ['Stop / stop-time', 'Everything stops for a beat or bar', 'Right before the chorus downbeat'],
            ['[[riser|Risers]] & impacts', 'Noise sweep, reverse cymbal, snare roll into a crash/boom', 'Last bar of pre-chorus or build'],
            ['Key change', 'Up 1 or 2 semitones ("truck-driver modulation")', 'Final chorus (use sparingly!)'],
            ['Drum pattern change', 'Hats → ride, sidestick → snare', 'Verse → chorus'],
            ['[[delay throw|Delay throw]]', 'Automate a delay send on one word', 'End of vocal phrases'],
          ],
        },
        {
          type: 'widget',
          widget: 'music-step-sequencer',
          props: { preset: 'halftime', bpm: 120 },
          title: 'Half-time vs full-time',
          caption: `Play the half-time preset, then the rock preset at the same BPM. That switch alone can turn a chorus into a heavy bridge. Notice how the tempo never changed.`,
        },
        {
          type: 'compare',
          title: 'Transition styles',
          left: {
            title: 'Build into it',
            body: `Snare roll, riser, filter opening, cymbal swell over the last 1–4 bars. Classic EDM/pop. The ear sees the chorus coming and gets a payoff.`,
          },
          right: {
            title: 'Drop out before it',
            body: `Everything stops (or just the drums) for the last beat, maybe one vocal pickup alone. The chorus downbeat then hits like a wall. Classic rock/punk.`,
          },
        },
        {
          type: 'steps',
          title: 'Ear candy menu (pick 1–2 per section)',
          items: [
            { title: 'Reverse cymbal / reverse reverb', body: `Reverse a crash and end it exactly on the downbeat. Or reverse the reverb tail of the first vocal word.` },
            { title: 'Delay throw', body: `Automate a delay send up for the last word of a line so it echoes into the gap.` },
            { title: 'Filtered fill', body: `Run a drum fill or guitar lick through a band-pass ("telephone") filter.` },
            { title: 'Tape stop', body: `Pitch the whole mix down to a halt before a drop.` },
            { title: 'Guitar tricks', body: `Pick scrapes, harmonics, volume swells, a slide into the downbeat, a feedback swell. Guitarists have ear candy built in.` },
            { title: 'Vocal chops & ad-libs', body: `Short cut-up vocal syllables as a rhythmic hook; whispered doubles in the last chorus.` },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Truck-driver modulation: handle with care',
          body: `A sudden key change up a semitone or whole step for the final chorus is a famously effective, famously cheesy move. It works best when it's prepared (a V chord of the new key, or a stop before it) and when the singer can actually hit the new top note. Check the range first.`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Ear candy budget',
          body: `Every 4–8 bars, something small and new. Not everything at once. If a listener could describe every effect after one listen, it's too much; ear candy should be noticed on the third listen.`,
        },
        {
          type: 'daw',
          title: 'Automate a filter sweep and make a reverse cymbal',
          intro: `Two of the most-used ear-candy moves. **Filter sweep:** put a low-pass filter on a track (or the whole mix bus) and automate its cutoff from ~300 Hz up to fully open over the 2–4 bars before a chorus. **Reverse cymbal:** reverse a crash so it swells *into* the downbeat, ending exactly on beat 1.`,
          steps: {
            bandlab: [
              'Add an effect with a filter to the track, open the track’s **automation** lane and draw a rising ramp before the chorus.',
              'Reverse swell: if your region menu offers **Reverse**, use it. If not, export the cymbal, reverse it in a free editor (Audacity: **Effect → Reverse**), re-import it, and slide it so it ends on the downbeat.',
            ],
            reaper: [
              'Insert **ReaEQ** and set one band to **Low Pass**. Click the track’s envelope button and enable that band’s frequency envelope.',
              'Shift-click to add points and drag them into a ramp over the bars before the chorus.',
              'Reverse: select the crash item → **Item → Item processing → Reverse items as new take**, then move it so its loud end hits beat 1.',
            ],
            garageband: [
              'Add **AutoFilter** or **Channel EQ** to the track, press **A** to show automation, and pick the filter frequency parameter from the automation menu.',
              'Click to add points and drag them into a ramp.',
              'Reverse: double-click the audio region and tick **Reverse Playback** in the Audio Editor.',
            ],
            ableton: [
              'Drop **Auto Filter** on the track, set it to low-pass, and press **A** in Arrangement View to show automation.',
              'Pick **Frequency** in the automation chooser and draw a ramp with breakpoints.',
              'Reverse: select the audio clip and click **Rev** in the Clip View.',
            ],
            fl: [
              'Put **Fruity Filter** on the track’s Mixer insert. Right-click the Cutoff knob → **Create automation clip** and shape the ramp in the Playlist.',
              'Reverse: open the sample’s Channel settings and tick **Reverse**.',
            ],
            logic: [
              'Insert **AutoFilter** (or Channel EQ), press **A** for automation, choose the cutoff parameter and draw the ramp.',
              'Reverse: open the region in the **Audio File Editor** and use **Functions → Reverse**. It edits the file itself, so work on a copy.',
            ],
            studiopro: [
              'Add a filter plug-in, show automation (**A**) and pick its cutoff parameter.',
              'Reverse: right-click the event → **Audio → Reverse Audio**.',
            ],
            cubase: [
              'Add **DualFilter** (or StudioEQ), open the track’s automation lane and draw the cutoff ramp.',
              'Reverse: select the event → **Audio → Direct Offline Processing → Reverse**.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            { q: 'Which move most reliably makes a chorus downbeat hit harder?', choices: ['A brief stop / drop-out just before it', 'Adding more reverb to the chorus', 'Lowering the tempo', 'Keeping everything constant'], answer: 0, explain: `The ear judges impact relative to what came before. Silence before a hit is the cheapest, strongest contrast.` },
            { q: 'A reverse cymbal should end...', choices: ['Anywhere in the bar', 'Exactly on the downbeat of the new section', 'One bar after the chorus', 'Before the fill starts'], answer: 1, explain: `The swell peaks into the downbeat. Line its loudest point up with beat 1.` },
            { q: 'What is a delay throw?', choices: ['A delay on the whole mix', 'Automating a delay send up for a single word or note', 'A tape-stop effect', 'A type of drum fill'], answer: 1, explain: `Throws make one moment echo without washing out the whole vocal.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Three transitions on one song',
          body: `On a demo with at least verse → chorus: try three versions of the transition: **1)** a drum fill + crash, **2)** a full stop on the last beat, **3)** a guitar volume swell or noise riser. On a phone, BandLab/GarageBand can do all three (copy the regions to test). Pick the one that best fits the song's energy curve.`,
        },
      ],
    },
    /* ================================================================ */
    {
      id: 'm12-reference-arranging',
      title: 'Arranging from a reference track',
      summary: `Borrow the map, not the song: copy a pro's section lengths and energy moves.`,
      minutes: 12,
      xp: 60,
      level: 'intermediate',
      objectives: [
        'Map a reference track’s sections, lengths and layers',
        'Transfer the arrangement map to your own song',
        'Compare your energy curve to the reference',
      ],
      steps: [
        {
          type: 'text',
          title: 'Why references work',
          body: `Pros reference constantly: not to copy melodies or chords, but to copy **structure, timing and energy decisions**. How long is the intro? When does the first chorus arrive? What drops out in the bridge? A [[reference track]] that you love in a similar genre answers all of that in 3 minutes.

Song form and arrangement ideas aren't protected by copyright; melodies, lyrics and recordings are. Borrow the blueprint, build your own house.`,
        },
        {
          type: 'steps',
          title: 'The reference-map method',
          items: [
            { title: 'Import the reference', body: `Drag the song (a file you own) onto its own track in your DAW. Turn it down ~6 dB and keep it out of your master bus if your DAW lets you.` },
            { title: 'Find the tempo', body: `Tap tempo or use your DAW's tempo detection, then set the project tempo so bars line up with the reference.` },
            { title: 'Mark sections', body: `Drop a marker at each section change: Intro, V1, Pre, Ch1... Count the bars.` },
            { title: 'Log the layers', body: `For each section, write which instruments play and what changed (drums switch to ride, second guitar enters, bass drops out).` },
            { title: 'Copy the map', body: `Set your song's markers to the same lengths, then make the same *kind* of change at each point, with your parts.` },
            { title: 'Compare', body: `A/B section by section. Is your chorus arriving at the same time? Does your bridge dip as much?` },
          ],
        },
        {
          type: 'table',
          title: 'Example map (a typical 3:20 pop-rock song at 120 BPM)',
          headers: ['Section', 'Bars', 'Time', 'What happens'],
          rows: [
            ['Intro', '4', '0:00', 'Guitar riff + kick only'],
            ['Verse 1', '8', '0:08', 'Vocal, drums (closed hats), bass, one guitar'],
            ['Pre-chorus', '4', '0:24', 'Toms, second guitar enters, build, stop on last beat'],
            ['Chorus 1', '8', '0:32', 'Full band, open hats, doubled guitars, keys'],
            ['Verse 2', '8', '0:48', 'Like V1 + a counter-melody'],
            ['Pre-chorus', '4', '1:04', 'Same build, bigger riser'],
            ['Chorus 2', '8', '1:12', 'Full, + backing vocals'],
            ['Bridge', '8', '1:28', 'Half-time, bass drops for 4 bars, new chords'],
            ['Final chorus', '16', '1:44', 'Biggest: ad-libs, extra guitar, crash every 2 bars'],
            ['Outro', '4', '2:16', 'Riff from intro, ring out'],
          ],
          caption: `At 120 BPM one bar of 4/4 = 2 seconds. Track times above are rounded and assume no tempo changes.`,
        },
        {
          type: 'widget',
          widget: 'music-arrangement-lab',
          props: { preset: 'pro' },
          title: 'Study a pro arrangement',
          caption: `This is a "pro" layout of the demo song. Play it and watch the energy curve. Then clear it and rebuild it from memory, and see how close your score gets.`,
        },
        {
          type: 'daw',
          title: 'Mark sections with markers',
          steps: {
            bandlab: ['Import the reference audio onto its own track.', 'Use region splits or named regions at each section change to mark the structure (BandLab markers are limited, so splits work as markers).'],
            reaper: ['Press **M** to drop a marker at the play cursor; double-click it to name it.', 'Or select a section and press **Shift+R** to create a named region; view them in **View > Region/Marker Manager**.'],
            garageband: ['**Track > Show Arrangement Track**, then click **+** to add sections and rename them to match the reference.'],
            ableton: ['Click **Set** in the Arrangement to add a Locator at the playhead; right-click to rename.', 'Warp the reference (Warp on, correct the tempo) so it lines up with the grid.'],
            fl: ['In the Playlist, right-click the timeline > **Add marker** (or Alt+T) and name it.'],
            logic: ['Show the **Marker** global track and click its **+** button to add a marker at the playhead, or use the **Arrangement** global track.', 'Use **Smart Tempo** to match the project tempo to the reference.'],
            studiopro: ['Show the **Marker** track and press **Insert** to add a marker; or use the **Arranger** track.'],
            cubase: ['Add a **Marker Track** and press **Insert** to add a marker; name it in the Info line.'],
          },
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Use loudness-matched references',
          body: `A mastered reference is far louder than your demo, and louder always sounds "better". Turn the reference down until it feels as loud as your mix before comparing arrangement energy. (The mastering module covers LUFS matching.)`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: pick 2–3 references, not 10',
          body: `One for structure, one for the sound you want, maybe one for the vibe. Too many references and you'll chase contradictory goals. And pick songs in your tempo range and genre.`,
        },
        {
          type: 'quiz',
          questions: [
            { q: 'What is the main thing to borrow from a reference when arranging?', choices: ['Its melody', 'Its chord progression note-for-note', 'Its structure, section lengths and energy moves', 'Its lyrics'], answer: 2, explain: `Copy the map (structure and energy decisions), not the copyrighted melody or lyrics.` },
            { q: 'At 120 BPM in 4/4, how long is an 8-bar section?', choices: ['8 s', '16 s', '32 s', '4 s'], answer: 1, explain: `120 BPM = 2 beats per second, 4 beats per bar = 2 s per bar, × 8 = 16 s.` },
          ],
        },
        {
          type: 'assignment',
          title: 'Map a song on your phone',
          body: `Pick a reference you love in your genre. With a stopwatch app and a notes app, log every section change: timestamp, section name, what entered or left. Count bars if you can (tap along: 4 taps = 1 bar). Then write your own song's section plan using the same lengths. Keep the map; you'll use it in the mixing module too.`,
        },
      ],
    },
  ],
};

export default mod;
