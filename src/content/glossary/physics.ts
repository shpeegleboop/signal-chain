import type { GlossaryTerm } from '../types';

/** Glossary terms contributed by the "physics" wing. Keys must be unique across all glossary files. */
const terms: GlossaryTerm[] = [
  // ---------- signal chain & levels ----------
  { key: 'transducer', term: 'Transducer', category: 'gear', short: 'Anything that converts one form of energy into another. Mics and pickups turn vibration into voltage; speakers and headphones turn voltage back into vibration.', related: ['signal chain'] },
  { key: 'preamp', term: 'Preamp (microphone preamplifier)', category: 'gear', short: 'The amplifier that raises a tiny mic signal (around −60 to −40 dBu) up to line level so it can be recorded. The "gain" knob on your interface controls it.', related: ['gain', 'mic level', 'line level'] },
  { key: 'adc', term: 'ADC (analog-to-digital converter)', category: 'digital', short: 'The chip that measures the analog voltage thousands of times per second and turns it into numbers (samples).', related: ['sample rate', 'bit depth', 'dac'] },
  { key: 'dac', term: 'DAC (digital-to-analog converter)', category: 'digital', short: 'Turns the numbers back into a continuous voltage for your headphones or speakers.', related: ['adc'] },
  { key: 'mic level', term: 'Mic level', category: 'gear', short: 'The very weak signal straight out of a microphone, roughly −60 to −40 dBu. Needs a preamp with 40–60 dB of gain.', related: ['preamp', 'line level'] },
  { key: 'instrument level', term: 'Instrument level (Hi-Z)', category: 'gear', short: 'The signal from a passive guitar or bass pickup: somewhere between mic and line level (very roughly −20 dBu), with a high output impedance that wants to see a ~1 MΩ input.', related: ['hi-z', 'impedance', 'di'] },
  { key: 'line level', term: 'Line level', category: 'gear', short: 'The standard level between devices: +4 dBu (≈1.23 V RMS) for pro gear, −10 dBV (≈0.316 V RMS) for consumer gear. About 12 dB apart.', related: ['dbu', 'dbv'] },
  { key: 'speaker level', term: 'Speaker level', category: 'gear', short: 'The amplified output that drives a speaker cone: many volts and real current. Only ever connect it to a speaker or a load box made for it.' },
  { key: 'impedance', term: 'Impedance', category: 'gear', short: 'Opposition to AC current, in ohms (Ω). Rule of thumb: an input should be ~10× (or more) the impedance of the output feeding it. Guitar pickups need a very high input impedance or they sound dull.', related: ['hi-z'] },
  { key: 'hi-z', term: 'Hi-Z input', category: 'gear', short: 'A high-impedance (around 1 MΩ) instrument input, often labelled INST or with a guitar icon. Plug a passive guitar or bass here, not into a line or mic input.', related: ['instrument level', 'impedance', 'di'] },
  { key: 'direct monitoring', term: 'Direct monitoring', category: 'recording', short: 'Hearing your input straight from the interface (or USB mic) hardware, before the computer. Zero latency, but you hear it dry, without plugins.', related: ['latency'] },
  { key: 'master bus', term: 'Master bus', category: 'daw', short: 'The final channel every track ends up in. Whatever leaves the master is what you hear and what you export.' },
  { key: 'pre-fader', term: 'Pre-fader / post-fader', category: 'mixing', short: 'Where a send taps the signal. Post-fader sends follow the track fader (normal for reverb). Pre-fader sends ignore it (normal for headphone/cue mixes).', related: ['send'] },

  // ---------- waves ----------
  { key: 'sound wave', term: 'Sound wave', category: 'acoustics', short: 'A traveling pattern of compressions and rarefactions (high and low air pressure). The air itself barely moves; the pressure pattern travels at ~343 m/s.' },
  { key: 'speed of sound', term: 'Speed of sound', category: 'acoustics', short: 'About 343 m/s in air at 20 °C (≈ 34 cm per millisecond, ≈ 1 ft per ms). Faster in warmer air, much faster in water and solids.' },
  { key: 'hertz', term: 'Hertz (Hz)', category: 'acoustics', short: 'Cycles per second. 1 kHz = 1,000 cycles per second.', related: ['frequency'] },
  { key: 'pitch', term: 'Pitch', category: 'acoustics', short: 'How high or low we perceive a sound. It tracks the fundamental frequency, roughly logarithmically: every doubling sounds like the same step (an octave).', related: ['frequency', 'octave'] },
  { key: 'octave', term: 'Octave', category: 'acoustics', short: 'A doubling (or halving) of frequency. A3 = 220 Hz, A4 = 440 Hz, A5 = 880 Hz. Twelve semitones in equal temperament; each semitone is ×1.0595.' },
  { key: 'wavelength', term: 'Wavelength (λ)', category: 'acoustics', short: 'The physical length of one cycle: λ = speed of sound ÷ frequency. 100 Hz ≈ 3.4 m, 1 kHz ≈ 34 cm, 10 kHz ≈ 3.4 cm.' },

  // ---------- harmonics & timbre ----------
  { key: 'fundamental', term: 'Fundamental', category: 'acoustics', short: 'The lowest frequency in a pitched sound. It usually sets the pitch you hear.', related: ['harmonics'] },
  { key: 'harmonics', term: 'Harmonics', category: 'acoustics', short: 'Frequencies at whole-number multiples of the fundamental (2×, 3×, 4×…). Their mix of levels is the sound’s timbre.', related: ['timbre', 'even harmonics'] },
  { key: 'timbre', term: 'Timbre', category: 'acoustics', short: 'Tone color: what makes a guitar and a piano playing the same note at the same level sound different. Mostly the harmonic recipe plus the envelope.' },
  { key: 'sine wave', term: 'Sine wave', category: 'acoustics', short: 'The purest possible tone: a single frequency, no harmonics.' },
  { key: 'square wave', term: 'Square wave', category: 'acoustics', short: 'Odd harmonics only (1, 3, 5, 7…) at 1/n level. Hollow, buzzy. Heavy clipping pushes any wave toward a square.' },
  { key: 'sawtooth wave', term: 'Sawtooth wave', category: 'acoustics', short: 'All harmonics at 1/n level. The brightest classic waveform; the starting point of most synth sounds.' },
  { key: 'triangle wave', term: 'Triangle wave', category: 'acoustics', short: 'Odd harmonics only, falling fast (1/n²). Soft, flute-like.' },
  { key: 'missing fundamental', term: 'Missing fundamental', category: 'acoustics', short: 'Your brain hears the pitch of a fundamental even when it’s absent, from the spacing of the harmonics. It’s why a bass guitar is still "audible" on a phone speaker that can’t reproduce 41 Hz.' },
  { key: 'even harmonics', term: 'Even vs odd harmonics', category: 'acoustics', short: 'Even harmonics (2nd, 4th) are octaves and consonant intervals: perceived as warm (classic tube/tape character). Odd harmonics (3rd, 5th, 7th) sound edgier and hollower (square-like, hard clipping).' },

  // ---------- envelopes ----------
  { key: 'adsr', term: 'ADSR envelope', category: 'acoustics', short: 'Attack (time to reach peak), Decay (time to fall to the sustain level), Sustain (level while held), Release (time to fade after letting go).', related: ['envelope', 'transient'] },
  { key: 'envelope', term: 'Envelope', category: 'acoustics', short: 'How a sound’s level (or another parameter) changes over time, from the first instant to silence.' },

  // ---------- phase ----------
  { key: 'phase', term: 'Phase', category: 'acoustics', short: 'Where a wave is within its cycle, in degrees (0–360°). Two copies of a sound offset in time are out of phase by an amount that depends on frequency.', related: ['polarity', 'comb filtering'] },
  { key: 'polarity', term: 'Polarity', category: 'acoustics', short: 'Whether the signal is upright or flipped upside-down (+ and − swapped). A polarity flip (Ø button) inverts every frequency at once; no time shift involved. Often mislabeled "phase".' },
  { key: 'comb filtering', term: 'Comb filtering', category: 'acoustics', short: 'A signal plus a slightly delayed copy produces a series of evenly spaced notches (first notch at 1 ÷ (2 × delay)). Sounds hollow, phasey, "flangy". Caused by two mics at different distances or a reflection off a desk.' },
  { key: '3:1 rule', term: '3:1 rule', category: 'recording', short: 'With multiple mics on different sources, keep the second mic at least 3× farther from the first source than the first mic is. That keeps bleed ~9 dB+ down so comb filtering stays mild.' },

  // ---------- levels & hearing ----------
  { key: 'db spl', term: 'dB SPL', category: 'acoustics', short: 'Sound pressure level relative to 20 µPa (the threshold of hearing). Conversation ≈ 60 dB SPL, a loud guitar amp ≈ 100–110, threshold of pain ≈ 120–130.' },
  { key: 'dbu', term: 'dBu', category: 'gear', short: 'Analog voltage level relative to 0.775 V RMS. Pro line level is +4 dBu (≈1.23 V).', related: ['line level'] },
  { key: 'dbv', term: 'dBV', category: 'gear', short: 'Analog voltage relative to 1 V RMS. Consumer line level is −10 dBV (≈0.316 V).' },
  { key: 'inverse square law', term: 'Inverse square law', category: 'acoustics', short: 'In open space, every doubling of distance from a source drops the level by about 6 dB. Moving a mic from 10 cm to 20 cm away = ~6 dB quieter.' },
  { key: 'equal-loudness contours', term: 'Equal-loudness contours (Fletcher-Munson, ISO 226)', category: 'acoustics', short: 'Curves showing how loud each frequency must be to sound equally loud. We are most sensitive around 2–5 kHz; at low volume, bass and extreme treble seem to fade away.' },
  { key: 'masking', term: 'Masking', category: 'acoustics', short: 'A louder sound hides a quieter one nearby in frequency (and briefly in time). The reason two instruments fighting in the same range turn to mush.' },
  { key: 'haas effect', term: 'Haas / precedence effect', category: 'acoustics', short: 'Two copies of a sound arriving less than ~30–40 ms apart fuse into one, heard from the direction of the first arrival. Beyond that you hear an echo.' },
  { key: 'tinnitus', term: 'Tinnitus', category: 'acoustics', short: 'Ringing or hissing in the ears with no external source, often from noise exposure. Noise-induced hearing damage is permanent. Protect your ears.' },

  // ---------- digital ----------
  { key: 'sample rate', term: 'Sample rate', category: 'digital', short: 'How many samples per second: 44.1 kHz (CD/music), 48 kHz (video and modern default), 88.2/96 kHz (hi-res). Captures frequencies up to half the rate.', related: ['nyquist'] },
  { key: 'nyquist', term: 'Nyquist frequency / theorem', category: 'digital', short: 'A sample rate can perfectly represent frequencies up to half of itself (the Nyquist frequency). 44.1 kHz → 22.05 kHz, above the ~20 kHz limit of hearing.', related: ['aliasing'] },
  { key: 'aliasing', term: 'Aliasing', category: 'digital', short: 'Frequencies above Nyquist that sneak in "fold back" to wrong, inharmonic frequencies. Converters filter them out first; distortion plugins can create them internally.', related: ['oversampling'] },
  { key: 'oversampling', term: 'Oversampling', category: 'digital', short: 'Running a process at 2×–16× the sample rate internally so harmonics created by distortion land below the higher Nyquist and can be filtered before coming back down. Reduces aliasing in saturators and amp sims.' },
  { key: 'bit depth', term: 'Bit depth', category: 'digital', short: 'How many bits describe each sample: the resolution of the level. 16-bit = 65,536 steps (~96 dB range); 24-bit = 16.7 million steps (~144 dB theoretical).', related: ['dynamic range', 'quantization'] },
  { key: 'quantization', term: 'Quantization (audio)', category: 'digital', short: 'Rounding each sample to the nearest available level. The rounding error is quantization noise; with very few bits it becomes audible distortion.' },
  { key: 'dynamic range', term: 'Dynamic range', category: 'digital', short: 'The span between the loudest possible signal and the noise floor. In digital audio, ≈ 6.02 dB per bit (+1.76 dB for a full-scale sine).' },
  { key: 'noise floor', term: 'Noise floor', category: 'recording', short: 'The background hiss of a system or room when nothing is playing. In home recording, your room and preamp noise sit far above 24-bit’s digital floor.' },
  { key: 'dither', term: 'Dither', category: 'digital', short: 'A tiny bit of random noise added when reducing bit depth (e.g. 24 → 16-bit). It turns ugly truncation distortion into smooth, benign hiss. Apply once, at the final export.' },
  { key: '32-bit float', term: '32-bit floating point', category: 'digital', short: 'A number format with a movable decimal point and ~1,500 dB of range. DAWs process internally in float, so tracks can go "over" 0 dBFS inside without damage, but converters and fixed-point files cannot.' },
  { key: 'round-trip latency', term: 'Round-trip latency', category: 'digital', short: 'Total delay from sound entering the interface to coming back out: input buffer + output buffer + converter and driver overhead.' },
  { key: 'pdc', term: 'PDC (plugin delay compensation)', category: 'daw', short: 'The DAW delays every other track to match plugins that add latency (lookahead limiters, linear-phase EQ), keeping everything in sync on playback. Avoid such plugins while tracking.' },
  { key: 'wasapi', term: 'WASAPI', category: 'digital', short: 'Windows’ own modern audio API. "Exclusive" mode gets decent latency when a device has no ASIO driver.' },
  { key: 'asio4all', term: 'ASIO4ALL / FlexASIO', category: 'digital', short: 'Free generic ASIO wrappers for devices with no native ASIO driver (USB mics, built-in audio). Better than MME, not as good as a real manufacturer driver.' },

  // ---------- files ----------
  { key: 'wav', term: 'WAV / AIFF', category: 'digital', short: 'Uncompressed PCM audio files: exactly the samples, nothing thrown away. The format to record and mix in.' },
  { key: 'flac', term: 'FLAC / ALAC', category: 'digital', short: 'Lossless compressed audio: about half the size of WAV, decodes back to identical samples.' },
  { key: 'mp3', term: 'MP3 / AAC / Ogg / Opus', category: 'digital', short: 'Lossy formats: they discard sound they predict you won’t hear (using masking). Fine for listening and previews, never for your working files.' },
  { key: 'normalization', term: 'Normalization', category: 'editing', short: 'Raising or lowering a whole file’s gain so its highest peak (or its loudness) hits a target. It’s just one volume change: it doesn’t change dynamics.' },
];

export default terms;
