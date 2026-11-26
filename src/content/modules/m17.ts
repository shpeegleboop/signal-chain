import type { Module } from '../types';

const mod: Module = {
  id: 'm17',
  code: 'M17',
  title: 'Workflow & Finishing',
  tagline: 'Habits, templates and the psychology of finishing songs.',
  room: 'label',
  color: '#35e0ff',
  icon: '🏁',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'm17-finishing-songs',
      title: 'Finish the Song',
      summary: 'The skill that separates producers from people with 400 eight-bar loops: deadlines, phases, and committing to decisions.',
      minutes: 11,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Apply the 80/20 rule and deadlines to finish more songs',
        'Separate writing, recording, editing, mixing and mastering into phases',
        'Commit and print decisions to escape option paralysis',
        'Define "done" for a song before you start',
      ],
      steps: [
        {
          type: 'text',
          title: 'The loop graveyard',
          body: `Every producer forum has the same confession thread: a hard drive full of great 8-bar loops and zero finished songs. Guitarists get a special version: a phone full of riffs. The problem is rarely talent. It's that **starting is fun and finishing is work**, and a DAW gives you infinite options to avoid the work.

Finishing is a separate skill. You train it like alternate picking: deliberately, with reps.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: '"Finish 10 bad songs"',
          body: `The most repeated advice in home-recording communities: **finishing 10 mediocre songs teaches you more than polishing one forever.** Each finished song teaches arrangement, transitions, endings, mixing a full track and letting go. A half-finished masterpiece teaches you how to loop the chorus.`,
        },
        {
          type: 'keyNumbers',
          title: 'Numbers to live by',
          items: [
            { label: '80 / 20', value: '80% in 20%', note: 'the first 80% of a song comes fast; the last 20% of polish takes most of the time and listeners barely notice' },
            { label: 'Deadline', value: '1–2 weeks', note: 'per song for practice tracks; put the date in your calendar' },
            { label: 'Song length goal', value: '2:30–3:30', note: 'a full verse/chorus/bridge structure, not a loop' },
          ],
        },
        {
          type: 'steps',
          title: 'Work in phases (and know which hat you are wearing)',
          items: [
            { title: '1. Write', body: 'Riff, chords, melody, lyrics, structure. Phone voice memos are perfect. No EQ, no plugin shopping. Goal: a full song form from intro to ending.' },
            { title: '2. Record', body: 'Capture great performances at good levels. Commit to tones (print your amp sim). Do enough takes to comp, then stop.' },
            { title: '3. Edit', body: 'Comp, tighten timing, clean noise, crossfades. Fix it here so mixing is about sound, not repairs.' },
            { title: '4. Mix', body: 'Balance, EQ, compression, space, automation. Reference tracks. Fresh ears.' },
            { title: '5. Master & release', body: 'Loudness, final QA, metadata. See M14 and M16.' },
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: '"I need better gear/plugins before I can finish"',
          body: `The arrangement and the performance decide whether a song works. Plenty of released songs were recorded on a phone or a laptop mic. Gear upgrades make good songs sound better; they don't make unfinished songs finished.`,
        },
        {
          type: 'text',
          title: 'Commit: print it and move on',
          body: `Every open option is a decision you'll keep re-making. Professionals **commit**: print the amp-sim tone to audio, bounce the MIDI drums, freeze the synth, delete the 14 unused takes. You can always keep a backup copy of the project, but work forward on the committed version.

Two rules that help:
- **Decide "done" up front:** "This song is done when it has a full structure, a mix that translates to my phone and car, and is exported by Friday."
- **The 3-version rule:** if you've rebuilt a section three times, pick the best of the three and move on.`,
        },
        {
          type: 'compare',
          title: 'Two producers, same year',
          left: {
            title: 'The tweaker',
            body: 'One song, 160 hours. Kick EQ redone 30 times. Never released. Still unsure if the bridge works.',
          },
          right: {
            title: 'The finisher',
            body: 'Twenty songs, 8 hours each. The first five are rough; by number 15 the mixes are good and the songwriting is sharper. Released six of them.',
          },
        },
        {
          type: 'checklist',
          title: 'Is this song done?',
          items: [
            'It has an intro, a real ending and every section of the form',
            'The lead vocal or melody is always clear',
            'I\'ve listened on phone speaker, earbuds and one other system',
            'Level-matched against a reference track, it holds up in the same ballpark',
            'There is nothing I\'m "going to fix later"',
            'The exported file has a sensible name and is backed up',
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You keep re-tweaking the snare while the song still has no bridge. Which phase problem is this?',
              choices: ['Mixing while still writing', 'Mastering too early', 'Recording too hot', 'Nothing, this is normal workflow'],
              answer: 0,
              explain: 'Mixing decisions during writing steal time and energy from the song. Finish the structure first; the snare is a mix-phase decision.',
            },
            {
              q: 'What does "commit" mean in production workflow?',
              choices: ['Saving the project', 'Printing/bouncing a decision to audio so you stop revisiting it', 'Buying a plugin', 'Uploading to a distributor'],
              answer: 1,
              explain: 'Committing means rendering things like amp-sim tones, virtual instruments and effects to audio and moving on, which removes endless options and saves CPU.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'The 2-week song',
          body: `Pick your best phone riff. Put a date 14 days from today in your calendar. By then: full structure, a basic recording of every part, a rough mix, exported WAV, and a Studio Log entry with three things you learned. Imperfect is the point.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm17-templates-shortcuts',
      title: 'Templates, Presets & Shortcut Fluency',
      summary: 'Stop rebuilding the same session every time. Templates, saved chains and 15 shortcuts give you hours back.',
      minutes: 13,
      xp: 65,
      level: 'intermediate',
      objectives: [
        'Build a guitar + vocal tracking template',
        'Save channel strips, FX chains and track presets',
        'Learn and customize the 15 shortcuts that matter',
        'Freeze, bounce and render to commit decisions and save CPU',
      ],
      steps: [
        {
          type: 'text',
          title: 'Creative energy is finite',
          body: `When inspiration hits, you want to press record within 30 seconds, not spend 15 minutes creating tracks, choosing inputs, loading an amp sim and setting up a click. A [[template]] is a saved empty project that already has your tracks, routing, buses, inputs and favorite plugins ready.

Most DAWs let you set one template as the default so every new project opens ready to go.`,
        },
        {
          type: 'table',
          title: 'A starter "Guitar + Vocal Tracking" template',
          headers: ['Track', 'Input', 'Inserts', 'Notes'],
          rows: [
            ['Gtr DI (mono)', 'Interface input 1 (Hi-Z / Inst)', 'Amp sim (e.g. NAM + IR)', 'Record the clean DI; reamp later if needed'],
            ['Gtr DI 2 (mono)', 'Input 1', 'Same amp sim', 'For the double, panned opposite'],
            ['Vocal (mono)', 'Input 2 (mic)', 'HPF, light comp (monitoring only)', 'Low-latency monitoring on'],
            ['Click', 'Metronome', '—', 'Count-in 1 bar'],
            ['Drum bus / guide drums', 'MIDI or loop', 'Drum instrument', 'Quick groove to play along to'],
            ['Reverb return', 'Send from vocal/guitar', 'Reverb 100% wet', 'For a comfortable headphone mix'],
            ['Reference track', 'Imported file', '—', 'Muted, excluded from export where possible'],
          ],
        },
        {
          type: 'daw',
          title: 'Save a project template and a preset chain',
          intro: 'Build the session from the table above once, then save it like this.',
          steps: {
            bandlab: [
              'BandLab has no formal project templates. Create a project named **"TEMPLATE Guitar+Vox"** with your tracks and effects presets set up.',
              'Each time, open it and save a copy under a new name (or duplicate it from your library, depending on the version), then record.',
              'Effects: BandLab\'s track effects use presets; pick and tweak one, and keep the template project as your "saved chain".',
            ],
            reaper: [
              'Set up the tracks, then **File → Project templates → Save project as template…**',
              'Make it the default: **Options → Preferences → Project** and point the default template for new projects to it.',
              'Track templates: select tracks, right-click the track panel → **Save tracks as track template…**',
              'FX chains: in a track\'s FX window, use the **FX** menu → **Save FX chain…**; load chains with **Load FX chain…**',
              'Shortcuts: press **?** to open the Actions list, select an action, click **Add…** and press your key.',
              'Freeze: right-click a track → **Freeze tracks**; or **File → Render** (Ctrl+Alt+R) to print stems.',
            ],
            garageband: [
              'GarageBand has no template feature: build a project, save it as **"TEMPLATE Guitar+Vox"**, and use **File → Save As…** for each new song.',
              'Save a guitar channel (amp + pedals): open the **Library** (Y), tweak the sound, then click **Save…** at the bottom of the Library to store a user patch.',
              'GarageBand does not support custom keyboard shortcuts; learn the defaults (Space play/stop, R record, Cmd+T split at playhead); the full list is in the Help menu.',
              'Commit: **Share → Export Song to Disk**, then import the bounce into a new project if you need to free up CPU.',
            ],
            logic: [
              '**File → Save as Template…**; it then appears under My Templates in the Project Chooser.',
              'Channel strip: click the **Setting** button at the top of the channel strip → **Save Channel Strip Setting as…**',
              'Shortcuts: **Logic Pro → Key Commands → Edit** (Option+K).',
              'Freeze via the Freeze button (enable it in track header configuration), or **Bounce in Place** (Ctrl+B).',
            ],
            ableton: [
              'Build a Set, then **File → Save Live Set As Template** (Live 12; templates appear in the Browser\'s Templates label). You can also mark one as the default Set in **Settings**.',
              'Effect chains: select devices, **Ctrl+G** to group them into an Audio Effect Rack, then click the rack\'s save (disk) icon to store it in your User Library.',
              'Ableton has no general shortcut editor; use **Key Map mode (Ctrl+K)** to assign computer keys to on-screen controls.',
              'Commit: right-click a track → **Freeze Track**, then **Flatten**; or **Bounce Track in Place** (Live 12).',
            ],
            fl: [
              'Save your project into FL\'s **Templates** folder (inside the Image-Line\\Data\\FL Studio\\Templates folder in Documents, in its own subfolder) and it appears under **File → New from template**.',
              'Mixer chains: on a mixer insert, open its menu and use **File → Save mixer track state as…** to store the whole FX chain.',
              'Plugin presets: from the plugin wrapper menu (top-left arrow) → **Save preset as…**',
              'Commit: select clips in the Playlist and consolidate them, or export stems via **File → Export → WAV** with "Split mixer tracks".',
            ],
            studiopro: [
              '**File → Save as Template…**; it shows up on the Start page when creating a new Song.',
              'Save a channel\'s inserts as an FX Chain from the Console insert rack, or save whole Track Presets (drag back into the Browser).',
              'Shortcuts: **Studio Pro → Keyboard Shortcuts** (Options on Windows) to search and assign.',
              'Commit: **Transform** a track to rendered audio, or bounce a selection (Ctrl+B).',
            ],
            cubase: [
              '**File → Save as Template…**; pick it from the Hub/Steinberg Hub when you start a project.',
              'Right-click a track → **Save Track Preset…** to store inserts, EQ and settings.',
              'Shortcuts: **Studio → Key Commands…**',
              'Commit: select an event → **Render in Place**, or use the track freeze button.',
            ],
            protools: [
              '**File → Save As Template…**; choose it in the Dashboard when creating a session.',
              'Track Presets: save from the track name right-click menu (recent versions) to recall tracks with plugins and routing.',
              'Commit: right-click a track name → **Commit** or **Freeze**.',
            ],
          },
        },
        {
          type: 'table',
          title: 'The 15 universal shortcuts to learn first',
          headers: ['Action', 'Why', 'Practice target'],
          rows: [
            ['Play / stop', 'You do it 500× a session', 'Always Space'],
            ['Record', 'Capture ideas instantly', 'No mouse'],
            ['Undo / redo', 'Fearless experimentation', 'Ctrl/Cmd+Z'],
            ['Save', 'Habit, every few minutes', 'Ctrl/Cmd+S'],
            ['Split at cursor', 'Most common edit', 'One key'],
            ['Duplicate', 'Doubles, repeated sections', 'Ctrl/Cmd+D in many DAWs'],
            ['Zoom horizontal / vertical', 'Precise edits', 'Keys or modifier+wheel'],
            ['Loop / cycle selection', 'Rehearse a section', 'One key'],
            ['Toggle metronome', 'Tracking', 'One key'],
            ['New track', 'Speed', 'One shortcut'],
            ['Show/hide mixer', 'Jump between views', 'One key'],
            ['Solo / mute selected', 'Listening checks', 'One key each'],
            ['Arm track', 'Tracking', 'One key'],
            ['Quantize (MIDI)', 'Tightening parts', 'One key'],
            ['Render / export', 'Bouncing mixes and stems', 'Know where it is'],
          ],
          caption: 'Check the exact keys for your DAW on the DAW Guide page.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Learn 3 shortcuts a week',
          body: `Print a sticky note with three shortcuts. Force yourself to use them all week, even when the mouse is faster. Next week, three more. In five weeks you'll have the core fifteen in muscle memory, the same way you learned chord shapes.`,
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Presets are starting points, not answers',
          body: `A saved chain that worked on last month's vocal won't be perfect on today's. Load it, then listen and adjust. Pros use templates to remove **setup**, not **listening**.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Why freeze or render a virtual instrument track?',
              choices: ['To make it louder', 'To save CPU and commit the sound', 'To change the tempo', 'It improves sound quality'],
              answer: 1,
              explain: 'Freezing renders the track (with its plugins) to audio temporarily, freeing CPU. Printing it permanently also commits the decision.',
            },
            {
              q: 'What should a tracking template include?',
              choices: ['A finished mix of your last song', 'Pre-configured tracks, inputs, routing, click and monitoring effects', 'Only the master limiter', 'Nothing; templates slow you down'],
              answer: 1,
              explain: 'Templates remove setup time: tracks named and routed, inputs selected, a reverb return for monitoring, the click ready.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Build your template today',
          body: `In your DAW (BandLab on your phone counts), build the tracking template from the table, save it as a template (or a "TEMPLATE" project you duplicate), and time yourself: from "open DAW" to "recording" should be under 60 seconds. Write your three shortcuts of the week on a sticky note.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm17-fresh-ears-gas',
      title: 'Fresh Ears, Fatigue & GAS',
      summary: 'Your ears lie after an hour, and your wallet lies all the time. How to protect both.',
      minutes: 10,
      xp: 50,
      level: 'beginner',
      objectives: [
        'Recognize listening fatigue and schedule breaks',
        'Use fresh-ears checks before calling a mix done',
        'Spot Gear Acquisition Syndrome and plugin hoarding',
        'Commit to learning stock plugins first',
      ],
      steps: [
        {
          type: 'text',
          title: 'Your ears adapt (and that is a problem)',
          body: `After long sessions, your hearing adapts: harsh highs stop sounding harsh, too much reverb starts to sound "normal", and you keep turning things up. Loud listening adds temporary threshold shift on top. That's why a mix that sounded perfect at 2 a.m. sounds wrong the next morning.`,
        },
        {
          type: 'keyNumbers',
          title: 'Protect your hearing and judgement',
          items: [
            { label: 'Mix level', value: '≈ 75–85 dB SPL', note: 'moderate; conversation level for most of the session, short loud checks only' },
            { label: 'Breaks', value: '10 min / hour', note: 'step away from all audio' },
            { label: 'Fresh-ears check', value: 'Next day', note: 'listen before you change anything, take notes first' },
          ],
        },
        {
          type: 'steps',
          title: 'The fresh-ears routine',
          items: [
            { title: 'Bounce and walk away', body: 'Export the mix and do something else for at least a few hours, ideally a night.' },
            { title: 'Listen once, no touching', body: 'Play it start to finish on a different system (phone, car, earbuds). Take notes only: "vocal low in chorus", "bridge too long".' },
            { title: 'Compare to a reference', body: 'Level-matched reference track in a similar genre. Is your low end, brightness and vocal level in the ballpark?' },
            { title: 'Fix only the notes', body: 'Open the project and fix what you wrote down. No new tweaking spree.' },
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Use the Listening Lounge to warm up',
          body: `Five minutes of ear training before a session calibrates your ears and attention. Try a quick round below.`,
        },
        {
          type: 'widget',
          widget: 'ear-trainer',
          props: { mode: 'db' },
          title: 'Warm-up: which is louder?',
          caption: 'Small level differences are what fatigue hides first. If you suddenly can\'t hear 1–2 dB differences, take a break.',
        },
        {
          type: 'text',
          title: 'GAS: Gear Acquisition Syndrome',
          body: `Guitarists already know [[gas|GAS]]: the belief that the next pedal will unlock your sound. In production it becomes **plugin hoarding**: 40 compressors, 12 reverbs, a Black Friday cart of bundles, and still no finished songs. Every new tool costs learning time, and choice overload makes decisions slower.`,
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: stock plugins are enough',
          body: `One of the most repeated forum truths: **the stock EQ, compressor, reverb and delay in any major DAW are good enough to make a professional record.** REAPER's ReaEQ/ReaComp, Logic's Channel EQ and Compressor, Ableton's EQ Eight and Glue Compressor, FL's Fruity Parametric EQ 2 and Limiter: all used on real releases. Learn them deeply first. Then buy a tool only when you can name the specific problem it solves.`,
        },
        {
          type: 'compare',
          title: 'Spending your first $200',
          left: {
            title: 'The GAS way',
            body: 'A mixing bundle, a "vintage" compressor emulation, a vocal preset pack and a mastering plugin. Learns none of them well.',
          },
          right: {
            title: 'The finisher way',
            body: 'Decent headphones or monitors, a pop filter, room treatment basics (or a duvet), and keep the rest for later. Uses stock + free plugins (TDR, Valhalla Supermassive, NAM) until a real need appears.',
          },
        },
        {
          type: 'checklist',
          title: 'The anti-GAS rules',
          items: [
            'I can name the exact problem this purchase solves',
            'I\'ve tried to solve it with stock or free tools first',
            'I\'ve finished at least one song since my last purchase',
            'I\'ll wait 7 days before buying (sales come back constantly)',
            'I\'ll uninstall or hide plugins I haven\'t used in 3 months',
          ],
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You\'ve mixed for three hours and the vocal now seems fine, but yesterday you thought it was harsh. What\'s the best move?',
              choices: ['Trust your current ears', 'Bounce, take a break or sleep on it, then check on another system', 'Add more high end', 'Buy a de-esser'],
              answer: 1,
              explain: 'Ears adapt to harshness over long sessions. Fresh ears on a different system reveal the truth.',
            },
            {
              q: 'Which is the best reason to buy a new plugin?',
              choices: ['It\'s 90% off', 'A YouTuber uses it', 'You hit a specific problem your stock tools can\'t solve well', 'Your friend has it'],
              answer: 2,
              explain: 'A concrete, named problem is the only good reason. Sales come back constantly.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Plugin diet',
          body: `For your next song, use only your DAW's stock plugins (plus one free amp sim if you need one). Write down each stock plugin you used and one setting you learned. If you have a plugin folder already, hide everything you haven't used in the last month.`,
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'm17-learning-path',
      title: 'Your 12-Week Path & Resource Library',
      summary: 'From phone demos to a PC studio to your first EP in 12 weeks, plus the channels and books worth your time.',
      minutes: 14,
      xp: 75,
      level: 'beginner',
      objectives: [
        'Follow a week-by-week plan from phone recording to a released EP',
        'Know which free courses, channels and books to use (and what each is good for)',
        'Build a daily practice habit that mixes playing, producing and ear training',
      ],
      steps: [
        {
          type: 'text',
          title: 'The plan, built for you',
          body: `You're a strong guitarist without a computer yet, recording on a phone or USB mic. This plan uses what you have now, tells you when a PC actually starts to matter, and ends with three finished songs. Adjust the speed to your life: the order matters more than the dates.`,
        },
        {
          type: 'table',
          title: '12 weeks: phone → PC → first EP',
          headers: ['Weeks', 'Focus', 'Do this', 'Modules'],
          rows: [
            ['1–2', 'Ideas + phone recording', 'Record every riff in BandLab or voice memos. Learn gain, mic distance, a quiet room. Finish one rough phone demo with a click.', 'M0–M2, M3 phone path'],
            ['3', 'DAW concepts on the phone', 'In BandLab: tracks, takes, splitting, fades, a simple mix. Start 5-min daily ear training.', 'M6, M15'],
            ['4', 'Pick your computer + DAW', 'Use the Which-DAW quiz and the PC buying guide. Choose an interface or keep the USB mic for now.', 'M5, DAW Guide'],
            ['5', 'PC setup', 'Install the DAW, ASIO driver, buffer size, a free amp sim (NAM). Build your tracking template.', 'M5, M17'],
            ['6', 'Guitar recording', 'DI + amp sim, double-tracked rhythms, a lead. Song #1 tracked.', 'M7'],
            ['7', 'Vocals + editing', 'Record vocals, comp, timing edits, crossfades. Song #1 edited.', 'M8, M9'],
            ['8', 'Drums, bass, arrangement', 'Program drums and bass, arrangement energy map. Song #2 written and tracked.', 'M10–M12'],
            ['9', 'Mixing', 'Balance, EQ, compression, space on Song #1 and #2. Reference tracks.', 'M13'],
            ['10', 'Song #3 + fresh ears', 'Track and mix Song #3 faster using your template. Revisit #1 with fresh ears.', 'M13, M17'],
            ['11', 'Mastering', 'Master all three songs consistently; check LUFS and true peak; sequence the EP.', 'M14'],
            ['12', 'Release', 'Metadata, artwork, distributor, pitch 4 weeks out, short-form clips, split sheets if you collaborated.', 'M16'],
          ],
          caption: 'Weeks 1–4 need no computer at all.',
        },
        {
          type: 'steps',
          title: 'A daily 45-minute session',
          items: [
            { title: '5 min: ear training', body: 'One drill in the Listening Lounge (frequency, compression, intervals). Keep the streak.' },
            { title: '10 min: guitar', body: 'Play to a click. Timing is the most underrated recording skill.' },
            { title: '25 min: one production task', body: 'One lesson or one step on the current song, not ten.' },
            { title: '5 min: log it', body: 'Studio Log: what you did, what you learned, what is next. Future-you will thank you.' },
          ],
        },
        {
          type: 'table',
          title: 'Free courses & official learning',
          headers: ['Resource', 'Good for', 'Cost'],
          rows: [
            ['Harman "How to Listen"', 'Research-grade critical listening training', 'Free'],
            ['iZotope Pro Audio Essentials', 'EQ and frequency ear training', 'Free'],
            ['Ableton "Learning Music" & "Learning Synths"', 'Beats, structure, synthesis in the browser', 'Free'],
            ['REAPER User Guide + REAPER Mania (Kenny Gioia)', 'Learning REAPER properly', 'Free'],
            ['Your DAW\'s official manual and YouTube channel', 'Accurate, current, version-specific', 'Free'],
            ['musictheory.net, Teoria', 'Intervals, chords, theory drills', 'Free'],
          ],
        },
        {
          type: 'table',
          title: 'YouTube channels worth subscribing to',
          headers: ['Channel', 'Best for'],
          rows: [
            ['Produce Like A Pro (Warren Huart)', 'Recording and mixing rock/band music, mic techniques'],
            ['Recording Revolution (Graham Cochrane)', 'Home-studio mindset, "use what you have"'],
            ['Glenn Fricker (Spectre Media)', 'Guitar recording, metal production, blunt gear truth'],
            ['Dan Worrall', 'The clearest explanations of EQ, compression, limiting and dither anywhere'],
            ['In The Mix', 'Beginner-friendly mixing and FL/Ableton tutorials'],
            ['Kenny Gioia / REAPER Mania', 'REAPER, feature by feature'],
            ['Busy Works Beats', 'FL Studio, beat-making'],
            ['Rick Beato', 'Theory, ear training, music history, guitar'],
            ['Andrew Huang', 'Creativity, sound design, finishing ideas'],
            ['Venus Theory', 'Sound design, creative workflow, motivation'],
            ['You Suck at Producing', 'Funny, honest Ableton workflow'],
            ['Mixbus TV, Pensado\'s Place', 'Pro mixer interviews and techniques'],
            ['Sound On Sound (magazine + YouTube)', 'In-depth, accurate reviews and technique articles'],
          ],
          caption: 'Paid option for later: Mix With The Masters (watch top engineers mix real records).',
        },
        {
          type: 'table',
          title: 'Books for the shelf',
          headers: ['Book', 'Author', 'Why'],
          rows: [
            ['Mixing Secrets for the Small Studio', 'Mike Senior', 'The best home-studio mixing book: practical, budget-aware, honest about rooms'],
            ['Recording Secrets for the Small Studio', 'Mike Senior', 'The tracking companion: mics, rooms, performances'],
            ['The Mixing Engineer\'s Handbook', 'Bobby Owsinski', 'Techniques plus interviews with famous mixers'],
            ['Mastering Audio: The Art and the Science', 'Bob Katz', 'The mastering bible: loudness, dither, metering'],
            ['All You Need to Know About the Music Business', 'Donald Passman', 'Contracts, royalties, publishing explained by a top music lawyer'],
            ['The War of Art', 'Steven Pressfield', 'Beating procrastination and finishing creative work'],
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Tutorial hell',
          body: `Watching tutorials feels productive but isn't practice. Rule of thumb: **for every 10 minutes of video, spend 30 minutes applying it to your own song.** If you can't name one thing you'll try from a video, stop watching.`,
        },
        {
          type: 'widget',
          widget: 'mastery-daw-quiz',
          title: 'Week 4 preview: which DAW for you?',
          caption: 'Answer a few questions and get ranked recommendations. You can change your mind later; the concepts transfer.',
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'In this plan, when does the computer become necessary?',
              choices: ['Day one', 'Around week 4–5, once you have phone demos and know the DAW concepts', 'Only for mastering', 'Never'],
              answer: 1,
              explain: 'Weeks 1–4 build skills with a phone and BandLab. The PC matters once you want an interface, amp sims, multitrack mixing and plugins.',
            },
            {
              q: 'Which book is the classic reference for mastering, loudness and dither?',
              choices: ['The War of Art', 'Mastering Audio by Bob Katz', 'All You Need to Know About the Music Business', 'Mixing Secrets for the Small Studio'],
              answer: 1,
              explain: 'Bob Katz\'s Mastering Audio is the standard text; Mike Senior covers mixing, Passman covers business.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Put it in your calendar',
          body: `Open your calendar and add the 12 weekly goals from the table as recurring reminders, plus a daily 45-minute block. Subscribe to three channels from the list (pick based on your DAW and genre) and one free course. Write week 1's goal in your Studio Log right now.`,
        },
      ],
    },
  ],
};

export default mod;
