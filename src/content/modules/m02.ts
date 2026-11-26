import type { Module } from '../types';

const mod: Module = {
  id: 'm02',
  code: 'M2',
  title: 'Digital Audio',
  tagline: 'Sample rate, bit depth, clipping, latency: how sound becomes numbers.',
  room: 'physics',
  color: '#9b6bff',
  icon: '🔢',
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: 'm02-sampling-nyquist',
      title: 'Sampling, Sample Rate & Nyquist',
      summary: 'How a converter turns a smooth wave into a list of numbers, why 44.1 kHz is enough, and what aliasing sounds like when it isn’t.',
      minutes: 13,
      xp: 65,
      level: 'beginner',
      objectives: [
        'Explain sampling and sample rate',
        'Apply the Nyquist theorem (max frequency = sample rate ÷ 2)',
        'Recognise aliasing and know how oversampling prevents it',
        'Choose a sample rate with confidence (44.1 or 48 kHz)',
      ],
      steps: [
        {
          type: 'text',
          title: 'Taking snapshots of a wave',
          body: `A converter ([[adc|ADC]]) can't store a smooth curve. Instead it measures the voltage at regular, very rapid intervals and writes down each measurement as a number: a sample. How many measurements per second is the [[sample rate]].

- **44.1 kHz** = 44,100 samples per second (CD, most music)
- **48 kHz** = video, games, and the default on many interfaces and phones
- **88.2 / 96 kHz** = "high resolution"; 176.4/192 kHz exist too

It sounds like the in-between moments are lost forever. The astonishing truth: if the signal contains no frequencies above half the sample rate, **nothing is lost at all**.`,
        },
        {
          type: 'text',
          title: 'The Nyquist theorem',
          body: `The [[nyquist|sampling theorem]] says a sample rate can perfectly capture (and the DAC perfectly rebuild) any frequency **below half the sample rate**. That half is the **Nyquist frequency**:

- 44.1 kHz → Nyquist = 22.05 kHz
- 48 kHz → Nyquist = 24 kHz

Human hearing tops out around 20 kHz, so both already cover everything you can hear. The DAC doesn't output "stairs": it rebuilds the smooth original curve through the sample points. (The stair-step picture is a useful diagram, not what comes out of your headphones.)`,
        },
        {
          type: 'widget',
          widget: 'physics-sampling',
          title: 'Sample-Rate & Bit-Depth Crusher',
          caption: 'Drag the sample rate down and watch fewer samples per cycle. Then press "Sweep" and listen above Nyquist: the alias tone goes DOWN while the input goes UP. That is aliasing. (This crusher deliberately has no anti-aliasing filter.)',
        },
        {
          type: 'text',
          title: 'Aliasing: frequencies in disguise',
          body: `What if a frequency **above** Nyquist sneaks in? The samples can't tell it apart from a lower frequency, so it shows up as a false tone: an [[aliasing|alias]]. A 30 kHz tone sampled at 44.1 kHz comes out at 44.1 − 30 = **14.1 kHz**, a pitch that has nothing to do with the music (it's *inharmonic*, so it sounds harsh and metallic).

Two places this matters:

1. **Converters** prevent it with an anti-aliasing filter, a steep low-pass just below Nyquist, before sampling. Every modern interface does this well.
2. **Plugins** that create new harmonics (distortion, saturation, amp sims, hard clippers) can generate frequencies above Nyquist *inside* the computer. Good ones use [[oversampling]]: they run internally at 2×–16× the rate so those harmonics can be filtered before coming back down.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Why 44,100? Blame video tape',
          body: `In the late 1970s there were no affordable hard drives fast enough for digital audio, so Sony's early PCM adaptors stored samples on **video tape**, disguised as a black-and-white TV picture. They fit **3 samples per video line**. NTSC: 245 usable lines × 60 fields × 3 = **44,100**. PAL: 294 lines × 50 fields × 3 = **44,100**. Same number for both systems, comfortably above 2 × 20 kHz. The CD (1982) inherited it, and we still use it.`,
        },
        {
          type: 'callout',
          tone: 'history',
          title: 'Nyquist, Shannon (and Kotelnikov)',
          body: `Harry Nyquist (Bell Labs) worked out the "twice the bandwidth" limit for telegraph signals in 1928. Claude Shannon proved the full sampling theorem in 1949, the same years he founded information theory. Vladimir Kotelnikov had published it independently in the USSR in 1933. It's why the theorem goes by several names: Nyquist–Shannon, Whittaker–Kotelnikov–Shannon.`,
        },
        {
          type: 'table',
          title: 'Which sample rate?',
          headers: ['Rate', 'Nyquist', 'Use it for', 'Cost'],
          rows: [
            ['44.1 kHz', '22.05 kHz', 'Music projects, CD/streaming delivery', 'Baseline'],
            ['48 kHz', '24 kHz', 'Video/YouTube, games, a great default for everything', '+9% CPU & disk'],
            ['88.2 / 96 kHz', '44.1 / 48 kHz', 'Lower latency at the same buffer, some sound design, less aliasing in non-oversampled plugins', '2× CPU & disk'],
            ['192 kHz', '96 kHz', 'Specialist work', '4× CPU & disk; some converters actually measure worse'],
          ],
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum consensus: 44.1 or 48, then forget about it',
          body: `Pick 44.1 or 48 kHz, keep it consistent per project, and spend your energy on the performance and mic position. Blind tests consistently fail to show audible benefits of 96 kHz for playback. The real arguments for higher rates (slightly lower latency, less aliasing from cheap plugins) are niche, and they cost double the CPU on a computer you haven't bought yet.`,
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Higher sample rates capture more detail between the samples"',
          body: `Below Nyquist there is no "more detail" left to capture: the samples already define the waveform completely. Higher rates only extend the frequency ceiling, mostly into ultrasonic territory nobody can hear.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'What is the highest frequency a 48 kHz recording can capture?',
              choices: ['48 kHz', '24 kHz', '96 kHz', '20 kHz exactly'],
              answer: 1,
              explain: 'Nyquist frequency = sample rate ÷ 2 = 24 kHz.',
            },
            {
              q: 'A 25 kHz tone reaches a 44.1 kHz converter with no filter. What do you hear?',
              choices: ['Nothing', 'A 25 kHz tone', 'A false tone at 19.1 kHz', 'A tone at 50 kHz'],
              answer: 2,
              explain: 'It aliases: 44.1 − 25 = 19.1 kHz. Real converters filter this out before sampling.',
            },
            {
              q: 'Why do good amp-sim and saturation plugins offer oversampling?',
              choices: ['To make files smaller', 'So harmonics generated above Nyquist can be filtered out instead of aliasing', 'To reduce latency', 'To increase bit depth'],
              answer: 1,
              explain: 'Distortion creates new high harmonics. Oversampling gives them room above the audible band to be filtered before downsampling.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Check your devices’ sample rates',
          body: `Find out the sample rate your phone recorder uses (look in the app's settings: BandLab, GarageBand, Voice Memos, your Android recorder). If your USB mic has a spec sheet, check its supported rates (often 44.1/48 kHz, 16 or 24-bit). Write them in your studio log. Rule for later: when you start a DAW project, set it to match your interface (48 kHz is a fine default) and never mix rates in one project.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm02-bit-depth-dither',
      title: 'Bit Depth, Dynamic Range & Dither',
      summary: 'How finely each sample is measured, why 24-bit gives you a ridiculous safety margin, and the one time you need dither.',
      minutes: 12,
      xp: 60,
      level: 'intermediate',
      objectives: [
        'Relate bit depth to dynamic range (~6 dB per bit)',
        'Compare 16-bit, 24-bit and 32-bit float',
        'Explain quantization noise, the noise floor and dither',
      ],
      steps: [
        {
          type: 'text',
          title: 'How many steps on the ruler?',
          body: `Sample rate is *how often* you measure. [[bit depth|Bit depth]] is *how precisely*. Each sample gets rounded to the nearest available level, and the number of levels is 2 to the power of the bit depth:

- 8-bit: 256 levels (old video games)
- 16-bit: 65,536 levels (CD)
- 24-bit: 16,777,216 levels (recording standard)

The rounding error ([[quantization]] error) behaves like a very quiet noise. More bits = finer steps = that noise sits lower = more [[dynamic range]] between the loudest possible signal and the noise.`,
        },
        {
          type: 'keyNumbers',
          title: 'About 6 dB per bit',
          items: [
            { label: '8-bit', value: '≈ 48 dB', note: 'Audibly noisy and gritty' },
            { label: '16-bit (CD)', value: '≈ 96 dB', note: '98 dB with the sine formula 6.02·N + 1.76' },
            { label: '24-bit', value: '≈ 144 dB', note: 'Theoretical. Real converters reach ~110–125 dB.' },
            { label: '32-bit float', value: '≈ 1,500 dB', note: 'Effectively can’t clip inside the DAW' },
          ],
        },
        {
          type: 'widget',
          widget: 'physics-sampling',
          title: 'Hear the bits disappear',
          caption: 'Set the sample rate to 48 kHz (or "CD 44.1k/16") so only bit depth changes. Now drag Bit depth down to 8, 6, 4, 2 bits with the sine and the guitar. Then turn on Dither at 4 bits: the gritty distortion becomes smooth hiss.',
        },
        {
          type: 'text',
          title: 'The noise floor you actually have',
          body: `24-bit's theoretical 144 dB is more than any real chain can use. Your actual [[noise floor]] is set by the analog world: the preamp's self-noise, the mic, the fridge in the next room, your computer fan. In a home studio that's often 60–80 dB below full scale. In practice, that means **24-bit has so much spare range that you never have to record loud** to get above the digital noise. Your room noise will always be higher.`,
        },
        {
          type: 'compare',
          title: '24-bit fixed vs 32-bit float',
          left: {
            title: '24-bit (fixed point)',
            body: `What your interface's converters actually produce and what you should record. Hard ceiling at 0 dBFS. Record your files in 24-bit WAV.`,
          },
          right: {
            title: '32-bit float',
            body: `A [[32-bit float|floating-point]] format with ~1,500 dB of range. DAWs mix in 32- or 64-bit float internally, so a track going "over" 0 dBFS inside the mixer isn't damaged; just turn it down before the master output. Some field recorders use dual converters to **record** in 32-bit float and can't clip at the converter. A normal interface can still clip at the analog/ADC stage, even if the file is float.`,
          },
        },
        {
          type: 'text',
          title: 'Dither: noise that makes things better',
          body: `When you **reduce** bit depth, for example exporting your 24-bit mix to a 16-bit CD file, the extra bits have to be thrown away. Simply chopping them off (truncation) creates a subtle distortion that follows the music, most noticeable on quiet fade-outs and reverb tails.

[[dither|Dither]] adds a tiny amount of random noise **before** the reduction. It sounds backwards, but it decorrelates the error from the music, turning ugly distortion into a smooth, constant, extremely quiet hiss (around −96 dBFS at 16-bit). Some dither types "noise-shape" it into frequencies where ears are least sensitive.`,
        },
        {
          type: 'steps',
          title: 'Dither rules',
          items: [
            { title: 'Only when going down in bit depth', body: `24 → 16-bit for CD or some distribution. Not when recording, not when exporting 24-bit or 32-bit float.` },
            { title: 'Once, at the very end', body: `It's the last step of the export. Don't dither, process, then dither again.` },
            { title: 'Not for MP3/AAC', body: `Lossy encoders work from high-resolution input. Feed them a 24-bit or float file; dither isn't needed.` },
            { title: 'Your DAW does it', body: `Look for a "Dither" checkbox in the render/export dialog (REAPER, Ableton, FL Studio, Logic all have one).` },
          ],
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "16-bit is low resolution, it’s like a pixelated photo"',
          body: `Properly dithered 16-bit audio has a ~96 dB range with a noise floor below what almost any listening room allows you to hear. It doesn't make loud music "blocky". 24-bit matters for **recording** (safety margin, no need to record hot) and processing, not because 16-bit playback sounds bad.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Roughly how much dynamic range does each extra bit add?',
              choices: ['1 dB', '3 dB', '6 dB', '10 dB'],
              answer: 2,
              explain: 'Each bit doubles the number of levels, which is +6.02 dB.',
            },
            {
              q: 'When should you apply dither?',
              choices: ['On every track while recording', 'When reducing bit depth, once, at the final export', 'Only on MP3 files', 'Never; it only adds noise'],
              answer: 1,
              explain: 'Dither belongs at the moment you reduce word length (e.g. 24 → 16-bit), as the very last step.',
            },
            {
              q: 'Why is 24-bit recommended for recording even though 16-bit sounds fine for playback?',
              choices: ['It sounds brighter', 'Its huge range means you can leave plenty of headroom without the signal sinking into digital noise', 'It has a higher sample rate', 'It can’t clip'],
              answer: 1,
              explain: '24-bit lets you record at sensible levels (peaks around −12 to −6 dBFS) with the digital floor far below your room noise. It can still clip at 0 dBFS.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Set your recorder to 24-bit',
          body: `Check whether your phone app or USB mic can record at **24-bit**. (Many USB mics are 24-bit; some cheaper ones are 16-bit; phone apps vary.) If it can, switch it on. If your app only offers 16-bit, that's fine: just be extra careful to leave headroom (next lesson), because you have less spare range at the bottom.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm02-dbfs-clipping-headroom',
      title: 'dBFS, Clipping & How Loud to Record',
      summary: 'The #1 beginner mistake is recording too hot. Learn the numbers that pros use: peaks −12 to −6 dBFS, average around −18.',
      minutes: 12,
      xp: 70,
      level: 'beginner',
      objectives: [
        'Read a dBFS meter (peak vs average)',
        'Explain why digital clipping is permanent and ugly',
        'Set a healthy recording level and leave headroom',
      ],
      steps: [
        {
          type: 'text',
          title: 'The digital ceiling',
          body: `In digital audio, the biggest number the system can store is **0 [[dbfs|dBFS]]** (decibels relative to full scale). Every real level is below it: −6 dBFS, −18 dBFS, −40 dBFS. There's nothing above 0. If the converter receives a signal bigger than full scale, it just writes the maximum number, over and over, until the signal comes back down. The tops of the waveform get sliced flat: that's [[clipping]].`,
        },
        {
          type: 'widget',
          widget: 'physics-clip-meter',
          title: 'Clip-o-Meter',
          caption: 'Turn the gain up until the CLIP LED fires and watch the scope: flat-topped waves. Hear the harsh crackle on the strums. Then take the challenge: get a new "player" into the green zone and hold it.',
        },
        {
          type: 'text',
          title: 'Why clipping is so bad in digital',
          body: `Tape and tubes **saturate** gradually: the louder you push, the more gently rounded the peaks get, adding mostly musical harmonics. A digital converter has no curve at all: below 0 dBFS it's perfect; above, it's a brick wall. Hard clipping creates harsh odd harmonics (remember the square wave?) and, because they extend far above Nyquist, aliasing too.

And it's **permanent**. The information above the ceiling was never recorded. No plugin can recover it convincingly ("de-clip" tools can only guess). The only fix is another take.`,
        },
        {
          type: 'keyNumbers',
          title: 'How loud to record (24-bit)',
          items: [
            { label: 'Peaks', value: '−12 to −6 dBFS', note: 'Your loudest moments: the hardest strum, the belted chorus' },
            { label: 'Average (RMS)', value: '≈ −18 dBFS', note: 'Where the body of the performance sits' },
            { label: 'Never', value: '0 dBFS', note: 'If the clip light fires, redo the take' },
            { label: 'Headroom left', value: '6–12 dB', note: 'Space for the take you didn’t expect' },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'The #1 beginner mistake: recording too hot',
          body: `It's a hangover from the tape and 16-bit days, when you had to record hot to stay above the hiss. With 24-bit, recording with peaks at −10 dBFS loses **nothing** you can hear. Meanwhile, a take that peaks at −1 dBFS in the soundcheck clips the moment you dig in during the real performance. Players always play louder when the red light is on. Leave room.`,
        },
        {
          type: 'compare',
          title: 'Peak vs average (RMS)',
          left: {
            title: 'Peak',
            body: `The single highest sample. Clipping cares about peaks. Your meter's peak hold line (the little marker that lingers) tells you how close you came.`,
          },
          right: {
            title: 'Average / RMS',
            body: `The energy over a short window, closer to how loud it *sounds*. A clean guitar may average −20 with peaks at −8; a distorted guitar is so compressed that peak and average sit close together.`,
          },
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Why −18 dBFS?',
          body: `Many interfaces and plugins are calibrated so that around **−18 dBFS ≈ 0 VU ≈ +4 dBu**: the "nominal" level analog gear was designed around. Analog-modeled plugins (console emulations, tape, vintage compressors) often behave as intended when fed signals averaging near −18 dBFS. Hit them at −3 and they distort in ways their designers didn't intend. (The exact calibration varies by manufacturer.)`,
        },
        {
          type: 'daw',
          title: 'Set your recording level',
          intro: 'Gain is set on the **interface or mic**, not with the DAW fader. The track fader only changes playback volume, after the recording.',
          steps: {
            reaper: [
              'Arm the track; the track meter shows the **input** level. Right-click the meter area for options; peak values show as numbers on the meter.',
              'Play your loudest part. Turn the **gain knob on the interface** until peaks read about −12 to −6 dB.',
              'If a meter turns red, click it to reset the clip indicator after fixing the gain.',
            ],
            ableton: [
              'Arm the track and enable monitoring "In" or "Auto". The track meter shows the input level.',
              'Widen the mixer (drag the top of the mixer section up) to see the dB scale and peak-hold numbers.',
              'Set gain on the interface so peaks sit around −12 to −6 dB. Click the peak readout to reset it.',
            ],
            fl: [
              'In the Mixer (F9) select the track with your input. The tall meter shows the level; hover for dB readings.',
              'Set the interface gain so peaks stay well below the top (around −12 to −6 dB).',
              'Use **Options → Audio Settings** only for device/buffer, not for level.',
            ],
            garageband: [
              'Select the track, open Smart Controls (**B**) and look at the **Recording Level** slider and input meter.',
              'If your interface or USB mic has a gain knob, use that. Keep the meter out of the red with peaks mostly in the yellow-green.',
              'Turn off "Automatic Level Control" if it’s enabled, so it doesn’t ride the gain for you.',
            ],
            bandlab: [
              'In the BandLab Studio, arm/select your input track; the input meter shows level while you play.',
              'Set the gain on your USB mic (or the phone’s distance to the source) so the meter stays well out of the red on your loudest part.',
              'On a phone, back the mic away from loud amps: phone mics often distort before any meter warns you. Do a loud test take and listen back.',
            ],
            logic: [
              'Arm the track and watch the channel strip meter; the number above it is the peak hold (click to reset).',
              'Set gain on the interface so peaks are around −12 to −6 dBFS.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'You’re recording a 24-bit guitar take. Which peak level is the healthiest target?',
              choices: ['−0.1 dBFS', '−3 dBFS', '−10 dBFS', '−40 dBFS'],
              answer: 2,
              explain: 'Peaks between −12 and −6 dBFS leave room for surprises and are miles above the 24-bit noise floor.',
            },
            {
              q: 'A take clipped during the chorus. What’s the best fix?',
              choices: ['Turn the track fader down', 'Add a limiter afterwards', 'Lower the input gain and record it again', 'Normalize the file'],
              answer: 2,
              explain: 'Clipping happened at the converter and is baked in. Faders and limiters can’t restore the missing peaks.',
            },
            {
              q: 'Inside your DAW’s 32-bit float mixer, a bus meter shows +2 dB over. What’s true?',
              choices: ['The file is ruined', 'Internally nothing is damaged, but turn it down before it reaches the master output/export', 'It’s fine to export like that', 'You need to re-record everything'],
              answer: 1,
              explain: 'Float math doesn’t clip internally, but your interface outputs and fixed-point exports do. Gain-stage it down.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'The level-setting ritual',
          body: `Before your next take (phone or USB mic): (1) play the **loudest** thing you'll play in the song, (2) set the gain or distance so the meter peaks around −12 to −6, (3) record 10 seconds and **listen back** for crackle or distortion, (4) only then hit record for real. If your phone app has no meter, do a loud test take and listen for crunch on the strums. Make this a habit; it takes 30 seconds and saves takes.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm02-latency-buffers-drivers',
      title: 'Latency, Buffers & Drivers',
      summary: 'Why you sometimes hear yourself late, how buffer size trades CPU for delay, and which driver to pick on Windows and Mac.',
      minutes: 14,
      xp: 70,
      level: 'intermediate',
      objectives: [
        'Calculate latency from buffer size and sample rate',
        'Choose buffer sizes for tracking vs mixing',
        'Pick the right driver (ASIO, WASAPI, ASIO4ALL, Core Audio)',
        'Use direct monitoring and understand PDC and Bluetooth latency',
      ],
      steps: [
        {
          type: 'text',
          title: 'Where the delay comes from',
          body: `A computer can't process audio one sample at a time; it would choke. It collects a chunk of samples (a **buffer**), processes the whole chunk, and hands it to the output. While it's filling and processing that chunk, time passes: that's [[latency]].

When you play guitar through an amp sim in the DAW, the sound travels: input converter → input buffer → plugins → output buffer → output converter → your ears. The total is the [[round-trip latency]].`,
        },
        {
          type: 'keyNumbers',
          title: 'The latency formula',
          items: [
            { label: 'One buffer, in ms', value: 'samples ÷ rate × 1000', note: 'The core formula' },
            { label: '128 @ 48 kHz', value: '2.7 ms', note: 'One way. Round trip often 5–8 ms with converters.' },
            { label: '64 @ 48 kHz', value: '1.3 ms', note: 'Great for tracking; harder on the CPU' },
            { label: '1024 @ 48 kHz', value: '21 ms', note: 'Mixing territory: smooth, but laggy to play through' },
            { label: '1 ms of delay', value: '≈ 34 cm', note: '10 ms ≈ standing 3.4 m from your amp' },
            { label: 'Bluetooth', value: '150–250 ms', note: 'Never track with Bluetooth headphones' },
          ],
        },
        {
          type: 'widget',
          widget: 'physics-latency',
          title: 'Latency Feel Test',
          caption: 'Use wired headphones. Tap along with the click: you’ll hear your own "note" come back with more and more delay. Hit "It feels wrong now!" when it starts to bother you. Then try the Bluetooth scenario in free mode. (Your browser adds a little latency of its own; the widget compensates for what it can measure.)',
        },
        {
          type: 'table',
          title: 'Buffer size: the trade-off',
          headers: ['Buffer', 'Latency (48 kHz, one way)', 'CPU load', 'Use for'],
          rows: [
            ['32–64', '0.7–1.3 ms', 'Very high', 'Tracking through amp sims on a strong PC'],
            ['128', '2.7 ms', 'High', 'The tracking sweet spot for most'],
            ['256', '5.3 ms', 'Medium', 'Tracking on a modest PC; light mixing'],
            ['512–1024', '10.7–21 ms', 'Low', 'Mixing with lots of plugins'],
            ['2048', '43 ms', 'Lowest', 'Heavy mixing/mastering sessions'],
          ],
          caption: 'Too small for your CPU = clicks, pops and dropouts. The rule: track low, mix high.',
        },
        {
          type: 'text',
          title: 'Drivers: the most important setting on Windows',
          body: `The driver is the software path between your DAW and the hardware. On **Windows** it makes a huge difference:

- **[[asio|ASIO]]** (from the interface maker: Focusrite, Audient, MOTU, Steinberg/Yamaha, etc.): low latency, rock solid. **Always use this if it exists.**
- **[[wasapi|WASAPI]] (exclusive mode)**: Windows' own modern API; decent latency when there's no ASIO driver.
- **[[asio4all|ASIO4ALL / FlexASIO]]**: free generic ASIO wrappers for USB mics and built-in audio. Better than MME, worse than a real driver.
- **MME / DirectSound / WDM**: high latency (often 30–100 ms+). Avoid for recording.

On **macOS**, Core Audio is built in and excellent; most class-compliant interfaces need no driver at all.`,
        },
        {
          type: 'compare',
          title: 'Two ways to hear yourself',
          left: {
            title: 'Software monitoring',
            body: `You hear the input **after** it goes through the computer, so you can hear plugins (amp sims, reverb on a vocal). Costs round-trip latency. Needs a low buffer and a proper driver.`,
          },
          right: {
            title: 'Direct (hardware) monitoring',
            body: `[[direct monitoring|Direct monitoring]]: the interface or USB mic sends the input straight to its headphone jack. **Zero latency**, but dry (no plugins). Turn the DAW's track monitoring **off**, or you'll hear yourself twice (a flangey double).`,
          },
        },
        {
          type: 'callout',
          tone: 'pro',
          title: 'Plugin delay compensation (PDC)',
          body: `Some plugins need to look ahead (limiters, linear-phase EQ) or work in big chunks, and they report that delay to the DAW. With [[pdc|PDC]], the DAW delays **every other track** to match, so playback stays perfectly in sync. Great for mixing; terrible for tracking, because your live input gets delayed too. While recording, bypass lookahead plugins on the master or use your DAW's low-latency monitoring mode (Logic, Cubase and Studio Pro have one).`,
        },
        {
          type: 'daw',
          title: 'Set your driver and buffer',
          intro: 'Once you have a computer and interface, do this first in any DAW.',
          steps: {
            reaper: [
              '**Options → Preferences → Audio → Device**.',
              'Audio system: **ASIO**. ASIO driver: your interface’s driver (not ASIO4ALL if a real one exists).',
              'Click **ASIO Configuration…** to open the interface panel and set the buffer size (e.g. 128 for tracking).',
              'REAPER’s top bar shows the sample rate, buffer and latency in ms.',
            ],
            ableton: [
              '**Options → Settings → Audio** (Windows; called Preferences in older versions) or **Live → Settings → Audio** (Mac).',
              'Driver Type: **ASIO** (Windows) / Core Audio (Mac). Audio Device: your interface.',
              'Set **Buffer Size**; Live shows Input, Output and **Overall Latency** right below.',
            ],
            fl: [
              '**Options → Audio Settings**.',
              'Device: your interface’s ASIO driver (or "FL Studio ASIO" if you have no interface).',
              'Set **Buffer length** (or click **Show ASIO panel** for the interface’s own buffer setting).',
            ],
            garageband: [
              '**GarageBand → Settings → Audio/MIDI** (Mac). Choose your interface or USB mic as Input and Output Device.',
              'Core Audio manages latency well on its own; use your USB mic or interface headphone jack for direct monitoring, and turn track monitoring off if you hear a doubled sound.',
            ],
            bandlab: [
              'BandLab runs in a browser/app, so latency is mostly out of your hands and higher than a desktop DAW with ASIO.',
              'Plug headphones into your **USB mic’s own jack** for zero-latency monitoring, and don’t also monitor through the app.',
              'Use the click through **wired** headphones. If takes land late, look for BandLab’s latency/recording offset setting in the studio settings, or nudge the recorded region earlier.',
            ],
            logic: [
              '**Logic Pro → Settings → Audio → Devices**: choose your interface and set **I/O Buffer Size** (128 for tracking).',
              'Enable the **Low Latency Mode** button in the control bar (customize the control bar if hidden) while tracking with heavy plugins.',
            ],
            cubase: [
              '**Studio → Studio Setup → Audio System**: select your interface’s ASIO driver.',
              'Click the driver entry → **Control Panel** to set the buffer.',
              'Use **Constrain Delay Compensation** while tracking with lookahead plugins.',
            ],
            protools: [
              '**Setup → Playback Engine**: select your interface and set **H/W Buffer Size**.',
              'Use **Low Latency Monitoring** (Options menu) when your interface supports it.',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'forum',
          title: 'Forum wisdom: "Track low, mix high"',
          body: `Set the buffer to 64–128 while recording (and keep the project light: freeze or bypass heavy plugins), then raise it to 512–1024 for mixing. If you hear crackles while tracking, raise the buffer one step or turn on direct monitoring. Also: a laptop on battery-saver power plans can crackle at any buffer. Use a high-performance power plan for audio.`,
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'What is the one-way latency of a 256-sample buffer at 48 kHz?',
              choices: ['About 0.5 ms', 'About 5.3 ms', 'About 25 ms', 'About 256 ms'],
              answer: 1,
              explain: '256 ÷ 48,000 × 1000 = 5.33 ms.',
            },
            {
              q: 'You’re on Windows with a Focusrite interface. Which driver should you choose in your DAW?',
              choices: ['MME', 'DirectSound', 'Focusrite’s ASIO driver', 'ASIO4ALL'],
              answer: 2,
              explain: 'Always use the manufacturer’s native ASIO driver. ASIO4ALL is the fallback for devices without one.',
            },
            {
              q: 'With direct monitoring on, you hear a phasey doubled version of your guitar. Why?',
              choices: ['The buffer is too small', 'The DAW is also monitoring the input, so you hear the direct signal plus a delayed copy', 'Phantom power is on', 'Your sample rate is wrong'],
              answer: 1,
              explain: 'Direct + software monitoring at once = the original plus a few ms later copy: a comb filter. Turn the DAW monitoring off.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Find your latency threshold (and fix your phone setup)',
          body: `Run the Latency Feel Test above twice and note the delay where it felt wrong (most players land between 10 and 30 ms). Then, in your phone recording setup: confirm you're using **wired** headphones, and if you have a USB mic with a headphone jack, monitor from the mic, not the app. When you get a computer: do a **loopback test** (cable from an interface output to an input, record a click, measure the offset in samples) to measure your real round-trip latency, and note your buffer setting in your studio log.`,
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'm02-files-mono-stereo-normalize',
      title: 'File Formats, Mono vs Stereo & Normalization',
      summary: 'WAV vs FLAC vs MP3, why one mic is a mono track, and what normalizing actually does (and doesn’t).',
      minutes: 11,
      xp: 55,
      level: 'beginner',
      objectives: [
        'Choose the right file format for recording, sharing and delivery',
        'Record single-mic sources on mono tracks',
        'Know what normalization does and when to use it',
      ],
      steps: [
        {
          type: 'table',
          title: 'Audio file formats',
          headers: ['Format', 'Type', 'Size (stereo, per minute)', 'Use it for'],
          rows: [
            ['[[wav|WAV / AIFF]]', 'Uncompressed PCM', '≈ 10 MB (44.1/16) · ≈ 17 MB (48/24)', 'Recording, editing, mixing, masters'],
            ['[[flac|FLAC / ALAC]]', 'Lossless compressed', '≈ 50–60% of WAV', 'Archiving, sending full-quality files'],
            ['[[mp3|MP3 / AAC / Ogg / Opus]]', 'Lossy', '≈ 2.4 MB at 320 kbps', 'Quick previews, sharing demos'],
          ],
          caption: 'WAV size = sample rate × bit depth × channels. 48,000 × 24 bits × 2 channels = 2.3 Mbit/s ≈ 17.3 MB per minute.',
        },
        {
          type: 'text',
          title: 'Lossy = deliberately throwing sound away',
          body: `MP3 and AAC shrink files by up to 90% using a psychoacoustic model: they predict which parts of the sound will be **masked** (lesson M1.6!) and discard them. At high bitrates it's very hard to hear the difference on a finished song. But each time you decode and re-encode, more damage accumulates, and processing (EQ, compression, pitch shifting) exposes the artifacts.

**Rule:** record, edit and mix in WAV (or AIFF). Export MP3/AAC only as the very last step, for sharing. Keep your WAV originals forever.`,
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Phones love compressing your audio',
          body: `Many phone recorders default to AAC/M4A, and messaging apps re-compress anything you send. iOS Voice Memos: Settings → Voice Memos → Audio Quality → **Lossless**. Android recorders: look for WAV. When moving files off your phone, use a cable, AirDrop, Google Drive or BandLab's cloud, not WhatsApp or Messenger.`,
        },
        {
          type: 'compare',
          title: 'Mono vs stereo tracks',
          left: {
            title: 'Mono track',
            body: `One channel. **One mic = one mono track**: a vocal, a mic'd amp, a DI guitar, a USB mic. You place it in the stereo field later with the pan knob.`,
          },
          right: {
            title: 'Stereo track',
            body: `Two channels (L and R). For sources that are genuinely stereo: a stereo pair of mics, a stereo synth or keyboard output, a stereo amp sim/effect return, a finished mix.`,
          },
        },
        {
          type: 'callout',
          tone: 'myth',
          title: 'Myth: "Recording on a stereo track makes it sound bigger"',
          body: `Putting one mic on a stereo track just records the same signal twice (or worse, one real channel and one silent one, so your vocal plays only in the left ear). It doubles the file size and makes panning awkward. Width comes from **arrangement**: double-tracking guitars, panning, stereo effects. Not from the track type.`,
        },
        {
          type: 'text',
          title: 'Normalization: just one volume change',
          body: `[[normalization|Normalizing]] scans a file, finds the highest peak, and applies **one fixed gain change** so that peak hits a target (e.g. −1 dBFS). The quiet parts and loud parts move up by the same amount: the dynamics don't change at all. Some tools can also normalize to a loudness target (LUFS) instead of the peak.

Useful for: making a quiet take easier to work with, matching levels between clips. Not useful for: making a song "louder" like a master (that's compression and limiting), or fixing a take that's too quiet *because of noise* (the noise comes up too).`,
        },
        {
          type: 'widget',
          widget: 'physics-db-ladder',
          props: { startDiff: 6 },
          title: 'Normalization is just this',
          caption: 'Pick the guitar source. "B" is the same audio with +6 dB of gain, exactly what normalizing a clip that peaked at −7 dBFS to −1 dBFS does. Louder, yes; but the shape of the performance is identical.',
        },
        {
          type: 'daw',
          title: 'Mono tracks and a WAV export',
          steps: {
            reaper: [
              'Set the track input to **Input: Mono → Input 1** for a single mic or guitar.',
              'Normalize a clip: select it, then **Item → Item processing → Normalize items** (Ctrl+Shift+N).',
              'Export: **File → Render** → Format **WAV**, 24-bit, your project sample rate.',
            ],
            ableton: [
              'In the track’s **Audio From**, pick a single input (e.g. "1"), not a pair ("1/2").',
              'Clip gain lives in the Clip View **Gain** slider.',
              'Export: **File → Export Audio/Video** → WAV, 24-bit; the **Normalize** option there normalizes the export.',
            ],
            fl: [
              'Route a single input (e.g. "In 1", not "In 1 - In 2") to the Mixer track you record on.',
              'For a sample in the Channel Rack, its Channel Settings include a **Normalize** option.',
              'Export: **File → Export → Wave file**, choose 24-bit (or 32-bit float) in the render dialog.',
            ],
            garageband: [
              'In the track’s Smart Controls, set the **Input** to a single channel (e.g. Input 1) for a mono track.',
              'Export: **Share → Export Song to Disk** → choose **AIFF** or **WAVE** (uncompressed) instead of AAC/MP3.',
            ],
            bandlab: [
              'Voice/mic and guitar tracks record a single input: that’s a mono source, which is what you want.',
              'Export your mix as **WAV** rather than MP3 when you want full quality (look for the download/export mixdown option in the Studio’s file menu; names vary by version).',
              'Keep the original recordings in your BandLab project or download them as WAV for a future desktop DAW.',
            ],
            logic: [
              'Create the track with **Format: Mono** and Input 1.',
              'Normalize region gain: select the region, **Functions → Normalize Region Gain**.',
              'Export: **File → Bounce → Project or Section** → PCM (WAV), 24-bit.',
            ],
          },
        },
        {
          type: 'quiz',
          questions: [
            {
              q: 'Which format should you record and mix in?',
              choices: ['MP3 at 320 kbps', 'WAV or AIFF', 'AAC', 'Whatever the messaging app sends'],
              answer: 1,
              explain: 'Uncompressed PCM keeps every sample. Lossy formats are for final previews and sharing only.',
            },
            {
              q: 'You record your vocal with one USB mic. Which track type?',
              choices: ['Stereo, for width', 'Mono', 'MIDI', 'A bus'],
              answer: 1,
              explain: 'One mic = one channel = a mono track. Pan it where you want later.',
            },
            {
              q: 'A take peaks at −10 dBFS. You normalize it to −1 dBFS. What changed?',
              choices: ['The dynamics are compressed', 'Everything, including the noise, got 9 dB louder', 'Only the quiet parts got louder', 'The file became lossless'],
              answer: 1,
              explain: 'Normalization is one gain change applied to the whole file: peaks, quiet bits and noise all move up together.',
            },
          ],
        },
        {
          type: 'assignment',
          title: 'Audit your files',
          body: `Look at your existing phone recordings: what format are they (M4A/AAC, MP3, WAV)? Switch your recorder to WAV/lossless if you can. Create a folder (cloud or computer) called **Studio Originals** and copy your best takes there in their original format. Then, if your app shows it, check whether your guitar and vocal tracks are mono. Note what you found in your studio log: that's Module 2 done!`,
        },
      ],
    },
  ],
};

export default mod;
