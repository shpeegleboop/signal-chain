import { useMemo, useState } from 'react';
import { Panel, Button } from '@/design-system';
import { Insight, Label, Chip } from './lib';

type Budget = 'tight' | 'mid' | 'comfy' | 'pro';
type Port = 'desk' | 'some' | 'mobile';
type Os = 'any' | 'win' | 'mac' | 'ipad';
type Noise = 'same' | 'separate';
type Plan = 'gtrvox' | 'beats' | 'orch' | 'ampsim' | 'podcast';
type Phone = 'iphone' | 'android';

interface Answers { budget: Budget; port: Port; os: Os; noise: Noise; plans: Plan[]; phone: Phone }

const Q: {
  key: keyof Answers;
  title: string;
  multi?: boolean;
  options: { value: string; label: string; sub?: string }[];
}[] = [
  { key: 'budget', title: 'What can you spend on the computer itself?', options: [
    { value: 'tight', label: 'Under $650', sub: 'Refurb, used or base model' },
    { value: 'mid', label: '$650 – $1,000', sub: 'The sweet spot' },
    { value: 'comfy', label: '$1,000 – $1,600', sub: 'Room for RAM & storage' },
    { value: 'pro', label: '$1,600+', sub: 'Future-proof' },
  ] },
  { key: 'port', title: 'Where will you make music?', options: [
    { value: 'desk', label: 'One desk, always', sub: 'Desktop / mini PC territory' },
    { value: 'some', label: 'Mostly desk, sometimes the couch', sub: '' },
    { value: 'mobile', label: 'Everywhere: gigs, school, trips', sub: 'Laptop for sure' },
  ] },
  { key: 'os', title: 'Any operating-system preference?', options: [
    { value: 'any', label: 'No idea / no preference' },
    { value: 'win', label: 'Windows', sub: 'Already know it, or gaming too' },
    { value: 'mac', label: 'Mac', sub: 'Already in the Apple world' },
    { value: 'ipad', label: 'Could an iPad do it?', sub: 'Curious about tablet studios' },
  ] },
  { key: 'noise', title: 'Will you record in the same room as the computer?', options: [
    { value: 'same', label: 'Yes, same room', sub: 'Fan noise will reach the mic' },
    { value: 'separate', label: 'No / mostly DI and headphones', sub: '' },
  ] },
  { key: 'plans', title: 'What are you going to make? (pick all)', multi: true, options: [
    { value: 'gtrvox', label: '🎸 Guitar + vocals songs' },
    { value: 'ampsim', label: '🔥 Amp sims / Neural Amp Modeler' },
    { value: 'beats', label: '🥁 Beats, loops, electronic' },
    { value: 'orch', label: '🎻 Orchestral / big sample libraries' },
    { value: 'podcast', label: '🎙️ Podcast / streaming too' },
  ] },
  { key: 'phone', title: 'Which phone do you have right now?', options: [
    { value: 'iphone', label: 'iPhone' },
    { value: 'android', label: 'Android' },
  ] },
];

function recommend(a: Answers) {
  const heavy = a.plans.includes('orch');
  const ampsim = a.plans.includes('ampsim');
  const beats = a.plans.includes('beats');
  // OS scoring
  let mac = 0, win = 0;
  const why: { os: 'mac' | 'win'; text: string }[] = [];
  if (a.os === 'mac') { mac += 4; why.push({ os: 'mac', text: 'You prefer it: half the battle is enjoying the machine.' }); }
  if (a.os === 'win') { win += 4; why.push({ os: 'win', text: 'You prefer it and know it already.' }); }
  if (a.noise === 'same') { mac += 2; why.push({ os: 'mac', text: 'Apple Silicon Macs are near-silent under typical music loads (the MacBook Air has no fan at all).' }); }
  if (a.budget === 'tight') { win += 2; why.push({ os: 'win', text: 'On a tight budget, a refurbished Windows business desktop gets you more cores, RAM and SSD per dollar.' }); }
  if (a.port === 'desk' && a.budget !== 'tight') { win += 1; why.push({ os: 'win', text: 'Desktops are upgradeable: add RAM and drives later instead of paying up front.' }); }
  if (heavy) { win += 1; mac += 1; why.push({ os: 'win', text: 'Big libraries want 32 GB+ RAM and lots of SSD: cheap to add on a Windows desktop, expensive at purchase on a Mac.' }); }
  if (a.phone === 'iphone') { mac += 2; why.push({ os: 'mac', text: 'Your iPhone GarageBand projects open straight in GarageBand / Logic on a Mac, and AirDrop moves WAVs instantly.' }); }
  if (a.os === 'any') { mac += 1; why.push({ os: 'mac', text: 'Core Audio means no driver headaches: plug in an interface and it just works.' }); win += 1; why.push({ os: 'win', text: 'Every major DAW except Logic runs on Windows, and the widest plugin choice.' }); }
  if (beats) { win += 1; why.push({ os: 'win', text: 'FL Studio (the beatmaker favorite) started on Windows; it now runs on Mac too, but Windows is its home turf.' }); }
  const os: 'mac' | 'win' | 'ipad' = a.os === 'ipad' && !heavy ? 'ipad' : mac > win ? 'mac' : 'win';

  const form = a.port === 'mobile' ? 'Laptop' : a.port === 'some' ? (a.budget === 'tight' ? 'Laptop (or a mini PC + cheap tablet for couch writing)' : 'Laptop, or a small desktop + your phone for couch ideas') : os === 'mac' ? 'Mac mini (desktop)' : 'Desktop or mini PC';

  const ram = heavy ? '32 GB RAM (64 GB if you go deep into orchestral)' : '16 GB RAM minimum (never 8 GB)';
  const ssd = heavy ? '1 TB internal SSD + a fast external SSD for libraries' : a.budget === 'tight' ? '512 GB SSD minimum (NVMe ideal) + external SSD later' : '1 TB SSD (512 GB works with an external drive)';
  const specs = [
    { k: 'CPU', v: 'Modern 6–8+ core with strong single-core speed (real-time audio leans on one fast core per signal chain)' + (ampsim ? '. Amp sims and NAM are CPU-hungry at low buffers.' : '.') },
    { k: 'RAM', v: ram },
    { k: 'Storage', v: ssd + '. No spinning hard drives or eMMC as the system drive.' },
    { k: 'Ports', v: 'At least 2 USB ports (USB-C + USB-A, or plan a quality powered hub). Interface goes direct, not through a cheap hub.' },
    { k: 'Cooling', v: a.noise === 'same' ? 'Quiet or fanless matters for you: fan noise ends up in the mic.' : 'Decent cooling; thermal throttling causes dropouts on cheap thin laptops.' },
    { k: 'GPU', v: 'Not needed. Integrated graphics are fine for music.' },
  ];

  const machines: string[] = [];
  if (os === 'mac') {
    if (a.port === 'desk' || a.port === 'some') machines.push('Base Apple Silicon Mac mini (16 GB) is the value king for music');
    if (a.port !== 'desk') machines.push('MacBook Air with 16 GB (fanless = silent)');
    if (heavy || a.budget === 'pro') machines.push('Configure 32 GB RAM at purchase: it cannot be upgraded later');
    machines.push('Apple Certified Refurbished saves ~15% with a full warranty');
  } else if (os === 'win') {
    if (a.port === 'desk') machines.push(a.budget === 'tight' ? 'Refurbished business desktop / mini PC (Dell OptiPlex, Lenovo ThinkCentre, HP EliteDesk) with a recent 6+ core CPU, 16 GB, SSD' : 'A quiet custom or prebuilt desktop: good air cooler, big slow fans, no RGB gaming whine');
    if (a.port !== 'desk') machines.push('A laptop with 16 GB+ RAM and a 6+ core CPU; search "<model> DPC latency" on forums before buying');
    machines.push('Avoid bottom-tier laptops with 8 GB soldered RAM and eMMC storage');
  } else {
    machines.push('An iPad with an M-series chip (or recent A-series) and at least 128 GB storage');
    machines.push('A USB-C class-compliant interface or your USB mic plugs straight in');
  }

  const daws: { name: string; why: string }[] = [];
  if (os === 'mac') {
    daws.push({ name: 'GarageBand', why: 'Free, and grows straight into Logic Pro' });
    daws.push({ name: 'Logic Pro ($199 once)', why: 'Insane value: amp sims, drummers, comping, all included' });
  }
  if (os === 'ipad') {
    daws.push({ name: 'GarageBand for iPad', why: 'Free, amp sims, multitrack' });
    daws.push({ name: 'Logic Pro for iPad', why: 'Subscription, a real mixing environment on a tablet' });
    daws.push({ name: 'Cubasis', why: 'Mature mobile DAW with AUv3 plugin support' });
  }
  if (os !== 'ipad') daws.push({ name: 'REAPER ($60 personal license)', why: 'Light on CPU, endlessly customizable, great on modest PCs' });
  if (beats) daws.push({ name: 'FL Studio or Ableton Live', why: 'Pattern/clip workflows built for beats and loops' });
  if (heavy && os !== 'ipad') daws.push({ name: 'Cubase', why: 'Expression maps and the deepest MIDI editor for orchestral work' });
  if (a.plans.includes('gtrvox') && os === 'win') daws.push({ name: 'Fender Studio Pro', why: 'Fast drag-and-drop songwriting workflow, guitar-friendly' });
  daws.push({ name: 'BandLab', why: 'Free, in the browser and on your phone: start TODAY' });

  const phone = a.phone === 'iphone'
    ? ['GarageBand for iOS: multitrack, amp sims, drummer', 'BandLab app: free multitrack + cloud sync to the web studio', 'Voice Memos with Lossless on (Settings > Apps > Voice Memos > Audio Quality)', 'Later: an iRig-style interface for DI guitar into amp-sim apps']
    : ['BandLab app: free multitrack + cloud sync (your bridge DAW)', 'Audio Evolution Mobile or n-Track Studio for deeper multitrack', 'A recorder app set to WAV (e.g. ASR or RecForge II), auto-gain off', 'Later: a USB-C guitar interface (iRig-style) for DI guitar'];

  return { os, why: why.filter((w) => w.os === (os === 'ipad' ? 'mac' : os)), form, specs, machines, daws: daws.slice(0, 5), phone, heavy };
}

const OS_META = {
  mac: { name: 'Mac', color: '#e8e8ef', icon: '' },
  win: { name: 'Windows PC', color: '#35e0ff', icon: '⊞' },
  ipad: { name: 'iPad (as a starter studio)', color: '#9b6bff', icon: '▭' },
};

export default function PcPicker() {
  const [i, setI] = useState(0);
  const [a, setA] = useState<Partial<Answers>>({ plans: [] });
  const done = i >= Q.length;
  const res = useMemo(() => (done ? recommend(a as Answers) : null), [done, a]);
  const q = Q[Math.min(i, Q.length - 1)];

  const choose = (v: string) => {
    if (q.multi) {
      const cur = (a.plans ?? []) as string[];
      setA({ ...a, plans: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]) as Plan[] });
    } else {
      setA({ ...a, [q.key]: v });
      setTimeout(() => setI((x) => x + 1), 180);
    }
  };

  return (
    <Panel title="PC picker" accent="var(--color-green)" right={<Chip color="var(--color-green)">{done ? 'results' : `${i + 1} / ${Q.length}`}</Chip>}>
      <div className="h-1.5 rounded-full bg-panel-3 overflow-hidden mb-4">
        <div className="h-full bg-green transition-all duration-300" style={{ width: `${(Math.min(i, Q.length) / Q.length) * 100}%`, boxShadow: '0 0 10px #5dff9e' }} />
      </div>

      {!done && (
        <div className="rise-in" key={i}>
          <div className="font-display text-xl font-semibold mb-3">{q.title}</div>
          <div className="grid sm:grid-cols-2 gap-2">
            {q.options.map((o) => {
              const on = q.multi ? (a.plans ?? []).includes(o.value as Plan) : a[q.key] === o.value;
              return (
                <button key={o.value} type="button" onClick={() => choose(o.value)}
                  className={`text-left rounded-xl border px-4 py-3 transition-all ${on ? 'border-green bg-green/10 shadow-[0_0_16px_rgba(93,255,158,.2)]' : 'border-line-2 bg-panel-2/50 hover:border-green/60'}`}>
                  <div className="font-semibold text-sm">{o.label}</div>
                  {o.sub && <div className="text-xs text-dim mt-0.5">{o.sub}</div>}
                </button>
              );
            })}
          </div>
          <div className="flex justify-between mt-4">
            <Button size="sm" variant="subtle" disabled={i === 0} onClick={() => setI(i - 1)}>← Back</Button>
            {q.multi && <Button size="sm" variant="primary" disabled={!(a.plans ?? []).length} onClick={() => setI(i + 1)}>Next →</Button>}
          </div>
        </div>
      )}

      {res && (
        <div className="rise-in space-y-4">
          <div className="rounded-2xl border p-5 relative overflow-hidden" style={{ borderColor: OS_META[res.os].color + '66', background: `linear-gradient(135deg, ${OS_META[res.os].color}14, transparent 60%)` }}>
            <Label>Recommended platform</Label>
            <div className="font-display text-3xl font-bold mt-1" style={{ color: OS_META[res.os].color, textShadow: `0 0 18px ${OS_META[res.os].color}66` }}>{OS_META[res.os].name}</div>
            <div className="text-sm text-dim mt-1">Form factor: <span className="text-text">{res.form}</span></div>
            <ul className="mt-3 space-y-1 text-sm">
              {res.why.map((w, k) => <li key={k} className="flex gap-2"><span className="text-green">+</span><span>{w.text}</span></li>)}
              {res.os === 'ipad' && <li className="flex gap-2"><span className="text-amber">!</span><span>An iPad is a great first studio, but plugin choice is narrower and file management is clunkier. Many people add a computer later.</span></li>}
            </ul>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-line bg-black/50 p-4">
              <Label className="mb-2">Spec checklist</Label>
              <ul className="space-y-2 text-sm">
                {res.specs.map((s) => (
                  <li key={s.k} className="flex gap-2"><span className="font-mono text-green text-xs w-16 shrink-0 mt-0.5">{s.k}</span><span className="text-text/85">{s.v}</span></li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <div className="rounded-xl border border-line bg-black/50 p-4">
                <Label className="mb-2">Shopping notes</Label>
                <ul className="space-y-1.5 text-sm text-text/85">{res.machines.map((m) => <li key={m}>• {m}</li>)}</ul>
              </div>
              <div className="rounded-xl border border-line bg-black/50 p-4">
                <Label className="mb-2">DAW shortlist</Label>
                <ul className="space-y-1.5 text-sm">{res.daws.map((d) => <li key={d.name}><span className="text-pink font-semibold">{d.name}</span> <span className="text-dim">· {d.why}</span></li>)}</ul>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber/40 bg-amber/5 p-4">
            <Label className="mb-2">📱 What you can do on your phone until then</Label>
            <ul className="space-y-1.5 text-sm text-text/90">{res.phone.map((p) => <li key={p}>• {p}</li>)}</ul>
          </div>

          <div className="rounded-xl border border-red/40 bg-red/5 p-4 text-sm">
            <Label className="mb-1">Avoid</Label>
            8 GB RAM · HDD or eMMC system drives · thin bargain laptops that throttle · buying a gaming GPU "for music" · machines with a known DPC-latency reputation (search the model + "LatencyMon").
          </div>

          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setI(0); setA({ plans: [] }); }}>Retake quiz</Button>
          </div>
        </div>
      )}

      <Insight color="var(--color-green)">
        {res
          ? res.heavy
            ? 'Orchestral libraries are the one plan that truly changes the shopping list: RAM and SSD space first, CPU second.'
            : 'For guitar + vocals, almost any modern machine with 16 GB and an SSD is plenty. Spend the difference on an interface and headphones.'
          : 'Six quick questions. There is no wrong answer, just trade-offs: money, noise, portability and the software you want.'}
      </Insight>
    </Panel>
  );
}
