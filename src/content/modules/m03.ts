import type { Module } from '../types';

const mod: Module = {
  id: 'm03',
  code: 'M3',
  title: 'Building a Home Studio',
  tagline: 'Interfaces, mics, headphones, monitors, and the phone/USB-mic path.',
  room: 'gear',
  color: '#fb923c',
  icon: '🎙️',
  lessons: [
    /* ------------------------------------------------------------------ */
    /* 1. Minimum viable studio                                            */
    /* ------------------------------------------------------------------ */
    {
      id: 'm03-minimum-viable-studio',
      title: 'The Minimum Viable Studio',
      summary: `What you actually need to make a great-sounding guitar + vocal recording, and what can wait.`,
      minutes: 9,
      xp: 50,
      level: 'beginner',
      objectives: [
        'List the six core pieces of a home studio and what each one does',
        'Map your current phone/USB-mic setup onto the same signal chain',
        'Know what to buy first, and what to ignore for now',
      ],
      steps: [
        {
          type: 'text',
          title: 'A studio is a signal chain, not a room full of gear',
          body: `Every studio on Earth, from Abbey Road to your bedroom, does the same job: turn air pressure into numbers, let you shape those numbers, and turn them back into air pressure you can judge. That path is your [[signal chain]]:

**source → mic or pickup → [[preamp]] → [[converter]] → computer/[[daw]] → converter → headphones or speakers → your ears**

Your phone already contains a tiny version of *every* link in that chain. A USB mic contains the mic, preamp and converter in one body. An [[audio interface]] just does those middle links much better and lets you plug in more stuff. Once you see it this way, gear stops being mysterious: you are only ever upgrading one link at a time.`,
        },
        {
          type: 'table',
          title: 'The six core pieces',
          headers: ['Piece', 'Job', 'Starter pick', 'What you have now'],
          rows: [
            ['Computer + DAW', 'Records, edits, mixes', 'Any modern machine + free DAW (REAPER trial, GarageBand, BandLab)', 'Phone + BandLab app'],
            ['[[audio interface|Audio interface]]', 'Preamps + converters + headphone amp + low-latency driver', '2-in/2-out USB box (~$100–200)', `Built into the phone / USB mic`],
            ['Microphone + XLR cable + stand + pop filter', 'Captures voice, acoustic, amp', 'SM57 or a USB/XLR hybrid dynamic', 'Phone mic / USB mic'],
            ['[[closed-back|Closed-back]] headphones', 'Monitoring while tracking without bleed', 'ATH-M40x, MDR-7506, DT 770', 'Wired earbuds'],
            ['Instrument cable (1/4" [[ts|TS]])', 'Guitar into a [[hi-z|Hi-Z]] input', 'Any decent 3 m cable', 'Your gig cable'],
            ['DAW software', 'The "tape machine" and mixer', 'Free options exist', 'BandLab (free, phone + browser)'],
          ],
          caption: 'Later: studio monitors, acoustic treatment, open-back headphones, a MIDI keyboard, a second mic.',
        },
        {
          type: 'callout',
          tone: 'myth',
          title: '"I need expensive gear to sound pro"',
          body: `No. Forum wisdom, repeated ten thousand times: **performance > arrangement > source (guitar, strings, setup) > mic placement > room > gear.** A great player on a $99 interface beats a sloppy player on a Neve console every time. Plenty of released records were tracked on an SM57 and a budget interface. Spend money where it removes a real limitation, not where it promises "magic".`,
        },
        {
          type: 'widget',
          widget: 'studio-build-a-studio',
          props: { budget: 400 },
          title: 'Spend a virtual $400',
          caption: 'Fill each slot, watch the readiness score and the warnings. Try going all-in on a fancy mic with no headphones and see what the advisor says.',
        },
        {
          type: 'compare',
          title: 'Where you are vs where you are going',
          left: {
            title: 'Today: phone / USB mic',
            body: `- One source at a time (one mic **or** one guitar)
- Auto-processing you must switch off
- Fine for demos, songwriting, practice, even releases of simple songs
- Zero extra cost`,
          },
          right: {
            title: 'Level Up: computer + 2-in interface',
            body: `- Mic **and** DI guitar at the same time
- Clean preamps, [[phantom power]], [[direct monitoring]]
- [[amp sim|Amp sims]] and reamping become possible
- Your USB/XLR hybrid mic carries over, so nothing is wasted`,
          },
        },
        {
          type: 'keyNumbers',
          title: 'Starter studio numbers',
          items: [
            { label: 'Inputs you need', value: '2', note: 'Guitar DI + vocal mic at once. More is for drums/bands.' },
            { label: 'Starter interface', value: '$100–200', note: 'Scarlett 2i2, MOTU M2, Audient EVO 4, SSL 2, UA Volt 2.' },
            { label: 'First mic', value: '~$100', note: 'SM57 (amps, vocals in bad rooms) or an XLR/USB hybrid.' },
            { label: 'Record peaks', value: '−12 to −6 dBFS', note: 'At 24-bit there is no reason to record hotter.' },
            { label: 'Zero-budget path', value: '$0', note: 'Phone + BandLab + wired earbuds. Start today.' },
            { label: 'Full starter kit', value: '$350–550', note: 'Interface, SM57 + LDC, closed headphones, stand, cables.' },
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'The order to buy things',
          body: `The consensus upgrade path ("Level Up" quest): **phone → USB mic → computer + DAW → 2-in interface (your hybrid mic carries over) → SM57 for amps → closed headphones → basic treatment → monitors.** Notice monitors come last: in an untreated small room they will mislead you anyway (Module 4 shows why).`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Which link of the signal chain does a USB microphone replace?',
              choices: ['Only the mic capsule', 'The DAW', 'Mic + preamp + converter', 'The speakers'],
              answer: 2,
              explain: `A USB mic has a capsule, a tiny [[preamp]] and an A/D [[converter]] inside, then sends digital audio straight over USB. That is why you cannot plug a second one into "the same" input or add a guitar to it.`,
            },
            {
              q: 'You have $150 extra. What removes the biggest limitation for a guitarist-singer with a laptop and a USB mic?',
              choices: ['A second USB mic', 'A 2-in audio interface', 'Studio monitors', 'A $150 cable upgrade'],
              answer: 1,
              explain: `A 2-in interface lets you record DI guitar and vocal at the same time, use amp sims, and plug in XLR mics (including your hybrid). Two USB mics usually cannot run together reliably, and monitors in an untreated room come later.`,
            },
            {
              q: 'Forum wisdom ranks which of these HIGHEST for recording quality?',
              choices: ['The performance and the source', 'Preamp color', 'Mic price', 'Cable brand'],
              answer: 0,
              explain: `Fix it at the source: a well set-up guitar, fresh strings, a good performance and sensible placement matter far more than gear upgrades.`,
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Draw your signal chain',
          body: `On paper (or a notes app), draw your current recording chain from source to ears, box by box: e.g. *acoustic guitar → phone bottom mic → phone preamp/converter → BandLab → phone DAC → wired earbuds → me*. Then circle the weakest link. That circle is your next upgrade, and the rest of this module tells you exactly what to look for.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    /* 2. Audio interfaces                                                 */
    /* ------------------------------------------------------------------ */
    {
      id: 'm03-audio-interfaces',
      title: 'Audio Interfaces Decoded',
      summary: 'Preamps, converters, Hi-Z, +48V, direct monitoring and drivers: every jack and knob explained.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Identify every jack, knob and switch on a typical 2-in/2-out interface',
        'Explain what preamps, converters and drivers do',
        'Choose the right input and settings for guitar, dynamic mic and condenser mic',
        'Compare popular starter interfaces on the specs that actually matter',
      ],
      steps: [
        {
          type: 'text',
          title: 'Four jobs in one box',
          body: `An [[audio interface]] does four things:

1. **[[preamp|Preamps]]** boost a mic's tiny signal (millivolts) up to line level, a gain of 30–60 dB or more.
2. **A/D and D/A [[converter|converters]]** turn voltage into samples (and back) at your chosen [[sample rate]] and [[bit depth]].
3. **A headphone amp and monitor outputs** let you hear what you are doing.
4. **A [[driver]]** moves audio between the box and your DAW quickly and reliably. On Windows that means an [[asio|ASIO]] driver; on Mac, Core Audio.

Item 4 is the one beginners ignore and veterans obsess over. A clean preamp is worthless if the driver crackles at 128 samples.`,
        },
        {
          type: 'widget',
          widget: 'studio-interface-explorer',
          props: { mode: 'explore' },
          title: 'Explore a 2-in/2-out interface',
          caption: 'Click every hotspot on the front, then flip to the back. Find the Hi-Z switch, the 48V button and the direct-monitor control.',
        },
        {
          type: 'table',
          title: 'Front panel cheat sheet',
          headers: ['Control', 'What it does', 'When you use it'],
          rows: [
            ['[[combo jack|Combo XLR/TRS jack]]', 'Takes an XLR mic plug *or* a 1/4" jack', 'Mic in the XLR hole, guitar/keys in the 1/4" center'],
            ['Gain knob + halo/LED', 'Sets preamp gain; ring goes green/amber/red', 'Set so peaks land around −12 to −6 dBFS'],
            ['[[hi-z|INST / Hi-Z]] switch', 'High-impedance input for passive pickups', 'Guitar or bass plugged straight in'],
            ['[[phantom power|+48V]]', 'Powers condenser mics through the XLR', 'Condensers only. Dynamics ignore it'],
            ['[[direct monitoring|Direct monitor]]', 'Sends inputs straight to headphones, zero latency', 'Tracking, especially vocals'],
            ['Headphone out + level', 'Built-in headphone amp', 'Check it can drive 250 Ω cans if you own them'],
            ['Monitor level', 'Big knob for speaker volume', 'Once you own monitors'],
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Hi-Z matters for guitar tone',
          body: `A passive guitar pickup wants to see a load of roughly 1 MΩ. A normal line input is ~10–20 kΩ, which loads the pickup down and kills the top end: your DI sounds dull and lifeless. Always flip **INST/Hi-Z** on (or use the input labeled for instruments) when plugging a guitar straight in. Active pickups and pedal outputs are more forgiving, but Hi-Z never hurts.`,
        },
        {
          type: 'text',
          title: 'Specs that matter (and ones that do not)',
          body: `- **Gain range:** 56 dB is common; **60 dB+** helps with gain-hungry dynamics like the SM7B. Less than that and you may need an [[inline preamp]] (Cloudlifter, FetHead).
- **EIN (equivalent input noise):** around **−127 to −131 dBu (A-weighted)** is typical of good modern preamps. Lower = quieter.
- **Converter dynamic range:** 110–120 dB on modern budget boxes. That is already beyond what your room's noise floor allows.
- **Headphone output power:** matters if you buy 250 Ω headphones.
- **Driver quality and round-trip latency:** look up real-world tests at 64/128 samples. RME and MOTU are famous on Windows.
- **Loopback:** routes computer audio back in (useful for streaming/recording a call).
- **Does not matter much:** 192 kHz support, "warm" marketing, LED counts.`,
        },
        {
          type: 'table',
          title: 'Popular 2-input interfaces (approx. street prices)',
          headers: ['Model', 'Price', 'Known for'],
          rows: [
            ['Focusrite Scarlett 2i2 (4th gen)', '~$200', 'Most-sold interface on Earth; Auto Gain, Clip Safe, "Air" mode, good driver'],
            ['MOTU M2', '~$200', 'ESS Sabre converters, excellent LCD meters, very low latency driver, loopback'],
            ['Audient EVO 4', '~$130', 'Smartgain auto-level, compact, loopback, solid preamps'],
            ['Universal Audio Volt 2', '~$190', '"Vintage" preamp mode, bundled UA plugins'],
            ['SSL 2 / SSL 2+ (MkII)', '~$200 / $280', '"4K" color switch, SSL heritage, 2+ adds MIDI and more outs'],
            ['Arturia MiniFuse 2', '~$150', 'Loopback, software bundle, USB hub'],
            ['Behringer UMC202HD', '~$90', 'Budget king; MIDAS-designed preamps; driver is OK, not great'],
            ['RME Babyface Pro FS', '~$900', 'Legendary drivers and TotalMix routing; buy once, keep for a decade'],
          ],
          caption: 'Prices drift; treat as tiers. At this level the driver and inputs matter more than preamp "color".',
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Driver > preamp',
          body: `The most upvoted advice on r/audioengineering, Gearspace and the REAPER forum: **at the entry level, all modern preamps are clean enough. Pick the interface with a stable driver and the inputs you need.** Unstable drivers cause crackles, dropouts and lost takes. A "better" preamp cannot fix that.`,
        },
        {
          type: 'daw',
          title: 'Select your interface in your DAW',
          intro: `Do this every time you plug in a new interface. On Windows, always pick the interface's own ASIO driver if it has one.`,
          steps: {
            reaper: [
              'Open **Options > Preferences > Audio > Device**.',
              'Set **Audio system** to **ASIO** (Windows) or **CoreAudio** (Mac).',
              'Pick your interface in **ASIO driver** (e.g. "Focusrite USB ASIO").',
              'Set input range to the first and last input (e.g. In 1 – In 2) and click **ASIO Configuration...** to set the buffer (128 to track).',
              'Click **Apply**, then arm a track and choose **Input: Mono > Input 1**.',
            ],
            ableton: [
              'Open **Settings** (Ctrl+, / Cmd+,) and go to the **Audio** tab.',
              'Set **Driver Type** to **ASIO** (Windows) or **CoreAudio** (Mac).',
              'Choose your interface as **Audio Input Device** and **Audio Output Device**.',
              'Click **Input Config** and enable mono inputs 1 and 2.',
              'Set **Buffer Size** to 128 samples for tracking and check the reported overall latency.',
            ],
            fl: [
              'Open **Options > Audio settings**.',
              'In **Device**, choose your interface ASIO driver (not "FL Studio ASIO" if a native one exists).',
              'Click **Show ASIO panel** to set the buffer length.',
              'In the Mixer, select an insert track and pick **Input 1** from the input dropdown at the top right.',
            ],
            garageband: [
              'Open **GarageBand > Settings > Audio/MIDI**.',
              'Set **Output Device** and **Input Device** to your interface.',
              'Create an **Audio** track (microphone or guitar), then pick **Input 1** in the track inspector.',
            ],
            logic: [
              'Open **Logic Pro > Settings > Audio > Devices**.',
              'Choose your interface for **Output Device** and **Input Device**.',
              'Set **I/O Buffer Size** to 128 and click **Apply**.',
            ],
            bandlab: [
              'On the web Studio, click the **input settings** on an audio track and choose your interface (the browser asks for mic permission first).',
              'On the mobile app, plug in the interface (USB-C or Lightning adapter) and pick it as the input when you add a **Voice/Mic** or **Guitar** track.',
              'Use headphones plugged into the interface to avoid feedback.',
            ],
            studiopro: [
              'Open **Studio Pro > Options** (Windows) or **Settings** (Mac) **> Audio Setup > Audio Device**.',
              'Select your interface and set the **Device Block Size** to 128 for tracking.',
            ],
            cubase: [
              'Open **Studio > Studio Setup > Audio System**.',
              'Select your interface ASIO driver, then open **Control Panel** for the buffer.',
              'Activate the inputs in **Studio > Audio Connections > Inputs**.',
            ],
          },
        },
        {
          type: 'widget',
          widget: 'studio-interface-explorer',
          props: { mode: 'quiz' },
          title: 'Find the right input',
          caption: 'Quiz mode: you will be asked where to plug in a guitar, a condenser, a pair of monitors... Speed run it.',
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You plug your guitar straight into input 2 and it sounds dull and quiet. Most likely fix?',
              choices: ['Turn on +48V', 'Use an XLR cable', 'Raise the sample rate', 'Engage the INST / Hi-Z switch'],
              answer: 3,
              explain: `Passive pickups need a high-impedance (~1 MΩ) load. A line input loads them down and steals treble. Hi-Z fixes it. 48V does nothing for guitar.`,
            },
            {
              q: 'What does direct monitoring solve?',
              choices: ['Clipping', 'Ground hum', 'Hearing yourself late through the computer', 'Room reflections'],
              answer: 2,
              explain: `Direct monitoring sends the input straight to the headphone amp inside the interface, bypassing the computer's round trip. Zero [[latency]], but you hear the dry signal, not your plugins.`,
            },
            {
              q: 'On Windows, which driver should you pick in your DAW for a Scarlett?',
              choices: ['MME', 'Focusrite USB ASIO', 'DirectSound', 'ASIO4ALL, always'],
              answer: 1,
              explain: `The manufacturer's native ASIO driver gives the lowest latency and best stability. ASIO4ALL is a fallback for devices without their own ASIO driver (like many USB mics).`,
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Window-shop like a pro',
          body: `Pick two interfaces from the table and download their **manuals** (free PDFs on the maker's site). Find: maximum gain, whether input 1 or 2 is the Hi-Z one, headphone output impedance/power, and whether there is a loopback feature. Write down which you would buy for "SM57 + guitar DI" and why. Bonus: search "[model] DPC latency" or "[model] round trip latency" and note what real users report.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    /* 3. Microphones                                                      */
    /* ------------------------------------------------------------------ */
    {
      id: 'm03-microphones',
      title: 'Microphones: Dynamic, Condenser, Ribbon, USB',
      summary: 'How each mic type works, how to read a spec sheet, and which models people actually use.',
      minutes: 13,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Explain how dynamic, condenser and ribbon mics turn sound into voltage',
        'Read sensitivity, self-noise and max SPL on a spec sheet',
        'Match mic types to sources: guitar amp, acoustic, vocals',
        'Know the popular models by price tier',
      ],
      steps: [
        {
          type: 'text',
          title: 'Three ways to catch a wave',
          body: `- **[[dynamic mic|Dynamic]] (moving coil):** a diaphragm glued to a coil sits in a magnetic field; sound moves the coil and induces a voltage. Rugged, needs no power, handles huge SPL, and is relatively insensitive, so it hears **less of your room**. That makes it the hero of untreated bedrooms.
- **[[condenser mic|Condenser]] (capacitor):** a feather-light diaphragm forms one plate of a capacitor. Needs [[phantom power]] (+48V) or a tube power supply. Detailed, fast, sensitive: it captures every nuance of an acoustic guitar *and* every reflection off your walls.
- **[[ribbon mic|Ribbon]]:** a thin corrugated strip of aluminium hangs in a magnetic field. Naturally [[figure-8]], smooth and dark on top, loved on fizzy guitar amps, brass and rooms.
- **[[usb mic|USB mic]]:** any of the above with a built-in preamp and converter, so it talks to a computer or phone directly.`,
        },
        {
          type: 'compare',
          title: 'Dynamic vs condenser in a bedroom',
          left: {
            title: 'Dynamic (SM57, SM7B, Q2U)',
            body: `- Low sensitivity → less room, less fridge
- Loves being close (3–10 cm on voice)
- Huge SPL handling: put it on a cranked amp
- Needs more gain from the preamp
- Darker, less "air" on acoustic guitar`,
          },
          right: {
            title: 'Condenser (AT2020, NT1, U87)',
            body: `- High sensitivity → detail *and* room sound
- Works at 15–30 cm, more natural tone
- Needs +48V
- Low self-noise, great for quiet sources
- Untreated room? You will hear it`,
          },
        },
        {
          type: 'widget',
          widget: 'studio-proximity',
          props: { mic: 'dynamic' },
          title: 'Close vs far',
          caption: 'Slide the distance and switch mic type. Notice the bass bloom up close and how the room creeps in as you back off, especially on the condenser.',
        },
        {
          type: 'table',
          title: 'Reading a spec sheet',
          headers: ['Spec', 'What it means', 'Typical numbers'],
          rows: [
            ['[[sensitivity|Sensitivity]]', 'Output voltage for a 94 dB SPL tone', 'SM57 ≈ 1.6 mV/Pa (−56 dBV); SM7B ≈ 1.1 mV/Pa; AT2020 ≈ 14 mV/Pa'],
            ['[[self-noise|Self-noise]]', 'Hiss the mic makes on its own (dBA)', 'AT2020 20 dBA; NT1 (5th gen) ~4 dBA; < 15 dBA = quiet'],
            ['[[max spl|Max SPL]]', 'Loudest sound before ~1% distortion', 'Condensers 130–150 dB; dynamics effectively 150+'],
            ['Frequency response', 'Tonal curve vs frequency', 'Look for a presence bump at 3–8 kHz on vocal mics'],
            ['[[polar pattern|Polar pattern]]', 'Directions it hears', 'Cardioid is the default; see next lesson'],
            ['Output [[impedance]]', 'Electrical source impedance', '~150–600 Ω; lower is better for long cables'],
          ],
        },
        {
          type: 'table',
          title: 'Popular mics by price tier',
          headers: ['Tier', 'Dynamic', 'Condenser', 'Ribbon / other'],
          rows: [
            ['$ (under $150)', 'Shure SM57/SM58, Samson Q2U, AT ATR2100x, Rode PodMic', 'AT2020, Rode NT1-A (often bundled), Behringer B-1', 'Small-diaphragm: Rode M5 pair, Line Audio CM4'],
            ['$$ ($150–400)', 'Shure MV7+, Sennheiser e609/e906, EV RE20 (higher)', 'Rode NT1 5th gen, AT4040, Lewitt LCT 440 Pure, Aston Origin', 'sE VR1, Rode NT5 pair'],
            ['$$$ ($400–1,500)', 'Shure SM7B (~$400), Sennheiser MD 421', 'AKG C214, Neumann TLM 102/103, Warm Audio WA-87', 'Beyerdynamic M160, AEA R84'],
            ['$$$$ (pro)', '—', 'Neumann U 87 Ai (~$3,600), AKG C414 (~$1,100)', 'Royer R-121 (~$1,700)'],
          ],
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'The SM57: in every studio since 1965',
          body: `Shure introduced the Unidyne III SM57 in 1965 and it has barely changed since. It has been on the snare and guitar amp of a staggering number of records, and on every US presidential lectern for decades. At ~$100 it is the single most proven mic you can buy, and it is the default first XLR mic for a guitarist.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Phantom power and ribbons',
          body: `Modern dynamic mics and most modern ribbons are fine with +48V on a properly wired balanced cable. **Vintage ribbons can be damaged** by phantom power on a faulty cable or patchbay, and by blasts of air (never blow into a ribbon to test it). Rule: turn 48V on only for the condenser that needs it, and switch it on *after* plugging in, with monitors down.`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Small vs large diaphragm',
          body: `**[[large-diaphragm condenser|Large-diaphragm condensers]]** (1"-ish capsules) are the classic vocal mic: flattering, a bit larger than life. **[[small-diaphragm condenser|Small-diaphragm "pencil" condensers]]** have more even off-axis response and faster transients: the go-to for acoustic guitar (aim at the 12th–14th fret from 15–30 cm) and drum overheads.`,
        },
        {
          type: 'keyNumbers',
          items: [
            { label: 'Phantom power', value: '+48 V', note: 'Condensers only (and active ribbons / inline boosters).' },
            { label: 'Quiet self-noise', value: '< 15 dBA', note: 'Below this, the room is louder than the mic.' },
            { label: 'SM7B gain need', value: '~60 dB', note: 'For speech/soft vocals. Many budget preamps top out at 56 dB.' },
            { label: 'Inline booster', value: '+25 dB', note: 'Cloudlifter CL-1 (~+25 dB), FetHead (~+27 dB). Powered by 48V.' },
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your room is a small untreated bedroom with a loud street outside. Best first vocal mic?',
              choices: ['A cardioid dynamic', 'A large-diaphragm condenser', 'An omni condenser', 'A vintage ribbon'],
              answer: 0,
              explain: `A cardioid dynamic used close hears mostly your voice and far less of the room and traffic. Condensers and omnis capture more room.`,
            },
            {
              q: 'An SM7B into a budget interface sounds very quiet even with gain maxed. Why?',
              choices: ['It needs phantom power', 'Sample rate mismatch', 'It is broken', 'Low sensitivity: it needs ~60 dB of clean gain'],
              answer: 3,
              explain: `The SM7B is a low-output dynamic (~1.1 mV/Pa). Use a high-gain preamp or an inline booster (Cloudlifter, FetHead) powered by phantom power.`,
            },
            {
              q: 'Which mic type is naturally figure-8 and famous for smoothing harsh guitar amps?',
              choices: ['Small-diaphragm condenser', 'USB condenser', 'Ribbon', 'Lavalier'],
              answer: 2,
              explain: `Ribbons are figure-8 by design (the ribbon is open front and back) and have a gentle top-end roll-off that tames fizz.`,
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Know your mic',
          body: `Find the spec sheet of the mic you own (your USB mic or your phone model's mic info, if published). Write down: type (dynamic/condenser), polar pattern, sensitivity, max SPL, and bit depth/sample rate if it is a USB mic. Then record 10 seconds of speech at 5 cm and at 30 cm. Listen back on headphones: which one has more bass? Which one has more room? You just heard [[proximity effect]] and room pickup.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    /* 4. Polar patterns & proximity                                       */
    /* ------------------------------------------------------------------ */
    {
      id: 'm03-polar-patterns',
      title: 'Polar Patterns & Proximity Effect',
      summary: 'Where a mic listens, where it is deaf, and why getting close adds bass.',
      minutes: 10,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Describe cardioid, supercardioid, hypercardioid, figure-8 and omni patterns',
        'Use a mic null to reject noise sources (amp, fridge, PC fan)',
        'Use or avoid proximity effect deliberately',
      ],
      steps: [
        {
          type: 'text',
          title: 'Every mic has deaf spots',
          body: `A [[polar pattern]] is a map of how sensitive a mic is from each direction. The most useful part of the map is the **null**: the direction where it hears least. Point the null at your noise and you get free noise reduction before a single plugin.

- **[[cardioid|Cardioid]]**: heart-shaped. Front is loud, sides −6 dB, rear is the null (theoretically −∞, ~−20 to −25 dB in real mics). The default for vocals and amps.
- **Supercardioid**: tighter front, nulls at ~126°, small rear lobe (~−12 dB). Typical of stage vocal mics like the Beta 58A.
- **Hypercardioid**: even tighter, nulls at ~110°, bigger rear lobe (~−6 dB).
- **[[figure-8|Figure-8]] (bidirectional)**: front and back equally, dead at the sides (90°). Ribbons, Blumlein and Mid/Side.
- **[[omni|Omni]]**: equal in all directions, natural, no proximity effect, lots of room.`,
        },
        {
          type: 'widget',
          widget: 'studio-polar',
          props: { pattern: 'cardioid' },
          title: 'Hide the fridge',
          caption: 'Drag the singer and the noise source around the mic. Find the position where the noise drops the most, then switch patterns and watch the null move.',
        },
        {
          type: 'table',
          title: 'First-order patterns by the numbers',
          headers: ['Pattern', 'Formula (A + B·cosθ)', 'Side (90°)', 'Rear (180°)', 'Null angle'],
          rows: [
            ['Omni', '1', '0 dB', '0 dB', 'none'],
            ['Cardioid', '0.5 + 0.5·cosθ', '−6 dB', '−∞', '180°'],
            ['Supercardioid', '0.37 + 0.63·cosθ', '−8.6 dB', '−11.7 dB', '~126°'],
            ['Hypercardioid', '0.25 + 0.75·cosθ', '−12 dB', '−6 dB', '~110°'],
            ['Figure-8', 'cosθ', '−∞', '0 dB (polarity flipped)', '90°'],
          ],
          caption: 'Ideal patterns. Real mics drift with frequency: most get more directional in the highs and closer to omni in the lows.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Use the null on your guitar amp + vocal',
          body: `Singing and playing acoustic at once? Use two cardioids (or a figure-8 on the voice) and aim each mic's null at the *other* source. A figure-8 vocal mic angled so its dead 90° side faces the guitar is a classic singer-songwriter trick.`,
        },
        {
          type: 'text',
          title: 'Proximity effect',
          body: `Any directional mic (cardioid, super/hyper, figure-8) boosts bass as you get closer. Up close, the mic's pressure-gradient design over-responds to low frequencies. At 2–5 cm the boost below ~200 Hz can reach **+10 to +16 dB** compared to 30 cm. **Omni mics have none** because they are pressure (not gradient) mics.

That boost is the "radio voice" of broadcasters on an SM7B. It can be a gift (thin voices, warming a small acoustic) or a curse (boomy vocals, muddy amps). Control it with distance first, then a high-pass filter or the mic's bass roll-off switch.`,
        },
        {
          type: 'widget',
          widget: 'studio-proximity',
          props: { mic: 'condenser' },
          title: 'Find the sweet spot',
          caption: 'Get the warmest tone that stays out of the red plosive zone. Typical sweet spots: dynamic vocal 5–10 cm, condenser vocal 15–25 cm.',
        },
        {
          type: 'callout',
          tone: 'myth',
          title: '"Pop filters are optional if I sing off-axis"',
          body: `Partly true. Plosives (P, B) are blasts of air that slam the diaphragm with low-frequency energy, worst within ~10 cm straight on. Angling the mic slightly off-axis (aim at the chin or above the lips) helps a lot. But a pop filter or a foam windscreen is cheap insurance, and a DIY one (old stocking on a bent coat hanger) works.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Where is the null of a cardioid mic?',
              choices: ['At the sides (90°)', 'Directly behind (180°)', 'About 110°', 'It has none'],
              answer: 1,
              explain: `A cardioid is least sensitive directly behind. Point the back of the mic at the loudest noise source.`,
            },
            {
              q: 'A figure-8 mic is placed so the guitar amp is at 90° to it. What happens?',
              choices: ['The amp is strongly rejected', 'The amp is loudest', 'The amp has more bass', 'Nothing changes'],
              answer: 0,
              explain: `Figure-8 mics are deaf at the sides. Side rejection is their superpower.`,
            },
            {
              q: 'Which mic has NO proximity effect?',
              choices: ['Cardioid dynamic', 'Figure-8 ribbon', 'Hypercardioid dynamic', 'Omni condenser'],
              answer: 3,
              explain: `Proximity effect is a property of pressure-gradient (directional) mics. True omnis are pressure mics and stay tonally consistent close up.`,
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Null hunt with your own mic',
          body: `Put your phone or USB mic on a table with a constant noise source (a fan, a running tap, a radio). Record 5 seconds with the mic facing the noise, then 5 seconds each at 90° and 180°. Compare the noise levels by ear (or by the meter in BandLab). Most phones are close to omni, so expect little change. A cardioid USB mic should show a big drop at 180°. Note your results: now you know what your mic can reject.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    /* 5. ⭐ Phone & USB-mic path                                           */
    /* ------------------------------------------------------------------ */
    {
      id: 'm03-phone-usb-mic-path',
      title: '⭐ The Phone & USB-Mic Path',
      summary: 'Make real recordings today with what you own: apps, settings, placement, sync, and the electric guitar problem.',
      minutes: 15,
      xp: 80,
      level: 'beginner',
      objectives: [
        'Set up a phone recording app for clean, unprocessed WAV takes',
        'Place a phone or USB mic correctly for acoustic guitar, amp and vocals',
        'Avoid Bluetooth latency and sync takes with a clap',
        'Understand USB mic limits and the USB/XLR hybrid advantage',
        'Record electric guitar without an audio interface',
      ],
      steps: [
        {
          type: 'text',
          title: 'Your phone is a studio (a small one)',
          body: `A modern phone has a decent MEMS mic, a 24-bit-capable converter, multitrack apps and a cloud. What it lacks: a [[hi-z|Hi-Z]] input, real gain control, and honesty, because phones love to "help" by auto-leveling, denoising and compressing everything. Your job is to switch the help **off** and place the phone well. Do that and you can make demos good enough to release.`,
        },
        {
          type: 'table',
          title: 'The apps',
          headers: ['App', 'Platform', 'Why use it'],
          rows: [
            ['BandLab', 'iOS, Android, web', 'Free multitrack DAW, metronome, amp sims, cloud sync to the browser Studio. Your bridge DAW'],
            ['GarageBand', 'iOS', 'Free, excellent amp sims, Live Loops, exports to Logic later'],
            ['Voice Memos', 'iOS', 'Quick ideas. Turn on **Settings > Apps > Voice Memos > Audio Quality: Lossless**'],
            ['Dolby On', 'iOS, Android', 'Nice for quick live demos, but heavy auto-processing: turn effects off for raw takes'],
            ['Audio Evolution Mobile / n-Track Studio', 'Android (n-Track also iOS)', 'Real multitrack recording with USB interface support'],
            ['RecForge II / ASR Voice Recorder', 'Android', 'Set format to WAV for simple stereo recordings'],
          ],
        },
        {
          type: 'checklist',
          title: 'Phone settings before every take',
          items: [
            'Format: **WAV / lossless**, 44.1 or 48 kHz (not AAC/MP3)',
            'Turn **off** auto-gain, noise reduction, "enhance", voice isolation (iOS Control Center **Mic Mode: Standard**, not Voice Isolation)',
            '**Airplane mode** on: no notification blips, no GSM buzz',
            '**Do Not Disturb** on',
            'Enough free storage (WAV ≈ 10 MB per stereo minute at 44.1 kHz/16-bit)',
            'Phone on a tripod or clamp, never hand-held',
            'Wired headphones plugged in for the click (or a USB-C/Lightning adapter)',
            'Do a loud test strum and check for crunchy distortion',
          ],
        },
        {
          type: 'steps',
          title: 'Placement that works',
          items: [
            { title: 'Find the mic hole', body: `The main mic is usually on the **bottom edge**. Aim that edge at the source. Some phones also use a top/back mic for video apps: check which one your app uses by tapping near each while recording.` },
            { title: 'Acoustic guitar: 20–30 cm from the 12th–14th fret', body: `Pointing at the soundhole gives boom; the neck joint gives a balanced, woody tone. Move closer for intimacy, back for air.` },
            { title: 'Guitar amp: 30–60 cm back', body: `Phones distort close to a loud amp because their auto-limiter and tiny mic cannot handle the SPL. Back off, or play quieter. A USB dynamic mic can go right up to the grille (2–5 cm, slightly off center of the cone).` },
            { title: 'Vocals: 15–25 cm, slightly off-axis', body: `Aim at your chin or upper lip rather than straight at your mouth. Use a sock or a DIY pop filter. Face into a closet of clothes or have a duvet behind *you*, not just behind the phone.` },
            { title: 'Mind the room', body: `Record in the most "dead" room: a bedroom with a bed, carpet and curtains beats an empty kitchen. Module 4 covers cheap treatment.` },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Bluetooth latency will wreck your timing',
          body: `Bluetooth headphones add roughly **100–300 ms** of [[bluetooth latency|delay]]. At 96 BPM a beat is 625 ms, so 200 ms is a third of a beat late: you will play behind the click without realizing it. **Use wired headphones** for tracking. If you must use Bluetooth, many apps (BandLab, GarageBand) have a latency compensation setting, but wired is still the answer.`,
        },
        {
          type: 'text',
          title: 'Clap sync: the oldest trick in film',
          body: `Recording parts on different devices or in separate takes? **[[clap sync|Clap once]]** sharply at the start of each take (the film "slate"). Later, in any DAW, line up the spiky clap waveforms and every take is in sync. Bonus: record a 4-count from the metronome into the take too.`,
        },
        {
          type: 'text',
          title: 'Podcast-style USB mics',
          body: `Common models: **Samson Q2U, Audio-Technica ATR2100x, Shure MV7+ / MV6, Rode PodMic USB, Fifine K688**, and condensers like the Blue Yeti, HyperX QuadCast or Rode NT-USB+.

The big win: the Q2U, ATR2100x, MV7+ and PodMic USB are **USB *and* XLR hybrids**. Today they plug into a phone or computer over USB; tomorrow the same mic plugs into an interface with an XLR cable. Nothing is wasted on the [[level up path|Level Up path]].

**Dynamic podcast mics are great in untreated rooms**: low room pickup, good for vocals and for close-miking an amp. They are weaker on sparkly acoustic guitar (dark, needs to be close), so place them at the 12th fret from ~10–15 cm and add a gentle high-shelf boost later.`,
        },
        {
          type: 'widget',
          widget: 'studio-proximity',
          props: { mic: 'dynamic' },
          title: 'How close should a podcast dynamic be?',
          caption: `Slide from 60 cm down to 3 cm with the dynamic selected. Far away, the room swamps the voice and the gain needed climbs past what a USB mic has. Close in, the [[proximity effect]] bass builds and plosives start. For voice, 5–10 cm with a foam windscreen (or the high-pass on) is the usual sweet spot.`,
        },
        {
          type: 'compare',
          title: 'USB mic: strengths and limits',
          left: {
            title: 'Strengths',
            body: `- Plug and play, no interface
- Built-in headphone jack = zero-latency [[direct monitoring]] (MV7+, Q2U, ATR2100x)
- Hybrid models carry over to XLR
- Dynamics forgive bad rooms`,
          },
          right: {
            title: 'Limits',
            body: `- Usually **one USB mic at a time** (no stereo pair, no mic + DI together)
- No [[hi-z|Hi-Z]] guitar input
- Generic drivers: on Windows use the maker's ASIO driver if any, else **ASIO4ALL / FlexASIO** or WASAPI exclusive
- Companion apps (Shure MOTIV/Plus, Rode Central/Connect) may add auto-level: **turn it off for music**`,
          },
        },
        {
          type: 'text',
          title: 'The electric guitar problem (no interface yet)',
          body: `Options, best to worst:

1. **Mic your amp** with the USB mic (close, 2–5 cm) or the phone (30–60 cm back).
2. **[[amp usb out|Amp or modeler with USB audio out]]**: Boss Katana MkII/Gen 3, Fender Mustang LT25/GTX, Positive Grid Spark, Line 6 Catalyst / POD Go, IK Tonex One. The amp *is* an audio interface: plug USB into a computer (or a phone, with the right adapter, on some models) and record the modeled amp directly, often plus a dry DI.
3. **Phone guitar interface** like the [[irig|IK iRig 2 / iRig HD X]] or Line 6 Sonic Port VX, into BandLab or GarageBand amp sims (also AmpliTube, Tonebridge, BIAS FX Mobile, NAM-based apps).
4. **Headphone-out → line-in** of something. Noisy, last resort.

**Upgrade trigger:** the moment you want DI guitar *and* vocal together, double-tracking with reamping, or amp sims / Neural Amp Modeler on a PC, a 2-in interface is the single best purchase.`,
        },
        {
          type: 'daw',
          title: 'Get your USB mic into the DAW',
          intro: `Make sure the mic shows up in your operating system first (Windows: **Settings > System > Sound > Input**; Mac: **System Settings > Sound > Input**).`,
          steps: {
            bandlab: [
              'On the phone, plug the mic in (USB-C directly, or Apple Lightning to USB 3 Camera Adapter for older iPhones).',
              'Open a project, tap **+** and choose **Voice/Mic**; BandLab uses the connected USB device as input.',
              'On the web Studio, allow microphone access in the browser and pick the USB mic in the track input settings.',
              'Plug headphones into the **mic headphone jack** and turn its monitor mix up for zero latency.',
            ],
            reaper: [
              'Install the maker driver if offered. Otherwise **Options > Preferences > Audio > Device**, Audio system **WASAPI** (exclusive mode) or ASIO with FlexASIO / ASIO4ALL.',
              'Select the USB mic as input and your headphones/speakers as output (WASAPI can use different devices).',
              'Arm a track, choose **Input: Mono > Input 1**, and record.',
            ],
            garageband: [
              '**GarageBand > Settings > Audio/MIDI**, set Input Device to the USB mic.',
              'Set Output Device to the mic (to monitor via its jack) or your Mac headphones.',
              'Create an Audio track with the microphone icon and record.',
            ],
            ableton: [
              '**Settings > Audio**: Driver Type ASIO (use ASIO4ALL/FlexASIO if the mic has no native ASIO) or MME/DirectX as fallback; on Mac, CoreAudio.',
              'Pick the USB mic as Audio Input Device.',
              'On an audio track, set **Audio From > Ext. In > 1** and arm.',
            ],
            fl: [
              '**Options > Audio settings**, Device: pick **FL Studio ASIO** (it can wrap any Windows device) or ASIO4ALL.',
              'Click **Show ASIO panel** and select the USB mic as input, your headphones as output.',
              'In the Mixer, set an insert input to the mic and arm it; record via the Playlist.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Do not stack two USB mics',
          body: `"Can I use two Yetis for stereo?" comes up weekly. Each USB mic has its own clock, so even if you combine them (Mac aggregate device, Voicemeeter on Windows) they slowly drift apart and click. One USB mic, one source at a time, or get an interface with two inputs.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You hear yourself late in Bluetooth earbuds while tracking in BandLab. What do you do?',
              choices: ['Raise the buffer', 'Turn on noise reduction', 'Switch to wired headphones', 'Record at 48 kHz'],
              answer: 2,
              explain: `Bluetooth adds 100–300 ms of latency that no app setting fully removes. Wired headphones fix it.`,
            },
            {
              q: 'Why is a USB/XLR hybrid (Q2U, ATR2100x, MV7+) a smart first mic?',
              choices: ['It needs no stand', 'It carries over to an interface later via XLR', 'It has a Hi-Z input', 'It records in stereo'],
              answer: 1,
              explain: `Hybrids work over USB today and over XLR with a real interface tomorrow, so your purchase keeps its value on the Level Up path.`,
            },
            {
              q: 'Best way to record electric guitar without an interface, if you own a Boss Katana?',
              choices: ['Use the Katana USB out as its own audio interface', 'Headphone out into the phone', 'Point the phone at the speaker from 2 cm', 'You cannot'],
              answer: 0,
              explain: `Amps with USB audio out appear as an audio device on your computer. You record the modeled tone cleanly, with no room noise.`,
            },
            {
              q: 'What should you turn OFF in phone recording apps for music?',
              choices: ['WAV format', 'Airplane mode', 'The metronome', 'Auto-gain, noise reduction and "enhance"'],
              answer: 3,
              explain: `Auto-processing pumps levels, smears transients and makes takes inconsistent. Record raw and process later.`,
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Your first real session',
          body: `Record a short verse/chorus in BandLab (phone or web):
1. Settings: WAV/lossless, airplane mode, auto-processing off, wired headphones.
2. Track 1: acoustic guitar (or amp) to the click, phone 20–30 cm from the 12th fret. Clap at the start.
3. Track 2: vocal, 15–25 cm, slightly off-axis, with a sock pop filter, facing a wall of clothes.
4. Listen back on headphones and on a speaker. Note one thing to improve in placement.
Export the WAV and keep it: it is your "before" picture for the whole course.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    /* 6. Headphones & monitors                                            */
    /* ------------------------------------------------------------------ */
    {
      id: 'm03-headphones-monitors',
      title: 'Headphones & Studio Monitors',
      summary: 'Closed vs open, impedance, nearfield placement, and why your mix needs a car test.',
      minutes: 11,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Choose closed-back headphones for tracking and open-back for mixing',
        'Understand headphone impedance and interface headphone amps',
        'Set up nearfield monitors in an equilateral triangle',
        'Build a translation-check habit with reference devices',
      ],
      steps: [
        {
          type: 'compare',
          title: 'Closed vs open',
          left: {
            title: 'Closed-back: tracking',
            body: `Sealed cups keep the click and backing track **out of the mic** (bleed) and keep outside noise out of your ears.

ATH-M50x / M40x, Sony MDR-7506, Beyerdynamic DT 770 Pro, AKG K371, Sennheiser HD 280 Pro / HD 25.

Downside: bass and imaging are exaggerated by the sealed cup.`,
          },
          right: {
            title: 'Open-back: mixing',
            body: `Grilles let sound escape, giving a more natural, speaker-like image and less fatigue.

Sennheiser HD 600 / 650 / 660S2, Beyerdynamic DT 880 / DT 990 Pro / DT 900 Pro X, AKG K702, Sony MDR-MV1, ATH-R70x.

Downside: they leak, so never track a vocal near a mic with them.`,
          },
        },
        {
          type: 'text',
          title: 'Impedance and your headphone amp',
          body: `Headphone [[impedance]] ranges from ~32 Ω (easy to drive, fine on phones) to 250–300 Ω (DT 770 Pro 250 Ω, HD 600 at 300 Ω). High-impedance cans need more voltage: plugged into a phone they may sound quiet and thin. Most interfaces drive 250 Ω acceptably; check the headphone output spec. If in doubt, the DT 770 Pro comes in **32, 80 and 250 Ω** versions: 80 Ω is the sweet spot for interfaces, 32 Ω for phones.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'The headphones everyone owns',
          body: `If you search any forum for "first studio headphones", the same three appear: **Sony MDR-7506** (since 1991, bright, honest, ~$100), **ATH-M50x** (popular, bassy, comfortable), and **DT 770 Pro** (comfy velour, scooped). For mixing, the **Sennheiser HD 600** (1997) is the reference most engineers trust: flat-ish, durable, every part replaceable.`,
        },
        {
          type: 'text',
          title: 'Studio monitors',
          body: `[[nearfield|Nearfield monitors]] sit close (1–1.5 m) so you hear more direct sound and less room. In small rooms, **5"–7" woofers** are plenty; bigger woofers just excite more room modes.

Popular picks: **Yamaha HS5 / HS7 / HS8** (flat, revealing), **Kali Audio LP-6** (huge value, great imaging), **JBL 305P MkII**, **PreSonus Eris**, **KRK Rokit** (bass-forward), **Adam T5V / T7V**, pro: **Neumann KH 120**, **Genelec 8030**.

Subwoofer? Usually skip it in an untreated small room: it adds bass you cannot judge.`,
        },
        {
          type: 'steps',
          title: 'Placement: the triangle',
          items: [
            { title: 'Equilateral triangle', body: `Speakers and your head form a triangle with equal sides, typically 1–1.5 m. Toe the speakers in so they point at your ears (or just behind your head).` },
            { title: 'Tweeters at ear height', body: `Tilt or raise them on stands or foam/isolation pads. Not flat on the desk pointing at your chest.` },
            { title: 'Away from walls', body: `Keep them 30+ cm from the wall behind, or follow the speaker's boundary EQ switch if they must be close. Rear ports near walls boost bass.` },
            { title: 'Symmetry', body: `Center yourself on the room's width. Asymmetric side walls skew the stereo image.` },
            { title: 'Seat position', body: `Not dead center of the room length. Around 38% from the front wall is a good start (Module 4).` },
          ],
        },
        {
          type: 'widget',
          widget: 'studio-room-sim',
          title: 'Preview: drag your monitors around',
          caption: 'A sneak peek of Module 4. Move the speakers and chair to form a triangle and watch the reflection paths.',
        },
        {
          type: 'keyNumbers',
          items: [
            { label: 'Triangle side', value: '1–1.5 m', note: 'Nearfield distance for small rooms.' },
            { label: 'Woofer size', value: '5"–7"', note: 'Matches small-room bass reality.' },
            { label: 'Mixing level', value: '~75–85 dB SPL', note: 'Smaller rooms: lower. Measure with a phone SPL app.' },
            { label: 'Bluetooth delay', value: '100–300 ms', note: 'Fine for checking a mix, never for tracking.' },
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Translation: the car test',
          body: `Pros check every mix on several "reference" systems: cheap earbuds, a phone speaker, a Bluetooth speaker, the car, a laptop. Not because those are good, but because your listeners use them. If the vocal disappears on the phone or the bass booms in the car, you learn more than from any $3,000 monitor. Famous example: the Yamaha NS-10 and the Auratone "horrorstone" cube were used precisely because they were unflattering.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why do you track vocals on closed-back headphones?',
              choices: ['They sound flatter', 'They are cheaper', 'They do not leak the click into the mic', 'They have lower impedance'],
              answer: 2,
              explain: `Sealed cups keep the click and backing track from bleeding into a sensitive mic.`,
            },
            {
              q: 'Your 250 Ω headphones sound quiet on your phone. Why?',
              choices: ['They are broken', 'High impedance needs more voltage than a phone provides', 'Wrong sample rate', 'Bluetooth latency'],
              answer: 1,
              explain: `Phones output low voltage; high-impedance headphones need more drive. Use an interface or a 32/80 Ω model.`,
            },
            {
              q: 'Correct monitor setup?',
              choices: ['Equilateral triangle, tweeters at ear height, away from walls', 'Tweeters at chest height, pushed against the wall', 'Both speakers on one side', 'As far apart as the room allows'],
              answer: 0,
              explain: `The equilateral triangle with tweeters at ear height gives a stable stereo image; distance from walls reduces bass buildup.`,
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Build your reference set',
          body: `Pick one song you know inside out and that sounds great (your [[reference track]]). Play it on every system you own: earbuds, phone speaker, a Bluetooth speaker, the car, laptop. For each, write one sentence: what is louder or quieter than usual (bass? vocal? cymbals?). This is your translation map: later, your mixes should change in the same ways on the same devices.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    /* 7. Cables, connectors & budget builds                               */
    /* ------------------------------------------------------------------ */
    {
      id: 'm03-cables-budget-builds',
      title: 'Cables, Connectors & Budget Builds',
      summary: 'XLR vs TRS vs TS, balanced vs unbalanced, USB, and three real shopping lists with an upgrade path.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Identify XLR, TRS, TS, 1/8", RCA, USB, MIDI and other connectors',
        'Explain balanced vs unbalanced and why it matters for noise',
        'Plan a zero, starter and mid-tier studio within budget',
        'Follow the Level Up path without wasting money',
      ],
      steps: [
        {
          type: 'table',
          title: 'Connector field guide',
          headers: ['Connector', 'Carries', 'Typical use'],
          rows: [
            ['[[xlr|XLR]] (3-pin)', 'Balanced mono, mic or line level, phantom power', 'Mics → interface, some monitors'],
            ['1/4" [[trs|TRS]] (tip-ring-sleeve, 2 black rings)', 'Balanced mono *or* unbalanced stereo', 'Interface → monitors; stereo headphones'],
            ['1/4" [[ts|TS]] (tip-sleeve, 1 ring)', 'Unbalanced mono', 'Guitar, pedals, amp inputs'],
            ['1/8" (3.5 mm) TRS/TRRS', 'Stereo headphones (+mic on TRRS)', 'Earbuds, phones, laptops'],
            ['RCA', 'Unbalanced mono (pairs for stereo)', 'Hi-fi, DJ gear, some budget monitors'],
            ['USB-C / USB-A / USB-B', 'Digital audio + power + data', 'Interfaces, USB mics, controllers'],
            ['5-pin MIDI DIN', 'MIDI notes/control (no audio)', 'Synths, older keyboards, pedals'],
            ['speakON', 'High-power speaker level', 'PA speakers, power amps'],
            ['TOSLINK optical (ADAT/S/PDIF)', 'Digital audio (8 ch ADAT at 48 kHz)', 'Expanding interface inputs'],
          ],
        },
        {
          type: 'widget',
          widget: 'studio-cable-id',
          title: 'Name that connector',
          caption: 'Identify each plug and what it carries. Go for a perfect streak.',
        },
        {
          type: 'text',
          title: 'Balanced vs unbalanced',
          body: `An **unbalanced** cable (TS, RCA) has one signal wire and a shield. Any hum it picks up along the way is added to your audio. Fine for a 3–6 m guitar cable.

A **[[balanced]]** cable (XLR, TRS) carries the signal twice: once normal (hot) and once polarity-inverted (cold), plus a shield. Noise hits both wires equally; at the input the cold leg is flipped back and the two are summed, so the signal doubles and the noise **cancels** (common-mode rejection). That is why mic cables can run 50 m with no hum.

**Note:** a TRS cable only gives balanced benefits if both ends (output and input) are balanced. Interface → monitors: use TRS-TRS or TRS-XLR, never TS.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: '"$200 audiophile cables sound better"',
          body: `For analog cables of normal length, well-built is all you need: good connectors (Neutrik), decent shielding, strain relief. Digital (USB) either works or drops out; there is no "warmer" USB cable. Spend the money on a mic stand that does not sag instead. **One real caution:** very cheap XLR cables fail at the solder joints and cause crackles, so do not buy the absolute bottom.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Hum? Suspect a ground loop',
          body: `A steady 50/60 Hz hum (plus harmonics) when monitors and a laptop charger are both plugged in is usually a [[ground loop]]. Fixes: plug all audio gear into the same power strip, use balanced cables, try the laptop on battery, or use a USB isolator / DI box with a ground lift. **Never remove the ground pin from a power plug.** Module 5 has a full troubleshooting tree.`,
        },
        {
          type: 'table',
          title: 'Three real budget builds',
          headers: ['Tier', 'Interface', 'Mic(s)', 'Headphones', 'Extras', 'Approx'],
          rows: [
            ['Zero', 'Phone / USB mic', 'Built-in or Q2U / ATR2100x', 'Any wired earbuds', 'Phone tripod, sock pop filter', '$0–100'],
            ['Starter', 'Scarlett 2i2 / MOTU M2 / Audient EVO 4', 'SM57 + AT2020', 'ATH-M40x / MDR-7506', 'Boom stand, pop filter, 2 XLR, 1 guitar cable', '$350–550'],
            ['Mid', 'Audient iD14 / UA Volt 276 / SSL 2+', 'SM57, SM7B-class, LDC', 'DT 770 + HD 600', 'Monitors, 4–6 DIY rockwool panels', '$1,200–2,000'],
          ],
          caption: 'Street prices vary by region and sales. The structure matters more than the brands.',
        },
        {
          type: 'widget',
          widget: 'studio-build-a-studio',
          props: { budget: 600 },
          title: 'Build your real studio',
          caption: 'Now plan your actual next purchase. Watch for warnings like "SM7B + low-gain interface" or "condenser in an untreated room".',
        },
        {
          type: 'steps',
          title: 'The Level Up path',
          items: [
            { title: '1. Phone', body: 'BandLab + wired earbuds. Learn arrangement, timing, placement. Cost: $0.' },
            { title: '2. USB/XLR hybrid mic', body: 'Q2U, ATR2100x or MV7+. Better vocals and amp captures, direct monitoring.' },
            { title: '3. Computer + DAW', body: 'See Module 5 before you buy. Free/cheap DAWs: REAPER ($60), GarageBand, BandLab.' },
            { title: '4. 2-in interface', body: 'Your hybrid mic now goes XLR. Add DI guitar + amp sims / NAM. The single best upgrade.' },
            { title: '5. SM57', body: 'For amps, and a second vocal mic option.' },
            { title: '6. Closed headphones', body: 'Proper tracking cans (MDR-7506 / ATH-M40x / DT 770 80 Ω).' },
            { title: '7. Basic treatment', body: 'Bass traps and first-reflection panels (Module 4).' },
            { title: '8. Monitors', body: 'Last, because now your room can tell you the truth.' },
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Which cable should connect your interface outputs to balanced studio monitors?',
              choices: ['TS guitar cables', 'USB', 'RCA', 'TRS-to-TRS or TRS-to-XLR'],
              answer: 3,
              explain: `Balanced TRS or XLR keeps noise out with common-mode rejection. TS would make the connection unbalanced.`,
            },
            {
              q: 'How does a balanced cable cancel noise?',
              choices: ['Thicker copper', 'Gold plating', 'Hot and inverted-cold copies; noise common to both cancels at the input', 'It filters 60 Hz'],
              answer: 2,
              explain: `Noise induced equally on both conductors cancels when the cold leg is flipped back and summed. That is common-mode rejection.`,
            },
            {
              q: 'In the Level Up path, why do monitors come last?',
              choices: ['They are the cheapest', 'An untreated small room makes them misleading', 'They need a sub', 'Headphones are always better'],
              answer: 1,
              explain: `Room modes and reflections distort what monitors tell you. Treat first, then speakers become trustworthy.`,
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Cable audit + shopping list',
          body: `Gather every cable you own (guitar, phone charger, earbuds, any adapters). Identify each connector type using the field guide, and label which are balanced. Then write your **next two purchases** on the Level Up path with real prices from a store near you, and the total. Keep the list: you will revisit it after Module 5.`,
        },
      ],
    },
  ],
};

export default mod;
