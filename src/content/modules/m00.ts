import type { Module } from '../types';

const mod: Module = {
  id: 'm00',
  code: 'M0',
  title: 'Orientation: The Signal Chain',
  tagline: 'Every recording is a chain. Learn the links.',
  room: 'lobby',
  color: '#ffb547',
  icon: '🔌',
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: 'm00-the-signal-chain',
      title: 'The Signal Chain',
      summary: 'From your pick hitting the string to sound hitting your eardrum: every link, and why the first one matters most.',
      minutes: 10,
      xp: 50,
      level: 'beginner',
      objectives: [
        'Name every link in the recording chain, in order',
        'Explain what a transducer, preamp, ADC and DAC each do',
        'Understand why "fix it at the source" is the #1 rule',
      ],
      steps: [
        {
          type: 'text',
          title: 'Sound takes a trip',
          body: `Every recording you have ever heard (a phone voice memo, a Beatles master tape, a bedroom-produced hit) went through the same basic trip. Sound starts as vibrating air, becomes electricity, becomes numbers, gets edited and mixed as numbers, becomes electricity again, and ends as vibrating air hitting your eardrums.

Engineers call this the [[signal chain]]. Once you can picture it, every piece of gear and every menu in a [[daw|DAW]] stops being mysterious: it is just one link in the chain.`,
        },
        {
          type: 'steps',
          title: 'The ten links',
          items: [
            { title: 'Source', body: `Your guitar string, your voice, an amp's speaker cone. This sets the quality ceiling for everything after it.` },
            { title: 'Transducer', body: `A [[transducer]] turns one kind of energy into another. A mic turns air pressure into voltage; a guitar pickup turns a vibrating steel string into voltage.` },
            { title: 'Preamp', body: `The [[preamp]] boosts that tiny voltage (a mic puts out only a few thousandths of a volt) up to a healthy working level. The **gain** knob lives here.` },
            { title: 'Converter (ADC)', body: `The [[adc|analog-to-digital converter]] measures the voltage tens of thousands of times per second and writes down numbers. Module 2 is all about this.` },
            { title: 'Computer + DAW', body: `The numbers get recorded, edited, processed and mixed in your DAW (REAPER, Ableton, FL Studio, BandLab, GarageBand…).` },
            { title: 'Processing', body: `EQ, compression, reverb, amp sims: math done on the numbers.` },
            { title: 'Converter (DAC)', body: `The [[dac|digital-to-analog converter]] turns numbers back into a smooth voltage.` },
            { title: 'Amplifier', body: `A headphone amp or power amp gives that voltage enough muscle to move a speaker.` },
            { title: 'Speaker / headphones', body: `Another transducer, running in reverse: voltage back into moving air.` },
            { title: 'Your ears (and the room)', body: `The last link, and the one that makes every decision. Your room and your hearing color everything you judge.` },
          ],
        },
        {
          type: 'widget',
          widget: 'physics-patchbay',
          props: { scenario: 'usb-mic' },
          title: 'The Patchbay: wire your first studio',
          caption: 'Start with the "USB mic only" mission (your setup today). Then try plugging things into the WRONG jacks on purpose and see what happens. Smoke is free here.',
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"Garbage in, garbage out"',
          body: `Ask on any recording forum how to make a recording sound better and the first reply is always the same: **fix it at the source.** A great player on a well-set-up guitar, in a decent spot in the room, through a cheap mic will beat a sloppy take through a $3,000 chain every time. Plugins polish; they don't rescue.`,
        },
        {
          type: 'compare',
          title: 'Where does your phone fit?',
          left: {
            title: 'Phone / USB mic',
            body: `Your phone and a USB mic squash links 2 to 4 (transducer, preamp, ADC) into **one box**. That's why they're so convenient, and also why you get less control: you can't swap the preamp, and the phone may add automatic gain and noise reduction you didn't ask for.`,
          },
          right: {
            title: 'Interface studio',
            body: `With an [[audio interface]], the mic, the preamp/converter box and the computer are separate. More cables, more control: you pick each link, set the gain yourself, and upgrade one piece at a time.`,
          },
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'The chain used to be a building',
          body: `In 1960s studios like Abbey Road, the "signal chain" was literally a room full of gear: mic → mic preamp in a giant console → tape machine the size of a fridge. The EMI TG12345 console that recorded *Abbey Road* (1969) had its preamps and EQ built in, and the tape recorder replaced the "ADC + DAW". Your laptop now replaces the console, the tape machine, the outboard rack and the echo chamber. The links are the same.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Which link turns the vibrating guitar string into an electrical signal?',
              choices: ['The preamp', 'The pickup (a transducer)', 'The ADC', 'The DAW'],
              answer: 1,
              explain: 'A transducer converts energy from one form to another. Pickups and microphones are both transducers.',
            },
            {
              q: 'Your vocal recording sounds boomy and roomy. Where is the best place to fix it?',
              choices: ['A better reverb plugin', 'An EQ on the master', 'At the source: mic position and the room', 'Export at a higher sample rate'],
              answer: 2,
              explain: '"Fix it at the source." Moving the mic, closing the distance or hanging a blanket solves what no plugin can fully undo.',
            },
            {
              q: 'In a USB microphone, which links are built into the mic itself?',
              choices: ['Only the transducer', 'Transducer, preamp and ADC', 'Preamp and DAW', 'DAC and speakers'],
              answer: 1,
              explain: 'A USB mic contains the capsule (transducer), a small preamp and an analog-to-digital converter, then sends numbers over USB.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Draw your own chain',
          body: `On paper or in your phone's notes app, draw the chain for how you record **today**. For example: *guitar → amp → phone mic (transducer + preamp + ADC) → BandLab app → phone DAC → wired earbuds → ears*.

Then circle the **weakest link**. (Hint: for most people starting out it's the room or the mic position, not the gear.) Keep the drawing: we'll update it at the end of this module.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm00-signal-levels',
      title: 'Signal Levels & Gain vs Volume',
      summary: 'Mic, instrument, line and speaker level: why plugging into the wrong jack sounds thin, noisy, distorted or smoky.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Rank the four signal levels and give rough numbers for each',
        'Know which jack a guitar, a mic and a monitor belong in',
        'Explain the difference between gain and volume',
      ],
      steps: [
        {
          type: 'text',
          title: 'Not all signals are created equal',
          body: `A microphone, a guitar, a synth and a power amp all put out an "audio signal", but they differ in strength by a factor of **thousands**. Gear is designed to receive one specific level. Plug the wrong level into the wrong input and you get a whisper, a fuzzball, a thin brittle tone or, in the worst case, smoke.`,
        },
        {
          type: 'table',
          title: 'The four signal levels (weakest to strongest)',
          headers: ['Level', 'Typical strength', 'Comes from', 'Goes into'],
          rows: [
            ['[[mic level|Mic level]]', '≈ −60 to −40 dBu (a few millivolts)', 'Microphones', 'A mic preamp (XLR input)'],
            ['[[instrument level|Instrument (Hi-Z)]]', '≈ −20 dBu, high impedance', 'Passive guitar/bass pickups', 'A Hi-Z / INST input or DI box (≈1 MΩ)'],
            ['[[line level|Line level]]', '+4 dBu pro (1.23 V) / −10 dBV consumer (0.32 V)', 'Synths, interface outputs, mixers, pedals’ outs', 'Line inputs, powered monitors'],
            ['[[speaker level|Speaker level]]', 'Many volts and amps of current', 'Guitar amp head & power-amp speaker outs', '**Only** a speaker cabinet or load box'],
          ],
          caption: 'dBu and dBV are voltage scales (0 dBu = 0.775 V, 0 dBV = 1 V). Pro +4 dBu and consumer −10 dBV differ by about 12 dB.',
        },
        {
          type: 'keyNumbers',
          items: [
            { label: 'Mic preamp gain needed', value: '40–60 dB', note: 'Dynamic mics on quiet sources need the most. Some need 60 dB+ (e.g. SM7B).' },
            { label: 'Pro line level', value: '+4 dBu', note: '≈ 1.23 V RMS' },
            { label: 'Consumer line level', value: '−10 dBV', note: '≈ 0.316 V RMS, about 12 dB lower' },
            { label: 'Hi-Z input impedance', value: '≈ 1 MΩ', note: 'What passive pickups want to "see"' },
          ],
        },
        {
          type: 'text',
          title: 'Why guitar is the odd one out',
          body: `Your guitar's passive pickups are coils of very thin wire with a high [[impedance]]. They need an input with a very high impedance (around 1 megohm) or the input "loads" them down: the treble and body drain away and the tone goes dull and thin.

A normal line input is around 10 kΩ, a hundred times lower. That's why every interface has a special [[hi-z|Hi-Z / INST]] jack, and why studios use [[di|DI boxes]]. Active pickups (EMGs, Fishman Fluence) and most pedals have low-impedance outputs and are much less fussy.`,
        },
        {
          type: 'widget',
          widget: 'physics-patchbay',
          props: { scenario: 'di-vocal' },
          title: 'Patchbay: DI guitar + vocal',
          caption: 'Wire the upgrade studio. Then experiment: guitar into the line input, mic into the instrument input, amp speaker out into anything. Read each consequence.',
        },
        {
          type: 'compare',
          title: 'Gain vs volume: the most confused pair in audio',
          left: {
            title: 'Gain (input)',
            body: `[[gain|Gain]] is how much the preamp amplifies the signal **on the way in**. It sets how hot the signal hits the converter and therefore the balance of **noise vs distortion**. Too low = hiss when you turn it up later. Too high = [[clipping]] baked into the file forever.`,
          },
          right: {
            title: 'Volume (output)',
            body: `Volume (faders, the monitor knob, the headphone knob) is how loud you **listen**. It changes nothing in the recording. Turning your headphones up doesn't make the take better; turning the gain up does change the take.`,
          },
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Crank the gain for a fuller sound"',
          body: `On a guitar amp, the gain knob *is* a tone control: more gain = more distortion = the sound you want. On a recording preamp, gain is **not** a tone control. Clean preamps sound the same at any gain until they clip. Set it for a healthy level (we'll nail the numbers in Module 2) and get loudness later.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Never plug a speaker output into an input',
          body: `A tube amp's speaker jack can carry 30+ volts. Plugging it into an interface, a pedal or a mixer can destroy the input instantly. And never run a tube amp with **no** speaker connected: the output transformer can fail. To record a head without a cab, use a **load box** (e.g. a reactive load / attenuator with a line out) made for exactly that.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You plug your passive guitar into the LINE input of an interface. What do you most likely hear?',
              choices: ['A full, perfect tone', 'Thin, quiet, dull tone', 'Smoke', 'Massive distortion'],
              answer: 1,
              explain: 'The line input’s low impedance loads the pickups and it isn’t designed for instrument-level gain. Use the Hi-Z / INST input.',
            },
            {
              q: 'Which is the correct order from weakest to strongest?',
              choices: ['Line < mic < instrument < speaker', 'Mic < instrument < line < speaker', 'Instrument < mic < speaker < line', 'Mic < line < instrument < speaker'],
              answer: 1,
              explain: 'Mic level is the weakest (millivolts), instrument sits between, line is the standard between devices, speaker level drives cones.',
            },
            {
              q: 'Your recording has hiss when you turn it up. Which knob should you have set differently?',
              choices: ['The headphone volume', 'The DAW master fader', 'The input gain', 'The monitor speakers'],
              answer: 2,
              explain: 'Gain sets the signal-to-noise ratio of the recording. Output volume only changes how loud you listen.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Read your jacks',
          body: `Look at every jack on the gear you own (amp, pedals, phone, any interface or USB mic). For each one, write down: **input or output? which level?** Look for labels like INST, LINE, PHONES, SPEAKER, XLR, and check the manual (search the model name + "manual PDF").

Bonus: if your amp has a **headphone or line out**, note it. It's a backup way to record (noisy, but useful) until you have a proper interface.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm00-daw-signal-flow',
      title: 'Signal Flow Inside a DAW',
      summary: 'Inputs, inserts, faders, sends, buses and the master: the same chain, now made of software.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Trace a signal from a DAW track input to the master output',
        'Explain why insert order matters (top to bottom)',
        'Tell inserts from sends and know what a bus is for',
      ],
      steps: [
        {
          type: 'text',
          title: 'The chain continues inside the computer',
          body: `Once the converter has done its job, your audio enters the DAW. Inside, there's another signal chain, and every DAW (REAPER, Ableton, FL Studio, Logic, BandLab) follows the same basic map. Learn it once and you can sit down at any of them.`,
        },
        {
          type: 'steps',
          title: 'One track, top to bottom',
          items: [
            { title: 'Input', body: `Which interface input the track listens to (Input 1, Input 2, or both as stereo). One mic or one guitar = a **mono** input.` },
            { title: 'Record + monitor', body: `Arm the track to record; turn input monitoring on if you want to hear yourself through the computer (with [[latency]]).` },
            { title: 'Clip / item gain', body: `A volume adjustment on the recorded audio itself, before any plugins.` },
            { title: 'Inserts (top to bottom)', body: `[[insert|Insert]] effects process the signal **in series**, in the order they're stacked: the output of slot 1 feeds slot 2. EQ → compressor sounds different from compressor → EQ.` },
            { title: 'Fader', body: `The track's volume in the mix. (Not the same as input gain!)` },
            { title: 'Pan', body: `Where the track sits left-to-right.` },
            { title: 'Sends', body: `A [[send]] taps off a copy of the signal to another channel, usually a reverb or delay "return". Usually [[pre-fader|post-fader]], so turning the track down also turns down its reverb.` },
            { title: 'Output → bus or master', body: `The track flows into a [[bus]] (e.g. all guitars together) or straight to the [[master bus]].` },
            { title: 'Master → interface outputs', body: `The master is the final mix: it goes out to your DAC/headphones and it's what you export.` },
          ],
        },
        {
          type: 'widget',
          widget: 'physics-patchbay',
          props: { scenario: 'monitors' },
          title: 'Patchbay: get the mix out to your ears',
          caption: 'The DAW master is sent to the interface outputs. Wire main L/R to the monitors and headphones to PHONES. Bonus: plug an interface output back into its own input and meet the feedback monster.',
        },
        {
          type: 'compare',
          title: 'Insert vs send',
          left: {
            title: 'Insert = in the path',
            body: `100% of the signal goes through the effect. Use it for things that should change the whole sound: EQ, compression, amp sims, distortion, de-essing.`,
          },
          right: {
            title: 'Send = a parallel copy',
            body: `The dry signal carries on; a copy goes to an effect channel and gets blended back in. Use for shared effects like reverb and delay: one reverb, many tracks sending to it, so everything sounds like it's in the same room.`,
          },
        },
        {
          type: 'daw',
          title: 'Find these parts in your DAW',
          intro: 'Open a new empty project and locate each piece. Menu names change between versions; the concepts never do.',
          steps: {
            reaper: [
              'Insert a track: **Track → Insert new track** (Ctrl+T).',
              'Click the **record-arm** button, then right-click it (or use the input selector that appears on the track) and choose **Input: Mono → Input 1**.',
              'Click the **FX** button on the track to open its insert chain. Plugins run top to bottom.',
              'Click the **Route** (I/O) button to add sends or change where the track goes. "Master send" on = it flows to the master.',
              'Open the mixer with **View → Mixer** (Ctrl+M) to see faders, pan and the master.',
            ],
            ableton: [
              'Create an audio track: **Create → Insert Audio Track** (Ctrl+T).',
              'Show the In/Out section (**View → Mixer Controls → In/Out**, or the "I-O" toggle at the right of Session View).',
              'Set **Audio From → Ext. In → 1** for one mono input. "Audio To" chooses Master or a group/bus.',
              'Drop effects onto the track: they appear left-to-right in the Device View (Ableton’s version of top-to-bottom).',
              'Sends A/B go to the Return tracks (reverb and delay by default in new sets).',
            ],
            fl: [
              'Open the Mixer (**F9**). Each Mixer track is an insert chain with 10 effect slots, processed top to bottom.',
              'Select a Mixer track and pick its audio input from the input dropdown at the top of its effects panel (shows **(none)** until set).',
              'Route a Channel Rack instrument to a Mixer track with the "track" number box on the channel.',
              'To route: select a source Mixer track, then click the small arrow at the bottom of a destination track to send to it (right-click it for **Route to this track only**). The Master is the first track on the left.',
            ],
            garageband: [
              'Create a track: **Track → New Track** → *Audio* (mic or line) or *Guitar/Bass*.',
              'In the track settings (the Smart Controls panel, press **B**), set the **Input** (Input 1 or 2) and turn on monitoring if needed.',
              'Plugins/effects are listed in the Smart Controls inspector and process top to bottom.',
              'GarageBand has a fixed Master Track (**Track → Show Master Track**) plus built-in reverb/echo sends.',
            ],
            bandlab: [
              'In the BandLab Studio (web or app), tap/click **+ Add Track** → *Voice/Audio* or *Guitar*.',
              'Choose the input device (your USB mic or interface) in the track’s input/settings.',
              'Open the track’s **Effects** (FX) panel to add effects; they process in the order shown.',
              'Each track has volume and pan; everything sums to the master output. (BandLab has no full bus/send routing: that’s a reason to graduate to a desktop DAW later.)',
            ],
            logic: [
              'Create a track: **Track → New Audio Track**, choose mono and Input 1.',
              'Open the Mixer (**X**). Audio FX slots on each channel strip are inserts, top to bottom.',
              'Click a **Send** slot and choose a Bus to send to an Aux (reverb) channel.',
              'Output defaults to Stereo Out (the master).',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Pro studios think in buses',
          body: `On a big session an engineer might route 12 drum mics → a drum bus, 6 guitar tracks → a guitar bus, vocals → a vocal bus, then all buses → the master. Now one fader rides "all the guitars" and one compressor glues "all the drums". Same idea as a hardware console's group faders, just free and unlimited.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You put an amp sim in insert slot 1 and an EQ in slot 2. What does the EQ process?',
              choices: ['The raw DI guitar', 'The output of the amp sim', 'Only the reverb send', 'Nothing until you arm the track'],
              answer: 1,
              explain: 'Inserts are in series, top to bottom. The EQ shapes whatever comes out of the amp sim.',
            },
            {
              q: 'Which is the best way to put the same reverb on five tracks?',
              choices: ['Five reverb inserts', 'One reverb on a return/bus, five sends to it', 'A reverb on the master', 'Normalize all five'],
              answer: 1,
              explain: 'A send/return reverb uses one plugin, puts everything in the "same room", and lets you set each track’s amount individually.',
            },
            {
              q: 'What does turning down a track fader do to a post-fader reverb send?',
              choices: ['Nothing', 'The reverb from that track also gets quieter', 'The reverb gets louder', 'It mutes the master'],
              answer: 1,
              explain: 'Post-fader sends follow the fader, so the wet/dry balance stays constant as you ride the level.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Sketch a session',
          body: `Imagine your next song: say DI guitar ×2, a vocal, a bass and a drum loop. Sketch the DAW routing: which tracks go to which bus, what inserts each gets (top to bottom), and one reverb return they all send to. If you already use BandLab on your phone, open a project and find each track's volume, pan and effects chain.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm00-your-path',
      title: 'Your Path: Phone → USB Mic → Studio',
      summary: 'Where you are, where you’re going, and exactly what each upgrade buys you. Nothing you learn today gets wasted.',
      minutes: 9,
      xp: 45,
      level: 'beginner',
      objectives: [
        'Know what you can record well with a phone or USB mic today',
        'Understand the limits that will tell you it’s time to upgrade',
        'See the roadmap through this app',
      ],
      steps: [
        {
          type: 'text',
          title: 'You can start today',
          body: `You don't need a computer to start learning to record. Your phone is a complete (tiny) studio: a mic, a preamp, a converter, a DAW app and a headphone output. A USB podcast mic upgrades the first three links in one move. Every skill (mic placement, gain, editing, arranging, mixing) transfers 100% to a full studio later.`,
        },
        {
          type: 'table',
          title: 'The upgrade ladder',
          headers: ['Stage', 'What you get', 'Biggest limit'],
          rows: [
            ['1. Phone + BandLab/GarageBand', 'Multitrack recording, amp sims, a metronome, cloud sync', 'Auto gain/processing; one phone mic; tricky to monitor'],
            ['2. + USB/XLR podcast mic', 'Much better vocals and amp recordings; headphone jack on the mic', 'One mic at a time; no Hi-Z guitar input'],
            ['3. + Computer + desktop DAW', 'Real editing, plugins, mixing, NAM/amp sims', 'Still one input if you only have a USB mic'],
            ['4. + 2-in audio interface', 'DI guitar + vocal at once, Hi-Z input, low-latency ASIO, phantom power', 'Your room becomes the weakest link'],
            ['5. + SM57, closed headphones, treatment, monitors', 'Pro-grade amp recordings and honest mixing', 'Your skills (the fun part)'],
          ],
          caption: 'Many podcast mics (Samson Q2U, ATR2100x, Shure MV7+, Rode PodMic USB) have BOTH USB and XLR outputs, so they plug into an interface later. Nothing wasted.',
        },
        {
          type: 'widget',
          widget: 'physics-patchbay',
          props: { scenario: 'phone-di' },
          title: 'Patchbay: phone DI guitar',
          caption: 'No computer yet? A phone guitar interface (iRig-style) gives you a proper Hi-Z input straight into BandLab or GarageBand amp sims. Then try the other missions you haven’t solved yet.',
        },
        {
          type: 'compare',
          title: 'Phone vs USB mic: honest pros and cons',
          left: {
            title: 'Phone',
            body: `**Pros:** always with you, multitrack apps, built-in amp sims. **Cons:** automatic gain control and noise reduction (turn off whatever you can), small mic that distorts near loud amps, and Bluetooth headphones add **150 to 250 ms** of delay (use wired).`,
          },
          right: {
            title: 'USB podcast mic',
            body: `**Pros:** big step up in clarity, rejects room noise (dynamic models), zero-latency headphone jack. **Cons:** one at a time, generic drivers on Windows, and dynamics are dark on acoustic guitar unless close.`,
          },
        },
        {
          type: 'checklist',
          title: 'Phone recording setup (do this once)',
          items: [
            'Set your recorder app to **WAV / lossless**, 44.1 or 48 kHz (iOS Voice Memos: Settings → Voice Memos → Audio Quality → Lossless).',
            'Turn off auto-gain, noise reduction and "enhance" wherever the app allows.',
            'Enable airplane mode + Do Not Disturb while recording.',
            'Find where your phone’s main mic is (usually the bottom edge) and aim that at the source.',
            'Get wired headphones (or a USB-C/Lightning adapter) for monitoring.',
            'A cheap phone tripod or clamp: hand-holding = handling noise.',
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"Buy the interface before the fancy mic"',
          body: `The common forum advice for guitarists: once you have a computer, a 2-in interface is the single most useful purchase. It unlocks DI guitar into amp sims (or Neural Amp Modeler captures), low-latency ASIO drivers, and recording guitar + vocal together. Your USB/XLR podcast mic plugs right into it.`,
        },
        {
          type: 'text',
          title: 'How this app is laid out',
          body: `**Modules 0–2 (this wing)** build the foundation: the chain, the physics of sound, and how sound becomes numbers. Next come gear and rooms, your computer, DAW fundamentals, then recording guitar and vocals, editing, MIDI and composition, arrangement, mixing, mastering, ear training and releasing music. Every module has hands-on widgets and a real-world assignment you can do with what you own **right now**.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why are USB/XLR "hybrid" podcast mics a smart first purchase?',
              choices: ['They have a Hi-Z guitar input', 'They work over USB now and plug into an interface via XLR later', 'They record in stereo', 'They don’t need a preamp ever'],
              answer: 1,
              explain: 'You get a USB mic today, and the same mic becomes a normal XLR dynamic when you buy an interface.',
            },
            {
              q: 'You’re tracking along to a click in BandLab with Bluetooth earbuds and everything feels late. Why?',
              choices: ['The phone mic is low quality', 'Bluetooth adds roughly 150–250 ms of latency', 'The sample rate is too low', 'The metronome is broken'],
              answer: 1,
              explain: 'Bluetooth audio codecs buffer heavily. Use wired headphones for anything you play along to.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Your first "studio log" entry',
          body: `Record a 30-second voice memo on your phone (WAV/lossless if possible): say the date, play one chord, and describe your setup. Then update the chain drawing from lesson 1 with today's best version of your setup, and write down **the next upgrade** that would fix your weakest link. You'll laugh at this recording in a year, in a good way.`,
        },
      ],
    },
  ],
};

export default mod;
