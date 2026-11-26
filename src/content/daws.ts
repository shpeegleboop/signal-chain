import type { DawId } from './types';
import { DAW_NAMES } from './types';

/**
 * SIGNAL PATH DAW Guide data. Owned by the "mastery" wing.
 * Prices and editions shift often: everything price-related is APPROXIMATE (USD, list price,
 * before the frequent sales) and carries `lastVerified`. Shortcuts are Windows defaults unless
 * the DAW is Mac-only; `verified: false` means "seeded from docs/forum knowledge, check in your
 * version's keyboard-shortcut list before relying on it".
 */

export type Platform = 'windows' | 'mac' | 'linux' | 'web' | 'ios' | 'android';

export const PLATFORM_LABEL: Record<Platform, string> = {
  windows: 'Windows',
  mac: 'macOS',
  linux: 'Linux',
  web: 'Browser',
  ios: 'iOS/iPadOS',
  android: 'Android',
};

export interface DawShortcut {
  keys: string;
  action: string;
  /** true only for shortcuts that are long-standing and very well known */
  verified: boolean;
}

export interface DawResource {
  name: string;
  url?: string;
  note: string;
}

export interface DawProfile {
  id: DawId;
  name: string;
  maker: string;
  /** neon accent for cards/badges */
  color: string;
  tagline: string;
  platforms: Platform[];
  /** human-readable, approximate */
  priceModel: string;
  /** cheapest full paid edition in USD (approx), 0 if the main product is free */
  entryPrice: number;
  /** a genuinely free way in (free app, free tier, bundled lite version), if any */
  freeOption?: string;
  lastVerified: string;
  bestFor: string[];
  /** 1–5, halves allowed */
  ratings: { recording: number; midi: number; learningCurve: number };
  learningCurve: string;
  signature: string[];
  quirks: string[];
  setup: string[];
  shortcuts: DawShortcut[];
  resources: DawResource[];
  reputation: string;
}

const LV = '2026-11-26';

export const DAWS: Record<DawId, DawProfile> = {
  reaper: {
    id: 'reaper',
    name: 'REAPER',
    maker: 'Cockos',
    color: '#5dff9e',
    tagline: 'Tiny, fast, endlessly customizable. The guitarist-on-a-budget champion.',
    platforms: ['windows', 'mac', 'linux'],
    priceModel: '$60 discounted personal license (≈$225 commercial). Fully functional 60-day evaluation; the license covers two major versions of updates.',
    entryPrice: 60,
    freeOption: 'Uncrippled 60-day evaluation (it keeps working after, with a nag screen, but please buy it: it is $60).',
    lastVerified: LV,
    bestFor: ['Recording guitar & vocals', 'Mixing', 'Podcasts & editing', 'People who like to customize', 'Old/low-power PCs'],
    ratings: { recording: 5, midi: 4, learningCurve: 3.5 },
    learningCurve: 'Medium-High: the defaults look plain and there are thousands of options, but the basics take an afternoon.',
    signature: [
      'Every track is the same universal track: audio, MIDI and bus duties all on one track type (no "choose a track type" dialog)',
      'Per-track Route/I/O button: sends, sidechains and multichannel routing anywhere',
      'Take lanes and fixed item lanes for comping (REAPER 7+)',
      'Actions list with thousands of actions and custom macros; ReaScript (Lua, EEL2, Python) and JSFX plugins',
      'ReaPlugs stock suite: ReaEQ, ReaComp, ReaXcomp, ReaDelay, ReaVerbate, ReaTune, ReaFIR, ReaGate',
      'SWS Extension and ReaPack package manager (community must-haves)',
      'Plain-text .rpp project files; tiny installer (~20 MB), portable install option',
    ],
    quirks: [
      'Default theme and some default behaviours feel unusual; try a community theme and check Preferences',
      '"It can do everything if you know the action": features are sometimes buried in right-click menus or the Actions list',
      'No bundled instruments or loop library; you bring your own (free ones are plentiful)',
      'Mixer and arrange share the same tracks: a "bus" is just a track you route into (or a folder track)',
    ],
    setup: [
      'Install your interface\'s ASIO driver (Focusrite, Audient, MOTU, etc.) from the maker\'s site; for a USB mic without its own driver, use ASIO4ALL or FlexASIO, or WASAPI',
      'Options → Preferences (Ctrl+P) → Audio → Device: set Audio system to ASIO and pick your driver',
      'Enable the input range (e.g. Input 1–2) and output range, and set sample rate (48000 or 44100) if your driver allows',
      'Click "ASIO Configuration…" to open the driver panel and set the buffer (128 samples for tracking, 512–1024 for mixing)',
      'Insert a track (Ctrl+T), click its record-arm button, pick the input from the input dropdown on the track, and turn on record monitoring only if you are not using direct monitoring',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'Ctrl+R', action: 'Record', verified: true },
      { keys: 'R', action: 'Toggle repeat (loop)', verified: true },
      { keys: 'S', action: 'Split items at edit cursor', verified: true },
      { keys: 'Ctrl+T', action: 'Insert new track', verified: true },
      { keys: 'Ctrl+Z', action: 'Undo', verified: true },
      { keys: 'Ctrl+S', action: 'Save project', verified: true },
      { keys: 'Ctrl+P', action: 'Preferences', verified: true },
      { keys: 'Ctrl+Alt+R', action: 'Render (export) to file', verified: true },
      { keys: '?', action: 'Show Actions list', verified: true },
      { keys: 'Ctrl+M', action: 'Show/hide mixer', verified: false },
      { keys: 'Ctrl+D', action: 'Duplicate selected items', verified: false },
      { keys: 'Alt+drag item edge', action: 'Time-stretch item', verified: false },
      { keys: 'Ctrl+Alt+F', action: 'Freeze/render track to stereo (check Actions list name)', verified: false },
    ],
    resources: [
      { name: 'REAPER User Guide (PDF)', url: 'https://www.reaper.fm/userguide.php', note: 'Free, superb, regularly updated.' },
      { name: 'REAPER Mania (Kenny Gioia)', note: 'Official-ish YouTube tutorial series; hundreds of short how-tos.' },
      { name: 'Reapertips', note: 'Alejandro Hernández: theme, tips, "REAPER for beginners" videos.' },
      { name: 'SWS Extension', url: 'https://www.sws-extension.org', note: 'Must-have extra actions and tools.' },
      { name: 'Cockos forum & r/Reaper', note: 'Very active, very helpful communities.' },
    ],
    reputation: 'Cult favourite. Forums constantly recommend it to Windows guitarists on a budget: "best value in audio", rock-solid stability, low CPU. The complaint is always the learning curve and the default look.',
  },

  ableton: {
    id: 'ableton',
    name: 'Ableton Live 12',
    maker: 'Ableton',
    color: '#ffe45c',
    tagline: 'Session View, warping and creative flow. The electronic and live-performance king.',
    platforms: ['windows', 'mac'],
    priceModel: 'Intro ≈$99 / Standard ≈$439 / Suite ≈$749 (frequent sales, upgrade pricing). 30-day free trial. Live Lite is often bundled with interfaces and controllers.',
    entryPrice: 99,
    freeOption: 'Live Lite bundled with many interfaces/controllers; 30-day full trial.',
    lastVerified: LV,
    bestFor: ['Electronic music & beats', 'Live performance', 'Sound design', 'Loop-based songwriting', 'Sampling'],
    ratings: { recording: 3.5, midi: 5, learningCurve: 3 },
    learningCurve: 'Medium: the two-view concept (Session vs Arrangement) takes a moment, then it flows.',
    signature: [
      'Session View: clips and scenes you launch non-linearly, plus a traditional Arrangement View (Tab switches)',
      'Warp: real-time time-stretching with modes Beats, Tones, Texture, Re-Pitch, Complex, Complex Pro',
      'Racks (Instrument/Audio Effect/MIDI Effect/Drum Racks) with macros',
      'Capture MIDI: grabs what you just played even if you weren\'t recording',
      'Take lanes for comping (Live 11+); MIDI Transformations/Generators and scale awareness (Live 12)',
      'Max for Live (Suite) for custom devices; Ableton Link tempo sync; Push 3 integration',
    ],
    quirks: [
      'Mixing happens in the Session View mixer or the Arrangement mixer section, not a separate console window',
      'Sidechain lives in the Compressor\'s Sidechain section (expand the device)',
      'Intro edition caps track counts and scenes; Standard is the realistic minimum for full songs',
      'Pitch editing of audio is clip-level (transpose/detune) rather than a built-in note-by-note editor',
    ],
    setup: [
      'Install your interface\'s ASIO driver',
      'Options → Preferences (Ctrl+,) → Audio tab → Driver Type: ASIO → Audio Device: your interface',
      'Set Sample Rate and Buffer Size (128 for tracking); check the reported latency',
      'Click "Input Config" and enable the mono inputs you will use (e.g. 1 and 2 as mono) so a guitar on input 2 shows up',
      'On an audio track set Audio From → Ext. In → input number, Monitor to Auto (or Off with direct monitoring), arm and record',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'Tab', action: 'Toggle Session / Arrangement View', verified: true },
      { keys: 'F9', action: 'Arrangement record', verified: true },
      { keys: 'Ctrl+T', action: 'Insert audio track', verified: true },
      { keys: 'Ctrl+Shift+T', action: 'Insert MIDI track', verified: true },
      { keys: 'Ctrl+Alt+T', action: 'Insert return track', verified: false },
      { keys: 'Ctrl+E', action: 'Split clip at selection', verified: true },
      { keys: 'Ctrl+J', action: 'Consolidate', verified: false },
      { keys: 'Ctrl+D', action: 'Duplicate', verified: true },
      { keys: 'Ctrl+L', action: 'Loop selection', verified: false },
      { keys: 'Ctrl+G', action: 'Group tracks', verified: false },
      { keys: 'B', action: 'Toggle Draw Mode', verified: false },
      { keys: 'Ctrl+U', action: 'Quantize', verified: false },
      { keys: 'Ctrl+Shift+R', action: 'Export Audio/Video', verified: false },
      { keys: 'M', action: 'Computer MIDI keyboard on/off', verified: false },
    ],
    resources: [
      { name: 'Learning Music (free, interactive)', url: 'https://learningmusic.ableton.com', note: 'Ableton\'s browser course on beats, melody, chords. Great even if you never use Live.' },
      { name: 'Learning Synths', url: 'https://learningsynths.ableton.com', note: 'Interactive synthesis playground.' },
      { name: 'Live Reference Manual', url: 'https://www.ableton.com/en/manual/welcome-to-live/', note: 'Clear, well organized.' },
      { name: 'r/ableton', note: 'Large community; good for "how do I…" questions.' },
    ],
    reputation: 'The creative-workflow benchmark. Loved for speed of idea capture and warping; old complaints about comping were largely fixed in Live 11. Traditional band recordists sometimes find the mixer and editing less familiar.',
  },

  fl: {
    id: 'fl',
    name: 'FL Studio',
    maker: 'Image-Line',
    color: '#ff8a1f',
    tagline: 'The beatmaker legend with the famous piano roll and lifetime free updates.',
    platforms: ['windows', 'mac'],
    priceModel: 'Fruity ≈$99 / Producer ≈$199 / Signature ≈$299 / All Plugins ≈$499. Lifetime free updates. Free trial is fully featured but cannot reopen saved projects.',
    entryPrice: 99,
    freeOption: 'Trial (all features, but saved projects can\'t be reopened until you buy).',
    lastVerified: LV,
    bestFor: ['Hip-hop, trap & EDM beats', 'MIDI/piano roll work', 'Pattern-based producing'],
    ratings: { recording: 3, midi: 5, learningCurve: 2.5 },
    learningCurve: 'Low-Medium for beats; recording workflows need a little extra learning (routing to mixer inserts).',
    signature: [
      'Channel Rack step sequencer + Patterns arranged in the Playlist',
      'The Piano Roll, often called the best in the business',
      'Mixer with insert tracks; route each channel to its own insert',
      'Edison (audio editor/recorder), Newtone (pitch), Pitcher, Gross Beat, Patcher',
      'Lifetime free updates on all editions',
      'Recent versions add FL Cloud (sounds, mastering, distribution) and stem separation',
    ],
    quirks: [
      'Beginners forget to route channels to mixer inserts, so everything piles onto the Master',
      'Pattern vs Song mode (L) confuses newcomers: "why is only one bar playing?"',
      'Fruity edition lacks full audio-clip recording in the Playlist: Producer edition is the minimum for recording guitar',
      'Audio recording historically clunkier than linear DAWs (much improved in recent versions)',
    ],
    setup: [
      'Install your interface\'s ASIO driver (or use the bundled FL Studio ASIO for onboard audio / USB mics)',
      'Options → Audio Settings → Device: pick your interface\'s ASIO driver',
      'Set Buffer length (≈5–10 ms / 256 samples to track) and check the reported latency',
      'Open the Mixer (F9), select a free insert, set its input (top-right dropdown in the insert\'s FX panel) to your interface input',
      'Arm the insert (record button under it), press R to enable recording, choose "Audio, into the playlist as an audio clip", then play',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'F5', action: 'Playlist', verified: true },
      { keys: 'F6', action: 'Channel Rack', verified: true },
      { keys: 'F7', action: 'Piano Roll', verified: true },
      { keys: 'F9', action: 'Mixer', verified: true },
      { keys: 'Alt+F8', action: 'Browser', verified: false },
      { keys: 'R', action: 'Toggle recording', verified: false },
      { keys: 'L', action: 'Pattern / Song mode toggle', verified: false },
      { keys: 'Ctrl+R', action: 'Export WAV', verified: false },
      { keys: 'Ctrl+Shift+R', action: 'Export MP3', verified: false },
      { keys: 'P / B / C', action: 'Draw / Paint / Slice tools (Playlist, Piano Roll)', verified: false },
      { keys: 'Ctrl+B', action: 'Duplicate selection (Piano Roll)', verified: false },
      { keys: 'Alt+Q', action: 'Quick quantize', verified: false },
      { keys: 'Ctrl+L', action: 'Route selected channel to free mixer track', verified: false },
    ],
    resources: [
      { name: 'FL Studio Reference Manual', url: 'https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/', note: 'Excellent, with routing diagrams.' },
      { name: 'Image-Line YouTube', note: 'Official tutorials for every feature.' },
      { name: 'In The Mix / Busy Works Beats', note: 'Beginner-friendly FL tutorials.' },
      { name: 'r/FL_Studio', note: 'Huge community.' },
    ],
    reputation: 'Beatmaker royalty and famously generous with lifetime updates. Guitarists who mostly record audio often find linear DAWs more natural, but plenty of producers record guitar in FL just fine.',
  },

  studiopro: {
    id: 'studiopro',
    name: 'Fender Studio Pro 8',
    maker: 'Fender (formerly PreSonus Studio One)',
    color: '#35e0ff',
    tagline: 'Drag-and-drop speed for songwriters and bands, with mastering built in.',
    platforms: ['windows', 'mac'],
    priceModel: 'Perpetual license with paid upgrades (formerly Studio One Pro; edition names and prices changed with the 2025 Fender rebrand, so verify on Fender\'s site). A free "Fender Studio" app covers the basics.',
    entryPrice: 199,
    freeOption: 'Free Fender Studio app (basic recording; feature limits).',
    lastVerified: LV,
    bestFor: ['Singer-songwriters & bands', 'Guitar recording', 'Mixing and mastering in one app', 'Fast drag-and-drop workflow'],
    ratings: { recording: 5, midi: 4, learningCurve: 2.5 },
    learningCurve: 'Low-Medium: almost everything is drag and drop.',
    signature: [
      'Start page → Song / Project / Show: the Project page masters and sequences an EP linked to its songs',
      'Drag plugins onto tracks, drag effects onto single events (Event FX)',
      'Arranger track and Scratch Pads for trying arrangements',
      'Chord Track for harmonic editing of audio and MIDI',
      'Layers for comping; deep Melodyne ARA integration',
      'Fat Channel, Console Shaper, Ampire amp sims (Fender amp/pedal additions in v8: verify specifics)',
    ],
    quirks: [
      'The rebrand means tutorials and forum posts still say "Studio One": menus are largely the same',
      'Some keyboard defaults differ from other DAWs (e.g. numeric keypad for transport)',
      'Edition differences (which features need the full version) changed after the rebrand: check before buying',
    ],
    setup: [
      'Install your interface\'s ASIO driver',
      'Open Options (Windows) / Preferences (Mac) → Audio Setup → Audio Device: choose your interface; set Device Block Size (128 to track)',
      'In Song → Song Setup → Audio I/O Setup, create mono inputs for each mic/instrument input you use',
      'Add a track (T), set its input to your mono input, arm it, toggle monitor only if not direct monitoring',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'Numpad *', action: 'Record', verified: false },
      { keys: 'T', action: 'Add tracks', verified: false },
      { keys: 'Alt+X', action: 'Split at cursor', verified: false },
      { keys: 'F2', action: 'Show Editor', verified: false },
      { keys: 'F3', action: 'Show Console', verified: false },
      { keys: 'F4', action: 'Show Inspector', verified: false },
      { keys: 'D', action: 'Duplicate', verified: false },
      { keys: 'Q', action: 'Quantize', verified: false },
      { keys: 'Ctrl+B', action: 'Bounce selection', verified: false },
      { keys: 'Ctrl+Z', action: 'Undo', verified: true },
      { keys: 'Ctrl+S', action: 'Save', verified: true },
    ],
    resources: [
      { name: 'Official manual (Help menu)', note: 'Thorough reference; search inside the app.' },
      { name: 'Fender / PreSonus YouTube', note: 'Feature videos; older Studio One videos still apply.' },
      { name: 'Joe Gilder (Home Studio Corner)', note: 'Long-time Studio One teacher, guitarist-friendly.' },
      { name: 'r/StudioOne', note: 'Active community; posts from the Studio One era are still relevant.' },
    ],
    reputation: 'Forums praise its speed for recording and mixing real instruments and the built-in mastering Project page. The 2025 Fender rebrand caused some confusion about editions and pricing.',
  },

  cubase: {
    id: 'cubase',
    name: 'Cubase',
    maker: 'Steinberg',
    color: '#ff4d5e',
    tagline: 'The rock-solid veteran: MIDI legend, VariAudio, chord tools, film scoring.',
    platforms: ['windows', 'mac'],
    priceModel: 'Elements ≈$99 / Artist ≈$329 / Pro ≈$579 (perpetual; upgrades). Free LE/AI versions are bundled with Steinberg and Yamaha hardware; 30-day trial.',
    entryPrice: 99,
    freeOption: 'Cubase LE/AI bundled with Steinberg/Yamaha interfaces; 30-day trial.',
    lastVerified: LV,
    bestFor: ['Composition & MIDI', 'Film/game scoring', 'All-round recording and mixing'],
    ratings: { recording: 5, midi: 5, learningCurve: 3.5 },
    learningCurve: 'Medium-High: deep and traditional, with a lot of windows and options.',
    signature: [
      'Project window, MixConsole, Key/Drum/Score Editors',
      'VariAudio: built-in note-level pitch editing of vocals',
      'Chord Track and Chord Pads; Expression Maps for orchestral libraries',
      'Lanes for comping; AudioWarp time-stretch; Render in Place',
      'Sampler Track, Pattern Sequencer, Modulators (recent versions)',
      'Steinberg invented VST and ASIO',
    ],
    quirks: [
      'License management via Steinberg Activation Manager (the old USB eLicenser is retired)',
      'Elements/Artist cap tracks and drop some pro features (e.g. VariAudio is not in every edition: check)',
      'Many useful commands are unassigned by default; the Key Commands editor is your friend',
    ],
    setup: [
      'Install your interface\'s ASIO driver (Steinberg\'s "Generic Low Latency ASIO Driver" works for onboard/USB mics)',
      'Studio → Studio Setup → Audio System: choose your ASIO driver; Control Panel sets buffer size',
      'Studio → Audio Connections → Inputs: add mono buses for each input you use',
      'Add an audio track (Project → Add Track → Audio), pick the mono input in the Inspector, arm and monitor',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'Numpad *', action: 'Record', verified: true },
      { keys: 'F3', action: 'MixConsole', verified: true },
      { keys: 'Numpad /', action: 'Cycle on/off', verified: false },
      { keys: 'Alt+click (Object tool)', action: 'Split event', verified: false },
      { keys: '3', action: 'Split (scissors) tool', verified: false },
      { keys: 'Ctrl+D', action: 'Duplicate', verified: false },
      { keys: 'Ctrl+E', action: 'Open editor', verified: false },
      { keys: 'P', action: 'Set locators to selection', verified: false },
      { keys: 'Numpad 1 / 2', action: 'Go to left / right locator', verified: false },
      { keys: 'Ctrl+Z', action: 'Undo', verified: true },
      { keys: 'Ctrl+S', action: 'Save', verified: true },
    ],
    resources: [
      { name: 'Steinberg Help Center / Operation Manual', url: 'https://www.steinberg.help', note: 'Official, searchable docs.' },
      { name: 'Cubase YouTube (Greg Ondo)', note: 'Official feature walk-throughs.' },
      { name: 'Dom Sigalas', note: 'Practical Cubase tutorials and templates.' },
      { name: 'Steinberg forums', note: 'Active official forum.' },
    ],
    reputation: 'Respected "does everything" workhorse, especially beloved by composers. Considered powerful but dense; forums like its MIDI and pitch tools most.',
  },

  protools: {
    id: 'protools',
    name: 'Pro Tools',
    maker: 'Avid',
    color: '#9b6bff',
    tagline: 'The commercial-studio standard for tracking, editing and post.',
    platforms: ['windows', 'mac'],
    priceModel: 'Free Pro Tools Intro (track-limited); Artist ≈$99/yr, Studio ≈$299/yr, Ultimate higher (subscriptions; perpetual options vary). Verify current tiers.',
    entryPrice: 99,
    freeOption: 'Pro Tools Intro: free tier, limited track count.',
    lastVerified: LV,
    bestFor: ['Working in commercial studios', 'Fast audio editing', 'Post-production', 'Tracking bands'],
    ratings: { recording: 5, midi: 3, learningCurve: 4 },
    learningCurve: 'High: powerful editing model with modes and tools to learn.',
    signature: [
      'Edit and Mix windows (Ctrl+= toggles)',
      'Playlists for comping; Clip Gain; Elastic Audio',
      'Edit modes Shuffle / Slip / Spot / Grid; Smart Tool; Tab to Transients',
      'AAX plugin format only; Track Freeze/Commit; folder tracks',
      'Session files open in almost any pro studio in the world',
    ],
    quirks: [
      'AAX only: VST3 plugins won\'t load; check that your free plugins have AAX versions',
      'Subscription model gets criticism on forums',
      'Many single-key shortcuts need "Commands Keyboard Focus" enabled',
      'Intro has strict track and plugin limits',
    ],
    setup: [
      'Install your interface\'s ASIO driver (Windows)',
      'Setup → Playback Engine: choose your interface; set H/W Buffer Size (128 to track)',
      'Setup → I/O: confirm input paths for each mono input',
      'Track → New (Ctrl+Shift+N): create a mono audio track, set its input in the I/O section, arm and record',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'Ctrl+=', action: 'Toggle Edit / Mix window', verified: true },
      { keys: 'Ctrl+Shift+N', action: 'New tracks', verified: true },
      { keys: 'Ctrl+Space or F12', action: 'Record', verified: false },
      { keys: 'Ctrl+E', action: 'Separate clip at selection', verified: false },
      { keys: 'B', action: 'Separate clip (Commands Keyboard Focus)', verified: false },
      { keys: 'Ctrl+D', action: 'Duplicate', verified: false },
      { keys: 'F1–F4', action: 'Shuffle / Slip / Spot / Grid modes', verified: false },
      { keys: 'R / T', action: 'Zoom out / in (Commands Keyboard Focus)', verified: false },
      { keys: 'Tab', action: 'Move to next transient (Tab to Transients on)', verified: false },
      { keys: 'Ctrl+Alt+B', action: 'Bounce Mix', verified: false },
      { keys: 'Ctrl+S', action: 'Save session', verified: true },
    ],
    resources: [
      { name: 'Avid "Get Started Fast" videos', note: 'Official onboarding series.' },
      { name: 'Pro Tools Reference Guide', note: 'Ships with the app (Help menu).' },
      { name: 'Production Expert (formerly Pro Tools Expert)', note: 'News, tutorials, deep dives.' },
    ],
    reputation: 'Still the lingua franca of commercial studios and post houses. Home producers often pick something else for price and flexibility, but learning the basics is a career plus.',
  },

  logic: {
    id: 'logic',
    name: 'Logic Pro',
    maker: 'Apple',
    color: '#ff3d8b',
    tagline: 'Mac-only powerhouse with an absurd amount of content for $199.',
    platforms: ['mac', 'ios'],
    priceModel: '$199 one-time on the Mac App Store, free updates so far; 90-day free trial. Logic Pro for iPad is a subscription.',
    entryPrice: 199,
    freeOption: '90-day trial; GarageBand (free) is the on-ramp.',
    lastVerified: LV,
    bestFor: ['Songwriters & producers on Mac', 'Recording and mixing', 'Huge built-in instruments/loops library'],
    ratings: { recording: 5, midi: 5, learningCurve: 3 },
    learningCurve: 'Medium: GarageBand users feel at home; advanced features unlock in Settings.',
    signature: [
      'Session Players (Drummer, Bass Player, Keyboard Player)',
      'Take folders with Quick Swipe Comping',
      'Flex Time and Flex Pitch (audio time and pitch editing built in)',
      'Live Loops grid, Step Sequencer, Smart Controls',
      'Stem Splitter, ChromaGlow, Mastering Assistant',
      'Alchemy, Sampler, a huge loop and patch library',
    ],
    quirks: [
      'Mac only: not an option for a Windows PC',
      'Enable "Show Advanced Tools/Complete features" in Settings to see everything',
      'AU plugins only (no VST)',
    ],
    setup: [
      'Plug in your interface (most class-compliant interfaces need no driver on macOS)',
      'Logic Pro → Settings → Audio → Devices: pick Input and Output Device; set I/O Buffer Size (128 to track)',
      'Create a track (Track → New Tracks), choose Audio, pick the input, enable input monitoring if needed',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'R', action: 'Record', verified: true },
      { keys: 'C', action: 'Cycle (loop) on/off', verified: true },
      { keys: 'K', action: 'Metronome on/off', verified: true },
      { keys: 'X', action: 'Show/hide Mixer', verified: true },
      { keys: 'I', action: 'Show/hide Inspector', verified: false },
      { keys: 'Y', action: 'Show/hide Library', verified: false },
      { keys: 'P', action: 'Show/hide Piano Roll', verified: false },
      { keys: 'Cmd+T', action: 'Split regions at playhead', verified: false },
      { keys: 'Opt+Cmd+N', action: 'New tracks', verified: false },
      { keys: 'Q', action: 'Quantize', verified: false },
      { keys: 'Cmd+B', action: 'Bounce project or section', verified: false },
      { keys: 'Cmd+Z', action: 'Undo', verified: true },
    ],
    resources: [
      { name: 'Logic Pro User Guide', url: 'https://support.apple.com/guide/logicpro/welcome/mac', note: 'Official, free, searchable.' },
      { name: 'MusicTechHelpGuy', note: 'Long-running Logic tutorial channel.' },
      { name: 'r/Logic_Studio', note: 'Large community.' },
    ],
    reputation: 'Forums call it the best value on the Mac. Irrelevant if you buy a Windows PC, but worth knowing if a Mac is on the table.',
  },

  garageband: {
    id: 'garageband',
    name: 'GarageBand',
    maker: 'Apple',
    color: '#ffb547',
    tagline: 'Free on every Mac, iPhone and iPad. Logic\'s little sibling.',
    platforms: ['mac', 'ios'],
    priceModel: 'Free with Apple devices.',
    entryPrice: 0,
    freeOption: 'Free.',
    lastVerified: LV,
    bestFor: ['Absolute beginners on Apple', 'Sketching song ideas on iPhone', 'Learning before moving to Logic'],
    ratings: { recording: 3.5, midi: 3, learningCurve: 1.5 },
    learningCurve: 'Very low.',
    signature: [
      'Drummer virtual session player; Smart Controls; built-in amp and pedal sims',
      'Multi-take recording with take folders',
      'Projects open directly in Logic Pro',
      'iOS version: Live Loops, touch instruments, records via Lightning/USB-C interfaces',
    ],
    quirks: [
      'No real mixer window, buses or sends beyond the master reverb/echo: you outgrow it',
      'Apple only',
      'Limited export formats and automation',
    ],
    setup: [
      'Plug in your interface or USB mic (class compliant on macOS/iOS)',
      'GarageBand → Settings → Audio/MIDI: choose Output and Input Device',
      'Create an Audio track (mic or guitar), pick the input in the track\'s Smart Controls/Recording Settings, enable monitoring if needed',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'R', action: 'Record', verified: true },
      { keys: 'C', action: 'Cycle on/off', verified: true },
      { keys: 'K', action: 'Metronome on/off', verified: false },
      { keys: 'Cmd+T', action: 'Split regions at playhead', verified: false },
      { keys: 'Opt+Cmd+N', action: 'New track', verified: false },
      { keys: 'B', action: 'Show/hide Smart Controls', verified: false },
      { keys: 'E', action: 'Show/hide Editor', verified: false },
      { keys: 'Y', action: 'Show/hide Library', verified: false },
      { keys: 'Cmd+Z', action: 'Undo', verified: true },
    ],
    resources: [
      { name: 'GarageBand User Guide', url: 'https://support.apple.com/guide/garageband/welcome/mac', note: 'Official guide.' },
      { name: 'Apple Support YouTube', note: 'Short how-tos for GarageBand on iPhone and Mac.' },
    ],
    reputation: 'The classic on-ramp. Plenty of hit demos started here. Everyone agrees: great for ideas, then move to Logic or another DAW.',
  },

  bandlab: {
    id: 'bandlab',
    name: 'BandLab',
    maker: 'BandLab Technologies',
    color: '#ff6bd6',
    tagline: 'Free, in your browser and on your phone. Start today with zero gear.',
    platforms: ['web', 'ios', 'android'],
    priceModel: 'Free (optional paid membership for extras). Runs in Chrome/Edge on any computer and as a phone app.',
    entryPrice: 0,
    freeOption: 'Free.',
    lastVerified: LV,
    bestFor: ['Starting right now on a phone', 'Collaboration in the cloud', 'Quick song sketches', 'Free mastering preview'],
    ratings: { recording: 2, midi: 3, learningCurve: 1 },
    learningCurve: 'Very low.',
    signature: [
      'Studio (Mix Editor) in browser and mobile: up to 16 tracks per project',
      'Cloud projects you can open on phone, then on a PC later',
      'Built-in effects presets incl. guitar amp sims, AutoPitch, looper and loop library',
      'Free mastering, distribution and collaboration features',
    ],
    quirks: [
      'Browser/phone latency: use headphones and expect to nudge recordings',
      'Limited routing (no real buses/sends), limited plugin support',
      'Track count and editing depth are limited compared to desktop DAWs',
      'Cloud-based: export your WAVs regularly and keep your own backups',
    ],
    setup: [
      'Desktop: open bandlab.com in Chrome or Edge, allow microphone access when prompted, pick your input in the browser/site audio settings',
      'Phone: install the BandLab app; a USB mic or interface connects via USB-C/Lightning adapter',
      'Always monitor on wired headphones; Bluetooth adds a lot of latency',
      'In settings, use the latency/calibration option if your recordings land late',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop (web Studio)', verified: true },
      { keys: 'R', action: 'Record (web Studio)', verified: false },
      { keys: 'Ctrl/Cmd+Z', action: 'Undo', verified: false },
      { keys: 'Ctrl/Cmd+Shift+Z', action: 'Redo', verified: false },
      { keys: 'Ctrl/Cmd+C / V', action: 'Copy / paste region', verified: false },
      { keys: 'Ctrl/Cmd+D', action: 'Duplicate region', verified: false },
      { keys: 'Delete / Backspace', action: 'Delete region', verified: false },
      { keys: 'M / S', action: 'Mute / solo selected track', verified: false },
      { keys: 'L', action: 'Loop/cycle toggle', verified: false },
      { keys: 'Ctrl/Cmd + scroll', action: 'Zoom timeline', verified: false },
    ],
    resources: [
      { name: 'BandLab Help Center', url: 'https://help.bandlab.com', note: 'Official how-tos for web and mobile.' },
      { name: 'BandLab YouTube', note: 'Short tutorials for the mobile app.' },
    ],
    reputation: 'Loved as a free, frictionless start and for collaboration. Forums agree you will outgrow it once you have a PC, but it is perfect for the phone stage.',
  },

  bitwig: {
    id: 'bitwig',
    name: 'Bitwig Studio',
    maker: 'Bitwig',
    color: '#ff9f1c',
    tagline: 'Modulators on everything, The Grid, and full Linux support.',
    platforms: ['windows', 'mac', 'linux'],
    priceModel: 'Essentials ≈$99 / Producer ≈$299 / Studio ≈$399 with 12 months of updates (upgrade plans after). Demo available. Verify current prices.',
    entryPrice: 99,
    freeOption: 'Demo version (saving/export restricted).',
    lastVerified: LV,
    bestFor: ['Electronic music & sound design', 'Modular synthesis (The Grid)', 'Linux users'],
    ratings: { recording: 3.5, midi: 5, learningCurve: 3.5 },
    learningCurve: 'Medium: familiar to Ableton users; modulation depth goes as deep as you like.',
    signature: [
      'Clip Launcher plus Arranger in one window',
      'The Grid: modular sound design environment',
      'Modulators on any device parameter; Operators for probability/randomization',
      'Plugin sandboxing (a crashing plugin doesn\'t take down the app)',
      'CLAP plugin support (co-created the format); native Linux',
    ],
    quirks: [
      'Smaller tutorial ecosystem than Ableton/FL',
      'Recording-focused workflows (comping, editing) are capable but less traditional',
    ],
    setup: [
      'Install your interface\'s ASIO driver',
      'Settings → Audio: Driver model ASIO, choose device, set block size',
      'Configure input/output buses in the same panel (mono inputs for guitar/mic)',
      'Add an audio track, set its input in the track\'s I/O, arm and record',
    ],
    shortcuts: [
      { keys: 'Space', action: 'Play / stop', verified: true },
      { keys: 'Ctrl+T', action: 'Insert instrument track', verified: false },
      { keys: 'Ctrl+Shift+T', action: 'Insert audio track', verified: false },
      { keys: 'Ctrl+E', action: 'Split at selection', verified: false },
      { keys: 'Ctrl+D', action: 'Duplicate', verified: false },
      { keys: 'Ctrl+J', action: 'Consolidate', verified: false },
      { keys: 'Shift+Space', action: 'Play from start / alt play', verified: false },
      { keys: 'Ctrl+Z', action: 'Undo', verified: true },
      { keys: 'Ctrl+S', action: 'Save', verified: true },
      { keys: 'Alt+1 / 2 / 3', action: 'Switch panel layouts (Arrange / Mix / Edit)', verified: false },
    ],
    resources: [
      { name: 'Bitwig User Guide', url: 'https://www.bitwig.com/userguide/latest/', note: 'Official online manual.' },
      { name: 'Bitwig YouTube', note: 'Official tutorials and Grid patch walk-throughs.' },
      { name: 'Polarity Music', note: 'Popular Bitwig-focused creator.' },
    ],
    reputation: 'Sound designers\' darling; Linux users\' best commercial option. Fewer guitar-recording tutorials than the big names.',
  },
};

export const DAW_LIST: DawProfile[] = [
  DAWS.reaper, DAWS.bandlab, DAWS.studiopro, DAWS.ableton, DAWS.fl,
  DAWS.cubase, DAWS.protools, DAWS.logic, DAWS.garageband, DAWS.bitwig,
];

export interface OtherDaw {
  name: string;
  platforms: Platform[];
  price: string;
  blurb: string;
  note?: string;
}

export const OTHER_DAWS: OtherDaw[] = [
  { name: 'Tracktion Waveform Free', platforms: ['windows', 'mac', 'linux'], price: 'Free (Pro paid)', blurb: 'An underrated, genuinely unlimited free DAW: unlimited tracks, VST3 support, a modern single-window workflow. Great zero-budget start on a new PC.' },
  { name: 'Ardour', platforms: ['windows', 'mac', 'linux'], price: 'Open source (pay-what-you-want binaries)', blurb: 'A serious open-source recorder/mixer with a traditional console workflow. Strong for tracking bands; Harrison Mixbus is built on it.' },
  { name: 'Harrison Mixbus', platforms: ['windows', 'mac', 'linux'], price: '≈$79–$299 (frequent sales)', blurb: 'Ardour-based DAW with Harrison console EQ/compression/saturation on every channel. Feels like mixing on an analog desk.' },
  { name: 'Reason', platforms: ['windows', 'mac'], price: 'Perpetual or Reason+ subscription', blurb: 'The iconic virtual rack of synths and effects with patch cables. Also runs as the Reason Rack Plugin inside other DAWs.' },
  { name: 'Audacity', platforms: ['windows', 'mac', 'linux'], price: 'Free, open source', blurb: 'A Swiss-army audio editor, not a full DAW: perfect for trimming, converting, quick voice/podcast recording and checking files.' },
  { name: 'LMMS', platforms: ['windows', 'mac', 'linux'], price: 'Free, open source', blurb: 'A free FL-style pattern sequencer with built-in synths. No real audio-recording workflow, so not for guitar tracking.' },
  { name: 'SONAR by BandLab (formerly Cakewalk by BandLab)', platforms: ['windows'], price: 'Tiered; a free tier has been reported', blurb: 'Classic Windows DAW with ProChannel strips, Skylight interface, ARA Melodyne and an arranger.', note: 'Licensing changed in the move from the free Cakewalk by BandLab to SONAR. Current tiers and free status are unverified: check BandLab\'s site before relying on it.' },
];

/* ------------------------------------------------------------------ */
/* Rosetta Stone: concept → what each DAW calls it                    */
/* ------------------------------------------------------------------ */
export type RosettaId =
  | 'arrange' | 'mixer' | 'clip' | 'midiEditor' | 'browser' | 'transport' | 'inspector' | 'trackHeader'
  | 'comping' | 'bus' | 'timeStretch' | 'pitchEdit' | 'bounce' | 'export' | 'session';

export interface RosettaRow {
  id: RosettaId;
  concept: string;
  names: Record<DawId, string>;
}

export const ROSETTA: RosettaRow[] = [
  {
    id: 'arrange', concept: 'Arrange / timeline view',
    names: { bandlab: 'Studio timeline', reaper: 'Arrange view', garageband: 'Tracks area', logic: 'Tracks area', ableton: 'Arrangement View', fl: 'Playlist', studiopro: 'Song page (Arrange view)', cubase: 'Project window', protools: 'Edit window', bitwig: 'Arranger' },
  },
  {
    id: 'session', concept: 'Session / clip-launch view',
    names: { bandlab: 'Looper / loop packs', reaper: 'None (linear only)', garageband: 'Live Loops (iOS)', logic: 'Live Loops', ableton: 'Session View', fl: 'Patterns / Performance mode', studiopro: 'Clip Launcher / Scratch Pads', cubase: 'Arranger track (no launcher)', protools: 'None (linear only)', bitwig: 'Clip Launcher' },
  },
  {
    id: 'mixer', concept: 'Mixer',
    names: { bandlab: 'Mixer (track controls)', reaper: 'Mixer', garageband: 'Track header controls', logic: 'Mixer (X)', ableton: 'Mixer section', fl: 'Mixer (F9)', studiopro: 'Console (F3)', cubase: 'MixConsole (F3)', protools: 'Mix window', bitwig: 'Mixer panel' },
  },
  {
    id: 'clip', concept: 'Audio clip',
    names: { bandlab: 'Region', reaper: 'Item', garageband: 'Region', logic: 'Region', ableton: 'Clip', fl: 'Audio clip', studiopro: 'Event', cubase: 'Event', protools: 'Clip', bitwig: 'Clip' },
  },
  {
    id: 'midiEditor', concept: 'MIDI editor / piano roll',
    names: { bandlab: 'MIDI editor', reaper: 'MIDI editor', garageband: 'Piano Roll', logic: 'Piano Roll', ableton: 'MIDI Note Editor', fl: 'Piano roll (F7)', studiopro: 'Music Editor', cubase: 'Key Editor', protools: 'MIDI Editor', bitwig: 'Piano roll (Detail Editor)' },
  },
  {
    id: 'browser', concept: 'Browser (sounds, plugins, files)',
    names: { bandlab: 'Sounds / Loop library', reaper: 'Media Explorer / FX browser', garageband: 'Loop Browser / Library', logic: 'Browsers & Library', ableton: 'Browser', fl: 'Browser', studiopro: 'Browser', cubase: 'MediaBay / Right Zone', protools: 'Workspace', bitwig: 'Browser' },
  },
  {
    id: 'transport', concept: 'Transport',
    names: { bandlab: 'Transport bar', reaper: 'Transport', garageband: 'Control bar', logic: 'Control bar', ableton: 'Control Bar', fl: 'Transport panel', studiopro: 'Transport', cubase: 'Transport Bar', protools: 'Transport', bitwig: 'Transport' },
  },
  {
    id: 'inspector', concept: 'Inspector / detail panel',
    names: { bandlab: 'Track settings panel', reaper: 'Track/Item properties', garageband: 'Smart Controls', logic: 'Inspector (I)', ableton: 'Detail View (Clip/Device)', fl: 'Channel settings', studiopro: 'Inspector (F4)', cubase: 'Inspector', protools: 'Edit window side columns', bitwig: 'Inspector' },
  },
  {
    id: 'trackHeader', concept: 'Track header (arm, mute, solo)',
    names: { bandlab: 'Track header', reaper: 'Track control panel (TCP)', garageband: 'Track header', logic: 'Track header', ableton: 'Track header', fl: 'Playlist track header', studiopro: 'Track header', cubase: 'Track list', protools: 'Track header', bitwig: 'Track header' },
  },
  {
    id: 'comping', concept: 'Comping takes',
    names: { bandlab: 'Takes (manual split & mute)', reaper: 'Take lanes / Fixed item lanes', garageband: 'Take folder', logic: 'Take folders / Quick Swipe', ableton: 'Take Lanes', fl: 'Takes (record to new tracks)', studiopro: 'Layers / Takes', cubase: 'Lanes', protools: 'Playlists', bitwig: 'Comp lanes' },
  },
  {
    id: 'bus', concept: 'Bus / group',
    names: { bandlab: 'No user buses', reaper: 'Folder or send track', garageband: 'Track Stack (limited)', logic: 'Aux / Summing Stack', ableton: 'Group / Return track', fl: 'Routed mixer insert', studiopro: 'Bus channel', cubase: 'Group channel', protools: 'Aux Input track', bitwig: 'Group / FX track' },
  },
  {
    id: 'timeStretch', concept: 'Time-stretch',
    names: { bandlab: 'Auto tempo-sync (loops)', reaper: 'Stretch markers', garageband: 'Flex / Follow Tempo', logic: 'Flex Time', ableton: 'Warp', fl: 'Stretch modes / Newtone', studiopro: 'Audio Bend', cubase: 'AudioWarp', protools: 'Elastic Audio', bitwig: 'Stretch modes' },
  },
  {
    id: 'pitchEdit', concept: 'Pitch editing',
    names: { bandlab: 'AutoPitch', reaper: 'ReaTune / Melodyne (ARA)', garageband: 'Pitch Correction', logic: 'Flex Pitch', ableton: 'Clip transpose/detune', fl: 'Newtone', studiopro: 'Melodyne (ARA)', cubase: 'VariAudio', protools: 'Melodyne (ARA)', bitwig: 'Clip transpose' },
  },
  {
    id: 'bounce', concept: 'Bounce in place / freeze',
    names: { bandlab: 'Export only', reaper: 'Render / Freeze', garageband: 'Export only', logic: 'Bounce in Place', ableton: 'Freeze & Flatten / Bounce', fl: 'Render to audio clip', studiopro: 'Bounce / Transform to Audio', cubase: 'Render in Place', protools: 'Commit / Freeze', bitwig: 'Bounce in Place' },
  },
  {
    id: 'export', concept: 'Export the mix',
    names: { bandlab: 'Download / Export', reaper: 'File → Render', garageband: 'Share → Export Song to Disk', logic: 'File → Bounce', ableton: 'File → Export Audio/Video', fl: 'File → Export', studiopro: 'Song → Export Mixdown', cubase: 'File → Export → Audio Mixdown', protools: 'File → Bounce Mix', bitwig: 'File → Export Audio' },
  },
];

export const rosettaName = (id: RosettaId, daw: DawId) => ROSETTA.find((r) => r.id === id)?.names[daw] ?? id;

/* ------------------------------------------------------------------ */
/* "Which DAW?" recommendation logic (from BLUEPRINT S1)              */
/* ------------------------------------------------------------------ */
export type QuizOs = 'windows' | 'mac' | 'linux' | 'mobile';
export type QuizBudget = 'free' | 'low' | 'mid' | 'any';
export type QuizGoal = 'record' | 'beats' | 'electronic' | 'songwriter' | 'compose' | 'pro';
export type QuizStyle = 'linear' | 'loops' | 'both';
export type QuizLearn = 'easy' | 'deep' | 'tutorials';

export interface QuizAnswers {
  os: QuizOs;
  budget: QuizBudget;
  goal: QuizGoal;
  style: QuizStyle;
  learn: QuizLearn;
}

export interface DawRecommendation {
  daw: DawId;
  score: number;
  reasons: string[];
  /** platform-compatible? */
  available: boolean;
}

const GOAL_FIT: Record<QuizGoal, Partial<Record<DawId, number>>> = {
  record: { reaper: 5, studiopro: 4.5, cubase: 4, protools: 4, logic: 4.5, garageband: 2.5, ableton: 2.5, bandlab: 2, fl: 1.5, bitwig: 2 },
  beats: { fl: 5, ableton: 4.5, logic: 3.5, bitwig: 3.5, bandlab: 2.5, studiopro: 2.5, reaper: 2, cubase: 2.5, garageband: 2, protools: 1 },
  electronic: { ableton: 5, bitwig: 5, fl: 4, logic: 3, reaper: 2, studiopro: 2, cubase: 2.5, bandlab: 1.5, garageband: 1.5, protools: 1 },
  songwriter: { studiopro: 5, logic: 4.5, reaper: 4, garageband: 3.5, cubase: 3.5, ableton: 3, bandlab: 3, fl: 2, protools: 2.5, bitwig: 2 },
  compose: { cubase: 5, logic: 4.5, studiopro: 3.5, reaper: 3.5, bitwig: 3, ableton: 3, fl: 3, protools: 2.5, garageband: 1.5, bandlab: 1 },
  pro: { protools: 5, cubase: 3.5, logic: 3.5, studiopro: 3, reaper: 3, ableton: 3, fl: 2, bitwig: 2, garageband: 1, bandlab: 1 },
};

const GOAL_REASON: Record<QuizGoal, string> = {
  record: 'strong at recording and editing guitar and vocals',
  beats: 'fast for beats and MIDI programming',
  electronic: 'built for electronic production and sound design',
  songwriter: 'quick, drag-and-drop song capture',
  compose: 'deep MIDI and composition tools',
  pro: 'widely used in professional studios',
};

/** Free app, free tier or a bundled lite version (trials don't count) */
export const hasFreeWayIn = (d: DawProfile) => d.entryPrice === 0 || /free (app|tier)|free fender studio|intro|bundled|lite/i.test(d.freeOption ?? '');

const priceOk = (d: DawProfile, b: QuizBudget) => {
  if (b === 'any') return true;
  if (b === 'free') return hasFreeWayIn(d);
  if (b === 'low') return d.entryPrice <= 100;
  return d.entryPrice <= 300;
};

const osOk = (d: DawProfile, os: QuizOs) => {
  if (os === 'mobile') return d.platforms.some((p) => p === 'web' || p === 'ios' || p === 'android');
  return d.platforms.includes(os);
};

export function recommendDaws(a: QuizAnswers): DawRecommendation[] {
  return DAW_LIST.map((d) => {
    const reasons: string[] = [];
    let score = (GOAL_FIT[a.goal][d.id] ?? 2) * 10;
    const available = osOk(d, a.os);
    if (!available) {
      score -= 100;
      reasons.push(`Doesn't run on ${a.os === 'mobile' ? 'a phone/Chromebook' : PLATFORM_LABEL[a.os as Platform]}`);
    } else {
      reasons.push(`Runs on ${a.os === 'mobile' ? 'your phone/browser' : PLATFORM_LABEL[a.os as Platform]}`);
    }
    if ((GOAL_FIT[a.goal][d.id] ?? 0) >= 4) reasons.push(`${d.name} is ${GOAL_REASON[a.goal]}`);

    // budget
    if (priceOk(d, a.budget)) {
      if (a.budget === 'free') {
        score += d.entryPrice === 0 ? 12 : 4;
        reasons.push(d.entryPrice === 0 ? 'Completely free' : `Free way in: ${d.freeOption}`);
      } else if (d.entryPrice <= 60) {
        score += 6;
        reasons.push(d.entryPrice === 0 ? 'Free' : `Cheap: ${d.priceModel.split('.')[0]}`);
      }
    } else {
      score -= a.budget === 'free' ? 25 : 12;
      reasons.push('Over your budget (watch for sales or a lite version)');
    }

    // style
    const loopy: DawId[] = ['ableton', 'bitwig', 'fl'];
    if (a.style === 'loops' && loopy.includes(d.id)) { score += 8; reasons.push('Loop/clip-based workflow suits jamming ideas'); }
    if (a.style === 'linear' && !loopy.includes(d.id)) score += 5;
    if (a.style === 'linear' && (d.id === 'reaper' || d.id === 'studiopro' || d.id === 'protools')) reasons.push('Classic top-to-bottom recording workflow');

    // learning preference
    if (a.learn === 'easy') {
      score += (5 - d.ratings.learningCurve) * 3;
      if (d.ratings.learningCurve <= 2.5) reasons.push('Gentle learning curve');
    }
    if (a.learn === 'deep') {
      if (d.id === 'reaper' || d.id === 'cubase' || d.id === 'bitwig') { score += 8; reasons.push('Rewards deep learning and customization'); }
    }
    if (a.learn === 'tutorials') {
      const big: DawId[] = ['fl', 'ableton', 'reaper', 'logic', 'protools'];
      if (big.includes(d.id)) { score += 6; reasons.push('Huge tutorial ecosystem'); }
    }

    // the user is a guitarist: small nudge to recording-strong DAWs
    if (d.ratings.recording >= 5) score += 3;

    // phone path: BandLab is the realistic start
    if (a.os === 'mobile' && d.id === 'bandlab') { score += 15; reasons.push('Works today on the phone you already have, then opens on a PC later'); }
    if (a.os === 'windows' && a.goal === 'record' && d.id === 'reaper') reasons.push('Forum favourite for Windows guitarists: $60, tiny, stable');
    if (a.os === 'mac' && (d.id === 'garageband' || d.id === 'logic')) { score += 6; reasons.push(d.id === 'garageband' ? 'Already on your Mac; projects open in Logic' : 'Best value on the Mac'); }
    if (a.goal === 'pro' && d.id === 'protools') reasons.push('Learn the basics so you can work in any commercial studio');

    return { daw: d.id, score, reasons: [...new Set(reasons)].slice(0, 5), available };
  }).sort((x, y) => y.score - x.score);
}

export { DAW_NAMES };
