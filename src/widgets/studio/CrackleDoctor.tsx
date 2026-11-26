import { useRef, useState } from 'react';
import { Panel, Segmented, Button, Readout, useRaf, useWidth } from '@/design-system';
import { Insight, Label, Chip } from './lib';

type Problem = 'crackles' | 'latency' | 'hum' | 'nosignal';

interface Ask { q: string; options: { label: string; next: string }[] }
interface Fix { title: string; body: string; how: string[]; effect: number }
type Node = ({ kind: 'ask' } & Ask) | ({ kind: 'fix' } & Fix);

const ask = (q: string, options: [string, string][]): Node => ({ kind: 'ask', q, options: options.map(([label, next]) => ({ label, next })) });
const fix = (title: string, body: string, how: string[], effect = 0.4): Node => ({ kind: 'fix', title, body, how, effect });

const TREES: Record<Problem, { name: string; icon: string; start: string; nodes: Record<string, Node> }> = {
  crackles: { name: 'Crackles & pops', icon: '⚡', start: 'n1', nodes: {
    n1: ask('When do the crackles happen?', [['Only in a big project with lots of plugins', 'buffer'], ['While recording/monitoring at low latency', 'buffer'], ['Even in an empty project, at random', 'n2']]),
    buffer: fix('Raise the buffer size', 'The CPU must fill each buffer before the deadline. Miss it and you hear a click (a dropout). Bigger buffer = more time per chunk.', ['Track at 64–128 samples, mix at 512–1024.', 'Freeze/render heavy tracks (amp sims, synths).', 'Disable lookahead/linear-phase plugins while tracking.'], 0.5),
    n2: ask('Which audio driver is the DAW using?', [['The interface maker\'s own ASIO driver (Windows)', 'n3'], ['ASIO4ALL / WASAPI / MME / "Generic Low Latency ASIO"', 'driver'], ['I\'m on a Mac (Core Audio)', 'n3']]),
    driver: fix('Install and select the native ASIO driver', 'Generic drivers add extra layers between the DAW and the hardware. The manufacturer\'s ASIO driver is the low-latency, stable path on Windows.', ['Download the driver from the interface maker\'s site (not Windows Update).', 'DAW audio settings → Driver type ASIO → choose the interface\'s driver.', 'USB mics without their own ASIO: try FlexASIO or WASAPI exclusive mode.'], 0.45),
    n3: ask('Do the system and the DAW use the same sample rate?', [['Not sure / different', 'rate'], ['Yes, both 48 kHz (or both 44.1)', 'n4']]),
    rate: fix('Match the sample rates', 'If Windows Sound settings (or macOS Audio MIDI Setup) runs the device at 44.1 kHz and the DAW at 48 kHz, some devices resample or glitch: crackles, wrong pitch, clicks when switching apps.', ['Windows: Sound settings → device → Advanced → set the default format to your project rate.', 'Mac: Audio MIDI Setup → select the interface → Format.', 'Set the DAW project to the same rate.'], 0.35),
    n4: ask('Laptop or desktop power settings?', [['Laptop on battery / Balanced or power-saver plan', 'power'], ['Plugged in, High/Ultimate Performance', 'n5']]),
    power: fix('Power plan & USB selective suspend', 'Power saving lets the CPU and USB ports nap. Audio hates naps: the CPU wakes too slowly and the buffer runs dry.', ['Plug the laptop in.', 'Windows: choose the High (or Ultimate) Performance plan / Best performance mode.', 'Power Options → Advanced → USB settings → USB selective suspend: Disabled.'], 0.35),
    n5: ask('How is the interface connected?', [['Through a hub, dock or front-panel port', 'usb'], ['Directly into a rear/motherboard port', 'dpc']]),
    usb: fix('Plug the interface in directly', 'Cheap hubs and docks share bandwidth and power with everything else. Webcams and drives on the same controller cause dropouts.', ['Use a rear motherboard port (or a different port on a laptop).', 'Use a short, known-good data cable.', 'Move webcams/drives to a different port.'], 0.35),
    dpc: fix('Hunt DPC latency with LatencyMon', 'Some drivers (Wi-Fi, Bluetooth, GPU, ACPI/battery) hog the CPU in tiny bursts that starve the audio driver. LatencyMon (free) names the culprit.', ['Run LatencyMon for 5–10 minutes while idle and while playing audio.', 'Disable Wi-Fi/Bluetooth in Device Manager as a test.', 'Update GPU/network/chipset drivers and BIOS.'], 0.4),
  } },
  latency: { name: 'Latency / delay', icon: '⏱', start: 'n1', nodes: {
    n1: ask('What exactly is late?', [['I hear myself late while recording', 'n2'], ['I use Bluetooth headphones or speakers', 'bt'], ['Recorded takes land late on the timeline', 'offset']]),
    n2: ask('Do you hear yourself TWICE (a flangey, doubled sound)?', [['Yes, doubled', 'double'], ['No, just late', 'n3']]),
    double: fix('Use one monitoring path, not two', 'Direct monitoring on the interface plus software monitoring in the DAW = you hear the dry signal instantly and again a few ms later. Comb filtering city.', ['Direct monitor ON → set the DAW track monitoring OFF.', 'Or direct monitor OFF → DAW monitoring ON (hear plugins).', 'USB mic with a headphone jack: monitor there, mute the DAW track.'], 0.55),
    n3: ask('What buffer size are you on?', [['512 or more', 'lowbuf'], ['Already 64–128', 'direct']]),
    lowbuf: fix('Drop the buffer while tracking', 'Round-trip latency ≈ input buffer + output buffer + converter & driver overhead. At 48 kHz, 512 samples is 10.7 ms each way. 64 is 1.3 ms.', ['Set 64–128 samples to record, back to 512+ to mix.', 'Bypass lookahead limiters, linear-phase EQ, heavy reverbs while tracking.', 'Check the DAW shows the round-trip figure (REAPER, Live, Cubase do).'], 0.5),
    direct: fix('Use direct (zero-latency) monitoring', 'If the computer still cannot go lower, let the interface do the monitoring. You lose plugin monitoring, but you gain a tight, latency-free feel.', ['Press the Direct Monitor button / turn the blend knob.', 'Add a little reverb via the interface mixer app if it has one.', 'For amp sims, a few ms is fine: 10 ms is like standing 3.4 m from your amp.'], 0.45),
    bt: fix('Go wired for recording', 'Bluetooth codecs buffer audio: 100–300 ms of delay is normal. Fine for Spotify, useless for playing in time.', ['Use wired headphones (or your phone\'s adapter).', 'If the app has latency calibration, it only fixes the recorded position, not what you hear.'], 0.6),
    offset: fix('Fix recording offset / compensation', 'The DAW should shift recorded audio back by the reported latency. If the driver reports it wrong (or the phone app guesses), takes land late.', ['Use the DAW\'s "use driver-reported latency" option, then fine-tune with a manual offset.', 'Loopback test: record a click through a cable from out to in, measure the gap, enter it as an offset.', 'Phone apps: run the built-in latency calibration if there is one, or nudge takes with the clap at the start.'], 0.45),
  } },
  hum: { name: 'Hum, buzz & noise', icon: '〰', start: 'n1', nodes: {
    n1: ask('What does the noise sound like?', [['Steady low hum (50/60 Hz + harmonics)', 'n2'], ['Buzz that changes when I move or touch the guitar', 'single'], ['Whine/zips that follow the mouse or CPU', 'usbnoise'], ['Hiss, like soft white noise', 'hiss']]),
    n2: ask('Does it stop when you unplug the laptop charger or speaker cables?', [['Yes', 'ground'], ['No', 'n3']]),
    ground: fix('Break the ground loop (safely)', 'Two devices grounded through different paths form a loop that picks up mains hum. Never remove the safety ground from a plug.', ['Plug computer, interface and speakers into the SAME power strip.', 'Test the laptop on battery: if the hum stops, it\'s a ground loop.', 'Use balanced cables, a DI box with ground lift, or an audio isolator on the line.'], 0.6),
    n3: ask('What cables run from the interface to the speakers?', [['Guitar (TS) cables or 3.5 mm to RCA', 'balanced'], ['Balanced TRS or XLR', 'strip']]),
    balanced: fix('Use balanced cables', 'TS/RCA are unbalanced: any hum the cable picks up goes straight to the speaker. Balanced lines cancel it.', ['TRS-to-TRS or TRS-to-XLR from the interface outs to the monitors.', 'Keep audio cables away from power cables (cross them at 90°).'], 0.5),
    strip: fix('Look for the noisy neighbor', 'Dimmers, fridges, LED drivers and phone chargers inject noise. Distance and a decent power strip help.', ['Turn off dimmers and LED strips as a test.', 'Move away from fridges, aquariums, routers.', 'Try a different outlet / circuit.'], 0.4),
    single: fix('Tame single-coil hum', 'Single-coil pickups are antennas for electromagnetic hum. Monitors, computer screens and transformers radiate it. It changes as you rotate.', ['Turn until the hum is quietest (often facing away from the screen).', 'Sit farther from the computer and power bricks.', 'A noise gate or humbucker setting (position 2/4) helps.'], 0.5),
    usbnoise: fix('Kill USB ground noise', 'The computer\'s own electrical noise rides along the USB ground into the interface. Classic with laptop chargers.', ['Try another USB port or unplug the charger.', 'Use a powered hub or a USB isolator.', 'Use the interface\'s own power supply if it has one.'], 0.5),
    hiss: fix('Fix the gain structure', 'Hiss is the noise floor: the preamp is cranked because the source is too quiet or too far away.', ['Move the mic closer (dynamics love 3–10 cm).', 'Gain hungry mic (SM7B)? Add a FetHead/Cloudlifter.', 'Don\'t record at -40 dBFS and normalize later: you raise the hiss too.'], 0.5),
  } },
  nosignal: { name: 'No input signal', icon: '∅', start: 'n1', nodes: {
    n1: ask('What are you recording with?', [['USB mic', 'n2'], ['Mic or guitar into an interface', 'n5'], ['Phone app', 'phone']]),
    n2: ask('Does the computer see it? (Windows Sound settings / Mac Audio MIDI Setup)', [['No, it\'s not listed', 'usbcable'], ['Yes, it\'s listed', 'n3']]),
    usbcable: fix('Get the device recognized', 'If the OS doesn\'t see it, the DAW never will. It\'s almost always the cable, the port or a mute switch.', ['Try another cable: many USB-C cables are charge-only.', 'Plug directly into the computer, not a hub.', 'Check the mic\'s mute button/LED and install its software if required.'], 0.5),
    n3: ask('Is it selected as the input device in the DAW?', [['No / it doesn\'t appear in the DAW', 'dawdev'], ['Yes, but the meter is flat', 'n4']]),
    dawdev: fix('Select the device in the DAW', 'On Windows, ASIO only shows ASIO devices. A USB mic without its own ASIO driver needs ASIO4ALL/FlexASIO or the WASAPI driver type in the DAW.', ['DAW audio settings → pick the driver type and the mic as input.', 'Close other apps that grab the mic (Zoom, Discord, browser tabs) when using exclusive modes.', 'Mac: just pick it in the DAW\'s audio settings (Core Audio).'], 0.5),
    n4: ask('Is a track armed with that input chosen?', [['Not sure', 'arm'], ['Yes, armed, right input, still nothing', 'privacy']]),
    arm: fix('Arm the track and choose the right input', 'The classic: the track input is set to Input 2 while the mic is on Input 1, or it\'s a stereo input on a mono mic.', ['Create an audio track, set input to the mic (mono, input 1).', 'Arm it (record-enable) and turn input monitoring on.', 'Watch the track meter while you talk.'], 0.5),
    privacy: fix('Check OS microphone privacy', 'Windows and macOS can block apps from the mic entirely. The meter stays dead flat with no error.', ['Windows: Settings → Privacy & security → Microphone → allow desktop apps.', 'Mac: System Settings → Privacy & Security → Microphone → enable your DAW.', 'Browser DAWs (BandLab): allow the mic in the site permissions.'], 0.55),
    n5: ask('What is plugged in?', [['A condenser mic', 'p48'], ['A dynamic mic (SM57/SM7B/podcast XLR)', 'gainup'], ['An electric guitar', 'inst']]),
    p48: fix('Turn on +48V phantom power', 'Condensers have electronics inside that need power. No 48V, no signal.', ['Press the 48V button (monitors down first).', 'Check the XLR cable, it carries the power too.'], 0.6),
    gainup: fix('More gain (and check the cable)', 'Dynamic mics put out a tiny signal. Gain at 9 o\'clock = basically silence.', ['Turn the gain up while talking at performance level.', 'Swap the XLR cable to rule it out.', 'SM7B-class mics may need ~60 dB: add an inline booster if maxed.'], 0.5),
    inst: fix('Guitar: INST on, right input, volume up', 'The guitar\'s own volume knob counts! And the cable must be in the 1/4" center of the combo jack.', ['Guitar volume knob up, try a different cable.', 'Use the 1/4" center hole and press INST/Hi-Z.', 'DAW track input = that input number.'], 0.55),
    phone: fix('Phone: permissions and hijacked mics', 'Phones route the mic to whatever grabbed it last: a Bluetooth headset, a call, another app.', ['Settings → app → allow Microphone.', 'Disconnect Bluetooth headsets (they take over the mic).', 'Close other recording/call apps and restart the app.'], 0.5),
  } },
};

/** Per-problem symptom read-outs as a function of severity 0..1 */
const SYMPTOM: Record<Problem, { label: string; value: (s: number) => string; good: (s: number) => boolean }> = {
  crackles: { label: 'Dropouts / min', value: (s) => `${Math.round(s * 38)}`, good: (s) => s < 0.12 },
  latency: { label: 'Round-trip', value: (s) => `${(3.8 + s * 46).toFixed(1)} ms`, good: (s) => s < 0.15 },
  hum: { label: 'Noise floor', value: (s) => `${(-92 + s * 52).toFixed(0)} dBFS`, good: (s) => s < 0.15 },
  nosignal: { label: 'Input level', value: (s) => (s > 0.85 ? '-∞ dBFS' : `${(-14 - s * 40).toFixed(0)} dBFS`), good: (s) => s < 0.15 },
};

export default function CrackleDoctor({ problem: initial = 'crackles' }: { problem?: Problem }) {
  const [problem, setProblem] = useState<Problem>(initial);
  const [path, setPath] = useState<string[]>([TREES[initial].start]);
  const [applied, setApplied] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [wrap, w] = useWidth<HTMLDivElement>(600);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hist = useRef<number[]>([]);
  const acc = useRef(0);

  const tree = TREES[problem];
  const curId = path[path.length - 1];
  const node = tree.nodes[curId];
  const severity = solved ? 0 : Math.max(0.05, 1 - applied.reduce((a, id) => a + ((tree.nodes[id] as Fix).effect ?? 0), 0));
  const sev = useRef(severity);
  sev.current = severity;

  const reset = (p: Problem) => { setProblem(p); setPath([TREES[p].start]); setApplied([]); setSolved(false); hist.current = []; };

  // animated meter
  const H = 120;
  useRaf((dt) => {
    acc.current += dt;
    if (acc.current < 1 / 30) return;
    acc.current = 0;
    const s = sev.current;
    let v: number;
    if (problem === 'crackles') v = 0.3 + Math.random() * 0.15 + s * 0.35 * Math.random() + (Math.random() < s * 0.12 ? 0.6 : 0);
    else if (problem === 'latency') v = 0.15 + s * 0.65 + Math.random() * 0.05;
    else if (problem === 'hum') v = 0.1 + s * (0.5 + 0.25 * Math.sin(performance.now() / 40)) + Math.random() * 0.05;
    else v = (1 - s) * (0.35 + 0.4 * Math.abs(Math.sin(performance.now() / 300)) * Math.random()) + 0.02;
    hist.current.push(Math.min(1.1, v));
    const max = Math.floor(w / 3);
    if (hist.current.length > max) hist.current.splice(0, hist.current.length - max);
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = H * dpr; c.style.width = `${w}px`; c.style.height = `${H}px`; }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, H);
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    [0.25, 0.5, 0.75].forEach((f) => { g.beginPath(); g.moveTo(0, H * f); g.lineTo(w, H * f); g.stroke(); });
    if (problem === 'crackles') {
      g.strokeStyle = 'rgba(255,77,94,0.5)';
      g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(0, H * 0.12); g.lineTo(w, H * 0.12); g.stroke();
      g.setLineDash([]);
      g.fillStyle = 'rgba(255,77,94,0.7)';
      g.font = '9px "JetBrains Mono", monospace';
      g.fillText('DEADLINE', 4, H * 0.12 - 3);
    }
    hist.current.forEach((val, i) => {
      const x = w - (hist.current.length - i) * 3;
      const over = problem === 'crackles' && val > 0.88;
      const col = problem === 'nosignal' ? '#5dff9e' : over ? '#ff4d5e' : s < 0.2 ? '#5dff9e' : s < 0.55 ? '#ffb547' : '#ff3d8b';
      g.fillStyle = col;
      g.shadowColor = col;
      g.shadowBlur = over ? 10 : 4;
      const hh = Math.min(1, val) * (H - 8);
      g.fillRect(x, H - hh, 2, hh);
    });
    g.shadowBlur = 0;
  });

  const choose = (next: string) => setPath((p) => [...p, next]);
  const back = () => setPath((p) => (p.length > 1 ? p.slice(0, -1) : p));
  const apply = () => { if (!applied.includes(curId)) setApplied((a) => [...a, curId]); };
  const symptom = SYMPTOM[problem];
  const healthy = symptom.good(severity);
  const meterLabel = problem === 'crackles' ? 'DSP / CPU load' : problem === 'latency' ? 'Monitoring delay' : problem === 'hum' ? 'Noise floor' : 'Input meter';

  return (
    <Panel title="Crackle doctor" accent="var(--color-green)" right={solved ? <Chip color="var(--color-green)">✓ cured</Chip> : <Chip color="var(--color-amber)">{applied.length} fixes applied</Chip>}>
      <Segmented value={problem} onChange={reset} options={(Object.keys(TREES) as Problem[]).map((p) => ({ value: p, label: `${TREES[p].icon} ${TREES[p].name}` }))} />

      <div className="mt-4 grid md:grid-cols-[1fr_auto] gap-3 items-end">
        <div ref={wrap} className="rounded-xl overflow-hidden bg-black/80 border border-line scanlines relative">
          <canvas ref={canvas} className="block" />
          <div className="absolute left-3 top-2 text-[10px] uppercase tracking-[0.16em] text-faint font-semibold">{meterLabel}</div>
        </div>
        <div className="flex md:flex-col gap-2">
          <Readout label={symptom.label} value={symptom.value(severity)} color={healthy ? 'var(--color-green)' : 'var(--color-red)'} big />
          <Readout label="Health" value={`${Math.round((1 - severity) * 100)}%`} color={healthy ? 'var(--color-green)' : 'var(--color-amber)'} />
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-panel-2/40 p-4 min-h-[180px]">
        <div className="flex items-center gap-1.5 flex-wrap mb-3 text-[11px] text-faint font-mono">
          {path.map((id, k) => (
            <span key={k} className={k === path.length - 1 ? 'text-green' : ''}>{k ? '→ ' : ''}{tree.nodes[id].kind === 'ask' ? `Q${k + 1}` : 'FIX'}</span>
          ))}
        </div>
        {solved ? (
          <div className="rise-in text-center py-4">
            <div className="font-display text-2xl font-bold text-green glow-green">Patient stable.</div>
            <div className="text-dim text-sm mt-1">Write down what fixed it. You will meet this bug again on a different computer.</div>
            <Button className="mt-3" onClick={() => reset(problem)}>Start over</Button>
          </div>
        ) : node.kind === 'ask' ? (
          <div className="rise-in" key={curId}>
            <div className="font-display text-lg font-semibold mb-3">{node.q}</div>
            <div className="grid gap-2">
              {node.options.map((o) => (
                <button key={o.label} type="button" onClick={() => choose(o.next)} className="text-left rounded-xl border border-line-2 bg-panel-2/60 px-4 py-2.5 text-sm hover:border-green/60 hover:bg-green/5 transition-all">
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rise-in" key={curId}>
            <Label>Prescription</Label>
            <div className="font-display text-xl font-semibold text-green mt-0.5">{node.title}</div>
            <p className="text-sm text-text/85 mt-1 leading-relaxed">{node.body}</p>
            <ol className="mt-2 space-y-1 text-sm list-decimal ml-5 marker:text-green">
              {node.how.map((h) => <li key={h}>{h}</li>)}
            </ol>
            <div className="flex flex-wrap gap-2 mt-4">
              {!applied.includes(curId) ? (
                <Button variant="primary" onClick={apply}>Apply this fix</Button>
              ) : (
                <>
                  <span className="text-sm text-dim self-center mr-1">Did it fix it?</span>
                  <Button size="sm" onClick={() => setSolved(true)}>Yes! 🎉</Button>
                  <Button size="sm" variant="subtle" onClick={() => setPath([tree.start])}>No, keep diagnosing</Button>
                </>
              )}
            </div>
          </div>
        )}
        {path.length > 1 && !solved && <button type="button" onClick={back} className="mt-3 text-xs text-faint hover:text-text">← back</button>}
      </div>

      {applied.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {applied.map((id) => <Chip key={id} color="var(--color-green)">✓ {(tree.nodes[id] as Fix).title}</Chip>)}
        </div>
      )}

      <Insight color={healthy ? 'var(--color-green)' : 'var(--color-amber)'}>
        {solved
          ? 'Fixed. The order you just followed (cheapest, most likely causes first) is exactly how forum veterans troubleshoot.'
          : applied.length
            ? `Health up to ${Math.round((1 - severity) * 100)}%. Each fix removes one possible cause; real problems often have two at once.`
            : `Answer honestly as if this were your machine. The tree checks the most common, free fixes first.`}
      </Insight>
    </Panel>
  );
}
