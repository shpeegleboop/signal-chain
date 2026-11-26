import { useMemo, useRef, useState } from 'react';
import { engine, useEngineStore } from '@/audio/engine';
import { makeNoiseBuffer } from '@/audio/sources';
import { Panel, Button, Segmented, useRaf } from '@/design-system';
import { Insight, Label, Badge, safeDisconnect } from './lib';

/* ------------------------------------------------------------------ */
/* Model                                                               */
/* ------------------------------------------------------------------ */
type Sig = 'mic' | 'inst' | 'line' | 'speaker' | 'phones' | 'usb' | 'phoneplug';
type InKind = 'mic' | 'inst' | 'line' | 'amp' | 'phones-in' | 'usb' | 'phoneport';
type Sound = 'good' | 'thin' | 'whisper' | 'distort' | 'smoke' | 'hum' | 'feedback' | 'nope' | 'quiet';
type Verdict = 'good' | 'meh' | 'bad' | 'fatal';

interface PortDef { id: string; label: string; dir: 'out' | 'in'; sig?: Sig; kind?: InKind; x: number; y: number }
interface GearDef { id: string; name: string; icon: string; color: string; x: number; y: number; w: number; h: number; ports: PortDef[] }
interface Goal { label: string; any: [string, string][]; pro?: [string, string]; proNote?: string }
interface Scenario { id: string; name: string; brief: string; gear: GearDef[]; goals: Goal[] }

const SIG_COLOR: Record<Sig, string> = {
  mic: '#35e0ff', inst: '#ffb547', line: '#5dff9e', speaker: '#ff4d5e', phones: '#9b6bff', usb: '#f472b6', phoneplug: '#f472b6',
};
const SIG_NAME: Record<Sig, string> = {
  mic: 'mic level', inst: 'instrument level (Hi-Z)', line: 'line level', speaker: 'SPEAKER level', phones: 'headphone level', usb: 'USB (digital)', phoneplug: 'phone connector (digital)',
};

const P = (id: string, label: string, dir: 'out' | 'in', t: Sig | InKind, x: number, y: number): PortDef =>
  dir === 'out' ? { id, label, dir, sig: t as Sig, x, y } : { id, label, dir, kind: t as InKind, x, y };

const G = {
  guitar: (x: number, y: number): GearDef => ({ id: 'guitar', name: 'Electric guitar', icon: '🎸', color: '#ffb547', x, y, w: 150, h: 110, ports: [P('guitar.out', '¼" OUT', 'out', 'inst', 75, 66)] }),
  mic: (x: number, y: number): GearDef => ({ id: 'mic', name: 'Vocal mic (XLR)', icon: '🎤', color: '#35e0ff', x, y, w: 150, h: 110, ports: [P('mic.out', 'XLR OUT', 'out', 'mic', 75, 66)] }),
  amp: (x: number, y: number): GearDef => ({
    id: 'amp', name: 'Guitar amp', icon: '🔊', color: '#fb923c', x, y, w: 200, h: 120,
    ports: [P('amp.in', 'INPUT', 'in', 'amp', 38, 66), P('amp.phones', 'PHONES/LINE', 'out', 'phones', 100, 66), P('amp.spk', 'SPEAKER OUT', 'out', 'speaker', 162, 66)],
  }),
  iface: (x: number, y: number): GearDef => ({
    id: 'iface', name: '2-in USB audio interface', icon: '🎛️', color: '#ff3d8b', x, y, w: 340, h: 190,
    ports: [
      P('iface.in1', 'IN 1 · MIC (XLR)', 'in', 'mic', 50, 62), P('iface.in2', 'IN 2 · INST (Hi-Z)', 'in', 'inst', 160, 62), P('iface.line', 'LINE IN 3', 'in', 'line', 270, 62),
      P('iface.phones', 'PHONES', 'out', 'phones', 45, 134), P('iface.mainL', 'MAIN OUT L', 'out', 'line', 125, 134), P('iface.mainR', 'MAIN OUT R', 'out', 'line', 205, 134), P('iface.usb', 'USB', 'out', 'usb', 290, 134),
    ],
  }),
  pc: (x: number, y: number): GearDef => ({
    id: 'pc', name: 'Laptop + DAW', icon: '💻', color: '#9b6bff', x, y, w: 180, h: 110,
    ports: [P('pc.usb', 'USB PORT', 'in', 'usb', 50, 66), P('pc.jack', '3.5mm JACK', 'out', 'phones', 130, 66)],
  }),
  hp: (x: number, y: number): GearDef => ({ id: 'hp', name: 'Closed headphones', icon: '🎧', color: '#9b6bff', x, y, w: 170, h: 100, ports: [P('hp.in', 'PLUG', 'in', 'phones-in', 85, 60)] }),
  monL: (x: number, y: number): GearDef => ({ id: 'monL', name: 'Powered monitor L', icon: '📢', color: '#5dff9e', x, y, w: 170, h: 110, ports: [P('monL.in', 'LINE IN (TRS/XLR)', 'in', 'line', 85, 66)] }),
  monR: (x: number, y: number): GearDef => ({ id: 'monR', name: 'Powered monitor R', icon: '📢', color: '#5dff9e', x, y, w: 170, h: 110, ports: [P('monR.in', 'LINE IN (TRS/XLR)', 'in', 'line', 85, 66)] }),
  usbmic: (x: number, y: number): GearDef => ({
    id: 'usbmic', name: 'USB/XLR podcast mic', icon: '🎙️', color: '#35e0ff', x, y, w: 220, h: 110,
    ports: [P('usbmic.usb', 'USB', 'out', 'usb', 45, 66), P('usbmic.phones', 'PHONES', 'out', 'phones', 110, 66), P('usbmic.xlr', 'XLR OUT', 'out', 'mic', 175, 66)],
  }),
  irig: (x: number, y: number): GearDef => ({
    id: 'irig', name: 'Phone guitar interface', icon: '🔌', color: '#ffb547', x, y, w: 230, h: 110,
    ports: [P('irig.in', 'GUITAR IN', 'in', 'inst', 45, 66), P('irig.out', 'TO PHONE', 'out', 'phoneplug', 115, 66), P('irig.phones', 'PHONES', 'out', 'phones', 185, 66)],
  }),
  phone: (x: number, y: number): GearDef => ({ id: 'phone', name: 'Phone + BandLab', icon: '📱', color: '#f472b6', x, y, w: 180, h: 110, ports: [P('phone.port', 'USB-C / LIGHTNING', 'in', 'phoneport', 90, 66)] }),
};

const SCENARIOS: Scenario[] = [
  {
    id: 'usb-mic',
    name: 'USB mic only',
    brief: 'Your setup today: a USB podcast mic and a laptop. Record a vocal while hearing yourself with zero latency, and get the amp ready to be mic’d.',
    gear: [G.guitar(20, 20), G.amp(20, 330), G.usbmic(300, 40), G.pc(700, 40), G.hp(700, 360)],
    goals: [
      { label: 'USB mic → computer', any: [['usbmic.usb', 'pc.usb']] },
      { label: 'Headphones connected', any: [['usbmic.phones', 'hp.in'], ['pc.jack', 'hp.in']], pro: ['usbmic.phones', 'hp.in'], proNote: 'Headphones in the mic’s own jack = zero-latency direct monitoring.' },
      { label: 'Guitar → amp (you’ll mic the amp)', any: [['guitar.out', 'amp.in']] },
    ],
  },
  {
    id: 'di-vocal',
    name: 'DI guitar + vocal',
    brief: 'The upgrade: a 2-in interface. Record DI guitar (for amp sims) and a vocal at the same time, monitoring on headphones.',
    gear: [G.guitar(20, 20), G.mic(20, 175), G.amp(20, 340), G.iface(290, 170), G.pc(700, 20), G.hp(700, 400)],
    goals: [
      { label: 'Guitar → Hi-Z instrument input', any: [['guitar.out', 'iface.in2']] },
      { label: 'Vocal mic → XLR mic input', any: [['mic.out', 'iface.in1']] },
      { label: 'Interface → computer (USB)', any: [['iface.usb', 'pc.usb']] },
      { label: 'Headphones on the interface', any: [['iface.phones', 'hp.in']] },
    ],
  },
  {
    id: 'monitors',
    name: 'Monitors + headphones',
    brief: 'Mixing time. Hook up a pair of powered studio monitors and headphones to the interface.',
    gear: [G.monL(20, 40), G.monR(20, 360), G.iface(290, 170), G.pc(700, 20), G.hp(700, 400)],
    goals: [
      { label: 'Interface → computer', any: [['iface.usb', 'pc.usb']] },
      { label: 'Main L → left monitor', any: [['iface.mainL', 'monL.in']] },
      { label: 'Main R → right monitor', any: [['iface.mainR', 'monR.in']] },
      { label: 'Headphones on PHONES', any: [['iface.phones', 'hp.in']] },
    ],
  },
  {
    id: 'phone-di',
    name: 'Phone DI guitar',
    brief: 'No computer yet? A phone guitar interface gets a clean DI into BandLab’s amp sims. Wire it and monitor on headphones.',
    gear: [G.guitar(20, 30), G.amp(20, 340), G.irig(300, 90), G.phone(690, 50), G.hp(690, 380)],
    goals: [
      { label: 'Guitar → phone interface', any: [['guitar.out', 'irig.in']] },
      { label: 'Interface → phone', any: [['irig.out', 'phone.port']] },
      { label: 'Headphones on the interface', any: [['irig.phones', 'hp.in']] },
    ],
  },
];

interface Result { verdict: Verdict; sound: Sound; msg: string }

function judge(o: PortDef, i: PortDef, oGear: GearDef, iGear: GearDef): Result | { invalid: string } {
  const s = o.sig!, k = i.kind!;
  const digitalOut = s === 'usb' || s === 'phoneplug';
  const digitalIn = k === 'usb' || k === 'phoneport';
  if (digitalOut !== digitalIn || (s === 'usb' && k === 'phoneport') || (s === 'phoneplug' && k === 'usb')) {
    return { invalid: digitalOut ? `That's a ${s === 'usb' ? 'USB' : 'phone'} plug: it only goes into a matching ${s === 'usb' ? 'USB port' : 'phone port'}, not an audio jack.` : `That's a digital ${k === 'usb' ? 'USB' : 'phone'} port. Analog cables don't fit (and wouldn't carry audio).` };
  }
  if (digitalOut) return { verdict: 'good', sound: 'good', msg: `${oGear.name} → ${iGear.name}: digital audio over ${s === 'usb' ? 'USB' : 'the phone port'}. The converters live inside ${oGear.name.toLowerCase().includes('mic') ? 'the mic' : 'the interface'}.` };
  if (oGear.id === iGear.id) return { verdict: 'bad', sound: 'feedback', msg: `You plugged ${oGear.name}'s output back into its own input: a feedback loop. EEEEEEEE! (Every engineer does this once.)` };
  if (s === 'speaker') return { verdict: 'fatal', sound: 'smoke', msg: `💨 SMOKE! Speaker outputs carry tens of volts of amplifier power. Nothing except a speaker cabinet should ever be plugged in there. You just cooked the ${i.label} on the ${iGear.name}.` };
  switch (k) {
    case 'mic':
      if (s === 'mic') return { verdict: 'good', sound: 'good', msg: 'Mic level into a mic preamp: the preamp adds the 40–60 dB of gain a mic needs. Perfect.' };
      if (s === 'inst') return { verdict: 'meh', sound: 'thin', msg: 'Guitar into the mic input: it makes sound, but the low impedance loads your pickups. Dull, thin, lifeless. Use the INST/Hi-Z input.' };
      return { verdict: 'bad', sound: 'distort', msg: `${SIG_NAME[s]} into a mic preamp is way too hot: instant distortion even at minimum gain. Use a line input (or a pad).` };
    case 'inst':
      if (s === 'inst') return { verdict: 'good', sound: 'good', msg: 'Guitar into a Hi-Z input (~1 MΩ): your pickups see the load they were designed for. Full, sparkly DI tone.' };
      if (s === 'mic') return { verdict: 'bad', sound: 'whisper', msg: 'Mic into an instrument jack: a faint whisper buried in hiss. No mic preamp gain, no XLR, no phantom power here.' };
      if (s === 'phones') return { verdict: 'meh', sound: 'hum', msg: 'Headphone out into an instrument input works in a pinch, but it’s noisy and the ground loop adds a 50/60 Hz hum. Last resort.' };
      return { verdict: 'meh', sound: 'distort', msg: 'Line level into a Hi-Z input is a bit hot and the impedance is wrong. Use the LINE input instead.' };
    case 'line':
      if (s === 'line') return { verdict: 'good', sound: 'good', msg: 'Line out → line in: matched levels (+4 dBu pro gear). Clean.' };
      if (s === 'inst') return { verdict: 'bad', sound: 'thin', msg: 'Guitar into a LINE input: thin, quiet and brittle. A ~10 kΩ line input drains your pickups (they want ~1 MΩ), the highs and body vanish, and you crank gain into noise.' };
      if (s === 'mic') return { verdict: 'bad', sound: 'whisper', msg: 'Mic into a line input: mic level is ~40–60 dB lower than line. You’d hear a faint ghost under hiss. It needs a preamp.' };
      return { verdict: 'meh', sound: 'hum', msg: 'Headphone output into a line input: it works, but headphone outs are noisier and you get ground-loop hum. Use proper line outs if you have them.' };
    case 'amp':
      if (s === 'inst') return { verdict: 'good', sound: 'good', msg: 'Guitar → amp. Classic. Now a mic in front of the speaker captures it.' };
      if (s === 'mic') return { verdict: 'meh', sound: 'quiet', msg: 'A mic into a guitar amp: quiet, honky, and it’ll feed back. Cool lo-fi trick, not a recording method.' };
      return { verdict: 'bad', sound: 'distort', msg: 'Line/headphone level into a guitar amp input slams it: fizzy, overdriven mess.' };
    case 'phones-in':
      if (s === 'phones') {
        if (oGear.id === 'pc') return { verdict: 'good', sound: 'good', msg: 'Headphones in the laptop jack: it works, but you hear yourself through the computer (with latency). The mic’s own jack is zero-latency.' };
        if (oGear.id === 'amp') return { verdict: 'good', sound: 'good', msg: 'Headphones in the amp: silent practice. But this won’t monitor your recording.' };
        return { verdict: 'good', sound: 'good', msg: 'Headphones on the hardware headphone amp: zero-latency direct monitoring. Chef’s kiss.' };
      }
      if (s === 'line') return { verdict: 'meh', sound: 'quiet', msg: 'Headphones on a line output: quiet and thin. Line outs aren’t designed to drive headphone coils. Use PHONES.' };
      return { verdict: 'bad', sound: 'whisper', msg: 'Headphones straight onto a mic/guitar: you’d hear almost nothing. Those signals are tiny until something amplifies them.' };
    default:
      return { verdict: 'meh', sound: 'nope', msg: 'Hmm, that doesn’t quite work.' };
  }
}

/* ------------------------------------------------------------------ */
/* Sound effects (only if the engine has been started)               */
/* ------------------------------------------------------------------ */
function sfx(kind: Sound) {
  if (!engine.started) return;
  const ctx = engine.ctx;
  const t = ctx.currentTime + 0.01;
  const out = ctx.createGain();
  out.connect(engine.input);
  const nodes: AudioNode[] = [out];
  const pluck = (f: number, at: number, amp: number, type: OscillatorType = 'sawtooth', dur = 0.9, dest: AudioNode = out) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3500, at);
    lp.frequency.exponentialRampToValueAtTime(500, at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(amp, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    o.connect(lp).connect(g).connect(dest);
    o.start(at);
    o.stop(at + dur + 0.05);
    nodes.push(o, lp, g);
  };
  const noise = (amp: number, dur: number, hp = 0, dest: AudioNode = out) => {
    const s = ctx.createBufferSource();
    s.buffer = makeNoiseBuffer(ctx, dur + 0.1, 'white');
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp || 20;
    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f).connect(g).connect(dest);
    s.start(t);
    s.stop(t + dur + 0.05);
    nodes.push(s, f, g);
  };
  let len = 1.4;
  switch (kind) {
    case 'good':
      [196, 246.94, 293.66].forEach((f, i) => pluck(f, t + i * 0.05, 0.08));
      break;
    case 'thin': {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 900;
      hp.connect(out);
      nodes.push(hp);
      [164.81, 196, 246.94].forEach((f, i) => pluck(f, t + i * 0.05, 0.035, 'sawtooth', 0.5, hp));
      break;
    }
    case 'whisper':
      [196, 246.94].forEach((f, i) => pluck(f, t + i * 0.05, 0.006));
      noise(0.03, 1.2, 3000);
      break;
    case 'quiet':
      [196, 246.94].forEach((f, i) => pluck(f, t + i * 0.05, 0.02, 'triangle'));
      break;
    case 'distort': {
      const sh = ctx.createWaveShaper();
      const c = new Float32Array(1024);
      for (let i = 0; i < c.length; i++) { const x = (i / 1023) * 2 - 1; c[i] = Math.max(-0.5, Math.min(0.5, x * 12)); }
      sh.curve = c;
      const g = ctx.createGain();
      g.gain.value = 0.18;
      sh.connect(g).connect(out);
      nodes.push(sh, g);
      [98, 146.83, 196].forEach((f) => pluck(f, t, 0.5, 'sawtooth', 1, sh));
      break;
    }
    case 'smoke':
      noise(0.25, 0.08);
      noise(0.08, 1.2, 1500);
      [0.15, 0.3, 0.42, 0.7].forEach((d) => {
        const s = ctx.createBufferSource();
        s.buffer = makeNoiseBuffer(ctx, 0.05, 'white');
        const g = ctx.createGain();
        g.gain.value = 0.15;
        s.connect(g).connect(out);
        s.start(t + d);
        nodes.push(s, g);
      });
      break;
    case 'hum':
      [60, 120, 180, 300].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime([0.1, 0.05, 0.035, 0.015][i], t + 0.1);
        g.gain.setTargetAtTime(0, t + 1.2, 0.1);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 1.8);
        nodes.push(o, g);
      });
      len = 1.9;
      break;
    case 'feedback': {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(1800, t);
      o.frequency.exponentialRampToValueAtTime(3100, t + 1);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.06, t + 0.8);
      g.gain.setTargetAtTime(0, t + 1, 0.05);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 1.4);
      nodes.push(o, g);
      break;
    }
    case 'nope':
      pluck(110, t, 0.08, 'square', 0.15);
      pluck(82, t + 0.12, 0.08, 'square', 0.2);
      break;
  }
  window.setTimeout(() => safeDisconnect(...nodes), len * 1000 + 600);
}

function successSound() {
  if (!engine.started) return;
  [0, 0.12, 0.24, 0.36].forEach((d, i) => window.setTimeout(() => sfx('good'), (d + i * 0.02) * 1000));
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
interface Cable { id: number; from: string; to: string; result: Result; born: number }
interface Puff { id: number; x: number; y: number; born: number }

export default function Patchbay({ scenario: startId = 'usb-mic', scenarios }: { scenario?: string; scenarios?: string[] }) {
  const list = useMemo(() => (scenarios?.length ? SCENARIOS.filter((s) => scenarios.includes(s.id)) : SCENARIOS), [scenarios]);
  const [sid, setSid] = useState(list.find((s) => s.id === startId)?.id ?? list[0].id);
  const sc = list.find((s) => s.id === sid) ?? list[0];
  const started = useEngineStore((s) => s.started);

  const ports = useMemo(() => {
    const m = new Map<string, { p: PortDef; g: GearDef; ax: number; ay: number }>();
    sc.gear.forEach((g) => g.ports.forEach((p) => m.set(p.id, { p, g, ax: g.x + p.x, ay: g.y + p.y })));
    return m;
  }, [sc]);

  const [cables, setCables] = useState<Cable[]>([]);
  const [drag, setDrag] = useState<{ from: string; x: number; y: number } | null>(null);
  const [log, setLog] = useState<{ id: number; tone: Verdict | 'info'; msg: string }[]>([]);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [checked, setChecked] = useState<null | { ok: boolean; missing: string[]; bad: Cable[] }>(null);
  const [wins, setWins] = useState<Record<string, boolean>>({});
  const idc = useRef(1);
  const svgRef = useRef<SVGSVGElement>(null);
  const [, setTick] = useState(0);

  const now = () => performance.now() / 1000;
  const animating = !!drag || cables.some((c) => now() - c.born < 1.6) || puffs.length > 0;
  useRaf(() => {
    setTick((t) => (t + 1) % 1000000);
    if (puffs.length && puffs.every((p) => now() - p.born > 2.2)) setPuffs([]);
  }, animating);

  const say = (tone: Verdict | 'info', msg: string) => setLog((l) => [{ id: idc.current++, tone, msg }, ...l].slice(0, 4));

  const switchScenario = (id: string) => {
    setSid(id);
    setCables([]);
    setLog([]);
    setChecked(null);
    setPuffs([]);
  };

  const toSvg = (e: React.PointerEvent | PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const r = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: r.x, y: r.y };
  };

  const startDrag = (portId: string, e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    svgRef.current?.setPointerCapture(e.pointerId);
    const existing = cables.find((c) => c.from === portId || c.to === portId);
    const { x, y } = toSvg(e);
    if (existing) {
      // unplug this end and keep dragging from the other end
      const other = existing.from === portId ? existing.to : existing.from;
      setCables((cs) => cs.filter((c) => c.id !== existing.id));
      setDrag({ from: other, x, y });
    } else setDrag({ from: portId, x, y });
    setChecked(null);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const { x, y } = toSvg(e);
    setDrag({ ...drag, x, y });
  };

  const onUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const { x, y } = toSvg(e);
    let target: string | null = null;
    let bd = 30;
    ports.forEach((v, id) => {
      const d = Math.hypot(v.ax - x, v.ay - y);
      if (d < bd && id !== drag.from) { bd = d; target = id; }
    });
    const from = drag.from;
    setDrag(null);
    if (!target) return;
    connect(from, target);
  };

  const connect = (a: string, b: string) => {
    const A = ports.get(a)!, B = ports.get(b)!;
    if (A.p.dir === B.p.dir) {
      sfx('nope');
      say('info', A.p.dir === 'out' ? `Two outputs plugged together (${A.p.label} ↔ ${B.p.label}): both are talking, nobody is listening. Nothing happens. Outputs go to inputs.` : `Two inputs plugged together: both are listening, nobody is talking. Silence.`);
      return;
    }
    const o = A.p.dir === 'out' ? A : B;
    const i = A.p.dir === 'out' ? B : A;
    const r = judge(o.p, i.p, o.g, i.g);
    if ('invalid' in r) {
      sfx('nope');
      say('info', r.invalid);
      return;
    }
    setCables((cs) => [...cs.filter((c) => c.from !== o.p.id && c.to !== i.p.id), { id: idc.current++, from: o.p.id, to: i.p.id, result: r, born: now() }]);
    sfx(r.sound);
    say(r.verdict, r.msg);
    if (r.verdict === 'fatal') setPuffs((p) => [...p, { id: idc.current++, x: i.ax, y: i.ay, born: now() }]);
  };

  const check = () => {
    const has = (f: string, t: string) => cables.some((c) => c.from === f && c.to === t);
    const missing = sc.goals.filter((g) => !g.any.some(([f, t]) => has(f, t))).map((g) => g.label);
    const bad = cables.filter((c) => c.result.verdict === 'bad' || c.result.verdict === 'fatal');
    const ok = !missing.length && !bad.length;
    setChecked({ ok, missing, bad });
    if (ok) {
      successSound();
      setWins((w) => ({ ...w, [sc.id]: true }));
      const pro = sc.goals.filter((g) => g.pro && !has(g.pro[0], g.pro[1]));
      say('good', `✅ Signal is flowing! ${pro.length ? `Pro tip: ${pro.map((g) => g.proNote).join(' ')}` : 'Every link in the chain is right.'}`);
    } else sfx('nope');
  };

  const cablePath = (x1: number, y1: number, x2: number, y2: number, age: number, seed: number) => {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const wob = Math.sin(age * 14 + seed) * 22 * Math.exp(-age * 3.2);
    const sag = 30 + dist * 0.28 + wob;
    const c1x = x1 + (x2 - x1) * 0.25, c2x = x1 + (x2 - x1) * 0.75;
    const c1y = Math.max(y1, y2) * 0.35 + y1 * 0.65 + sag, c2y = Math.max(y1, y2) * 0.35 + y2 * 0.65 + sag;
    return `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
  };

  const plugged = new Set(cables.flatMap((c) => [c.from, c.to]));
  const t = now();
  const last = log[0];
  const toneOf = (v: Verdict | 'info') => (v === 'good' ? 'green' : v === 'meh' ? 'amber' : v === 'info' ? 'cyan' : 'red') as 'green' | 'amber' | 'cyan' | 'red';

  return (
    <Panel
      title="The Patchbay · wire your studio"
      accent="#ffb547"
      right={
        <div className="flex items-center gap-2">
          {!started && <Button size="sm" variant="subtle" onClick={() => engine.start()}>🔊 Sound on</Button>}
          <Badge color="#5dff9e">{Object.keys(wins).length}/{list.length} solved</Badge>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Segmented<string> size="sm" value={sid} onChange={switchScenario} options={list.map((s) => ({ value: s.id, label: <span>{wins[s.id] ? '✓ ' : ''}{s.name}</span> }))} />
      </div>
      <div className="text-sm text-dim mb-3"><span className="text-amber font-semibold">Mission: </span>{sc.brief}</div>
      <div className="rounded-xl border border-line bg-black/60 overflow-hidden" style={{ background: 'radial-gradient(600px 300px at 50% 40%, rgba(255,181,71,.06), transparent 70%), #07080c' }}>
        <svg
          ref={svgRef}
          viewBox="0 0 900 560"
          className="w-full h-auto block select-none touch-none"
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => setDrag(null)}
        >
          <defs>
            <pattern id="pb-grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M30 0H0V30" fill="none" stroke="rgba(255,255,255,0.025)" />
            </pattern>
            <linearGradient id="pb-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#252a39" />
              <stop offset="1" stopColor="#12151e" />
            </linearGradient>
            <filter id="pb-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <rect width="900" height="560" fill="url(#pb-grid)" />

          {/* gear */}
          {sc.gear.map((g) => (
            <g key={g.id}>
              <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={12} fill="url(#pb-metal)" stroke={g.color} strokeOpacity={0.55} strokeWidth={1.5} />
              <rect x={g.x} y={g.y} width={g.w} height={4} rx={2} fill={g.color} opacity={0.8} filter="url(#pb-glow)" />
              <text x={g.x + 12} y={g.y + 27} fontSize={18}>{g.icon}</text>
              <text x={g.x + 38} y={g.y + 25} fill="#ece8e1" fontSize={12.5} fontWeight={600} fontFamily="Space Grotesk, Inter, sans-serif">{g.name}</text>
              {[[6, 6], [g.w - 6, 6], [6, g.h - 6], [g.w - 6, g.h - 6]].map(([sx, sy], k) => (
                <circle key={k} cx={g.x + sx} cy={g.y + sy} r={1.8} fill="#2b3142" />
              ))}
              {g.ports.map((p) => {
                const ax = g.x + p.x, ay = g.y + p.y;
                const isOn = plugged.has(p.id);
                const hot = drag && drag.from !== p.id && Math.hypot(drag.x - ax, drag.y - ay) < 30;
                const ring = isOn ? '#ffb547' : hot ? '#35e0ff' : '#5d6375';
                return (
                  <g key={p.id} onPointerDown={(e) => startDrag(p.id, e)} style={{ cursor: 'grab' }}>
                    <circle cx={ax} cy={ay} r={22} fill="transparent" />
                    <circle cx={ax} cy={ay} r={13} fill="#0a0c12" stroke={ring} strokeWidth={hot ? 3 : 2} filter={hot || isOn ? 'url(#pb-glow)' : undefined} />
                    <circle cx={ax} cy={ay} r={5.5} fill="#000" stroke="#3a4156" />
                    <text x={ax} y={ay - 19} fill={p.dir === 'out' ? '#ffb547' : '#35e0ff'} fontSize={7.5} fontWeight={700} textAnchor="middle" letterSpacing={1}>{p.dir === 'out' ? 'OUT ▼' : 'IN ▲'}</text>
                    <text x={ax} y={ay + 27} fill="#9096a6" fontSize={8.5} fontWeight={600} textAnchor="middle" fontFamily="Inter, sans-serif">{p.label}</text>
                  </g>
                );
              })}
            </g>
          ))}

          {/* cables */}
          {cables.map((c, k) => {
            const A = ports.get(c.from), B = ports.get(c.to);
            if (!A || !B) return null;
            const col = SIG_COLOR[A.p.sig!];
            const d = cablePath(A.ax, A.ay, B.ax, B.ay, t - c.born, k * 1.7);
            const v = c.result.verdict;
            const flowing = checked?.ok;
            return (
              <g key={c.id} onClick={() => { setCables((cs) => cs.filter((x) => x.id !== c.id)); setChecked(null); }} style={{ cursor: 'pointer' }}>
                <path d={d} fill="none" stroke="transparent" strokeWidth={16} />
                <path d={d} fill="none" stroke="#000" strokeOpacity={0.6} strokeWidth={8} strokeLinecap="round" />
                <path
                  d={d}
                  fill="none"
                  stroke={v === 'fatal' ? '#3a3a3a' : col}
                  strokeWidth={v === 'meh' ? 4 : 5}
                  strokeLinecap="round"
                  strokeDasharray={v === 'meh' ? '10 6' : undefined}
                  filter="url(#pb-glow)"
                  opacity={v === 'bad' ? 0.6 : 1}
                />
                {flowing && (
                  <path d={d} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="4 18" strokeLinecap="round" opacity={0.85}>
                    <animate attributeName="stroke-dashoffset" from="44" to="0" dur="0.8s" repeatCount="indefinite" />
                  </path>
                )}
                {(v === 'bad' || v === 'meh') && c.result.sound === 'hum' && (
                  <path d={d} fill="none" stroke="#ff4d5e" strokeWidth={1.5} strokeDasharray="2 5" opacity={0.9}>
                    <animate attributeName="stroke-dashoffset" from="0" to="14" dur="0.12s" repeatCount="indefinite" />
                  </path>
                )}
                <circle cx={A.ax} cy={A.ay} r={7} fill={col} />
                <circle cx={B.ax} cy={B.ay} r={7} fill={v === 'fatal' ? '#3a3a3a' : col} />
                {v !== 'good' && (
                  <text x={(A.ax + B.ax) / 2} y={(A.ay + B.ay) / 2 + 40} fontSize={16} textAnchor="middle">{v === 'fatal' ? '🔥' : c.result.sound === 'hum' ? '〰️' : c.result.sound === 'feedback' ? '😱' : '⚠️'}</text>
                )}
              </g>
            );
          })}

          {/* jack hit-targets above the cables, so a plugged end can be grabbed and moved */}
          {!drag && Array.from(ports.entries()).map(([id, v]) => (
            <circle key={`hit-${id}`} cx={v.ax} cy={v.ay} r={15} fill="transparent" style={{ cursor: 'grab' }} onPointerDown={(e) => startDrag(id, e)} />
          ))}

          {/* cable being dragged */}
          {drag && (() => {
            const A = ports.get(drag.from)!;
            const col = A.p.dir === 'out' ? SIG_COLOR[A.p.sig!] : '#ece8e1';
            const d = cablePath(A.ax, A.ay, drag.x, drag.y, 0.6, 0);
            return (
              <g pointerEvents="none">
                <path d={d} fill="none" stroke="#000" strokeOpacity={0.6} strokeWidth={8} strokeLinecap="round" />
                <path d={d} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" filter="url(#pb-glow)" />
                <circle cx={drag.x} cy={drag.y} r={8} fill={col} stroke="#fff" strokeWidth={1.5} />
              </g>
            );
          })()}

          {/* smoke puffs */}
          {puffs.map((p) => {
            const age = t - p.born;
            return (
              <g key={p.id} pointerEvents="none">
                {[0, 1, 2, 3, 4, 5].map((k) => {
                  const e = Math.max(0, Math.min(1, (age - k * 0.12) / 1.8));
                  if (e <= 0 || e >= 1) return null;
                  const op = e < 0.3 ? (e / 0.3) * 0.75 : 0.75 * (1 - (e - 0.3) / 0.7);
                  return <circle key={k} cx={p.x + (k - 2.5) * 6 + Math.sin(e * 6 + k) * 8} cy={p.y - e * (90 + k * 12)} r={6 + e * (16 + k * 3)} fill="#8a8f9c" opacity={op} />;
                })}
                {age < 0.5 && <circle cx={p.x} cy={p.y} r={8 + (age / 0.5) * 26} fill="#ff8a1f" opacity={0.9 * (1 - age / 0.5)} />}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <Button variant="primary" onClick={check}>Check my wiring</Button>
        <Button variant="subtle" onClick={() => { setCables([]); setChecked(null); setLog([]); }}>Unplug everything</Button>
        <span className="text-xs text-faint">Drag from a jack to a jack. Click a cable to unplug it. Drag a plugged end to move it.</span>
      </div>

      <div className="grid md:grid-cols-2 gap-3 mt-3">
        <div className="rounded-xl border border-line bg-black/40 p-3">
          <Label className="mb-2">Goals</Label>
          <ul className="space-y-1.5 text-sm">
            {sc.goals.map((g) => {
              const done = g.any.some(([f, to]) => cables.some((c) => c.from === f && c.to === to));
              return (
                <li key={g.label} className="flex items-center gap-2">
                  <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] border ${done ? 'bg-green border-green text-ink' : 'border-line-2'}`}>{done ? '✓' : ''}</span>
                  <span className={done ? 'text-text' : 'text-dim'}>{g.label}</span>
                </li>
              );
            })}
          </ul>
          {checked && !checked.ok && (
            <div className="mt-2 text-xs text-red">
              {checked.missing.length > 0 && <div>Still missing: {checked.missing.join(' · ')}</div>}
              {checked.bad.length > 0 && <div>Problem cables: {checked.bad.length} (look for 🔥 / ⚠️ / 😱)</div>}
            </div>
          )}
        </div>
        <div className="rounded-xl border border-line bg-black/40 p-3">
          <Label className="mb-2">Signal levels cheat sheet</Label>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {(['mic', 'inst', 'line', 'speaker', 'phones', 'usb'] as Sig[]).map((s) => (
              <div key={s} className="flex items-center gap-2">
                <span className="w-3 h-1.5 rounded-full" style={{ background: SIG_COLOR[s], boxShadow: `0 0 6px ${SIG_COLOR[s]}` }} />
                <span className="text-dim">{SIG_NAME[s]}</span>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-faint mt-2">Mic ≈ −60 to −40 dBu · Instrument ≈ −20 dBu at ~1 MΩ · Line = +4 dBu (pro) / −10 dBV (consumer) · Speaker = many volts. Never plug speaker level into anything but a speaker.</div>
        </div>
      </div>
      {last ? (
        <Insight tone={toneOf(last.tone)}>{last.msg}</Insight>
      ) : (
        <Insight>Every recording is a chain: source → transducer → preamp → converter → computer → converter → headphones/speakers → ears. Wire it up, then hit "Check my wiring". Go ahead and try the wrong jacks too: it’s free here.</Insight>
      )}
      {log.length > 1 && (
        <div className="mt-2 space-y-1">
          {log.slice(1).map((l) => (
            <div key={l.id} className="text-xs text-faint pl-4 border-l border-line">{l.msg}</div>
          ))}
        </div>
      )}
    </Panel>
  );
}
