import type { GlossaryTerm } from '../types';

/** Glossary terms contributed by the "mixing" wing. Keys must be unique across all glossary files. */
const m = 'mixing' as const;

const terms: GlossaryTerm[] = [
  /* ---------- workflow & balance ---------- */
  { key: 'fader', term: 'Fader', category: m, short: 'The sliding volume control on a channel strip. Unity (0 dB) means no change; faders are calibrated in dB, so the top inches are fine control and the bottom is a steep fade to silence.', related: ['static mix'] },
  { key: 'static mix', term: 'Static mix', category: m, short: 'A mix built with only faders and pan, no plugins or automation. Classic advice: a good static mix gets you 70–80% of the way.', related: ['fader', 'panning'] },
  { key: 'panning', term: 'Panning', category: m, short: 'Placing a mono signal somewhere between the left and right speakers. Center = equal in both; hard-left = only the left speaker.', related: ['pan law', 'lcr panning'] },
  { key: 'pan law', term: 'Pan law', category: m, short: 'How much a DAW turns a centered signal down so it does not get louder when it hits both speakers. Common values: −3 dB (equal power), −4.5 dB, −6 dB. Check your DAW setting.', related: ['panning'] },
  { key: 'lcr panning', term: 'LCR panning', category: m, short: 'A philosophy of panning only hard Left, Center or hard Right. Creates a punchy, wide, uncluttered image; popular in rock mixing.', related: ['panning'] },
  { key: 'mono compatibility', term: 'Mono compatibility', category: m, short: 'Whether your mix still sounds right summed to one speaker (phones, Bluetooth boxes, club systems). Out-of-phase material cancels and disappears in mono.', related: ['correlation meter', 'polarity'] },
  { key: 'correlation meter', term: 'Correlation meter', category: m, short: 'Shows how similar left and right are. +1 = identical (mono), around 0 = very wide/uncorrelated, below 0 = phase trouble that will cancel in mono.', related: ['goniometer', 'mono compatibility'] },
  { key: 'goniometer', term: 'Goniometer / vectorscope', category: m, short: 'A display that plots left against right: a vertical line is mono, a wide blob is stereo, a horizontal line means the channels are out of phase.', related: ['correlation meter', 'mid-side'] },
  { key: 'polarity', term: 'Polarity', category: m, short: 'Which way a waveform swings: flipping polarity turns every peak into a trough. Often mislabelled "phase". Two identical signals with opposite polarity cancel completely.', related: ['mono compatibility'] },
  { key: 'mix bus', term: 'Mix bus (master bus, stereo bus, 2-bus)', category: m, short: 'The final stereo channel everything sums into. Bus compression, gentle EQ or tape go here; leave peaks around −6 dBFS before mastering.', related: ['bus compression'] },
  { key: 'return', term: 'Return', category: m, short: 'The channel a send arrives at (an aux/FX/return track). Its effect runs 100% wet; the send level controls how much of each track goes in.', },
  { key: 'clip gain', term: 'Clip gain', category: m, short: 'Volume applied to an audio clip itself, before any plugins. Ideal for evening out loud/quiet words and for gain staging into plugins.', related: ['vocal riding'] },
  { key: 'vocal riding', term: 'Vocal riding', category: m, short: 'Moving the vocal level word by word (with clip gain or volume automation) so a compressor only has to do light work.', related: ['clip gain', 'automation mode'] },
  { key: 'level matching', term: 'Level matching', category: m, short: 'Setting two things you are comparing (bypass vs processed, your mix vs a reference) to the same loudness, because louder always sounds "better" to our ears.', related: ['reference track'] },
  { key: 'translation', term: 'Translation', category: m, short: 'How well a mix holds up on other systems: earbuds, car, phone speaker, laptop, club. The real goal of mixing on imperfect monitors.' },
  { key: 'automation mode', term: 'Automation modes (Read / Write / Touch / Latch)', category: m, short: 'Read plays automation back. Write overwrites everything while playing. Touch writes only while you hold a control, then snaps back. Latch writes from when you touch until you stop playback.', related: ['vocal riding'] },

  /* ---------- EQ ---------- */
  { key: 'parametric eq', term: 'Parametric EQ', category: m, short: 'An EQ where each band has adjustable frequency, gain and Q (bandwidth). The workhorse of mixing (ReaEQ, EQ Eight, Pro EQ3, Channel EQ, Fruity Parametric EQ 2).', related: ['q', 'bell filter'] },
  { key: 'hpf', term: 'High-pass filter (HPF, low-cut)', category: m, short: 'Removes everything below a cutoff frequency, passing the highs. Used to clear rumble and mud from tracks that have no useful low end.', related: ['lpf'] },
  { key: 'lpf', term: 'Low-pass filter (LPF, high-cut)', category: m, short: 'Removes everything above a cutoff, passing the lows. Tames amp-sim fizz, pushes sounds further back, keeps reverbs dark.', related: ['hpf', 'fizz'] },
  { key: 'shelving eq', term: 'Shelf (shelving EQ)', category: m, short: 'Raises or lowers everything above (high shelf) or below (low shelf) a frequency by the same amount, like tilting a shelf. Great for broad "air" or "warmth".', related: ['parametric eq'] },
  { key: 'bell filter', term: 'Bell (peak) filter', category: m, short: 'Boosts or cuts a bell-shaped region around a center frequency. Its width is set by Q.', related: ['q'] },
  { key: 'q', term: 'Q (bandwidth)', category: m, short: 'How narrow an EQ bell is. Low Q (0.5–1) = broad and musical; high Q (5–10+) = narrow and surgical. Cut narrow, boost wide.', related: ['bell filter'] },
  { key: 'dynamic eq', term: 'Dynamic EQ', category: m, short: 'An EQ band that only cuts (or boosts) when that frequency gets loud, like a compressor for one frequency range. TDR Nova is the classic free one.', related: ['multiband compression', 'masking'] },
  { key: 'linear phase eq', term: 'Linear-phase EQ', category: m, short: 'An EQ that does not shift phase between frequencies, at the cost of latency and possible pre-ringing on transients. Useful on parallel/multi-mic material and in mastering; not "better" by default.', },
  { key: 'boost and sweep', term: 'Boost-and-sweep', category: m, short: 'Boost a narrow bell a lot, sweep it until something sounds awful, then cut there. Useful for finding resonances, but everything sounds bad boosted +12 dB, so cut only what bothers you in context.', },
  { key: 'masking', term: 'Masking', category: m, short: 'When a louder sound hides a quieter sound in the same frequency range (e.g. distorted guitars burying the vocal at 2–4 kHz). Fixed with EQ carving, panning, arrangement or sidechain/dynamic EQ.', related: ['eq carving', 'dynamic eq'] },
  { key: 'eq carving', term: 'EQ carving', category: m, short: 'Cutting a little of one instrument where another needs to be heard (e.g. a 2–3 dB dip in guitars at the vocal presence range), so each owns its own space.', related: ['masking'] },
  { key: 'mud', term: 'Mud', category: m, short: 'A cloudy, boomy buildup in the low mids (≈ 200–500 Hz), usually from many tracks each contributing a little. Cut it on the tracks that do not need it.' },
  { key: 'presence', term: 'Presence', category: m, short: 'The 2–5 kHz region where our hearing is most sensitive: intelligibility, bite, closeness. Too little = dull and distant; too much = harsh and tiring.' },
  { key: 'sibilance', term: 'Sibilance', category: m, short: 'Harsh "s", "sh", "t" and "ch" sounds on vocals, usually 5–9 kHz. Tamed with a de-esser.', related: ['de-esser'] },
  { key: 'air', term: 'Air', category: m, short: 'The open, breathy sheen above ≈ 10 kHz. A gentle high shelf can add it to vocals and acoustics; too much exaggerates noise and sibilance.' },
  { key: 'fizz', term: 'Fizz', category: m, short: 'The buzzy, bee-in-a-can high end of distorted guitar (especially amp sims), roughly 6–12 kHz. A low-pass around 8–10 kHz and a few narrow cuts clean it up.', related: ['lpf'] },

  /* ---------- dynamics ---------- */
  { key: 'threshold', term: 'Threshold', category: m, short: 'The level above which a compressor (or gate, limiter) starts working. Lower threshold = more of the signal gets compressed.', related: ['ratio'] },
  { key: 'ratio', term: 'Ratio', category: m, short: 'How hard a compressor turns down signal above the threshold. 4:1 means every 4 dB over comes out as 1 dB over. 2:1 gentle, 4:1 vocals, 8–10:1 heavy, 20:1+ ≈ limiting.', related: ['threshold'] },
  { key: 'attack', term: 'Attack', category: m, short: 'How fast a compressor reacts once the signal crosses the threshold. Fast (0.1–5 ms) clamps transients; slow (10–30+ ms) lets the punch through, then controls the body.', related: ['release', 'transient'] },
  { key: 'release', term: 'Release', category: m, short: 'How fast a compressor lets go after the signal drops. Fast = denser, louder, can pump or distort; slow = smoother but can stay stuck turning down. Time it to the groove.', related: ['attack'] },
  { key: 'knee', term: 'Knee', category: m, short: 'How gradually compression kicks in around the threshold. Hard knee = abrupt and assertive; soft knee = gentle, transparent onset.' },
  { key: 'makeup gain', term: 'Makeup gain', category: m, short: 'Gain after a compressor to restore the level lost to gain reduction, so you compare fairly (and do not fall for "louder sounds better").', related: ['level matching'] },
  { key: 'gain reduction', term: 'Gain reduction (GR)', category: m, short: 'How many dB the compressor is turning the signal down right now, shown on the GR meter. A typical vocal sees 3–6 dB on peaks.', related: ['threshold'] },
  { key: 'vca compressor', term: 'VCA compressor', category: m, short: 'Clean, fast, precise compressor using a voltage-controlled amplifier: SSL G bus comp, dbx 160, API 2500. Punch and bus glue.', related: ['bus compression'] },
  { key: 'fet compressor', term: 'FET compressor', category: m, short: 'Very fast, aggressive, colorful compression using a field-effect transistor, famously the UREI/UA 1176 (attack as fast as 20 µs). Vocals, drums, bass, "all buttons in".', related: ['opto compressor'] },
  { key: 'opto compressor', term: 'Optical (opto) compressor', category: m, short: 'Uses a light and a light-sensitive cell, so it reacts smoothly and program-dependently. The Teletronix LA-2A is the legend: vocals and bass love it.', related: ['fet compressor'] },
  { key: 'vari-mu', term: 'Variable-mu (tube) compressor', category: m, short: 'Tube compressor whose gain changes with the bias of the tube: Fairchild 660/670, Manley Vari-Mu. Slow, warm, gluey; mix bus and mastering.' },
  { key: 'serial compression', term: 'Serial compression', category: m, short: 'Two (or more) gentle compressors in a row, each doing a little, e.g. a fast FET catching peaks into a slow opto leveling. More natural than one compressor working hard.' },
  { key: 'parallel compression', term: 'Parallel (New York) compression', category: m, short: 'Blending a heavily compressed copy with the untouched original. You keep the transients of the dry track and gain the density and sustain of the crushed one. Classic on drums.' },
  { key: 'sidechain', term: 'Sidechain', category: m, short: 'Feeding a different signal into a compressor’s detector, so one track controls another: the kick ducks the bass, the vocal ducks its reverb, EDM keys "pump".', related: ['ducking'] },
  { key: 'ducking', term: 'Ducking', category: m, short: 'Automatically turning one sound down while another plays, usually with a sidechained compressor (e.g. reverb ducks under the dry vocal, music ducks under a voiceover).', related: ['sidechain'] },
  { key: 'bus compression', term: 'Bus compression (glue)', category: m, short: 'Light compression (1–4 dB GR, ratio ≈ 2:1–4:1, attack ≈ 10–30 ms, auto release) across a group or the mix bus, so parts move together as one performance.', related: ['vca compressor', 'mix bus'] },
  { key: 'de-esser', term: 'De-esser', category: m, short: 'A compressor that only listens to (and turns down) the sibilant band, roughly 5–9 kHz, so "s" sounds stop piercing.', related: ['sibilance'] },
  { key: 'noise gate', term: 'Noise gate', category: m, short: 'Mutes (or deeply turns down) a signal when it falls below a threshold, cutting amp hiss, bleed and room noise between notes or hits.', },
  { key: 'limiter', term: 'Limiter', category: m, short: 'A very fast, very high-ratio compressor that stops peaks from going over a ceiling. Used on the master in mastering; in mixing, mostly as a safety or for effect.' },
  { key: 'multiband compression', term: 'Multiband compression', category: m, short: 'Splits the signal into frequency bands and compresses each separately, e.g. only controlling the 150–400 Hz palm-mute boom on a guitar bus.', related: ['dynamic eq'] },

  /* ---------- space ---------- */
  { key: 'pre-delay', term: 'Pre-delay', category: m, short: 'The gap between the dry sound and the start of the reverb. 20–60 ms keeps a vocal upfront and intelligible while the space blooms behind it.', related: ['rt60'] },
  { key: 'rt60', term: 'Decay time (RT60)', category: m, short: 'How long a reverb takes to fall by 60 dB. Rooms ≈ 0.3–1 s, plates ≈ 1–3 s, halls ≈ 1.5–3 s, cathedrals 4–8+ s.' },
  { key: 'damping', term: 'Damping', category: m, short: 'How fast the highs die away in a reverb tail compared with the lows, like soft furnishings absorbing treble. More damping = darker, more natural, less splashy.' },
  { key: 'plate reverb', term: 'Plate reverb', category: m, short: 'A large steel sheet set vibrating by a driver and picked up by contact mics (the EMT 140, 1957). Dense, bright, immediate: the classic vocal and snare reverb.' },
  { key: 'spring reverb', term: 'Spring reverb', category: m, short: 'Signal sent down metal springs, as in guitar amps. Boingy, drippy, metallic. Surf, dub and vintage guitar tones.' },
  { key: 'convolution reverb', term: 'Convolution reverb', category: m, short: 'Reverb made by "multiplying" your audio with an impulse response recorded in a real space or device. Very realistic, less tweakable.', related: ['impulse response'] },
  { key: 'impulse response', term: 'Impulse response (IR)', category: m, short: 'A recording of how a space or device responds to a single click. Load it into a convolution reverb or cab-sim IR loader to borrow that space’s sound.' },
  { key: 'gated reverb', term: 'Gated reverb', category: m, short: 'A big, bright reverb cut off abruptly by a noise gate. Discovered at The Townhouse in 1979 (Phil Collins/Peter Gabriel); the 1980s snare sound.' },
  { key: 'slapback', term: 'Slapback delay', category: m, short: 'A single echo at ≈ 80–150 ms with little or no feedback. The 1950s Sun Records sound on Elvis vocals and rockabilly guitar.' },
  { key: 'dotted eighth', term: 'Dotted-eighth delay', category: m, short: 'A delay of 3/4 of a beat (0.75 × 60,000/BPM ms). Its repeats land between your notes, creating cascading rhythms; The Edge from U2 built a career on it.' },
  { key: 'delay feedback', term: 'Feedback (delay)', category: m, short: 'How much of the delayed signal is fed back into the delay to make more repeats. 0% = one echo; high values = long trails; near 100% = runaway self-oscillation.' },
  { key: 'haas effect', term: 'Haas effect (precedence effect)', category: m, short: 'Delaying one side of a doubled sound by ≈ 1–30 ms makes it seem to come from the earlier side and sound wider, but it can comb-filter badly in mono.', related: ['mono compatibility'] },

  /* ---------- color, width ---------- */
  { key: 'saturation', term: 'Saturation', category: m, short: 'Gentle, musical distortion from tape, tubes, transformers or consoles being pushed. Adds harmonics, thickness and perceived loudness; helps bass translate to small speakers.', related: ['harmonic distortion'] },
  { key: 'harmonic distortion', term: 'Harmonic distortion', category: m, short: 'New frequencies at whole-number multiples of the original (2×, 3×, 4×…). Even harmonics (2nd, 4th) read as warm and thick; odd (3rd, 5th) as edgy and gritty.', related: ['saturation'] },
  { key: 'chorus', term: 'Chorus', category: m, short: 'Mixes in a copy delayed by ≈ 10–30 ms whose delay time slowly wobbles, creating a shimmering "several players" effect.', },
  { key: 'micro-pitch', term: 'Micro-pitch doubling', category: m, short: 'Two copies detuned a few cents up and down (≈ ±5–15 cents) with short delays, panned L/R. Widens a vocal or guitar while the center stays solid (Eventide H3000 trick).' },
  { key: 'mid-side', term: 'Mid/Side (M/S)', category: m, short: 'Re-expresses stereo as Mid (L+R, what both speakers share) and Side (L−R, the differences). Turning Side up widens; processing them separately allows e.g. mono-bass EQ.', related: ['stereo width'] },
  { key: 'stereo width', term: 'Stereo width', category: m, short: 'How spread out a mix sounds between the speakers. Keep lows below ≈ 100–150 Hz mono, and width tools subtle: the wider you push, the more you risk mono collapse.', related: ['mid-side', 'mono compatibility'] },
];

export default terms;
