import type { Module } from '../types';

const mod: Module = {
  id: 'm06',
  code: 'M6',
  title: 'DAW Fundamentals',
  tagline: 'The tools every DAW shares, and how to choose one.',
  room: 'control',
  color: '#ff3d8b',
  icon: '🎚️',
  lessons: [
    /* ================================================================== */
    /* 1. The views every DAW shares                                       */
    /* ================================================================== */
    {
      id: 'm06-daw-views',
      title: 'The Views Every DAW Shares',
      summary: `Every DAW is the same six windows wearing different clothes. Learn them once and you can sit down at any of them.`,
      minutes: 10,
      xp: 50,
      level: 'beginner',
      objectives: [
        'Name the six core views of any DAW and what each one is for',
        'Explain the difference between a linear arrangement and a clip/session view',
        'Find the transport, mixer, editor and browser in your chosen DAW',
      ],
      steps: [
        {
          type: 'text',
          title: 'One concept, ten skins',
          body: `A [[daw]] (Digital Audio Workstation) looks intimidating the first time you open it: hundreds of buttons, tiny text, mystery icons. Here's the secret Berklee teaches on day one: **every DAW is built from the same handful of views**. REAPER, Ableton, FL Studio, Logic, Pro Tools, BandLab: they all have a place where tracks run across time, a mixer, editors, a browser and a transport.

Learn the *concepts* here, then map them to whatever DAW you end up on. When you switch later (and most people try two or three), you're only learning new menu names.`,
        },
        {
          type: 'widget',
          widget: 'mastery-daw-anatomy',
          title: 'Explore a DAW window',
          caption: 'Hover or click each region to see what it does. Use the selector to relabel everything with your DAW\'s names.',
        },
        {
          type: 'table',
          title: 'The six core views',
          headers: ['View', 'What it is', 'You use it for'],
          rows: [
            ['Arrange / timeline', 'Tracks stacked vertically, time running left → right', 'Recording, arranging sections, moving clips, seeing the whole song'],
            ['Mixer / console', 'One vertical channel strip per track, like a hardware desk', 'Levels, panning, inserts, sends, routing, metering'],
            ['Editors', 'Zoomed-in views: audio waveform editor, MIDI piano roll, drum editor, score', 'Fixing timing, editing notes, pitch, detailed fades'],
            ['Browser', 'A file/plugin/preset/sample library panel', 'Dragging in loops, instruments, effects and your own recordings'],
            ['Transport', 'Play, stop, record, loop, click, tempo, position counter', 'Controlling playback and recording'],
            ['Session / clip view', 'A grid of loopable clips you trigger non-linearly', 'Jamming ideas, loop-based writing, live performance (Ableton, Bitwig)'],
          ],
        },
        {
          type: 'text',
          title: 'The arrange view: home base',
          body: `The [[arrange view]] is where you'll live 70% of the time. Each horizontal lane is a **track**; the rectangles on it are **clips** (REAPER calls them *items*, Logic *regions*, Studio Pro and Cubase *events*). The vertical line sweeping across is the **playhead**, and the ruler on top shows bars and beats (or minutes:seconds).

On the left of every track is the **track header**: name, record-arm, mute, solo, input selector and often a mini volume/pan. That header is a shortcut to the same controls you'll see in the mixer.`,
        },
        {
          type: 'compare',
          title: 'Linear vs non-linear',
          left: {
            title: 'Arrangement (linear)',
            body: `A song laid out start to finish like a tape machine. Verse at bar 1, chorus at bar 17. This is how guitar-and-vocal songs are usually built, and every DAW has it.`,
          },
          right: {
            title: 'Session / clip view (non-linear)',
            body: `A grid of clips you can launch in any order, looping until you switch. Ableton's [[session view]] made this famous; Bitwig has a Clip Launcher, Logic has Live Loops, FL Studio thinks in *patterns*, Studio Pro has Scratch Pads. Great for riff collections and loop jams before committing to a structure.`,
          },
        },
        {
          type: 'text',
          title: 'Editors: the microscope',
          body: `Double-click a clip and most DAWs open an editor. For audio, that's a big waveform where you can trim, fade and fix timing. For MIDI, it's the [[piano roll]]: pitch on the vertical axis (a keyboard down the left side), time across, notes as bars you draw and drag. Guitarists who don't play keys still use the piano roll constantly for programming drums and bass.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Why everything looks like a tape machine and a console',
          body: `DAWs were designed to replace a 24-track tape recorder plus a mixing desk. That's why you see "transport" buttons, "tracks", a "punch-in" feature and channel strips with "inserts" and "sends": all tape-era and console-era words. Pro Tools (1991) cemented the layout: an **Edit window** (tape) and a **Mix window** (console). Almost every DAW since copies that split.`,
        },
        {
          type: 'daw',
          title: 'Find the main views in your DAW',
          intro: 'Open an empty project and locate each view. Toggle them with these shortcuts until it feels automatic.',
          steps: {
            reaper: [
              'The main window **is** the Arrange view: track control panel (TCP) on the left, timeline on the right.',
              'Open the mixer: **View → Mixer** (`Ctrl+M`). It can dock at the bottom of the window.',
              'Open the MIDI editor by double-clicking a MIDI item. Audio items open their properties with `F2`.',
              'Browser: **View → Media Explorer** (`Ctrl+Alt+X`) for samples and files; the FX browser opens when you click a track\'s **FX** button.',
              'Transport sits under the arrange view (**View → Transport**).',
            ],
            ableton: [
              'Press `Tab` to flip between **Session View** (clip grid) and **Arrangement View** (timeline).',
              'The mixer lives in Session View; in Arrangement View, toggle the in-track mixer controls with the Mixer button at the bottom right (or **View → Mixer**).',
              'The browser is the left-hand panel (**View → Browser**, `Ctrl+Alt+B`).',
              'Double-click a clip to open **Clip View** at the bottom: waveform for audio, piano roll for MIDI.',
              'Device View (plugins on the selected track) shares the bottom panel; `Shift+Tab` toggles Clip/Device view.',
            ],
            fl: [
              '`F5` **Playlist**: the arrangement of patterns and audio clips.',
              '`F6` **Channel Rack**: instruments and the step sequencer.',
              '`F7` **Piano Roll**: the famous MIDI editor.',
              '`F9` **Mixer**: insert tracks, effects and routing.',
              '`Alt+F8` **Browser** for samples, presets and plugins. Transport and tempo are on the top toolbar.',
            ],
            garageband: [
              'The main window is the **Tracks area** (arrangement).',
              'Show the **Library** (sounds/patches) with `Y`, the **Smart Controls** with `B`, and the **Editors** with `E`.',
              'Loops browser: the loop icon at top right (`O`).',
              'GarageBand has no separate mixer window: each track header has volume and pan, and Smart Controls hold the effects.',
            ],
            bandlab: [
              'Open **Create → Studio** (web) or the **Studio** in the mobile app.',
              'The track list with clips running across time is the arrangement.',
              'Tap or click a track to open its effects/mixer panel; the master track has its own effects section.',
              'Double-click a MIDI region to open the piano roll editor. Loops and samples live in the **Sounds/Loops** browser.',
            ],
            logic: [
              'The main **Tracks area** is the arrangement.',
              'Toggle the **Mixer** with `X`, the **Editors** with `E`, the **Library** with `Y`, the **Browsers** with `F`.',
              'Live Loops (Logic\'s clip grid) can be shown beside the Tracks area via **View → Show Live Loops**.',
            ],
            studiopro: [
              'The **Song page** (arrange) is home base.',
              'Toggle the **Console** (mixer) with `F3`, the **Editor** with `F2`, the **Browser** with `F5`.',
              'Scratch Pads (alternate arrangement areas) are opened from the arrange view\'s toolbar.',
            ],
            cubase: [
              'The **Project window** is the arrangement.',
              'Open the **MixConsole** with `F3`.',
              'Double-click an event to open the Sample Editor (audio) or the Key Editor (MIDI).',
              'The **MediaBay** (browser) is under the Media menu.',
            ],
            protools: [
              'Two main windows: the **Edit window** (arrangement) and the **Mix window** (console).',
              'Toggle between them with `Ctrl+=` (Windows) / `Cmd+=` (Mac).',
              'Double-click a MIDI clip for the MIDI Editor; the **Workspace** browser is under the Window menu.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"The best DAW is the one you learn deeply"',
          body: `The most repeated line on r/WeAreTheMusicMakers, Gearspace and every DAW subreddit. All modern DAWs record at the same quality, sum audio the same way (the "DAW sound" myth was busted long ago by null tests) and ship stock plugins good enough for a pro record. What differs is *workflow*. Pick one, learn it for a year, and the concepts will transfer.`,
        },
        {
          type: 'widget',
          widget: 'mastery-daw-anatomy',
          props: { quiz: true },
          title: 'Where would you click to…?',
          caption: 'Quiz mode: click the region that does the job.',
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You want to change the volume of the bass and add a reverb send. Which view is designed for that?',
              choices: ['Piano roll', 'Mixer / console', 'Browser', 'Transport'],
              answer: 1,
              explain: 'The mixer shows one channel strip per track with faders, pan, inserts and sends. You *can* do some of it in track headers too, but the mixer is purpose-built.',
            },
            {
              q: 'What does Ableton call the grid of launchable loops?',
              choices: ['Arrangement View', 'Playlist', 'Session View', 'Scratch Pad'],
              answer: 2,
              explain: 'Session View is the clip grid; `Tab` flips to Arrangement View. FL\'s Playlist is its arrangement, and Scratch Pads are Studio Pro\'s alternate arrangement areas.',
            },
            {
              q: 'In REAPER a clip is called an "item". What do Logic and Cubase call it?',
              choices: ['Logic: region, Cubase: event', 'Logic: event, Cubase: part', 'Both: clip', 'Logic: take, Cubase: region'],
              answer: 0,
              explain: 'Logic uses *regions*; Cubase and Studio Pro use *events* (MIDI containers in Cubase are *parts*). Same thing, different names: check the Rosetta Stone on the DAW Guide page.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Tour your future DAW (no PC needed)',
          body: `No computer yet? Open **BandLab** in your phone browser or app and create a new project. Find: the arrangement, a track header (arm/mute/solo), the effects panel, the metronome and the loop browser. Then watch a 10-minute "beginner tour" video of one desktop DAW you're curious about (REAPER, Ableton or FL) and pause on each of the six views from this lesson. Write in your Studio Log which DAW's layout felt most natural.`,
        },
      ],
    },

    /* ================================================================== */
    /* 2. Track types & project setup                                      */
    /* ================================================================== */
    {
      id: 'm06-tracks-and-setup',
      title: 'Track Types & Project Setup',
      summary: 'Audio, MIDI, bus, return, folder, VCA, master: what each track type is, and how to set up a session that won\'t bite you later.',
      minutes: 12,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Choose the right track type for guitar, vocals, virtual instruments and effects',
        'Set sample rate, tempo, time signature, click and count-in before recording',
        'Understand grid and snap, and save a reusable tracking template',
      ],
      steps: [
        {
          type: 'text',
          title: 'Not all tracks are equal',
          body: `A track is a lane that holds or carries audio. But DAWs have several *kinds* of track, and picking the wrong one is the #1 confusion for beginners ("why can't I record my guitar on this track?" → because it's a MIDI track).`,
        },
        {
          type: 'table',
          title: 'The track types',
          headers: ['Type', 'Holds', 'Guitarist example'],
          rows: [
            ['Audio (mono)', 'Recorded sound from one input', 'DI guitar, one mic on an amp, vocal, USB podcast mic'],
            ['Audio (stereo)', 'Two-channel recorded sound', 'A stereo keyboard, a stereo amp sim output, a phone recording imported as a file'],
            ['MIDI / instrument', 'Note data driving a virtual instrument', 'Programmed drums, a synth bass line, piano chords'],
            ['Bus / group / aux', 'No recordings: it receives audio from other tracks', 'A "Guitars" bus that all rhythm tracks feed so one fader controls them'],
            ['FX return', 'A bus that holds a shared effect, fed by sends', 'One reverb that the vocal, snare and lead guitar all share'],
            ['Folder', 'Other tracks, visually (sometimes also as a bus)', 'Collapse 12 drum tracks into one tidy folder'],
            ['VCA', 'No audio at all: it remote-controls other faders', 'Ride all background vocals up 2 dB while keeping their internal balance'],
            ['Master', 'The final sum of everything', 'Where you meter the whole mix and export from'],
          ],
          caption: 'Plus helper lanes: automation lanes, tempo track, marker track, chord track, arranger track.',
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Record everything in stereo, it\'s bigger"',
          body: `A single mic or a guitar DI is a **mono** source: one signal. Recording it on a stereo track just gives you two identical channels and doubles the file size. You get width by **panning** separate mono recordings (double-tracked guitars hard left and right), not by using stereo tracks. Use stereo tracks only for genuinely stereo sources.`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'REAPER breaks the rules (in a good way)',
          body: `In REAPER there is only **one** track type. Any track can hold audio, MIDI or both, can act as a bus, and can be a folder parent. You'll see the other DAWs\' types appear as *behaviours* instead. It's flexible, but means you have to set things up yourself.`,
        },
        {
          type: 'text',
          title: 'Project setup: decide before you press record',
          body: `Some settings are painful to change after recording, so set them first:

- **Sample rate**: 44.1 kHz or 48 kHz. Both are fine; 48 kHz is standard for video. Pick one and match it to your interface. Higher rates (96 kHz) mainly cost CPU and disk space.
- **Bit depth**: record at **24-bit**. It gives a huge noise floor margin so you can record with plenty of [[headroom]].
- **Tempo & time signature**: if you'll use a click, loops or MIDI, set the real tempo now. Recording "free" and fixing the grid later is possible but harder.
- **[[click track|Click]] & [[count-in]]**: a metronome and one or two bars of count-in before recording starts.
- **Input/output mapping**: tell the DAW which interface inputs are which (Input 1 = mic, Input 2 = guitar DI).`,
        },
        {
          type: 'keyNumbers',
          title: 'Sensible defaults for a guitar + vocal session',
          items: [
            { label: 'Sample rate', value: '48 kHz', note: '44.1 kHz is equally fine; just be consistent' },
            { label: 'Bit depth', value: '24-bit', note: 'or 32-bit float if offered' },
            { label: 'Count-in', value: '1–2 bars', note: 'time to get your hand on the neck' },
            { label: 'Recording level', value: '−18 to −12 dBFS avg', note: 'peaks around −6 dBFS' },
          ],
        },
        {
          type: 'text',
          title: 'Grid & snap',
          body: `The [[grid]] is the set of vertical lines (bars, beats, 1/8 notes, 1/16 notes…). [[snap|Snap]] makes clips and edits jump to the nearest grid line. On for moving whole sections and programming drums; **off** for nudging a slightly late guitar note, or you'll fight the grid. Most DAWs let you hold a modifier key while dragging to temporarily bypass snap (the key varies, so check your DAW's manual). The timeline can display bars|beats, minutes:seconds, timecode or samples.`,
        },
        {
          type: 'daw',
          title: 'Set up a session and save it as a template',
          steps: {
            reaper: [
              '**Options → Preferences → Audio → Device**: choose your interface\'s **ASIO** driver and set the sample rate.',
              '**File → Project settings** (`Alt+Enter`): set project sample rate, and in the Media tab the recording format (WAV, 24-bit).',
              'Insert tracks with **Track → Insert new track** (`Ctrl+T`). Name them "Gtr DI", "Vox".',
              'Set tempo by double-clicking the BPM in the transport. Right-click the metronome button for **Metronome/pre-roll settings** (count-in).',
              'Save: **File → Project templates → Save project as template…** Next time, **File → Project templates** loads it.',
            ],
            ableton: [
              '**Options → Preferences → Audio** (Mac: **Live → Settings**): set Driver Type to ASIO, choose the device and sample rate.',
              'Create tracks: **Create → Insert Audio Track** (`Ctrl+T`), **Insert MIDI Track** (`Ctrl+Shift+T`), **Insert Return Track** (`Ctrl+Alt+T`).',
              'Set tempo in the top-left tempo field; enable the metronome and choose a count-in from the small dropdown next to it.',
              'Save as your default: **Preferences → File & Folder → Save Current Set as Default**, or save the Set into a Templates folder (Live 11+ supports user templates in the browser).',
            ],
            fl: [
              '**Options → Audio Settings**: choose your interface\'s ASIO driver (or **FL Studio ASIO** for built-in audio).',
              'Set tempo in the toolbar tempo display. Toggle the **metronome** button and **countdown before recording** on the toolbar.',
              'Remember FL\'s twist: audio recording happens on **Mixer inserts**. Select insert 1, set its input (top right of the Mixer) to your interface input.',
              'Save your setup as a template by saving the project into FL\'s Templates folder (**File → Save as** into `…/Image-Line/Data/Projects/Templates`, then it shows under **File → New from template**).',
            ],
            garageband: [
              '**GarageBand → Settings → Audio/MIDI**: choose your input and output device.',
              'New project → **Empty Project** → choose **Audio** (mic) or the **Guitar or Bass** icon for a guitar input.',
              'Set tempo, key and time signature in the LCD display at the top.',
              'Toggle the metronome with `K`; count-in is in the metronome\'s menu (**Record → Count-in**).',
            ],
            bandlab: [
              'Start a new project in Studio; set BPM, key and time signature in the top bar.',
              'Add a track: choose **Voice/Mic** for vocals or a USB mic, or **Guitar** for a guitar interface input.',
              'Turn on the metronome icon; check the settings menu for count-in.',
              'BandLab handles sample rate for you; it\'s browser/app-based, so there is no driver setup.',
            ],
            logic: [
              '**Logic Pro → Settings → Audio → Devices**: choose input/output device and buffer size.',
              '**File → Project Settings → Audio**: sample rate. Recording file type and bit depth are under **File → Project Settings → Recording**.',
              '**Track → New Tracks** (`Option+Cmd+N`) to add audio or software instrument tracks.',
              'Save as a template: **File → Save as Template…**',
            ],
            studiopro: [
              '**Options → Audio Setup** (Mac: **Preferences**): choose the device and block size.',
              'In the new Song dialog set sample rate, resolution (24-bit), tempo and time signature (later via **Song → Song Setup**).',
              'Add tracks with **Track → Add Tracks** (`T`).',
              'Save as template from the **File** menu so it appears on the Start page.',
            ],
            cubase: [
              '**Studio → Studio Setup → Audio System**: choose the ASIO driver.',
              '**Project → Project Setup** (`Shift+S`): sample rate, bit depth, tempo.',
              'Add tracks via **Project → Add Track**. Use **Studio → Audio Connections** (`F4`) to name your inputs.',
              '**File → Save as Template…**',
            ],
            protools: [
              '**Setup → Playback Engine**: choose your interface. **Setup → I/O** to name inputs.',
              'Sample rate and bit depth are chosen in the Dashboard when you create the session.',
              '**Track → New** (`Ctrl+Shift+N` / `Cmd+Shift+N`): pick Mono/Stereo Audio, Instrument, Aux Input, VCA Master, or Folder.',
              '**File → Save As Template…**',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Build a "Guitar + Vocal Tracking" template once',
          body: `Two mono audio tracks (Gtr DI, Gtr Mic or Gtr Double), one vocal track, a drum track (MIDI or loop), a reverb return, a delay return, click on, count-in 2 bars, sample rate set. Every new song starts in 5 seconds instead of 5 minutes. Templates are one of the big habits in M17.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You plug your guitar into your interface\'s Hi-Z input. Which track should you record on?',
              choices: ['A stereo audio track', 'A mono audio track', 'A MIDI track', 'The master track'],
              answer: 1,
              explain: 'One input, one signal: mono. You can still pan it anywhere and add stereo effects later.',
            },
            {
              q: 'What does a VCA fader actually carry?',
              choices: ['The summed audio of its member tracks', 'Only reverb', 'No audio: it scales other faders\' levels', 'MIDI notes'],
              answer: 2,
              explain: 'A VCA controls the faders it\'s linked to, without audio passing through it. A bus sums audio; a VCA just moves faders together.',
            },
            {
              q: 'Why set the tempo before recording a song with a click?',
              choices: ['It improves audio quality', 'So clips, loops, MIDI and editing line up with the bar grid', 'Required for 24-bit', 'It lowers latency'],
              answer: 1,
              explain: 'The grid is your ruler. If the recording matches the tempo, you can copy choruses, quantize drums and snap edits to bars.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Make your template',
          body: `In BandLab (or your chosen DAW once you have a PC), set up: tempo of a song you play, a 2-bar count-in, a mono "Guitar" track, a "Vox" track and a drum loop or MIDI drum track. Save it (in BandLab, keep it as a named "TEMPLATE" project you duplicate). Record 30 seconds of a riff with the click to prove it works.`,
        },
      ],
    },

    /* ================================================================== */
    /* 3. The recording workflow                                           */
    /* ================================================================== */
    {
      id: 'm06-recording-workflow',
      title: 'The Recording Workflow',
      summary: 'Arm, input, gain, monitor, record: the universal routine, plus takes, punch-ins and the magic of retrospective record.',
      minutes: 13,
      xp: 70,
      level: 'beginner',
      objectives: [
        'Follow the arm → input → gain → monitor → record routine in any DAW',
        'Choose between input monitoring and direct monitoring to avoid latency',
        'Use loop recording, take lanes, punch in/out and pre-roll to get the perfect take',
      ],
      steps: [
        {
          type: 'steps',
          title: 'The universal recording routine',
          items: [
            { title: '1 · Arm the track', body: `Click the record-enable button (usually a red circle) on the track header: that's [[track arm|arming]]. Only armed tracks record.` },
            { title: '2 · Select the input', body: 'Tell the track which interface input to listen to: Input 1 for the mic, Input 2 for the guitar DI. A USB mic shows up as its own device/input.' },
            { title: '3 · Set gain at the interface', body: 'Play the loudest part you\'ll play and turn the **interface\'s gain knob** (or USB mic gain) until peaks reach about −6 dBFS on the track meter. **Not** the DAW fader.' },
            { title: '4 · Choose monitoring', body: 'Decide how you\'ll hear yourself: [[direct monitoring]] through the interface, or [[input monitoring]] through the DAW (needed for amp sims).' },
            { title: '5 · Click, count-in, record', body: 'Click on, count-in on, hit record. Leave a beat of silence before you play and let the last chord ring out.' },
            { title: '6 · Name & save', body: 'Rename the take ("Gtr Verse L") and save the project. Every time. Crashes don\'t care about your best take.' },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'The fader is NOT your input gain',
          body: `The DAW's track fader acts *after* the recording is captured. If your signal clips at the interface's converter, pulling the fader down only makes the distortion quieter. The level that gets written to disk is set by the **interface preamp gain** (or the USB mic's gain). Fader = playback level. Gain = recording level. See [[gain staging]].`,
        },
        {
          type: 'compare',
          title: 'Two ways to hear yourself',
          left: {
            title: 'Direct (hardware) monitoring',
            body: `The interface sends your input straight to the headphones **before** it reaches the computer. Zero [[latency]], always. Downside: you hear the dry signal: a clean DI guitar instead of your amp sim tone. Turn **off** the DAW's input monitoring or you'll hear yourself twice (a flangey echo).`,
          },
          right: {
            title: 'Input (software) monitoring',
            body: `You hear the signal after it goes through the computer and plugins: essential for amp sims and vocal effects. It adds latency equal to roughly the [[buffer size]] in and out. At 64–128 samples at 48 kHz this is usually ~4–10 ms round trip: playable. At 1024 samples it's a laggy ~45 ms. Lower the buffer while tracking.`,
          },
        },
        {
          type: 'keyNumbers',
          title: 'Latency math (at 48 kHz)',
          items: [
            { label: '64 samples', value: '1.3 ms', note: 'per buffer; round-trip adds converters and driver overhead' },
            { label: '128 samples', value: '2.7 ms', note: 'great tracking default' },
            { label: '256 samples', value: '5.3 ms', note: 'OK for most playing' },
            { label: '1024 samples', value: '21 ms', note: 'mixing only; feels like playing in a big hall' },
          ],
        },
        {
          type: 'text',
          title: 'Takes, loops and comping',
          body: `Nobody nails a solo in one pass. Set a loop (cycle) range around the section and hit record: the DAW keeps playing the loop and records a new **take** each time round, stacking them in [[take lanes]] (or a take folder, playlist, layers: same idea). Afterwards you [[comping|comp]]: swipe or select the best bits of each take to build one perfect composite performance.

This is how almost every record you love was made. It's not cheating; it's the standard workflow.`,
        },
        {
          type: 'text',
          title: 'Punch in/out and pre-roll',
          body: `Your take is perfect except one bum note in bar 12. Instead of re-recording everything, [[punch in]]: set punch-in and punch-out points around bar 12, start playback a couple of bars earlier ([[pre-roll]]) and play along. The DAW only records between the punch points, keeping the rest intact. Play through the whole pre-roll so your timing and feel match.`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Retrospective record: the DAW was listening',
          body: `You were noodling on a MIDI keyboard *without* recording and played the best part of your life. Ableton's **Capture MIDI**, Logic's **Capture as Recording**, Cubase's **Retrospective Record** and Studio Pro's retrospective recording recover what you just played. REAPER can do it with an input-FX-based approach and scripts. This is [[retrospective record]], and it works for MIDI only in most DAWs (audio needs an armed track).`,
        },
        {
          type: 'daw',
          title: 'Record a take, then loop-record takes',
          steps: {
            reaper: [
              'Click the track\'s **record arm** button, then click the input selector beside it and choose **Input: Mono → In 1** (or your guitar input).',
              'Enable **record monitoring** (the speaker icon next to arm) only if you want to hear plugins/amp sim; otherwise use your interface\'s direct monitor.',
              'Press `Ctrl+R` to record, `Space` to stop.',
              'For takes: drag a time selection, enable **repeat** (`R`), then record. Each loop becomes a new take; REAPER 7 can show them as **fixed item lanes / take lanes** for comping (right-click the item → **Take** menu to switch, `T` cycles takes).',
              'Punch: set a time selection and choose **Options → Record mode: time selection auto punch**.',
            ],
            ableton: [
              'In Arrangement View click the track\'s **Arm** button; set **Audio From** to your interface and the input channel in the I/O section.',
              'Set **Monitor** to **In** to hear plugins (or **Auto**); use **Off** with direct monitoring.',
              'Press `F9` or the **Arrangement Record** button.',
              'For takes: loop a section (`Ctrl+L` on a selection) and record over it. Since Live 11, each pass lands in **take lanes** (right-click the track → **Show Take Lanes**) where you can comp.',
              'MIDI magic: after playing unrecorded, press **Capture MIDI** (the button next to the record buttons).',
            ],
            fl: [
              'Open the **Mixer** (`F9`), select an empty insert and choose your interface input from the input dropdown at the top right.',
              'Click the insert\'s **arm** (disk) button.',
              'Press the main **Record** button (or `R`) and choose the audio option in the recording filter; press **Play** to begin.',
              'The recording appears as an audio clip in the Playlist (and is stored in your project\'s recorded folder).',
              'For quick multiple takes, enable loop recording in the record menu; FL can place each pass on new playlist tracks or as takes.',
            ],
            garageband: [
              'Select the track, click its **record enable** button (if hidden, **Track → Configure Track Header → Record Enable**).',
              'Set the input in the Smart Controls (`B`) / track inspector, and toggle **monitoring** there.',
              'Press `R` to record.',
              'For takes: turn on the cycle area (`C`) and record; with multiple takes enabled each pass becomes a take you can choose from the region\'s take menu.',
            ],
            bandlab: [
              'Select or add a **Voice/Mic** or **Guitar** track.',
              'Use the track\'s input/monitoring settings to choose your USB mic or interface (in the browser, allow microphone access).',
              'Press the red **Record** button; the metronome and count-in help you start in time.',
              'For a fix, move the playhead a bar or two before the mistake and record over just that spot on a new track, then trim.',
            ],
            logic: [
              'Click the track\'s **R** (record enable) button and choose the input in the channel strip.',
              'Press `R` to record.',
              'Cycle-record (`C` for the cycle area) creates a **take folder**; comp it with **Quick Swipe Comping** by dragging across the best parts.',
              'Punch: enable **Autopunch** in the control bar and set the punch range in the ruler.',
            ],
            studiopro: [
              'Click the track\'s **Record** button and choose the input in the track inspector (`F4`).',
              'Press `Numpad *` to record.',
              'Loop recording stacks takes as **Layers**; expand layers on the track to comp.',
            ],
            cubase: [
              'Arm the track, choose its input in the Inspector.',
              'Press `Numpad *` to record.',
              'In cycle mode, takes stack into **lanes** for comping (set the cycle record mode in the Transport panel).',
            ],
            protools: [
              'Click the track\'s **Record Enable** and **Input Monitoring** buttons; choose the input in the I/O section.',
              'Press `Ctrl+Space` / `Cmd+Space`, `F12` or Numpad `3` to record.',
              'Loop recording (**Options → Loop Record**) puts takes into **playlists**; comp them in Playlist view.',
              'Use **QuickPunch** for on-the-fly punch-ins.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"Why do I hear an echo/delay when I record?"',
          body: `It's a top-five beginner question. Answer: you're hearing yourself through the DAW (software monitoring) with a big buffer, or *twice* (direct monitoring + DAW monitoring at once). Fix: lower the buffer to 64–128 samples while tracking, and pick **one** monitoring method. On a phone or a USB podcast mic, use the mic's headphone jack (zero-latency monitoring) if it has one.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Your DI guitar peaks at 0 dBFS and sounds crunchy-clipped. What do you fix?',
              choices: ['Pull the track fader down', 'Lower the gain on the interface and re-record', 'Add a limiter on the master', 'Export at 32-bit'],
              answer: 1,
              explain: 'The clip happened at the converter, before the DAW. Only lowering input gain (and recording again) removes it.',
            },
            {
              q: 'You want to hear your amp sim plugin while playing. Which monitoring do you need?',
              choices: ['Direct monitoring only', 'Input/software monitoring with a low buffer', 'No monitoring', 'Monitoring through the master limiter'],
              answer: 1,
              explain: 'Only software monitoring passes through plugins. Keep the buffer low (64–128) so latency stays under ~10 ms.',
            },
            {
              q: 'What is a punch-in?',
              choices: ['Recording only between two set points while the rest plays back', 'Boosting the gain mid-take', 'A type of compression', 'Bouncing a track'],
              answer: 0,
              explain: 'Punch in/out replaces a section of a take. Pre-roll gives you a few bars to lock into the groove first.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Three takes and a comp',
          body: `Loop-record four bars of a lead line three times (BandLab: record three passes on three tracks). Then comp the best parts into one performance: in BandLab, split and mute the weaker bits. Note which take each phrase came from. If your phone or USB mic has a headphone jack, try recording with it to feel zero-latency monitoring.`,
        },
      ],
    },

    /* ================================================================== */
    /* 4. Editing tools                                                    */
    /* ================================================================== */
    {
      id: 'm06-editing-tools',
      title: 'Editing Tools: Split, Trim, Fade, Slip',
      summary: 'The handful of tools that do 90% of all editing, and the one habit (fades) that prevents clicks forever.',
      minutes: 11,
      xp: 60,
      level: 'beginner',
      objectives: [
        'Split, trim, move, slip and nudge clips',
        'Use fades and crossfades so edits never click',
        'Understand non-destructive editing, consolidation, ripple editing and markers',
      ],
      steps: [
        {
          type: 'text',
          title: 'The 90% toolkit',
          body: `DAWs have dozens of edit tools, but you'll use these constantly:

- **Split** (cut a clip into two at the playhead or mouse)
- **Trim** (drag a clip edge in or out to shorten/lengthen it)
- **Move** (drag a clip in time or to another track)
- **[[fade|Fades]] & [[crossfade|crossfades]]** (ramp the level at clip edges)
- **[[slip edit|Slip]]** (move the audio *inside* the clip without moving the clip)
- **[[nudge|Nudge]]** (move a clip by a tiny fixed amount with a key)
- **Duplicate / loop** (copy a chorus, repeat a drum pattern)
- **[[consolidate|Consolidate]]** (glue several clips into one new file)`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Always fade your edits',
          body: `If you cut a waveform anywhere except a [[zero crossing]], the level jumps instantly from something to nothing, and you hear a **click**. A fade of just 2–10 ms at every edit makes it vanish. Many DAWs add tiny automatic fades (REAPER does by default); others need you to do it. When joining two clips, overlap them slightly and **crossfade**.`,
        },
        {
          type: 'compare',
          title: 'Destructive vs non-destructive',
          left: {
            title: 'Non-destructive (DAW default)',
            body: `When you split, trim or fade, the DAW only changes *instructions* about which part of the original recording to play. The raw audio file on disk is untouched, so you can always drag a trimmed edge back out. This is [[non-destructive editing]], and it's why you should never fear editing.`,
          },
          right: {
            title: 'Destructive',
            body: `Some operations write a new file or alter the source: Audacity edits, or "apply"/process operations in waveform editors (Edison in FL, Sample Editor processes in Cubase). Modern DAWs usually create a new file instead of overwriting, but check before you normalize or reverse the only copy.`,
          },
        },
        {
          type: 'text',
          title: 'Ripple edit and markers: editing structure',
          body: `**[[ripple edit|Ripple editing]]** means "when I delete or move this, shift everything after it to close the gap". Perfect for cutting a whole bar out of a podcast or an arrangement, dangerous when it moves tracks you didn't mean to. Turn it on only when you want it.

**[[markers|Markers]]** label points in time: *Intro, Verse 1, Chorus*. Hit a key to jump between them. Many DAWs also have an **arranger track** (Studio Pro, Cubase, Logic's Arrangement track) where you drag a whole "Chorus" block and every track follows.`,
        },
        {
          type: 'table',
          title: 'The other tools you\'ll meet',
          headers: ['Tool', 'What it does', 'Use it for'],
          rows: [
            ['Time-stretch', 'Change a clip\'s length without changing pitch', 'Fitting a loop to tempo, tightening a drum hit'],
            ['Reverse', 'Plays audio backwards', 'Reverse cymbal swells, reverse reverb tricks'],
            ['Normalize', 'Scales clip gain so its peak hits a target', 'Quickly raising a quiet phone recording (doesn\'t add headroom or quality)'],
            ['Clip gain', 'Volume per clip, before the plugins', 'Evening out a loud word before compression'],
            ['Quantize', 'Snaps notes/hits to the grid', 'MIDI drums; audio quantize for tight rhythm guitar'],
            ['Undo history', 'A list of every action', 'Jumping back 20 steps without pressing Ctrl+Z 20 times'],
          ],
        },
        {
          type: 'daw',
          title: 'Split, fade and slip in your DAW',
          steps: {
            reaper: [
              'Place the edit cursor and press `S` to split the selected item(s).',
              'Drag an item\'s lower edge to trim; drag the small handles at the top corners to create fades. Overlap two items for an automatic crossfade (toggle **Options → Auto-crossfade media items when editing**).',
              'Slip-edit: `Alt+drag` the inside of an item to move the audio within it (default modifiers can be changed in Preferences → Mouse modifiers).',
              'Glue items into one: **Item → Glue items** (`Ctrl+G`).',
              'Ripple editing: toggle in the toolbar (off / per-track / all tracks). Add a marker with `M`.',
            ],
            ableton: [
              'Click in a clip to place the insert marker and press `Ctrl+E` to split.',
              'Drag clip edges to trim. Fades: enable the **Fade** controls on the clip in the arrangement (drag the small fade handles at the clip corners).',
              'Slip: hold the slide modifier while dragging inside the clip (check the manual for your OS), or move the clip start marker in Clip View.',
              '**Consolidate** selected clips with `Ctrl+J`. Add locators (markers) with the **Set** button or **Create → Add Locator**.',
            ],
            fl: [
              'In the Playlist, choose the **Slice** tool (`C`) and click to split clips.',
              'Trim by dragging clip edges. For fades, open the audio clip\'s settings (double-click) and use the fade in/out controls, or edit in Edison.',
              'Slip: FL lets you slide the audio inside a clip with a modifier-drag; check the manual for your version.',
              'Render a selection or pattern to an audio clip via the Playlist\'s **Consolidate** option.',
            ],
            garageband: [
              'Place the playhead and **Edit → Split Regions at Playhead** (`Cmd+T`).',
              'Drag the lower corner of a region to trim; drag the upper corner to loop it.',
              'For fades on audio, GarageBand mostly uses track volume automation (`A` shows automation) or region fades in the Audio Editor.',
              'Join regions: **Edit → Join Regions** (`Cmd+J`).',
            ],
            bandlab: [
              'Select a region and use the **Split** tool (scissors) at the playhead.',
              'Drag region edges to trim; drag to move.',
              'Use the fade handles or volume automation to remove clicks at edges.',
              'Duplicate a region with copy/paste to repeat a section.',
            ],
            logic: [
              'Split at playhead: `Cmd+T`. The Scissors tool also splits.',
              'Use the **Fade tool** (or region inspector Fade In/Out) for fades; drag across a boundary between regions for a crossfade.',
              'Join regions with `Cmd+J`; add markers via the Marker track or **Navigate → Other → Create Marker**.',
            ],
            studiopro: [
              'Split at the cursor with `Alt+X`; the Split tool also works.',
              'Drag the small handles at the top corners of an event for fades; overlap events and press `X` for a crossfade.',
              'Bounce/merge with **Event → Bounce Selection** (`Ctrl+B`). Use the Arranger track for moving sections.',
            ],
            cubase: [
              'Use the **Split tool** (scissors, key `3`) or `Alt+click` with the Object Selection tool.',
              'Drag the triangular fade handles at the event\'s top corners; select two overlapping events and press `X` for a crossfade.',
              'Glue with the Glue tool (`4`); markers via the Marker track.',
            ],
            protools: [
              'Separate a clip at the cursor with `B` (in Commands Keyboard Focus mode) or **Edit → Separate Clip → At Selection** (`Ctrl+E` / `Cmd+E`).',
              'Make fades with **Edit → Fades → Create** (`Ctrl+F` / `Cmd+F`), or use the Smart Tool at clip corners.',
              'Edit modes matter: **Slip, Grid, Shuffle** (Shuffle = ripple editing), **Spot**: chosen with `F1`–`F4`.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Editing guitar: how much is too much?',
          body: `Forum consensus: tighten what distracts, keep what grooves. Line up double-tracked rhythm guitars' big accents with the drums, trim noise between phrases, and fix a flubbed chord with a punch-in or copy from another take. But don't grid-quantize every pick stroke: the tiny differences between doubles are what make them sound huge (and real).`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You split a guitar take mid-note and now hear a click. Best fix?',
              choices: ['Add reverb', 'Add a short fade (or crossfade) at the edit', 'Normalize the clip', 'Raise the buffer size'],
              answer: 1,
              explain: 'The click is an instant level jump. A 2–10 ms fade or a crossfade smooths it. Cutting at a zero crossing also helps.',
            },
            {
              q: 'Slip editing means…',
              choices: ['Moving the clip and its audio together', 'Moving the audio inside the clip while the clip boundaries stay put', 'Deleting with ripple', 'Changing pitch'],
              answer: 1,
              explain: 'Slip moves the content within a fixed window: great for shifting a late note without moving the clip edges.',
            },
            {
              q: 'You trimmed a vocal too short last week. Can you get the end back?',
              choices: ['No, it\'s deleted', 'Yes: DAW edits are non-destructive, just drag the edge back out', 'Only if you exported a backup', 'Only in Pro Tools'],
              answer: 1,
              explain: 'Trims and splits don\'t alter the original recording file; the hidden audio is still there.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'The 20-edit challenge',
          body: `Take one of your phone or BandLab guitar recordings. Make 20 edits: remove the noise before the first note, split out a mistake and replace it with a copy of the same riff from elsewhere, crossfade every join, and add markers for each section. Listen on headphones for any clicks. Zero clicks = pass.`,
        },
      ],
    },

    /* ================================================================== */
    /* 5. Routing & mixing infrastructure                                  */
    /* ================================================================== */
    {
      id: 'm06-routing-and-automation',
      title: 'Routing, Sends & Automation',
      summary: 'Inserts vs sends, pre vs post-fader, buses, sidechains, automation modes and freezing. The plumbing behind every mix.',
      minutes: 14,
      xp: 80,
      level: 'intermediate',
      objectives: [
        'Explain inserts (serial) vs sends (parallel) and when to use each',
        'Route tracks to buses and effect returns, including pre/post-fader sends and sidechains',
        'Use automation modes (read, write, touch, latch, trim) and freeze/bounce in place',
      ],
      steps: [
        {
          type: 'text',
          title: 'Audio is water, routing is plumbing',
          body: `Every channel strip runs top to bottom: **input → [[insert|inserts]] → fader → pan → output**. Inserts process the whole signal *in series*: EQ then compressor then saturation, in that order. Change the order and you change the sound.

A [[send]] taps off a *copy* of the signal and pipes it somewhere else, usually an effect return holding a reverb set to 100% wet. The original keeps flowing to the output; the reverb gets mixed in *in parallel*. One reverb on a return can serve every track, which saves CPU and makes the mix sound like it was recorded in one space.`,
        },
        {
          type: 'compare',
          title: 'Inserts vs sends',
          left: {
            title: 'Insert (serial)',
            body: `The whole signal goes through the plugin. Use for things that should affect 100% of the sound: EQ, compression, gate, de-esser, amp sim, saturation. Order matters.`,
          },
          right: {
            title: 'Send → return (parallel)',
            body: `A copy goes to a shared effect, blended back in. Use for time-based effects: reverb, delay, also parallel compression. Set the plugin on the return to **100% wet**; control the amount with the send level.`,
          },
        },
        {
          type: 'widget',
          widget: 'mastery-routing-puzzle',
          props: { level: 0 },
          title: 'Puzzle 1: send the vocal to a reverb',
          caption: 'Wire the vocal to a reverb return with a send (not an insert), then hit play to hear the routing.',
        },
        {
          type: 'compare',
          title: 'Pre-fader vs post-fader sends',
          left: {
            title: 'Post-fader (default for effects)',
            body: `The [[post-fader send]] level follows the channel fader. Pull the vocal down, its reverb comes down with it, so the wet/dry ratio stays constant. Use for reverb and delay sends 95% of the time.`,
          },
          right: {
            title: 'Pre-fader',
            body: `The [[pre-fader send]] ignores the channel fader. Used for **headphone/cue mixes** (the singer's mix shouldn't change when you rebalance) and special effects like "fade the dry vocal out, leave only reverb".`,
          },
        },
        {
          type: 'text',
          title: 'Buses: control groups of tracks',
          body: `A [[bus]] (group, aux, submix) is a track that receives other tracks' outputs. Route all drum mics to a **Drum Bus**, all rhythm guitars to a **Guitar Bus**: now one fader controls the whole group, and one compressor can glue them. Buses then feed the master.

A **folder** track in many DAWs (REAPER, Logic Summing Stacks, Pro Tools 2020+ routing folders) can act as a bus automatically.

A [[vca]] is different: no audio passes through. It just moves member faders together, keeping post-fader sends in proportion.`,
        },
        {
          type: 'widget',
          widget: 'mastery-routing-puzzle',
          props: { level: 1 },
          title: 'Puzzle 2: build a drum bus',
          caption: 'Route kick, snare and hats into a drum bus, then the bus to the master.',
        },
        {
          type: 'text',
          title: 'Sidechains: one track controls another\'s plugin',
          body: `Normally a compressor listens to the track it's on. A [[sidechain]] input lets it listen to a *different* signal. Classic move: put a compressor on the bass, feed its sidechain from the kick, and the bass ducks for a split second every time the kick hits. Kick and bass stop fighting over the low end. EDM "pumping" is the extreme version; podcasters use it to duck music under speech.`,
        },
        {
          type: 'widget',
          widget: 'mastery-routing-puzzle',
          props: { level: 2 },
          title: 'Puzzle 3: sidechain the kick into the bass compressor',
          caption: 'Find the compressor\'s sidechain input and feed it from the kick.',
        },
        {
          type: 'table',
          title: 'Automation modes',
          headers: ['Mode', 'What happens on playback', 'Use it for'],
          rows: [
            ['Read', 'Plays back existing automation; touching controls doesn\'t record', 'Normal playback once moves are written'],
            ['Write', 'Overwrites everything from the moment playback starts, whether you touch or not', 'First pass from scratch (careful!)'],
            ['Touch', 'Records only while you hold a control; snaps back to existing automation on release', 'Riding a few vocal words up'],
            ['Latch', 'Records from first touch and keeps writing the last value after you let go, until stop', 'Changing a level for the rest of a section'],
            ['Trim', 'Your moves scale existing automation up/down relatively', '"The whole ride is good, just 2 dB too loud"'],
          ],
          caption: 'Names vary slightly (Cubase: Touch, Auto-Latch, Cross-Over; Ableton records whenever Automation Arm is on). You can also simply draw automation with a pencil.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Freeze & bounce in place: save your CPU',
          body: `Heavy amp sims and synths eat CPU. [[freeze|Freezing]] renders a track to audio temporarily (you can unfreeze to edit). [[bounce in place|Bouncing in place]] (commit, render, flatten) prints the track to a new audio file permanently: it's also a great way to **commit** to a sound and stop tweaking. Keep the original muted/hidden in case you need it.`,
        },
        {
          type: 'daw',
          title: 'Create a reverb send, a bus and a sidechain',
          steps: {
            reaper: [
              'Create a track named "Verb" with ReaVerbate (or any reverb) at 100% wet.',
              'Drag from the vocal track\'s **Route** (I/O) button onto the Verb track to create a send. Click **Route** to change it pre/post-fader.',
              'Bus: make a track "Drums" and drag kick/snare/hats tracks under it, then indent them (`folder`) so the parent sums them; or route each track\'s output via sends and untick **Master send**.',
              'Sidechain: set ReaComp on the bass, then send the kick to the bass track on **audio channels 3/4** via the Route window, and in ReaComp choose **Detector input: Auxiliary input L+R**.',
              'Automation: click the track\'s **envelope/automation** button to choose Trim/Read, Read, Touch, Latch or Write.',
            ],
            ableton: [
              'Create a Return track (`Ctrl+Alt+T`), drop a Reverb on it and set Dry/Wet to 100%.',
              'On the vocal, turn up **Send A**. Pre/post is toggled per return in the mixer (the Pre/Post button on the return).',
              'Bus: select drum tracks and **Group** them (`Ctrl+G`); the Group track is the bus.',
              'Sidechain: put a **Compressor** on the bass, open its sidechain section (triangle), enable Sidechain and set **Audio From** to the kick track.',
              'Automation: enable **Automation Arm** and record moves, or press `A` to show lanes and draw. Freeze via right-click → **Freeze Track**, then **Flatten**.',
            ],
            fl: [
              'Route channels to separate Mixer inserts first (select channel, `Ctrl+L`).',
              'Create a reverb on a free insert at 100% wet. Select the vocal insert, then click the **route arrow** at the bottom of the reverb insert to create a send; adjust the send knob.',
              'Bus: route kick, snare and hats inserts to a "Drums" insert (right-click arrow → **Route to this track only**), then that insert to Master.',
              'Sidechain: select the kick insert, right-click the arrow at the bottom of the bass insert → **Sidechain to this track**, then pick it as the sidechain input in Fruity Limiter (COMP mode) or another compressor.',
              'Automation: right-click any knob → **Create automation clip**.',
            ],
            garageband: [
              'GarageBand has limited routing: each track has Master Echo and Master Reverb sends in the track\'s Smart Controls/Plug-ins area.',
              'No user buses or VCAs; use **Track Stacks** (summing stacks are in Logic; GarageBand offers simpler grouping).',
              'Automation: press `A` to show automation and draw volume/pan points.',
              'This is one of the main reasons to graduate to Logic when you outgrow GarageBand.',
            ],
            bandlab: [
              'Each track has its own effects chain (inserts) and you can automate volume and pan.',
              'There are no user-definable buses, returns or sidechains in the BandLab Studio: put reverb on each track\'s effect chain instead.',
              'When you need sends and buses, it\'s time for a desktop DAW; the concepts here will be waiting.',
            ],
            logic: [
              'On the vocal channel strip, click a **Send** slot and choose a Bus; Logic creates an Aux channel. Add a reverb there.',
              'Click the send to switch Pre/Post Fader.',
              'Select drum tracks → **Track → Create Track Stack** → **Summing Stack** = a bus.',
              'Sidechain: on the bass compressor, choose the kick in the plugin header\'s **Side Chain** menu.',
              'Automation modes are in each track header (Read, Touch, Latch, Write, Trim). Press `A` to show automation.',
            ],
            studiopro: [
              'Right-click the Console → **Add FX Channel**, add a reverb. On the vocal, add a send in the Sends section.',
              'Select drum channels, right-click → **Add Bus for selected channels**.',
              'Sidechain: open the compressor, click the **Sidechain** button in the plugin header and pick the kick send.',
              'Automation modes (Read, Touch, Latch, Write) are set in the track header/inspector.',
            ],
            cubase: [
              '**Project → Add Track → Effect Track** with a reverb; enable a Send on the vocal and route it there.',
              '**Group Channel** tracks act as buses; set track outputs to the group.',
              'Sidechain: activate **Side-Chain** in the compressor\'s header, then add a side-chain send from the kick.',
            ],
            protools: [
              'Create a stereo **Aux Input** track with a reverb; on the vocal, add a **Send** to a new bus feeding that aux input.',
              'The send window has a **PRE** button for pre-fader.',
              'Drums: set each drum track\'s output to a bus, feeding a "Drum Bus" Aux (or use a Routing Folder).',
              'Sidechain: open the compressor\'s **Key Input** menu and choose a bus fed by a send from the kick.',
              'Automation modes: Off, Read, Touch, Latch, Write, Trim. **Commit** prints a track to audio.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You want five tracks to share one reverb. Best approach?',
              choices: ['A reverb insert on each track', 'One reverb on a return/FX track, fed by sends', 'A reverb on the master', 'A VCA'],
              answer: 1,
              explain: 'Sends to one return save CPU and give every track the same "room". Reverb on the master puts reverb on everything, including kick and bass.',
            },
            {
              q: 'Which send type should feed a singer\'s headphone cue mix?',
              choices: ['Post-fader', 'Pre-fader', 'Sidechain', 'Insert'],
              answer: 1,
              explain: 'Pre-fader sends ignore your mix fader moves, so the singer\'s mix stays stable while you rebalance.',
            },
            {
              q: 'In Touch mode, what happens when you let go of the fader?',
              choices: ['It keeps writing the last value', 'It returns to the existing automation', 'Automation is deleted', 'Playback stops'],
              answer: 1,
              explain: 'Touch writes only while you hold the control. Latch keeps writing your last value until you stop.',
            },
            {
              q: 'Bass ducks every time the kick hits. Which routing makes that happen?',
              choices: ['Kick inserted on the bass', 'Kick sent to the bass compressor\'s sidechain input', 'Bass on a VCA', 'Pre-fader send to the master'],
              answer: 1,
              explain: 'The compressor on the bass "listens" to the kick through its sidechain and reduces the bass level on each hit.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Draw a signal flow map',
          body: `On paper (or in your Studio Log), draw your dream guitar+vocal session: every track, where it outputs (bus or master), every send and return, and one sidechain. Then, if you're in BandLab, automate the vocal up 2 dB in the chorus with volume automation. Once you have a desktop DAW, build the drawing for real.`,
        },
      ],
    },

    /* ================================================================== */
    /* 6. Exporting & choosing your DAW                                    */
    /* ================================================================== */
    {
      id: 'm06-export-and-choosing',
      title: 'Exporting & Choosing Your DAW',
      summary: 'Mixdowns, stems, formats, dither and tails: then a straight answer to "which DAW should I start with?"',
      minutes: 13,
      xp: 70,
      level: 'beginner',
      objectives: [
        'Export a mixdown and stems with the right format, sample rate and bit depth',
        'Know when to dither and why you must include reverb tails',
        'Pick a starting DAW that fits your computer, budget and goals',
      ],
      steps: [
        {
          type: 'text',
          title: 'Exporting = rendering = bouncing',
          body: `When the song is done, you [[render]] it: the DAW plays the whole project (often faster than real time) and writes a new audio file. Options you'll meet everywhere:

- **What**: the full **mixdown** (master output), or **[[stem|stems]]** (each track or bus as its own file, all starting at bar 1).
- **Range**: the whole project, a time selection, or between markers. Add a few seconds for the **tail**.
- **Format**: WAV/AIFF (lossless, uncompressed), FLAC (lossless, compressed), MP3/AAC/OGG (lossy, small).
- **Sample rate & bit depth**: usually match your session (48 kHz/24-bit) for a master or mix you'll send on.
- **[[dither|Dither]]**: only when reducing bit depth (e.g. 24 → 16-bit).
- **Normalize**: usually *off* for files going to mastering.`,
        },
        {
          type: 'table',
          title: 'What to export for what',
          headers: ['Destination', 'Format', 'Notes'],
          rows: [
            ['Mastering (yourself or an engineer)', 'WAV, 24-bit or 32-bit float, session sample rate', 'No master limiter; peaks around −6 to −3 dBFS; include the tail'],
            ['Distributor (Spotify etc.)', 'WAV 16-bit/44.1 kHz or 24-bit (check your distributor)', 'The mastered file. Dither if going to 16-bit'],
            ['Collaborator / mixing engineer', 'WAV stems, 24-bit, all from bar 1', 'Effects printed or dry (say which), plus tempo'],
            ['Quick demo to bandmates', 'MP3 320 kbps or AAC', 'Small files for phones; never as your archive'],
            ['Your archive', 'WAV + the project folder', 'Back up both. Future-you will thank you'],
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Don\'t cut off the tail',
          body: `If your export ends exactly on the last bar line, the final chord's reverb and delay get chopped mid-decay. Extend the render range a few seconds past the end (most render dialogs have a **tail** option), then trim or fade the silence in mastering.`,
        },
        {
          type: 'text',
          title: 'Dither in one paragraph',
          body: `Going from 24-bit to 16-bit throws away the quietest detail, which creates a tiny gritty *quantization distortion* on fades and reverb tails. [[dither|Dither]] adds an extremely quiet noise that turns that distortion into smooth, benign hiss. Rule: **dither once, as the very last step, only when reducing bit depth**. Exporting 24-bit or 32-bit float for mastering? No dither needed.`,
        },
        {
          type: 'daw',
          title: 'Export a mixdown and stems',
          steps: {
            reaper: [
              '**File → Render** (`Ctrl+Alt+R`).',
              'Source: **Master mix** for a mixdown, or **Selected tracks (stems)** for stems. Bounds: **Entire project** or **Time selection**; set a **Tail** in ms.',
              'Format: WAV, 24-bit PCM. Dither/noise shaping checkboxes appear next to the format; only tick dither when going to 16-bit.',
              'Click **Render 1 file** (or N files for stems).',
            ],
            ableton: [
              '**File → Export Audio/Video** (`Ctrl+Shift+R`).',
              '**Rendered Track**: Main/Master for a mixdown, or **All Individual Tracks** for stems.',
              'Set the render start/length (select the range in the Arrangement first), sample rate, bit depth (24) and Dither Options (None unless going to 16-bit).',
              'Leave **Normalize** off. Export.',
            ],
            fl: [
              '**File → Export → WAV file** (`Ctrl+R`).',
              'Mode: **Song**. For stems tick **Split mixer tracks**.',
              'Set the **tail** option to keep remainder (so reverb isn\'t chopped), choose 24-bit, and dither only for 16-bit.',
              'Start.',
            ],
            garageband: [
              '**Share → Export Song to Disk…**',
              'Choose **WAVE** or AIFF and the quality (16 or 24-bit).',
              'GarageBand exports to the end of the last region; extend the project end or add a silent region if the tail gets cut.',
            ],
            bandlab: [
              'In the Studio, open the **File** menu → **Download** / **Export** and choose the mixdown format (WAV for quality, MP3 for sharing).',
              'Individual tracks can be downloaded/exported too, which works as stems.',
              'BandLab also offers a free online mastering service: treat it as a reference, not magic (more in M14).',
            ],
            logic: [
              '**File → Bounce → Project or Section** (`Cmd+B`). Choose PCM (WAV), 24-bit, and dither only for 16-bit.',
              'Stems: **File → Export → All Tracks as Audio Files…** (`Shift+Cmd+E`).',
            ],
            studiopro: [
              '**Song → Export Mixdown** for the stereo mix.',
              '**Song → Export Stems** for tracks or channels.',
            ],
            cubase: [
              '**File → Export → Audio Mixdown**. Select the Main Mix or multiple channels for stems (Channel Batch Export).',
            ],
            protools: [
              '**File → Bounce Mix** (`Ctrl+Alt+B` / `Cmd+Option+B`), or **File → Bounce Mix** with "Offline" for faster than real time.',
              'Stems: **Track Bounce** (right-click selected tracks) in recent versions.',
            ],
          },
        },
        {
          type: 'text',
          title: 'Now: which DAW?',
          body: `You're a guitarist, you'll record yourself and vocals, you're likely buying a Windows PC, and budget matters. Here's the honest shortlist:

- **REAPER**: ~$60 discounted license, generous trial, tiny, rock-solid, brilliant for recording. Ugly-ish defaults, deep learning curve. Forum favorite for guitar/vocal recording on a budget.
- **Fender Studio Pro** (formerly PreSonus Studio One): fast drag-and-drop, great for singer-songwriters and mixing; there's a free Fender Studio tier.
- **Ableton Live**: the creative/loop king, best if you also want beats and electronic production.
- **FL Studio**: beatmaker legend with lifetime free updates; audio recording works but it's pattern-first.
- **GarageBand → Logic**: if you end up on a Mac, the best value path there is.
- **BandLab**: free right now on your phone; start here today, move to a desktop DAW later.

Take the quiz below for a ranked recommendation, and see the full comparison on the **DAW Guide** page.`,
        },
        {
          type: 'widget',
          widget: 'mastery-daw-quiz',
          title: 'Which DAW should I start with?',
          caption: 'Answer five questions; set your pick as "My DAW" and every lesson\'s DAW steps will default to it.',
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Pro Tools sounds better" / "FL is a toy"',
          body: `All DAWs sum audio with floating-point math and null against each other when the settings match. Hit records have been made in FL Studio (lots of them), GarageBand (yes, really) and REAPER. Pick on workflow, price and platform, not "sound". Learn Pro Tools basics only if you plan to work in commercial studios, where it's still the standard.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You\'re sending a mix to a mastering engineer. Which export?',
              choices: ['MP3 320, limited to 0 dBFS', 'WAV 24-bit or 32-bit float, no master limiter, with tail', 'WAV 16-bit dithered and normalized', 'FLAC at 22 kHz'],
              answer: 1,
              explain: 'High resolution, untouched dynamics, peaks with headroom, full tail. The engineer decides limiting and final bit depth.',
            },
            {
              q: 'When should you apply dither?',
              choices: ['On every export', 'Only when reducing bit depth, as the last step', 'Only for MP3', 'Never'],
              answer: 1,
              explain: 'Dither masks quantization distortion created by truncating bits. Do it once, at the end, when going from 24/32 to 16-bit.',
            },
            {
              q: 'What are stems?',
              choices: ['Separate files for tracks/groups that all start at the same point', 'Lossy versions of a mix', 'MIDI files', 'Master presets'],
              answer: 0,
              explain: 'Stems line up from bar 1 so a collaborator, mixer or sync supervisor can drop them in and rebuild the mix.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Export three ways',
          body: `From BandLab (or your DAW), export the same song three ways: a WAV mixdown, an MP3 for your phone, and the individual tracks (stems). Check that the reverb tail at the end isn't chopped. Then take the DAW quiz above and press "Make it my DAW" on your pick so the rest of SIGNAL PATH speaks its language.`,
        },
      ],
    },
  ],
};

export default mod;
