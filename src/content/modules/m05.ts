import type { Module } from '../types';

const mod: Module = {
  id: 'm05',
  code: 'M5',
  title: 'Your Computer as a Studio',
  tagline: 'Buying a PC for music, drivers, latency, and setup.',
  room: 'lobby',
  color: '#5dff9e',
  icon: '💻',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm05-before-you-buy',
      title: 'Before You Buy a Computer',
      summary: 'Laptop or desktop, Windows, Mac or iPad, which specs matter for music (and which don\'t), budget tiers, used/refurb tips and the avoid list.',
      minutes: 15,
      xp: 80,
      level: 'beginner',
      objectives: [
        'Choose between laptop and desktop for your life',
        'Weigh Windows vs Mac vs iPad for recording guitar and vocals',
        'Read a spec sheet like a producer: CPU single-core, RAM, SSD, ports, fan noise',
        'Set a budget tier and know what to avoid',
        'Keep making music on your phone until the computer arrives',
      ],
      steps: [
        {
          type: 'text',
          title: 'Music is a weird workload',
          body: `Gaming wants a big graphics card. Video wants lots of cores and storage. **Music wants something unusual: steady, low-latency, real-time processing.** Your computer has to deliver the next tiny chunk of audio (the [[buffer size|buffer]]) every few milliseconds, *forever*, without a single hiccup. One late chunk = a click or dropout.

That means the things that matter are a bit different from what the shop assistant will push:
- **Fast single-core performance** (a live guitar track with an [[amp sim]] runs mostly on one core)
- **Enough [[ram|RAM]]** for sample libraries
- **An [[ssd|SSD]]**, never a spinning hard drive
- **Quiet cooling** (fans bleed into your mic)
- **Good USB** and solid drivers (low [[dpc latency]] on Windows)

The graphics card? Almost irrelevant. Integrated graphics are fine.`,
        },
        {
          type: 'compare',
          title: 'Laptop vs desktop',
          left: {
            title: 'Laptop',
            body: `- Portable: write on the couch, record at a friend's, take it to rehearsal
- One box, built-in screen and battery (handy as a mini UPS)
- Weaker cooling: can **throttle** under load and fans ramp up (bad next to a mic)
- Fewer ports, often USB-C only → you'll need a decent hub/dongle
- Can't upgrade much (RAM is often soldered)`,
          },
          right: {
            title: 'Desktop / mini PC',
            body: `- **More power per dollar**, and quieter under load with big slow fans
- Upgradable: add RAM, a second SSD for samples, more USB ports
- Lots of ports straight on the motherboard (best for audio interfaces)
- Stays put: you need a desk, screen, keyboard and mouse
- Mac mini and small-form-factor PCs are a great middle ground: tiny, quiet, cheap`,
          },
        },
        {
          type: 'table',
          title: 'Windows vs Mac vs iPad vs Chromebook',
          headers: ['Platform', 'Strengths', 'Weaknesses', 'DAWs'],
          rows: [
            ['**Mac** (Apple Silicon: Mac mini, MacBook Air/Pro)', '[[core audio|Core Audio]] = almost zero driver hassle; silent or near-silent; free GarageBand → Logic Pro ($199, one-time) is top value; great battery life', 'RAM/storage chosen at purchase, not upgradeable, and Apple charges a lot for upgrades; a few Windows-only plugins', 'All major DAWs: Logic, GarageBand, Ableton, FL Studio, REAPER, Cubase, Studio Pro, Pro Tools, Bitwig'],
            ['**Windows** (laptop/desktop)', 'Cheapest per performance; upgradeable; widest hardware and software choice; build-your-own possible', 'Needs setup: [[asio|ASIO]] drivers, power plan, DPC latency checks; quality varies a lot between models', 'Every major DAW except Logic/GarageBand'],
            ['**iPad**', 'Surprisingly capable: GarageBand, Logic Pro for iPad, Cubasis, BandLab, AUv3 plugins; class-compliant USB interfaces work', 'Limited file management, plugin ecosystem smaller, screen space', 'GarageBand, Logic Pro for iPad, Cubasis, BandLab, Auria'],
            ['**Chromebook**', 'Cheap, browser-based', 'Basically BandLab and other web DAWs only; no desktop plugins', 'BandLab (web)'],
          ],
          caption: 'Fender Studio Pro is the new name of PreSonus Studio One. Linux is a bonus option (REAPER, Bitwig and Ardour run natively), but not recommended as a first studio computer.',
        },
        {
          type: 'widget',
          widget: 'studio-pc-picker',
          title: 'PC Picker: your personal spec sheet',
          caption: 'Answer honestly (budget, portability, OS preference, noise sensitivity, what you want to make). You\'ll get a spec checklist, an OS recommendation with reasons, a DAW shortlist and a plan for your phone until then.',
        },
        {
          type: 'keyNumbers',
          title: 'Music-first spec checklist (2026)',
          items: [
            { label: 'RAM', value: '16 GB+', note: '16 GB is the real minimum. 32 GB if you plan orchestral/sample libraries or big drum libraries.' },
            { label: 'Storage', value: '512 GB+ SSD', note: '1 TB is comfortable. NVMe SSD internal; samples can live on an external SSD.' },
            { label: 'CPU', value: '6–8+ cores', note: 'Modern (last ~3–4 generations) with strong single-core speed. Apple M-series, recent Intel Core / AMD Ryzen.' },
            { label: 'Ports', value: '2+ USB', note: 'At least one USB-C and one USB-A, or a quality powered hub. Interface goes straight into the computer.' },
            { label: 'Graphics', value: 'Integrated', note: 'A gaming GPU adds cost, heat and fan noise without helping audio.' },
            { label: 'Noise', value: 'Quiet', note: 'Fanless (MacBook Air) or big, slow fans. A loud laptop next to a condenser mic is a constant hiss.' },
          ],
        },
        {
          type: 'text',
          title: 'Why single-core speed matters',
          body: `DAWs spread different tracks across cores, but **each track's plugin chain usually runs on one core in series** (plugin 2 needs plugin 1's output first). The track you're recording on, with your amp sim, cab IR, and delay, at a low buffer, is a single-core sprint against the clock.

That's why an 8-core chip with fast cores beats a 16-core chip with slow cores for **live tracking**. Many cores help when you have dozens of tracks at a big buffer while mixing. Look for recent-generation CPUs and check single-thread benchmark scores, not just the core count.`,
        },
        {
          type: 'table',
          title: 'Budget tiers (approx. new prices, USD)',
          headers: ['Tier', 'Budget', 'Example', 'Good for'],
          rows: [
            ['Tight', '$500–700', 'Base Apple Silicon Mac mini (watch base RAM); refurbished business desktop (Dell OptiPlex / HP EliteDesk / Lenovo ThinkCentre) with 16 GB + SSD', 'Guitar + vocals, 20–40 tracks, amp sims, stock plugins'],
            ['Comfortable', '$800–1,200', 'Mac mini / MacBook Air with 16–24 GB; Windows laptop or desktop with a recent 8-core CPU, 32 GB, 1 TB NVMe', 'Everything above + virtual drums/keys, bigger mixes, light orchestral'],
            ['Pro-ish', '$1,500+', 'MacBook Pro / Mac Studio; custom quiet Windows desktop, 32–64 GB, 2 SSDs', 'Big sample libraries, film scoring, huge sessions at low latency'],
          ],
          caption: 'Leave $150–250 of your total budget for an audio interface and headphones: they matter more to your recordings than a faster CPU.',
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Used & refurbished: the audio bargain',
          body: `Ex-office **business desktops** (OptiPlex, EliteDesk, ThinkCentre) are often quiet, reliable, cheap and easy to upgrade with more RAM and an SSD. **Apple Certified Refurbished** Macs come with a full warranty. When buying used: check RAM and SSD (not eMMC), battery health on laptops, and search the exact model + "DPC latency" or "audio dropouts" on forums before paying.`,
        },
        {
          type: 'checklist',
          title: 'The avoid list',
          items: [
            '**8 GB RAM**: you\'ll hit the wall with a handful of plugins and a browser open',
            '**eMMC storage or a spinning HDD** as the main drive: slow loading, stutters with samples',
            '**Bottom-tier thin laptops** that throttle hard under load (check reviews for "thermal throttling")',
            '**Models with known USB/audio dropout problems**: search "<model> DPC latency"',
            '**Paying extra for a gaming GPU** you won\'t use (and the fan noise that comes with it)',
            '**Chromebooks** as your only computer if you want desktop plugins or any DAW besides BandLab',
            '**Loud machines** if you\'ll record vocals or acoustic guitar in the same room',
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "You need a Mac to make real music"',
          body: `Mac or Windows: hit records are made on both every week. Macs are easier out of the box; Windows is cheaper and more flexible with a 20-minute setup (next lesson). Pick the platform whose **price, DAW and ecosystem** you like. The music doesn't know.`,
        },
        {
          type: 'steps',
          title: 'Until the computer arrives: your phone plan',
          items: [
            { title: 'Install BandLab', body: 'Free on iOS, Android and the web. Real multitrack recording, built-in guitar amp sims, a metronome, and cloud sync. Your projects will open on your computer later via the BandLab web app.' },
            { title: 'Record ideas daily', body: 'Riffs, chord progressions, melodies. Voice Memos (iOS, set to lossless) or a WAV recorder app on Android. Name and date every file.' },
            { title: 'Practice the skills that transfer', body: 'Playing to a click, tight double-tracking, consistent mic distance, arrangement (verse/chorus contrast). None of this needs a computer.' },
            { title: 'Train your ears', body: 'Use the ear trainer in the Lounge: frequency bands, levels, panning. Ears take months to develop, so start now.' },
            { title: 'Save for the interface', body: 'When the computer lands, a 2-in/2-out interface is the next upgrade. Your hybrid USB/XLR mic (if you have one) carries over.' },
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Which upgrade helps live guitar tracking with an amp sim at a low buffer the most?',
              choices: ['Faster single-core CPU performance', 'A gaming graphics card', 'A bigger monitor', 'A spinning 4 TB hard drive'],
              answer: 0,
              explain: 'A track\'s plugin chain is processed in series, usually on one core. Fast cores beat many slow cores for real-time tracking.',
            },
            {
              q: 'What is the realistic RAM minimum for a music computer in 2026?',
              choices: ['4 GB', '8 GB', '128 GB', '16 GB'],
              answer: 3,
              explain: '16 GB is the sane minimum; 32 GB if you use big sample libraries. 8 GB is on the avoid list.',
            },
            {
              q: 'Why does fan noise matter for a home studio computer?',
              choices: ['It slows the CPU', 'It changes the sample rate', 'The mic picks it up, especially sensitive condensers in the same room', 'It doesn\'t matter'],
              answer: 2,
              explain: 'A computer is usually in the same room as the mic. Steady fan hiss ends up under every quiet vocal and acoustic take.',
            },
            {
              q: 'You want the cheapest reliable machine for guitar + vocals. Which is a great option?',
              choices: ['A new 8 GB eMMC laptop', 'A refurbished business desktop with 16 GB RAM and an SSD', 'A Chromebook', 'A gaming laptop with a huge GPU'],
              answer: 1,
              explain: 'Ex-office desktops are quiet, cheap and upgradeable. Add RAM and an SSD and they\'re excellent audio machines.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Write your computer brief',
          body: `1. Take the PC Picker quiz above and save the result (screenshot it).
2. Write down: budget (including ~$200 for interface + headphones), laptop or desktop, OS, and the 3 DAWs you'd try first.
3. Find two real machines (one new, one refurbished/used) that meet the checklist. For each, search "<model> DPC latency" or "<model> audio production" and note what forum users say.
4. Meanwhile: record one idea per day on your phone in BandLab for a week. By the time you buy, you'll have songs waiting.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm05-windows-setup',
      title: 'Windows Setup for Audio',
      summary: 'The classic forum checklist: ASIO drivers, buffer size, power plan, USB selective suspend, LatencyMon, sample-rate matching, and Windows vs DAW devices.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Install and select the interface\'s native ASIO driver in any DAW',
        'Choose a buffer size for tracking vs mixing',
        'Apply power and USB settings that prevent dropouts',
        'Diagnose DPC latency with LatencyMon',
        'Avoid sample-rate mismatches between Windows and your DAW',
      ],
      steps: [
        {
          type: 'text',
          title: 'Why Windows needs a tune-up',
          body: `Windows is a general-purpose OS. Its built-in audio path (the Windows mixer, with system sounds, browser audio and enhancements) adds latency and resamples everything. For music, you bypass it with a dedicated [[driver]]: **[[asio|ASIO]]**, which talks almost directly to your [[audio interface]].

The good news: with the right driver and 4–5 settings, a decent Windows machine runs audio rock-solid. Here's the checklist forum veterans have refined for 20 years.`,
        },
        {
          type: 'table',
          title: 'Windows audio driver types',
          headers: ['Driver', 'Latency', 'Use it when'],
          rows: [
            ['**Native ASIO** (from your interface maker)', 'Lowest (often < 10 ms round trip)', 'Always, if your device has one. Download from the manufacturer, not a CD.'],
            ['[[wasapi|WASAPI]] Exclusive', 'Low', 'USB mics or devices with no ASIO driver. Takes over the device (other apps go silent).'],
            ['WASAPI Shared', 'Medium', 'Casual use; shares the device with other apps.'],
            ['[[asio4all|ASIO4ALL]] / FlexASIO', 'Low–medium', 'Generic ASIO wrappers for devices with no native ASIO (many USB mics). Last resort, but they work.'],
            ['MME / DirectSound', 'High (50–200+ ms)', 'Never for recording. Legacy.'],
          ],
          caption: 'FL Studio ships its own "FL Studio ASIO" driver, a good generic option within FL for devices without native ASIO.',
        },
        {
          type: 'daw',
          title: 'Select your audio device & ASIO driver',
          intro: 'Do this first in any new DAW install. Plug in the interface (or USB mic) **before** opening the DAW.',
          steps: {
            reaper: [
              'Open **Options > Preferences** (Ctrl+P) **> Audio > Device**.',
              'Set **Audio system** to **ASIO**, then pick your interface\'s ASIO driver.',
              'Set input/output channel ranges (e.g. Input 1–2, Output 1–2).',
              'Click **ASIO Configuration...** to open the driver panel and set the buffer (try 128 samples). Set the sample rate (48000 or 44100) and click OK.',
            ],
            ableton: [
              'Open **Options > Settings** (Ctrl+,) **> Audio** tab (in older versions: Preferences).',
              'Set **Driver Type** to **ASIO**, then **Audio Device** to your interface.',
              'Click **Hardware Setup** for the driver panel, or set **Buffer Size** (e.g. 128 samples). Check the **Input/Output Config** buttons to enable channels.',
              'Watch the reported **Overall Latency** figure update.',
            ],
            fl: [
              'Open **Options > Audio settings** (F10).',
              'Under **Device**, choose your interface\'s ASIO driver (or **FL Studio ASIO** for devices without one).',
              'Click **Show ASIO panel** to set the buffer length (try 256 samples, then go lower).',
              'In the Mixer, set an insert\'s input to your interface\'s input to record.',
            ],
            cubase: [
              'Open **Studio > Studio Setup > Audio System**.',
              'Set **ASIO Driver** to your interface. Click the driver name in the list to open the **Control Panel** and set the buffer.',
              'Then open **Studio > Audio Connections** to create input and output buses.',
            ],
            studiopro: [
              'Open **Options** (Ctrl+,) **> Audio Setup > Audio Device**.',
              'Choose your interface\'s ASIO driver from the list.',
              'Set **Device Block Size** (buffer) and the sample rate, then configure **Song Setup > Audio I/O Setup** for inputs.',
            ],
            protools: [
              'Open **Setup > Playback Engine** and choose your interface.',
              'Set **H/W Buffer Size** (e.g. 128 samples) and click OK.',
              'Use **Setup > I/O** to name and enable inputs/outputs.',
            ],
            bandlab: [
              'BandLab web runs in your browser, which uses the Windows audio device (no ASIO).',
              'In a project, click the track\'s **input** selector / mic icon and choose your interface or USB mic. Allow the browser microphone permission.',
              'Expect more latency than an ASIO DAW: use direct monitoring on your interface or USB mic and don\'t monitor through the browser.',
            ],
            garageband: [
              'GarageBand is Mac/iOS only, so there is no Windows setup. On a Mac: **GarageBand > Settings > Audio/MIDI**, choose Input and Output Device (see the macOS lesson).',
            ],
          },
        },
        {
          type: 'keyNumbers',
          title: 'Buffer size and latency',
          items: [
            { label: '64 samples @ 48 kHz', value: '1.3 ms', note: 'One-way buffer time. Round trip with converters: often ~4–6 ms.' },
            { label: '128 @ 48 kHz', value: '2.7 ms', note: 'A sweet spot for tracking guitar through amp sims on most machines.' },
            { label: '256 @ 48 kHz', value: '5.3 ms', note: 'Still playable for most; safer on weaker CPUs.' },
            { label: '1024 @ 48 kHz', value: '21 ms', note: 'For mixing: lots of plugins, no live input.' },
            { label: 'Feels instant', value: '< ~10 ms', note: 'Round trip. Guitarists start to feel it past ~10–12 ms.' },
            { label: 'Rule', value: 'Track low, mix high', note: 'Lower buffer to record, raise it to mix.' },
          ],
        },
        {
          type: 'steps',
          title: 'The Windows audio checklist',
          items: [
            { title: 'Native ASIO driver', body: 'Install the latest driver/control software from your interface maker\'s website. Plug the interface into a USB port directly on the computer (rear motherboard ports on desktops), not a cheap unpowered hub.' },
            { title: 'Power plan', body: 'Control Panel > Hardware and Sound > Power Options: choose **High performance** (or Ultimate Performance, if available). On laptops: plug in the charger and disable Battery Saver; on Windows 11 also set Settings > System > Power > Power mode to **Best performance**.' },
            { title: 'Disable USB selective suspend', body: 'Power Options > Change plan settings > Change advanced power settings > **USB settings > USB selective suspend setting: Disabled**. This stops Windows napping your interface mid-take. Also in Device Manager, for USB Root Hubs, untick "Allow the computer to turn off this device to save power".' },
            { title: 'Turn off system sounds', body: 'Settings > System > Sound > More sound settings > **Sounds** tab: choose "No Sounds". No more "ding" through your monitors at full volume.' },
            { title: 'Match sample rates', body: 'Set the interface\'s default format in Windows (Sound settings > device Properties > Advanced) to the same rate your DAW projects use (e.g. 48000 Hz). Mismatches cause crackles or pitch/speed weirdness on some devices.' },
            { title: 'Check LatencyMon', body: 'Run [[latencymon|LatencyMon]] (free, Resplendence) for 5–10 minutes while doing normal things. Green = good for real-time audio. Red = it names the driver causing [[dpc latency|DPC]] spikes.' },
            { title: 'If dropouts persist', body: 'Update GPU, Wi-Fi and chipset drivers; temporarily disable Wi-Fi/Bluetooth; exclude project and plugin folders from real-time antivirus scanning (carefully); set Windows Update active hours so it never reboots during a session.' },
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: Windows device vs DAW device',
          body: `Your DAW (via ASIO) and Windows (via its sound settings) can both use the interface. Some ASIO drivers are multi-client (YouTube keeps playing while REAPER is open), others are not. If you get conflicts or silence, set the **Windows default playback device to something else** (e.g. the computer's speakers) while working, or close browsers before opening the DAW. And don't run Windows "audio enhancements" on the interface.`,
        },
        {
          type: 'widget',
          widget: 'studio-crackle-doctor',
          props: { problem: 'crackles' },
          title: 'Crackle Doctor: Windows edition',
          caption: 'Work through the diagnosis tree. Each correct fix calms the CPU/DSP meter. Try to cure the crackles in the fewest moves.',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Only one app can own a WASAPI Exclusive device',
          body: `If you choose WASAPI Exclusive for your USB mic, browsers, Discord and system sounds go silent on that device until you close the DAW. That's normal, not broken.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You hear crackles every few seconds while tracking at 64 samples. First move?',
              choices: ['Raise the buffer to 128 or 256 samples', 'Reinstall Windows', 'Switch to MME', 'Turn up the gain'],
              answer: 0,
              explain: 'The simplest fix: give the CPU more time per chunk. If raising the buffer doesn\'t help, move to power settings and LatencyMon.',
            },
            {
              q: 'What does LatencyMon tell you?',
              choices: ['Your round-trip latency in the DAW', 'Your internet speed', 'Your sample rate', 'Whether drivers cause DPC/ISR spikes that interrupt real-time audio, and which driver'],
              answer: 3,
              explain: 'LatencyMon measures how long drivers hog the CPU (DPC/ISR execution). Long spikes cause dropouts; it names the culprit (GPU, Wi-Fi, ACPI...).',
            },
            {
              q: 'Your USB mic has no ASIO driver. Best option in REAPER?',
              choices: ['MME', 'DirectSound', 'WASAPI (exclusive) or ASIO4ALL/FlexASIO', 'There is no way to use it'],
              answer: 2,
              explain: 'WASAPI exclusive or a generic ASIO wrapper gives low latency without a native driver. And use the mic\'s headphone jack for zero-latency monitoring.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Practice the checklist (before you own a PC)',
          body: `If you have access to any Windows computer (family, school, a friend's):
1. Find **Power Options** and the **USB selective suspend** setting. Don't change someone else's computer, just find it.
2. Download LatencyMon and run it for 5 minutes. Screenshot the result: is it green or red?
If you don't, save this lesson's checklist to your phone notes so it's ready on day one. Bonus: plug your USB mic into any computer and see if it appears as a recording device in the sound settings.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm05-macos-notes',
      title: 'macOS (and iPad) Notes',
      summary: 'Core Audio, Audio MIDI Setup, aggregate devices, Gatekeeper and quarantine, Apple Silicon vs Rosetta, AU validation, and the iPad as a studio.',
      minutes: 10,
      xp: 50,
      level: 'intermediate',
      objectives: [
        'Select devices and sample rates in Audio MIDI Setup and your DAW',
        'Build an aggregate device (and know its limits)',
        'Fix plugins blocked by Gatekeeper/quarantine',
        'Understand native Apple Silicon vs Rosetta plugins and AU validation',
        'Know what an iPad can and can\'t do as a studio',
      ],
      steps: [
        {
          type: 'text',
          title: 'Core Audio: the good news',
          body: `macOS has a single, low-latency audio system: **[[core audio|Core Audio]]**. Most USB interfaces and USB mics are **class compliant**, so they work the moment you plug them in, no driver needed. (Some interfaces still offer a control-panel app for routing or DSP; install that, but it's not an ASIO-style driver.)

Every DAW on a Mac uses Core Audio, so there's nothing like "pick ASIO" to get wrong. You only choose **which device** and **which buffer size**.`,
        },
        {
          type: 'daw',
          title: 'Choose your device on a Mac',
          steps: {
            garageband: [
              'Open **GarageBand > Settings** (Preferences on older macOS) **> Audio/MIDI**.',
              'Set **Output Device** and **Input Device** to your interface or USB mic.',
              'GarageBand manages buffer automatically; in Advanced settings you can tick options that reduce latency when monitoring.',
            ],
            logic: [
              'Open **Logic Pro > Settings > Audio > Devices**.',
              'Choose **Output Device** and **Input Device** (your interface or USB mic).',
              'Set **I/O Buffer Size** (128 to track, 512–1024 to mix). Logic shows the resulting round-trip latency.',
            ],
            reaper: [
              'Open **REAPER > Settings** (Cmd+,) **> Audio > Device**.',
              'Audio system: **CoreAudio**. Pick input and output device; set request block size (buffer) and sample rate.',
            ],
            ableton: [
              'Open **Live > Settings > Audio**.',
              'Driver Type: **CoreAudio**. Set Audio Input Device, Audio Output Device and Buffer Size.',
            ],
            fl: [
              'Open **Options > Audio settings** and choose your device under Input/output. Set buffer length.',
            ],
            bandlab: [
              'BandLab web uses whatever device macOS has selected for input (System Settings > Sound > Input), plus the track\'s input selector in the BandLab Studio. Allow mic permission in the browser.',
            ],
          },
        },
        {
          type: 'steps',
          title: 'Audio MIDI Setup: the hidden power tool',
          items: [
            { title: 'Find it', body: 'Applications > Utilities > **Audio MIDI Setup**. It lists every audio device on the system.' },
            { title: 'Set sample rate and format', body: 'Select your interface and set **Format** (e.g. 48,000 Hz, 24-bit). Matching this to your projects prevents resampling surprises.' },
            { title: 'Create an aggregate device', body: 'Click **+ > Create Aggregate Device**, tick two devices (e.g. a USB mic and the built-in output), and enable **Drift Correction** on the non-clock device. Now your DAW sees one device with both inputs.' },
            { title: 'Use with care', body: 'Aggregates are handy (e.g. USB mic in + headphones out of the Mac), but two clocks can drift; latency can be higher. A single interface is always more reliable.' },
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Aggregate device trick for the USB-mic path',
          body: `A USB mic with no headphone jack? Combine it with the Mac's built-in output in an [[aggregate device]], and choose that aggregate as both input and output in your DAW. One device, mic in, headphones out. On Windows, the same job is done with WASAPI or ASIO4ALL.`,
        },
        {
          type: 'table',
          title: 'Plugin gotchas on macOS',
          headers: ['Issue', 'What\'s happening', 'Fix'],
          rows: [
            ['"Plugin can\'t be opened / is damaged"', '[[gatekeeper|Gatekeeper]] blocked an unsigned or quarantined download', 'Install from the official installer; check System Settings > Privacy & Security for an "Open Anyway" button. Advanced users clear the quarantine flag; only do this for plugins from trusted sources.'],
            ['Plugin missing in Logic/GarageBand', 'It failed **AU validation** (Logic checks every Audio Unit)', 'Open Logic\'s Plug-in Manager (Logic Pro > Settings > Plug-in Manager), select it and click **Reset & Rescan Selection**. Update the plugin.'],
            ['Plugin missing on Apple Silicon', 'It\'s Intel-only and your DAW runs natively', 'Get a Universal/native version, or run the DAW under [[rosetta|Rosetta]] (Get Info > Open using Rosetta) as a temporary workaround.'],
            ['High CPU after migrating', 'Running Intel plugins via Rosetta', 'Update to native (Apple Silicon/Universal) builds; most major vendors offer them.'],
          ],
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Plugin formats on Mac',
          body: `Macs support **AU** (Audio Units, required by Logic/GarageBand), **VST3** and **CLAP** (most other DAWs), and **AAX** (Pro Tools only). Installers usually put AUs in /Library/Audio/Plug-Ins/Components and VST3 in /Library/Audio/Plug-Ins/VST3. When installing, tick only the formats you use.`,
        },
        {
          type: 'text',
          title: 'The iPad as a studio',
          body: `An iPad (especially M-series) is a real recording device:
- **Apps:** GarageBand (free), Logic Pro for iPad (subscription), Cubasis, BandLab, Auria Pro; plugins as **AUv3** apps from the App Store (amp sims included).
- **Interfaces:** class-compliant USB interfaces work over USB-C (older Lightning iPads need Apple's camera adapter and often a powered hub).
- **Limits:** desktop VST/AU plugins don't run; file management is clunkier; big mixes and sample libraries are constrained.

If you already have an iPad, it's a great bridge until the computer, and GarageBand iPad projects open in GarageBand/Logic on a Mac.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why don\'t Mac users have to choose a driver type like ASIO?',
              choices: ['Macs can\'t record audio', 'Core Audio is the single low-latency system and most interfaces are class compliant', 'Macs use MME', 'Logic installs its own driver'],
              answer: 1,
              explain: 'Core Audio is built in and low-latency; class-compliant devices need no driver. You just pick the device and buffer.',
            },
            {
              q: 'A plugin you installed doesn\'t appear in Logic. What should you check?',
              choices: ['The Plug-in Manager for a failed AU validation', 'Your monitor brightness', 'The sample rate of your phone', 'Your Wi-Fi'],
              answer: 0,
              explain: 'Logic validates every AU. Failed or Intel-only plugins are skipped; rescan in Plug-in Manager, and update to a native build.',
            },
            {
              q: 'What does an aggregate device let you do?',
              choices: ['Increase CPU speed', 'Remove latency completely', 'Convert MP3 to WAV', 'Combine two audio devices into one for your DAW (e.g. USB mic input + built-in headphone output)'],
              answer: 3,
              explain: 'Aggregates merge devices, with drift correction for clock differences. Useful, but a single interface is more reliable.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Mac or iPad? Your quick test',
          body: `If you have access to a Mac: open **Audio MIDI Setup** and look at the formats of the built-in mic and output. Plug in your USB mic: does it appear instantly? If you have an iPad or iPhone: open GarageBand, create an Audio Recorder track, plug in your USB mic (with the right adapter) and record 30 seconds. Write down whether the mic was detected without installing anything.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm05-files-backups',
      title: 'Folders, File Naming, Versioning & Backups',
      summary: 'One folder per song, names that sort themselves, versions you can roll back to, and the 3-2-1 backup rule that saves careers.',
      minutes: 10,
      xp: 50,
      level: 'beginner',
      objectives: [
        'Set up a project folder structure that keeps audio with its session',
        'Name and version files so you can always go back',
        'Organize plugin and sample folders once, properly',
        'Run a 3-2-1 backup routine',
      ],
      steps: [
        {
          type: 'text',
          title: 'Lost audio is the saddest sound',
          body: `Every producer has a horror story: the hard drive that died, the session that can't find its audio files, the "final_final_REAL.wav" that wasn't. Organization isn't boring admin. It's what lets you open a song two years from now and keep working.

Three habits fix 95% of disasters: **one folder per song**, **versioned saves**, and the **[[3-2-1 backup|3-2-1 rule]]**.`,
        },
        {
          type: 'steps',
          title: 'A folder structure that works in every DAW',
          items: [
            { title: 'One root', body: 'Music/Projects/ (or a second drive: D:/Projects/). Everything lives here. Never save projects on the Desktop or in Downloads.' },
            { title: 'One folder per song', body: 'Music/Projects/2026-11_Night-Drive/ containing the session file plus subfolders.' },
            { title: 'Subfolders', body: 'Audio/ (recorded takes, the DAW usually makes this), Bounces/ (mixes, rough mixes), Stems/, Refs/ (reference tracks), Notes/ (lyrics, chords, phone voice memos).' },
            { title: 'Copy media into the project', body: 'Turn on the DAW option that copies imported files into the project folder, so the session never points at a random Downloads file.' },
            { title: 'Plugins and samples: once', body: 'VST3 goes in the standard C:/Program Files/Common Files/VST3 (Windows) or /Library/Audio/Plug-Ins/VST3 (Mac). Pick ONE folder for legacy VST2 plugins. Big sample libraries on a second SSD.' },
          ],
        },
        {
          type: 'table',
          title: 'Naming & versioning that sorts itself',
          headers: ['Bad', 'Good', 'Why'],
          rows: [
            ['song.rpp', 'NightDrive_v07.rpp', 'Name + version number, zero-padded so v10 sorts after v09'],
            ['final_final2.wav', 'NightDrive_mix_v03_2026-11-26.wav', 'Version + ISO date (YYYY-MM-DD) sorts chronologically'],
            ['Audio 1_03.wav', 'GtrL_DoubleTake2.wav', 'Name tracks before recording: the DAW names files after the track'],
            ['vocals new.wav', 'NightDrive_v12_vocal-comp.rpp', 'A short note of what changed in this version'],
          ],
          caption: 'Avoid spaces and special characters like / \\ : * ? " < > | in file names. Underscores and dashes are safe everywhere.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: '"Save As" a new version before big moves',
          body: `Before comping vocals, rearranging, or starting the mix: **Save As** with the next version number. Old versions cost a few kilobytes (session files are tiny; the audio is shared). Many DAWs also do automatic backups/versions in the project folder: REAPER keeps .rpp-bak files, Cubase and Studio Pro have backup options, Ableton has a Backup folder in each project.`,
        },
        {
          type: 'keyNumbers',
          title: 'The 3-2-1 rule',
          items: [
            { label: 'Copies', value: '3', note: 'The original plus two backups.' },
            { label: 'Media types', value: '2', note: 'E.g. internal SSD + external drive (or cloud).' },
            { label: 'Offsite', value: '1', note: 'Cloud or a drive at a friend\'s house. Fire, theft and floods take everything in one room.' },
            { label: 'Drive lifespan', value: '~3–5+ yrs', note: 'Any drive can die any day. Assume it will.' },
          ],
        },
        {
          type: 'compare',
          title: 'Backup methods',
          left: {
            title: 'Local',
            body: `- **External SSD/HDD**: fast, cheap per TB. Windows File History or Mac **Time Machine** automate it.
- Syncing folders between drives is fine, but remember a sync copies mistakes and deletions too.`,
          },
          right: {
            title: 'Offsite / cloud',
            body: `- **Backblaze, Google Drive, Dropbox, iCloud, OneDrive**: automatic offsite copies.
- **BandLab** saves projects to its cloud automatically, a nice safety net on the phone path.
- Upload at least the session + Audio folder of finished or active songs.`,
          },
        },
        {
          type: 'daw',
          title: 'Keep audio inside the project folder',
          steps: {
            reaper: [
              'When saving a new project, tick **Create subdirectory for project** and **Copy all media into project directory**.',
              'Options > Preferences > Project: set a default project path, and under **Media** choose to copy imported media to the project directory.',
              'Use **File > Save project as...** (Ctrl+Alt+S) with a new version number before big changes.',
            ],
            ableton: [
              'Ableton saves every set in its own Project folder. Use **File > Collect All and Save** to copy every referenced sample into the project.',
              'Use **File > Save Live Set As...** with a version number.',
            ],
            fl: [
              'Use **File > Export > Zipped loop package** to bundle a project with all its samples for backup or sharing.',
              'Use **File > Save new version** (Ctrl+N): FL adds an incrementing number to the file name.',
            ],
            garageband: [
              'GarageBand stores audio inside the .band package. Save with **File > Save As** and a version number before big changes.',
              'In **File > Save As**, keep "Copy audio files to project" type options enabled where offered.',
            ],
            logic: [
              'Use **File > Save As** and tick **Copy audio files** (and other assets) when saving as a project folder.',
              'Logic keeps alternatives (**File > Alternatives**) and auto backups: handy versioning built in.',
            ],
            bandlab: [
              'Projects save to your BandLab cloud automatically and appear in **Library**.',
              'Use **Save as / Fork** (or duplicate) to make a new version before big changes, and export WAV mixdowns for your own backup.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Which setup satisfies 3-2-1?',
              choices: ['Two copies on the same laptop', 'One external drive in a drawer', 'Laptop SSD + external drive + cloud backup', 'Emailing yourself MP3s'],
              answer: 2,
              explain: '3 copies, on 2 types of media, with 1 offsite (the cloud).',
            },
            {
              q: 'Why zero-pad version numbers (v07 instead of v7)?',
              choices: ['It uses less disk space', 'So v10 sorts after v09 instead of after v1', 'DAWs require it', 'It sounds better'],
              answer: 1,
              explain: 'Alphabetical sorting puts v10 before v2. Zero-padding keeps versions in order.',
            },
            {
              q: 'You open an old session and REAPER says files are missing. Most likely cause?',
              choices: ['The audio was imported from Downloads and not copied into the project folder', 'The tempo changed', 'Phantom power was on', 'You used WAV'],
              answer: 0,
              explain: 'Sessions point to files. If imported media lived outside the project folder and got moved or deleted, the session can\'t find it. Always copy media into the project.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Organize your phone recordings now',
          body: `1. Make a "Projects" folder in your phone's files app or cloud drive, with one subfolder per song idea.
2. Rename your 5 best voice memos / BandLab bounces using the pattern **SongName_idea_v01_YYYY-MM-DD**.
3. Make sure they exist in at least two places (phone + cloud) and ideally three. Congratulations: you already have a 3-2-1-ish backup before buying a computer.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm05-troubleshooting',
      title: 'Troubleshooting: Crackles, Latency, Hum & No Signal',
      summary: 'A calm, step-by-step doctor for the five classic studio emergencies, including the USB mic that won\'t show up.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Diagnose crackles and pops (buffer, CPU, DPC, sample rate, USB)',
        'Fix monitoring latency with direct monitoring and buffer settings',
        'Track down hum and buzz, including ground loops',
        'Fix "no input signal" and "USB mic not showing up"',
      ],
      steps: [
        {
          type: 'text',
          title: 'Troubleshoot like an engineer',
          body: `Studio problems feel mysterious, but they almost always come from a short list of causes. The trick: **change one thing at a time**, and **work along the [[signal chain]]** from source to speakers. Is the mic getting sound? Is the interface seeing it (meter on the box)? Is the DAW seeing it (track meter)? Are you hearing it (output routing)?

Use the Crackle Doctor below for each problem, then keep the tables in this lesson as your cheat sheet.`,
        },
        {
          type: 'widget',
          widget: 'studio-crackle-doctor',
          title: 'Crackle Doctor',
          caption: 'Pick a symptom (crackles, latency, hum, no signal) and follow the decision tree. Every right fix calms the CPU/DSP meter. Wrong fixes cost you a move.',
        },
        {
          type: 'table',
          title: 'Crackles, pops and dropouts',
          headers: ['Cause', 'Clue', 'Fix'],
          rows: [
            ['Buffer too small', 'Gets worse with more plugins; DAW CPU meter spikes', 'Raise the buffer (256–512 to record, 1024+ to mix). Freeze/commit heavy tracks.'],
            ['[[dpc latency|DPC latency]] (Windows)', 'Clicks even in tiny projects; LatencyMon red', 'Update/disable the driver LatencyMon names (often Wi-Fi, GPU, ACPI). Power plan to High performance.'],
            ['Sample-rate mismatch', 'Constant crackle or wrong pitch/speed', 'Match Windows/Mac device format to the project rate (e.g. both 48 kHz).'],
            ['USB power / hub', 'Dropouts when other USB devices are used', 'Plug the interface directly into the computer; disable USB selective suspend; try another port/cable.'],
            ['Wrong driver', 'High latency and crackles', 'Use native ASIO (Windows) or the correct Core Audio device; avoid MME/DirectSound.'],
            ['Laptop on battery / throttling', 'Works plugged in, crackles on battery', 'Plug in, set Best performance, keep vents clear.'],
          ],
        },
        {
          type: 'compare',
          title: 'Latency: monitor the right way',
          left: {
            title: 'Direct (hardware) monitoring',
            body: `Your interface or USB mic sends the input **straight to the headphones** before the computer: **zero latency**.
- Use the **direct monitor** knob/switch on the interface, or the headphone jack on a USB mic
- **Mute the DAW track's monitoring** (or you'll hear a doubled, flangey echo)
- Downside: you hear the dry signal, no amp sim or reverb`,
          },
          right: {
            title: 'Software monitoring',
            body: `You hear the input **through the DAW**, with plugins (amp sim!).
- Needs a **low buffer** (64–128) for comfortable latency
- Enable the track's monitor/input monitoring button
- Turn the interface's direct monitoring **off** to avoid the doubled sound
- Required for DI guitar through amp sims`,
          },
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Bluetooth headphones: never for recording',
          body: `Bluetooth adds roughly **100–300 ms** of delay, far more than any buffer setting. You'll play behind the beat and not know why. Use wired headphones into the interface, USB mic, or the phone's jack/adapter. Bluetooth is fine for casual listening only.`,
        },
        {
          type: 'table',
          title: 'Hum and buzz',
          headers: ['Sound', 'Likely cause', 'Fix'],
          rows: [
            ['Steady 50/60 Hz hum + harmonics', '[[ground loop]]: two devices grounded through different paths (e.g. laptop charger + powered speakers)', 'Plug everything into one power strip; try running the laptop on battery as a test; use [[balanced]] TRS/XLR cables; a DI or isolation transformer. **Never remove a safety ground.**'],
            ['Buzz that changes as you turn your guitar', 'Single-coil pickups picking up monitors/lights/computer screen', 'Face a different direction, move away from screens and dimmers, use the humbucker position, or a noise gate later'],
            ['Whine that follows mouse movement or CPU load', 'USB ground noise from the computer', 'Different USB port, powered hub with its own supply, USB isolator, ferrite cable'],
            ['Hiss', 'Too little gain at the preamp then boosted later, or a noisy environment', 'Proper [[gain staging]]: set preamp gain for peaks around −12 to −6 dBFS; get the mic closer'],
            ['"Dit-dit-dit" chirps', 'Phone GSM interference near cables/amps', 'Airplane mode, phone out of the room'],
          ],
        },
        {
          type: 'steps',
          title: 'No input signal: walk the chain',
          items: [
            { title: 'At the source', body: 'Is the guitar volume up? Is the cable plugged into the right input (Hi-Z/INST switch on for guitar)? Condenser mic? Turn on [[phantom power|+48V]]. Dynamic mic? Gain all the way up to test.' },
            { title: 'At the interface', body: 'Does the gain halo/LED meter move when you play? If not, the problem is before the computer: cable, mic, switch, gain.' },
            { title: 'At the DAW device', body: 'Is the right device selected in audio settings? Is the input channel enabled (e.g. REAPER input range, Ableton Input Config, Cubase Audio Connections)?' },
            { title: 'At the track', body: 'Is the track input set to the right channel (Input 1 for mic in jack 1, mono)? Is the track record-armed and input monitoring on?' },
            { title: 'At the OS', body: 'Windows: Settings > Privacy & security > **Microphone** access on for desktop apps. macOS: System Settings > Privacy & Security > **Microphone**, allow your DAW. Browser DAWs need site mic permission.' },
          ],
        },
        {
          type: 'checklist',
          title: 'USB mic not showing up?',
          items: [
            'Try a different USB cable (many cables are charge-only!) and a port directly on the computer',
            'Check the mic\'s own LED/power light and any mute button on the mic',
            'Windows: Settings > System > Sound > Input, and Device Manager: does it appear? Install the maker\'s app/driver if offered',
            'Mac: Audio MIDI Setup: does it appear? If yes, choose it in your DAW; if not, try another cable/port',
            'Plug the mic in BEFORE opening the DAW (many DAWs only scan devices at launch), or rescan in audio settings',
            'Hybrid mics (Q2U, ATR2100x, MV7+): use the USB cable for USB mode; XLR mode needs an interface',
            'In the DAW, choose WASAPI/ASIO4ALL/FlexASIO (Windows) if it has no native ASIO driver',
            'Check the OS microphone privacy permission for your DAW or browser',
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: is it the room, the gear or the computer?',
          body: `Quick triage: record a few seconds and **look at the waveform**. Gaps or tiny spikes = computer (dropouts). Low, steady hum all the way through = electrical/grounding. Sound present but distorted = gain too high. Nothing at all = routing/permission. Forum helpers will ask exactly these questions, so answering them up front gets you fixed faster.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You hear yourself twice (a flangey echo) while singing. Why?',
              choices: ['The mic is broken', 'The sample rate is 44.1 kHz', 'The room is too dead', 'Direct monitoring and DAW software monitoring are both on'],
              answer: 3,
              explain: 'You\'re hearing the zero-latency direct signal plus the delayed software-monitored signal. Turn one of them off.',
            },
            {
              q: 'A steady hum appears only when your laptop charger is plugged in. Likely cause?',
              choices: ['Wrong DAW', 'Buffer size', 'Ground loop', 'Proximity effect'],
              answer: 2,
              explain: 'Classic ground loop between the laptop\'s charger ground and other powered gear. Use one power strip, balanced cables, or an isolator. Never defeat a safety ground.',
            },
            {
              q: 'Your interface meter moves but the DAW track shows nothing. Where is the problem?',
              choices: ['The mic', 'DAW device/input routing or OS permission', 'The guitar cable', 'The strings'],
              answer: 1,
              explain: 'Signal reaches the interface, so the source and cable are fine. Check the selected device, enabled inputs, track input, record arm and mic permissions.',
            },
            {
              q: 'Why are Bluetooth headphones bad for recording?',
              choices: ['They add ~100–300 ms of latency', 'They\'re mono', 'They have no bass', 'They use too much CPU'],
              answer: 0,
              explain: 'Bluetooth codecs buffer heavily. 100+ ms makes playing in time impossible. Wired only for tracking.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Build your emergency card',
          body: `On your phone, write a 5-line emergency card: (1) raise buffer, (2) check device & sample rate, (3) direct monitoring on OR software monitoring on, not both, (4) one power strip for hum, (5) walk the chain for no signal.

Then test the phone path: record yourself playing along to the BandLab metronome once with **wired** headphones (or no headphones, using the speaker) and once with **Bluetooth** headphones. Line up both takes against the click. How far behind is the Bluetooth take? That's latency you can see.`,
        },
      ],
    },
  ],
};

export default mod;
