import type { Module } from '../types';

const mod: Module = {
  id: 'm14',
  code: 'M14',
  title: 'Mastering',
  tagline: 'Loudness, limiting, LUFS and release-ready masters.',
  room: 'mastering',
  color: '#ff3d8b',
  icon: '💿',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm14-what-mastering-is',
      title: 'What Mastering Is (and Isn’t)',
      summary: 'The last creative step and the first quality-control step: polish, consistency and delivery, not mix rescue.',
      minutes: 9,
      xp: 50,
      level: 'intermediate',
      objectives: [
        'Define mastering as polish, consistency, QA and delivery',
        'Know what mastering cannot fix, and when to go back to the mix',
        'Understand where mastering came from (vinyl cutting, CD pre-mastering) and why it still exists',
      ],
      steps: [
        {
          type: 'text',
          title: 'The final 5%',
          body: `[[mastering|Mastering]] is the step between "the mix is done" and "the song is on Spotify." A mastering engineer takes your stereo mix and makes it **translate**: it should sound balanced and competitive on earbuds, a car, a club PA and a laptop speaker, and sit comfortably next to the other songs on your release.

The job has four parts:
1. **Tonal balance**: small, broad EQ moves so the song is not too dark, too bright, too boomy.
2. **Dynamics & loudness**: gentle glue, then a [[limiter]] that raises level without wrecking punch.
3. **Consistency**: across an EP or album, every song should feel like it belongs to the same record (similar perceived loudness and tone, sensible gaps and fades).
4. **QA & delivery**: listening for clicks, distortion, bad fades, noise; exporting the correct formats with correct metadata ([[isrc|ISRC codes]], track order).`,
        },
        {
          type: 'compare',
          title: 'Mixing vs mastering',
          left: {
            title: 'Mixing',
            body: `Works on **individual tracks**: balance, panning, EQ on the guitar, compression on the vocal, reverb sends. You can turn the snare up without touching anything else.`,
          },
          right: {
            title: 'Mastering',
            body: `Works on **one stereo file** (or a few stems at most). Every move affects everything: boost 3 kHz to brighten the vocal and the hi-hats and guitar pick attack come up too. Moves are tiny: often 0.5 to 2 dB.`,
          },
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Mastering will fix my mix"',
          body: `It won’t. If the vocal is buried, the kick is missing, or the low end is a mess, a mastering engineer can only make a slightly louder version of the same problem. A common rule of thumb among mastering engineers: **if you need more than about 3 dB of EQ anywhere, go back and fix it in the mix.** The best masters start from mixes that already sound finished at a lower volume.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Where mastering came from',
          body: `Before the 1950s the "mastering engineer" was the person cutting the lacquer disc. Vinyl has physical limits: too much bass makes the groove too wide, out-of-phase low end can make the stylus jump, harsh sibilance distorts. So the cutting engineer EQ’d and compressed the tape to make it *cuttable*. Later the job became **pre-mastering**: preparing a production master for CD replication (16-bit/44.1 kHz, track IDs, gaps, [[ddp|DDP]] files). Today it is mostly about streaming translation and loudness, but the name stuck.`,
        },
        {
          type: 'table',
          title: 'What a mastering engineer actually listens for',
          headers: ['Check', 'What goes wrong', 'Typical fix'],
          rows: [
            ['Tonal balance vs references', 'Too dark/bright, boomy 100–200 Hz, harsh 2–5 kHz', 'Broad shelf or bell, 0.5–2 dB'],
            ['Low end', 'Kick and bass fight, rumble below 30 Hz, wide sub', 'Gentle HPF ~20–30 Hz, mono the lows, dynamic EQ'],
            ['Dynamics', 'Song feels limp or over-squashed', '1–2 dB glue compression; or less limiting'],
            ['Peaks & loudness', 'Too quiet next to references, or clipping', 'Limiter with a true-peak ceiling'],
            ['Stereo', 'Phasey, collapses in mono', 'Check correlation; reduce widening'],
            ['Start/end', 'Clipped reverb tails, noise before downbeat', 'Clean fades, trim silence'],
            ['Defects', 'Clicks, pops, distortion, mouth noise', 'Repair (spectral tools) or send back to mixer'],
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: should you master your own songs?',
          body: `Consensus on Gearspace, r/WeAreTheMusicMakers and r/mixingmastering: **yes, learn to master your own demos**, because it teaches you what your mixes are missing. But for a release you care about, a fresh pair of trained ears on calibrated monitors in a treated room is worth a lot. A pro master is often in the $40–$150 per song range for indie work. Middle ground: master it yourself, then compare against an online AI master and a reference track, level-matched.`,
        },
        {
          type: 'keyNumbers',
          title: 'Numbers to remember',
          items: [
            { label: 'Typical mastering EQ move', value: '0.5–2 dB', note: 'More than ~3 dB? Fix the mix.' },
            { label: 'Glue compression', value: '1–2 dB GR', note: 'Barely moving the needle.' },
            { label: 'True-peak ceiling', value: '−1 dBTP', note: 'Safe default for streaming.' },
            { label: 'Streaming reference', value: '≈ −14 LUFS', note: 'A reference, not a target you must hit.' },
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your mix has a buried vocal. What is the right move?',
              choices: ['Boost 2–4 kHz a lot in mastering', 'Go back to the mix and raise the vocal', 'Use a multiband compressor on the master', 'Push the limiter harder'],
              answer: 1,
              explain: 'Mastering processes the whole stereo file. Boosting the vocal range also boosts guitars, cymbals and pick attack. Balance problems are fixed in the mix.',
            },
            {
              q: 'Which of these is NOT part of a mastering engineer’s job?',
              choices: ['Making an EP sound consistent', 'Checking for clicks and bad fades', 'Re-balancing the snare against the kick', 'Embedding ISRC codes and track order'],
              answer: 2,
              explain: 'Changing the balance between individual instruments is mixing. (Stem mastering blurs the line a little, but it’s still broad strokes.)',
            },
            {
              q: 'Why did early "mastering" exist at all?',
              choices: ['To make songs louder for radio', 'Vinyl cutting has physical limits (bass width, phase, sibilance)', 'Tape machines could not play back mixes', 'To add reverb'],
              answer: 1,
              explain: 'The cutting engineer had to make the audio physically fit a groove, which meant EQ and compression. The role evolved from there.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Critical-listening warm-up',
          body: `Pick one song you love in your genre (your future **[[reference track]]**). Listen on three systems: earbuds/phone speaker, headphones, and a car or Bluetooth speaker. Write down three words for the low end, mids and highs on each. That is the "translation" a master is supposed to achieve. Save the song; you’ll level-match against it later in this module.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm14-preparing-your-mix',
      title: 'Preparing Your Mix for Mastering',
      summary: 'Export a pre-master that gives mastering room to work: right format, right peaks, no master limiter, full tails.',
      minutes: 10,
      xp: 55,
      level: 'intermediate',
      objectives: [
        'Export a 24-bit or 32-bit float WAV at the session sample rate',
        'Leave headroom (peaks about −6 to −3 dBFS) and remove master-bus limiting',
        'Include tails, trim silence sensibly, and name/label files properly',
      ],
      steps: [
        {
          type: 'text',
          title: 'What a pre-master is',
          body: `A **[[pre-master]]** is the stereo mixdown you hand to mastering (yours or someone else’s). It should be the *best version of the mix* with **no loudness tricks applied**, so the mastering stage has [[headroom]] to work with and isn’t fighting a limiter that’s already baked in.`,
        },
        {
          type: 'keyNumbers',
          title: 'The pre-master spec',
          items: [
            { label: 'Format', value: 'WAV/AIFF', note: 'Never MP3/AAC for mastering.' },
            { label: 'Bit depth', value: '24-bit or 32-bit float', note: 'Float can’t clip internally.' },
            { label: 'Sample rate', value: 'Session rate', note: '44.1 or 48 kHz. Don’t convert.' },
            { label: 'Peak level', value: '−6 to −3 dBFS', note: 'Just leaves room. Exact number is not magic.' },
            { label: 'Master limiter', value: 'Off', note: 'Or provide both versions.' },
            { label: 'Tail', value: '1–3 s extra', note: 'Let reverb and delay ring out.' },
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "There must be exactly −6 dB of headroom"',
          body: `In a 32-bit float pipeline, a mix peaking at −1 dBFS or −10 dBFS is equally fine; mastering just turns it up or down. What actually matters: **no clipping**, and **no limiter/clipper on the master bus that you’re relying on for the sound**. The "−6 dB" advice is a sensible habit, especially if your file will be 24-bit fixed point and if analog-modeled plugins on the mastering side behave best around their nominal level.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'The master-bus glue question',
          body: `If you mixed *into* a bus compressor (say 2 dB of glue on the mix bus) and the mix sounds wrong without it, **leave it on**. It’s part of the mix. What you remove is the **final limiter or clipper** that you put on just to hear it loud. Many engineers send both: "mix_v7_nolimit.wav" and "mix_v7_limited_ref.wav" so the mastering engineer hears your intent.`,
        },
        {
          type: 'steps',
          title: 'Pre-master checklist',
          items: [
            { title: 'Bypass the master limiter', body: 'Disable any limiter, clipper or "maximizer" on the master. Keep intentional mix-bus processing.' },
            { title: 'Check the peaks', body: 'Play the loudest section. The master peak meter should stay below about −3 dBFS. If it’s higher, pull the master fader or (better) all track faders down a little.' },
            { title: 'Set the export range', body: 'Start just before the first sound (a few ms of silence is fine), end after the last reverb/delay tail fully decays.' },
            { title: 'Turn off normalize and dither', body: 'Normalizing changes level unpredictably; dither is applied once, at the very last stage. For 32-bit float there’s no need for [[dither]] at all.' },
            { title: 'Mono/stereo', body: 'Export a stereo interleaved file (one file with L and R), not split mono.' },
            { title: 'Name it clearly', body: 'Artist_Song_premaster_48k24_v3.wav. Add notes: tempo, any intentional distortion, references, problem areas.' },
          ],
        },
        {
          type: 'daw',
          title: 'Export a pre-master in your DAW',
          intro: 'Bypass the master limiter first, then:',
          steps: {
            bandlab: [
              'In the Mix Editor, open the **Master** track effects and switch off any limiter/compressor preset you added for loudness.',
              'Use the project menu (**File**) and choose **Download** / **Export** → **WAV** (WAV is higher quality than MP3; pick WAV).',
              'BandLab’s export options are limited (you can’t always choose bit depth), so treat this as a best-effort pre-master and **don’t** apply BandLab Mastering to the file you plan to master elsewhere.',
            ],
            reaper: [
              'Bypass limiters on the **Master** track (click the FX button, untick the plugin).',
              '**File → Render…** (Ctrl+Alt+R). Source: **Master mix**. Bounds: **Entire project** or **Time selection**.',
              'Check **Tail** and enter e.g. 2000 ms so reverbs ring out.',
              'Output format **WAV**, **WAV bit depth: 24 bit PCM** or **32 bit FP**. Sample rate: same as the project.',
              'Leave **Normalize/Limit** unchecked and dither off for 24/32-bit. Click **Render**.',
              'Bonus: after render, REAPER shows render statistics (peak, loudness). Glance at them.',
            ],
            garageband: [
              'Show the master track (**Track → Show Master Track**) and make sure no loudness-boosting master effects are on.',
              'Set the cycle region (yellow bar) to cover the whole song plus the tail, or turn cycle off to export the full song.',
              '**Share → Export Song to Disk…**, choose **WAVE** (or AIFF) and the highest quality (24-bit).',
            ],
            ableton: [
              'Deactivate the Limiter on the **Main** track (click the device on/off button).',
              'Select the range in Arrangement View (include a bar of tail), then **File → Export Audio/Video…** (Ctrl+Shift+R).',
              'Rendered Track: **Main**. File Type **WAV**, Bit Depth **24** or **32**, Sample Rate same as project.',
              '**Normalize: Off**, **Dither: No Dither** for 24/32-bit. Export.',
            ],
            fl: [
              'Disable the limiter on the **Master** mixer insert (note: FL’s default template has a **Fruity Limiter** on the master; bypass it).',
              '**File → Export → Wave file…** (Ctrl+R).',
              'Mode: **Full song**. Tail: **Leave remainder** (lets reverbs ring out). Format: **WAV**, Depth **24Bit int** or **32Bit float**.',
              'Uncheck dithering for 24/32-bit; keep resampling at the default high quality. Start.',
            ],
            logic: [
              'Bypass the Limiter/Adaptive Limiter on **Stereo Out**.',
              '**File → Bounce → Project or Section…** (Cmd+B).',
              'Destination **PCM**, File Format **WAVE**, Resolution **24-bit** (or 32-bit float), Sample Rate same as project, Dithering **None**.',
              'Enable **Include Audio Tail**, Normalize **Off**. Bounce.',
            ],
            studiopro: [
              'Bypass any limiter on the **Main** output channel.',
              '**Song → Export Mixdown…**, set the range to the song (or between loop markers including tail).',
              'Format **Wave**, resolution **24 Bit** or **32 Bit float**, same sample rate. Uncheck any normalize option.',
            ],
            cubase: [
              'Bypass limiters on the **Stereo Out**.',
              'Set the left/right locators around the song plus tail, then **File → Export → Audio Mixdown…**.',
              'Channel: **Stereo Out**, File Type **Wave**, Bit Depth **24 Bit** or **32 Bit (float)**, Sample Rate same as project.',
            ],
            protools: [
              'Bypass limiters on the master fader.',
              'Select the timeline range including tail, then **File → Bounce Mix…** (Ctrl+Alt+B).',
              'File type **WAV**, Format **Interleaved**, Bit Depth **24** or **32 Float**, same sample rate. Choose **Offline** for speed if your plugins allow it.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Mastering engineers’ top complaints',
          body: `1. "There’s a limiter on it and I can’t undo it." 2. "The reverb tail is chopped off." 3. "It’s an MP3." 4. "It clips." 5. "The file is 44.1 but the session was 48 (or vice versa) and it was converted badly." 6. "No notes: is the distortion on the vocal intentional?" Avoid all six and you’re ahead of most clients.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your session is 48 kHz. What sample rate should the pre-master be?',
              choices: ['44.1 kHz because that’s CD', '96 kHz for quality', '48 kHz, same as the session', 'Doesn’t matter'],
              answer: 2,
              explain: 'Export at the session rate. Any conversion to a delivery format (e.g. 44.1 kHz/16-bit) happens once, at the final stage.',
            },
            {
              q: 'Which processing should usually be REMOVED before exporting a pre-master?',
              choices: ['Bus compression you mixed into', 'The final limiter you added just to hear it loud', 'Reverb sends', 'Track EQ'],
              answer: 1,
              explain: 'The final loudness limiter is the mastering stage’s job. Intentional mix-bus glue that shapes the sound can stay.',
            },
            {
              q: 'You export as 32-bit float. Should you add dither?',
              choices: ['Yes, always', 'No, dither is only needed when reducing to a lower fixed bit depth like 16-bit', 'Only for MP3', 'Only if it’s quiet'],
              answer: 1,
              explain: 'Dither masks quantization error when you reduce bit depth (e.g. to 16-bit). A float file has no such reduction.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Make your first proper pre-master',
          body: `Take any mix you have (even a phone recording you imported into BandLab or a DAW). Remove any master limiter, check peaks are under −3 dBFS, and export a 24-bit WAV with a 2-second tail. Name it with the convention above. Then export a second version *with* your limiter, labelled "_ref". You’ll meter both in the loudness lesson.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm14-mastering-chain',
      title: 'The Mastering Chain',
      summary: 'EQ, glue, saturation, imaging, limiter, dither: what each stage does, how much, and why the order matters.',
      minutes: 13,
      xp: 65,
      level: 'intermediate',
      objectives: [
        'Name the standard mastering chain stages and their typical settings',
        'Understand why the limiter comes last and dither is final',
        'Use level-matched bypass to judge every move honestly',
      ],
      steps: [
        {
          type: 'text',
          title: 'A typical chain',
          body: `There is no single correct chain, but most masters follow the same logic: **fix → shape → glue → color → width → loudness → delivery**.

1. **Corrective EQ**: high-pass rumble (~20–30 Hz), tame a resonance, notch a harsh spike. Surgical, small.
2. **[[dynamic eq|Dynamic EQ]] / [[multiband compression|Multiband]]** (optional): only when a problem comes and goes (e.g. bass notes that boom, harshness only in loud choruses).
3. **Glue compression**: a slow-ish attack (10–30 ms), auto/medium release, low ratio (1.5:1–2:1), **1–2 dB** of gain reduction. Makes the mix feel like one performance.
4. **Saturation / tape** (subtle): adds harmonics, rounds peaks. Easy to overdo.
5. **Stereo imaging**: often *narrowing* the lows (mono below ~100–150 Hz), maybe a touch of side-channel air via [[mid/side]] EQ.
6. **Tonal EQ**: broad musical shelves to match references.
7. **[[limiter|Limiter]]**: raises level, catches peaks, set to a [[true peak]] [[ceiling]] like −1 dBTP.
8. **[[dither|Dither]]**: only when reducing bit depth (e.g. to 16-bit), and always **last**.
9. **Metering**: loudness, true peak, correlation, spectrum, after everything.`,
        },
        {
          type: 'widget',
          widget: 'mastery-master-chain',
          title: 'Build the chain',
          caption: 'Drag the cards into an order, then hear it on the demo mix. Use the level-matched bypass: louder always sounds "better", so compare at equal loudness.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Why the limiter is last',
          body: `A limiter’s job is to guarantee nothing passes its ceiling. Anything you put **after** it (EQ boost, saturation, stereo widener) can push peaks back over the ceiling and cause clipping or [[inter-sample peak|inter-sample overs]] after encoding. The only thing allowed after the limiter is **dither** (and meters), because dither adds a tiny amount of noise at the −90 dB level and doesn’t change peaks meaningfully.`,
        },
        {
          type: 'table',
          title: 'Starting points (then adjust by ear)',
          headers: ['Stage', 'Typical setting', 'You’ve gone too far when…'],
          rows: [
            ['HPF', '18–30 Hz, gentle slope', 'Kick loses weight'],
            ['Corrective EQ', 'Narrow cut 1–3 dB', 'You’re cutting 5+ dB (mix problem)'],
            ['Glue comp', '2:1, attack 10–30 ms, auto release, 1–2 dB GR', 'Drums lose snap, chorus doesn’t lift'],
            ['Saturation', 'Drive until you hear it, then back off', 'Cymbals get crunchy, low end fuzzes'],
            ['Imaging', 'Mono below ~120 Hz; width ±10%', 'Mono check makes guitars vanish'],
            ['Limiter', 'Ceiling −1 dBTP, 2–4 dB GR peak on loud parts', 'Transients flatten, distortion, pumping'],
            ['Dither', 'On only for 16-bit export', 'Applied twice, or on a float file'],
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Louder = "better" (the oldest trap)',
          body: `Humans reliably prefer the louder of two versions, even by 0.5–1 dB. Every plugin that adds gain will "sound better" in a careless A/B. Always use the output/gain knob to **match loudness** before comparing bypass. Many mastering plugins (Ozone, FabFilter) have a built-in "gain match" or "equal loudness bypass" button for exactly this reason.`,
        },
        {
          type: 'text',
          title: 'Mid/side and mono lows',
          body: `[[mid/side|Mid/side]] processing splits stereo into **Mid** (what’s identical in both speakers: kick, bass, lead vocal, snare) and **Side** (the differences: wide guitars, room, reverb). In mastering you can EQ them separately: a small high-shelf on the sides adds "air and width"; a high-pass on the sides below ~100–150 Hz makes the low end **mono**, which keeps bass punchy on club systems and safe for vinyl. Double-tracked guitars live mostly in the sides, so watch those guitar-heavy choruses when you push side EQ.`,
        },
        {
          type: 'daw',
          title: 'Build a basic chain with stock plugins',
          intro: 'Put these on the master/main output in this order. Stock tools are enough to learn.',
          steps: {
            bandlab: [
              'BandLab’s master effects are preset-based. Add a gentle EQ and compressor preset on the **Master** track if available, keep it subtle.',
              'For final loudness, BandLab offers free **BandLab Mastering** (presets like Universal, Fire, Clarity, Tape) on the exported song. Compare its result level-matched against your un-mastered mix.',
            ],
            reaper: [
              'On the **Master** track click **FX** and add, in order: **ReaEQ** (HPF band ~25 Hz, small shelves), **ReaComp** (ratio 2:1, attack 20 ms, ~1–2 dB GR), optional **ReaXcomp** (multiband), then a limiter (REAPER includes **ReaLimit**; JS limiters are also available).',
              'Set the limiter ceiling to −1 dB (true peak mode if offered).',
              'Add **JS: Loudness Meter Peak/RMS/LUFS (Cockos)** after the limiter to read LUFS and true peak.',
            ],
            garageband: [
              '**Track → Show Master Track**, select it, open **Smart Controls** (B) and the plugin slots.',
              'Add **Channel EQ** (gentle), **Compressor** (low ratio), and **Adaptive Limiter** last (Out Ceiling around −1 dB).',
            ],
            ableton: [
              'On the **Main** track add: **EQ Eight** (HPF ~25 Hz; switch to M/S mode for side-only moves), **Glue Compressor** (ratio 2, attack 10–30 ms, auto release, 1–2 dB GR), optional **Saturator** (subtle), **Utility** (Bass Mono, ~120 Hz), and **Limiter** last (ceiling −1 dB).',
              'Ableton has no built-in LUFS meter in many versions; add the free **Youlean Loudness Meter** after the Limiter.',
            ],
            fl: [
              'Select the **Master** mixer insert. Load **Fruity Parametric EQ 2** (HPF ~25 Hz), **Fruity Compressor** or **Fruity Limiter** in COMP mode for glue, optional **Maximus** (multiband), and **Fruity Limiter** last, ceiling around −1 dB.',
              'Watch out: FL’s default template already has a Fruity Limiter on the master. Make sure you only have one final limiter, at the end.',
            ],
            logic: [
              'On **Stereo Out**: **Channel EQ** (or Linear Phase EQ), **Compressor** (Vintage VCA or Platinum Digital, 2:1, ~1–2 dB GR), optional **ChromaGlow** for saturation, **Stereo Spread/Direction Mixer** if needed, then **Adaptive Limiter** or **Limiter** with True Peak Detection.',
              'Add **Loudness Meter** (Metering category) at the very end.',
              'Logic also has a **Mastering Assistant** on the Stereo Out: use it as a reference starting point, then judge by ear.',
            ],
            studiopro: [
              'Mastering in Studio Pro (Studio One heritage) can happen on the Main channel or on the dedicated **Project** page, where songs are assembled and loudness information is shown per track.',
              'Typical stock chain: **Pro EQ** → **Compressor** (or Fat Channel) → optional **Tricomp** / saturation → **Binaural Pan** for width → **Limiter** last.',
            ],
            cubase: [
              'On **Stereo Out** inserts: **Frequency** or **StudioEQ**, **Compressor** / **Vintage Compressor**, optional **Magneto II** (tape saturation), **Imager** (Cubase Pro), then **Maximizer** or **Brickwall Limiter** last.',
              'Use **SuperVision** with the **Loudness** module for LUFS and true peak.',
            ],
            protools: [
              'On the master fader inserts: **EQ III**, **Dyn3 Compressor/Limiter**, optional saturation, then **Maxim** (Avid’s stock peak limiter) last.',
              'Remember that a master fader’s inserts are post-fader in Pro Tools.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: "less is more"',
          body: `Recurring advice from mastering pros on forums: **"If the mix is good, a great master might be just a limiter and a 0.5 dB shelf."** Long chains of 12 plugins usually mean the mix needs work, or the engineer is processing for the sake of it. Each stage should have a clear reason you can name.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Where does dither go?',
              choices: ['First, to prepare the signal', 'Before the limiter', 'Last, after the limiter, only when reducing bit depth', 'On every track'],
              answer: 2,
              explain: 'Dither is applied once, at the final bit-depth reduction. Any processing after it would re-quantize and defeat its purpose.',
            },
            {
              q: 'How much gain reduction is typical for mastering glue compression?',
              choices: ['1–2 dB', '6–8 dB', '10+ dB', 'None ever'],
              answer: 0,
              explain: 'Mastering glue is gentle. More than a few dB starts to audibly change the groove and punch.',
            },
            {
              q: 'Why mono the low end?',
              choices: ['Bass is louder in mono', 'It keeps bass punchy and consistent on club/mono systems and safer for vinyl cutting', 'It removes the kick', 'Streaming services require it'],
              answer: 1,
              explain: 'Out-of-phase stereo bass can cancel on mono systems and causes problems for vinyl. Mono lows sound tighter and translate better.',
            },
            {
              q: 'Your EQ boost "sounds better" when you un-bypass it. What should you check first?',
              choices: ['The Q value', 'Whether it’s simply louder; match the levels and compare again', 'The sample rate', 'Nothing, trust it'],
              answer: 1,
              explain: 'Louder almost always sounds better. Level-matched comparison is the only honest A/B.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Three-plugin master',
          body: `Take your pre-master from the last lesson. Build a chain with only three stock plugins: EQ (one HPF + at most one broad move), glue compressor (1–2 dB), limiter (ceiling −1 dB). Bounce it. Then level-match against your reference track and write one sentence: what’s different in the lows, mids and highs?`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm14-loudness-lufs',
      title: 'Loudness, LUFS & the Loudness War',
      summary: 'How loudness is measured, what streaming normalization does to your master, and why louder isn’t better anymore.',
      minutes: 15,
      xp: 80,
      level: 'intermediate',
      objectives: [
        'Read momentary, short-term and integrated LUFS, LRA and true peak',
        'Understand streaming loudness normalization and its approximate reference levels',
        'Hear why an over-limited master sounds smaller once normalized',
      ],
      steps: [
        {
          type: 'text',
          title: 'Peaks are not loudness',
          body: `A [[dbfs|dBFS]] peak meter tells you the highest sample value, which is about *clipping*, not about how loud a song **feels**. Perceived loudness depends on average energy over time, and on frequency (our ears are much more sensitive around 2–5 kHz than at 50 Hz).

That’s why the broadcast world standardized **[[lufs|LUFS]]** (Loudness Units relative to Full Scale) in ITU-R BS.1770 and EBU R128. A LUFS meter:
- applies **[[k-weighting|K-weighting]]**: a high shelf (+4 dB above ~1.5 kHz, modelling the head) and a high-pass (rolling off below ~100 Hz),
- measures mean-square energy over a time window,
- reports it on a dB-like scale where **1 LU = 1 dB**.`,
        },
        {
          type: 'table',
          title: 'The loudness readouts',
          headers: ['Reading', 'Window', 'What it tells you'],
          rows: [
            ['[[momentary loudness|Momentary]] (M)', '400 ms', 'Instant loudness: drum hits, the loudest word'],
            ['[[short-term loudness|Short-term]] (S)', '3 s', 'Section loudness: verse vs chorus'],
            ['[[integrated loudness|Integrated]] (I)', 'Whole song, gated', 'The single number streaming services use'],
            ['[[lra|LRA]] (Loudness Range)', 'Distribution of short-term values', 'Macro-dynamics: how much louder the loud parts are'],
            ['[[true peak|True peak]] (dBTP)', '4× oversampled', 'Real peak between samples, after D/A or encoding'],
            ['[[plr|PLR]] / [[crest factor]]', 'Peak minus loudness', 'Micro-dynamics: punch left in the transients'],
          ],
          caption: 'Integrated loudness ignores silence: it uses an absolute gate at −70 LUFS and a relative gate 10 LU below the ungated level, so quiet fades don’t drag the number down.',
        },
        {
          type: 'text',
          title: 'Loudness normalization changed the game',
          body: `Streaming services measure each track’s integrated loudness and apply **[[loudness normalization]]**: they turn loud tracks **down** (and some turn quiet tracks up, with limits) so that listeners don’t have to ride the volume between songs.

The consequence: if your master is −8 LUFS and the service plays at about −14, it simply gets turned down ~6 dB. You *spent* dynamics to buy loudness, and the loudness was taken away. What’s left is a flatter, more distorted song played at the same level as everyone else.`,
        },
        {
          type: 'table',
          title: 'Platform normalization (approximate, and these change!)',
          headers: ['Platform', 'Reference level', 'Notes'],
          rows: [
            ['Spotify', '≈ −14 LUFS integrated', '"Loud" setting ≈ −11, "Quiet" ≈ −19. Quiet tracks turned up only as far as peak headroom allows (they recommend −1 dBTP, or −2 dBTP if your master is louder than −14).'],
            ['Apple Music', '≈ −16 LUFS', 'Sound Check; enabled by default on newer versions.'],
            ['YouTube', '≈ −14 LUFS', 'Turns loud tracks down; generally does not turn quiet ones up.'],
            ['Amazon Music', '≈ −14 LUFS (reported)', 'Approximate; varies by device.'],
            ['Tidal', '≈ −14 LUFS', 'Album normalization by default (preserves song-to-song differences).'],
            ['SoundCloud', 'No standard normalization (historically)', 'Loud masters still play louder here.'],
          ],
          caption: 'Treat these as references, not rules. Services change their algorithms and defaults; check current help pages before you obsess.',
        },
        {
          type: 'widget',
          widget: 'mastery-loudness-war',
          title: 'The Loudness War Simulator',
          caption: 'Push the limiter: watch the waveform turn into a brick and the LUFS climb. Then switch on streaming normalization and listen: the squashed master now sounds smaller, not bigger.',
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'The loudness war',
          body: `From the mid-1990s into the 2010s, labels competed to have the loudest CD, using ever more aggressive digital limiting. Famous casualties: **Metallica’s *Death Magnetic* (2008)**, whose CD was so clipped that fans noticed the *Guitar Hero III* game versions (less limited) sounded better, sparking petitions and press coverage. Oasis’ *(What’s the Story) Morning Glory?* and Red Hot Chili Peppers’ *Californication* are also often cited. Engineers like Bob Katz pushed back (the K-System, "Dynamic Range Day"). Streaming normalization in the 2010s removed most of the reason to be loud, though many genres still master hot for the *sound* of density.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "You must master to −14 LUFS"',
          body: `No. −14 is roughly where Spotify will *play* you, not a target. Plenty of excellent rock, pop, hip-hop and EDM masters sit around −10 to −7 LUFS integrated because the genre’s sound includes density and saturation; they get turned down and still sound great because they were limited *well*. A sparse acoustic song might sound best at −16. **Master for the song, not the number.** What you should avoid is pushing past the point where the music falls apart, just to win a loudness race nobody is running anymore.`,
        },
        {
          type: 'widget',
          widget: 'mastery-lufs-meter',
          props: { allowUpload: true },
          title: 'Meter it for real',
          caption: 'Meter the demo master, or upload your own mix/master (stays in your browser). Read integrated LUFS, LRA, true peak and PLR, and see how each platform would adjust it.',
        },
        {
          type: 'keyNumbers',
          title: 'Loudness numbers worth memorizing',
          items: [
            { label: 'Streaming reference', value: '≈ −14 LUFS', note: 'Spotify/YouTube/Tidal (approx.)' },
            { label: 'Apple Sound Check', value: '≈ −16 LUFS', note: 'Approx.' },
            { label: 'True-peak ceiling', value: '−1 dBTP', note: '−2 dBTP for very loud masters' },
            { label: 'EBU R128 broadcast', value: '−23 LUFS', note: 'TV/radio in Europe (US ATSC A/85: −24 LKFS)' },
            { label: 'Loud modern masters', value: '−10 to −6 LUFS', note: 'Genre-dependent; dense, saturated' },
            { label: 'Healthy PLR', value: '≥ ~8–10 dB', note: 'Below ~6 dB usually sounds squashed' },
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Why true peak, not sample peak',
          body: `Samples are dots; the analog waveform rebuilt from them can swing **between** the dots higher than any sample. These [[inter-sample peak|inter-sample peaks]] can clip a cheap D/A converter or, more often, the MP3/AAC/Ogg encoder a streaming service uses. A true-peak meter oversamples (4× in BS.1770) to estimate the real peak. Set your limiter to true-peak mode with a −1 dBTP ceiling and you’re safe.`,
        },
        {
          type: 'daw',
          title: 'Measure LUFS in your DAW',
          intro: 'Put the meter at the very end of the master chain, after the limiter. Play the whole song from start to end for an accurate integrated reading.',
          steps: {
            bandlab: [
              'BandLab’s web Mix Editor doesn’t have a full LUFS meter. Export a WAV and drop it into this app’s **LUFS meter** above, or into a free desktop meter later.',
            ],
            reaper: [
              'Add **JS: Loudness Meter Peak/RMS/LUFS (Cockos)** as the last plugin on the Master. It shows momentary, short-term, integrated, LRA and true peak.',
              'Alternatively, in **File → Render…** use **Dry run (no output)**: REAPER reports the loudness statistics of the render without writing a file.',
            ],
            garageband: [
              'GarageBand has no built-in LUFS meter. Export the song and measure it here, or use a free meter app; upgrading to Logic gets you the **Loudness Meter** plugin.',
            ],
            ableton: [
              'Add the free **Youlean Loudness Meter 2** (VST3) as the last device on the **Main** track and play the song from start to finish.',
            ],
            fl: [
              'Add the free **Youlean Loudness Meter 2** in the last slot of the **Master** insert (after Fruity Limiter) and play the full song.',
            ],
            logic: [
              'On **Stereo Out**, add **Metering → Loudness Meter** (shows M, S, I in LUFS and LU range). Reset it, then play the whole song.',
            ],
            studiopro: [
              'On the **Project** page, each track shows loudness information (integrated LUFS, true peak, LRA) after you update/analyze it. You can also add a level meter set to a loudness mode on the Main channel.',
            ],
            cubase: [
              'Open **SuperVision** on the Stereo Out (last insert) and choose the **Loudness** module. Cubase Pro can also show loudness stats in the export workflow.',
            ],
            protools: [
              'Use a loudness meter plugin on the master (Avid’s **Pro Limiter** includes loudness metering; free third-party meters like Youlean work too).',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your master measures −8 LUFS integrated. Roughly what will Spotify (normal setting) do?',
              choices: ['Turn it up 6 dB', 'Turn it down about 6 dB', 'Leave it alone', 'Reject the upload'],
              answer: 1,
              explain: '−8 to −14 is a 6 dB difference, so it plays about 6 dB quieter. The loudness you bought with limiting is removed.',
            },
            {
              q: 'Which reading do streaming services normalize to?',
              choices: ['Momentary loudness', 'Sample peak', 'Integrated loudness', 'RMS of the chorus'],
              answer: 2,
              explain: 'Integrated loudness is the gated average over the whole track: one number per song (or per album in album mode).',
            },
            {
              q: 'Why aim for −1 dBTP rather than 0 dBFS sample peak?',
              choices: ['It sounds louder', 'Inter-sample peaks and lossy encoding can push a 0 dBFS master into clipping', 'Spotify rejects 0 dBFS files', 'Dither needs room'],
              answer: 1,
              explain: 'Reconstructed waveforms and encoders can overshoot the sample peaks; true-peak headroom prevents encoding distortion.',
            },
            {
              q: 'Two masters are normalized to −14 LUFS. One had a PLR of 12 dB, the other 5 dB. Which usually sounds punchier?',
              choices: ['The 5 dB one', 'The 12 dB one', 'Identical', 'Depends only on EQ'],
              answer: 1,
              explain: 'Higher PLR means the transients rise further above the average loudness: more punch at the same loudness.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'The normalization test',
          body: `Meter three things in the LUFS widget (or a DAW meter): your "_ref" limited mix, your un-limited pre-master, and (if you can get a WAV) a commercial track in your genre. Write down integrated LUFS, true peak and PLR for each. Then compute how much Spotify would turn each one down. Listen to your limited mix turned down by that amount next to the pre-master: which one actually sounds better?`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm14-tools-and-delivery',
      title: 'Mastering Tools, Delivery & Albums',
      summary: 'Free and paid mastering tools, AI mastering as a reference, delivery formats, album sequencing, ISRC and DDP.',
      minutes: 12,
      xp: 60,
      level: 'intermediate',
      objectives: [
        'Choose a free mastering toolkit and know the industry-standard paid options',
        'Use AI mastering as a reference, not a crutch',
        'Deliver the right formats and assemble an EP/album with consistent loudness and spacing',
      ],
      steps: [
        {
          type: 'table',
          title: 'The toolkit',
          headers: ['Tool', 'Type', 'Price (approx.)', 'Why people use it'],
          rows: [
            ['Youlean Loudness Meter 2', 'LUFS/true-peak meter', 'Free (Pro paid)', 'Clear graph, platform presets; the default free meter'],
            ['LoudMax', 'Limiter', 'Free', 'Two knobs (threshold, output), surprisingly transparent'],
            ['TDR Limiter 6 GE', 'Multi-stage limiter', 'Free', 'Compressor + peak + true-peak limiting stages'],
            ['Your DAW’s stock EQ/comp/limiter', 'Everything', 'Included', 'Enough to make a great master; learn these first'],
            ['iZotope Ozone', 'Mastering suite', 'Elements cheap → Advanced several hundred $', 'Master Assistant, maximizer, imager, matching EQ'],
            ['FabFilter Pro-L 2', 'Limiter', '≈ $200', 'Industry-favorite limiter: styles, true peak, great metering'],
            ['LANDR / eMastered / BandLab Mastering', 'Online AI mastering', 'BandLab free; others subscription/per-track', 'Quick reference masters'],
          ],
          caption: 'Prices change often; check the vendor. Sales (especially Black Friday) cut many of these by 50%+.',
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: AI mastering',
          body: `The common view: AI mastering is **a useful reference, not magic**. Upload your mix, get a master, then compare level-matched with your own attempt. If the AI version has more low end or more air, that tells you something about your mix. Downsides: it can’t tell that the distorted vocal is intentional, it tends toward generic "loud and bright", and it can’t ask you questions. Great for demos and quick social posts; a human (or your own careful work) for the release that matters.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Plugin hoarding alert',
          body: `You do not need Ozone to start. A stock EQ, a stock compressor, LoudMax or TDR Limiter 6 GE, and Youlean will get you 95% of the way. Spend the money on headphones you know well, or a pro master for your best song.`,
        },
        {
          type: 'table',
          title: 'Delivery formats',
          headers: ['Destination', 'Format', 'Notes'],
          rows: [
            ['Streaming distributors', 'WAV 16-bit/44.1 kHz minimum; many accept 24-bit hi-res', 'Distributor-dependent. Upload lossless; the service encodes.'],
            ['Apple Digital Masters', '24-bit (hi-res preferred)', 'Formerly "Mastered for iTunes"; check encoding with Apple’s tools.'],
            ['CD replication', '16-bit/44.1 kHz, delivered as [[ddp|DDP]] image', 'Includes track order, gaps, ISRCs, CD-Text. Dither to 16-bit.'],
            ['Vinyl pre-master', '24-bit WAV, per side', 'Less limiting, mono bass, controlled sibilance; side length matters.'],
            ['Promo / socials', 'High-bitrate MP3 or AAC', 'Never your only archive copy.'],
            ['Sync / licensing', 'Main, instrumental, a cappella, TV mix, stems', 'Music supervisors love options.'],
          ],
        },
        {
          type: 'text',
          title: 'Mastering an EP or album',
          body: `Album mastering adds three jobs:
- **Consistent perceived loudness**: not identical LUFS numbers! A ballad should feel softer than the banger, but no song should jump out. Match by ear at the transitions.
- **Sequencing & spacing**: track order, gaps (often 1–3 s, or crossfades for continuous albums), fade-outs. Listen to the last 10 s of one song into the first 10 s of the next.
- **Metadata**: each recording gets its own [[isrc|ISRC]]; the release gets a UPC (your distributor usually issues both). On CD these are written into the DDP.

Tidal’s album normalization (and Spotify’s album mode) keep your intended song-to-song differences, which is another reason to make those differences musical rather than accidental.`,
        },
        {
          type: 'daw',
          title: 'Assembling an EP',
          steps: {
            bandlab: [
              'BandLab is song-based: master each song (BandLab Mastering or your own), then check them back to back in a playlist before uploading.',
            ],
            reaper: [
              'Create a new project and drag in each mastered WAV on one track. Space them with gaps, add fades, then use **Regions** (one per song, Shift+R) and the **Region/Marker Manager** to name them.',
              'Render with **Region render matrix** or **Bounds: Project regions** to export each song as its own file. REAPER can also write DDP via the render format list.',
            ],
            garageband: [
              'Import the mastered songs onto one track, line them up with gaps, and listen to transitions. Export each song separately for distribution.',
            ],
            ableton: [
              'Drop each master into one audio track in Arrangement View, set gaps, adjust Clip Gain for consistent feel, and export each range separately (select range → Export Audio/Video).',
            ],
            fl: [
              'Place each master as an audio clip in the Playlist, check transitions, then export each one with a time selection (or render them individually from their own projects).',
            ],
            logic: [
              'Use one project with each master on a track; use Markers to name songs and **Bounce** each marker range, or simply check transitions and bounce each song project separately.',
            ],
            studiopro: [
              'Create a **Project** (File → New Project) and add your Songs: the Project page links back to each Song, shows loudness per track, lets you set gaps/crossfades, and exports images, DDP and individual files.',
            ],
            cubase: [
              'Arrange the masters in one project; Cubase Pro users can also use Steinberg’s **WaveLab** (separate app) for montage/DDP work.',
            ],
            protools: [
              'Line the masters up in one session with markers per song; bounce each marker selection. Dedicated tools like WaveLab or Sequoia are typical for DDP.',
            ],
          },
        },
        {
          type: 'checklist',
          title: 'Release-ready master checklist',
          items: [
            'Listened top to bottom on headphones, speakers, phone and car',
            'Level-matched against a reference track',
            'Integrated LUFS noted; true peak ≤ −1 dBTP',
            'No clicks at the start, no chopped tail at the end',
            'Mono check: nothing important vanishes',
            'Correct format for the destination (dither only if reducing to 16-bit)',
            'Files named Artist – Title, with ISRC/track order documented',
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'What’s the best way to use an AI mastering service?',
              choices: ['As the final master for every release, unheard', 'As a level-matched reference to learn what your mix or master is missing', 'Only for vinyl', 'Never, it’s cheating'],
              answer: 1,
              explain: 'AI masters are quick, useful comparisons. Judge them level-matched and decide with your ears.',
            },
            {
              q: 'A DDP image is used for…',
              choices: ['Spotify uploads', 'CD replication', 'Vinyl cutting', 'Dolby Atmos'],
              answer: 1,
              explain: 'DDP (Disc Description Protocol) is the standard way to deliver a CD master: audio, track markers, ISRCs and CD-Text in one verified package.',
            },
            {
              q: 'On an EP, should every song hit the same integrated LUFS?',
              choices: ['Yes, exactly', 'No: they should feel consistent; a ballad can be quieter than the loud single', 'Only the first song matters', 'Use −23 LUFS for all'],
              answer: 1,
              explain: 'Album mastering is about musical consistency at transitions, not identical numbers.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Free mastering toolkit + AI shootout',
          body: `When you have a computer: install Youlean Loudness Meter 2 and one free limiter (LoudMax or TDR Limiter 6 GE). Until then: run a mix through **BandLab Mastering** (free) and compare it in this app’s LUFS meter against your own three-plugin master. Note integrated LUFS, true peak and PLR of each, then listen level-matched. Which one would you release, and why?`,
        },
      ],
    },
  ],
};

export default mod;
