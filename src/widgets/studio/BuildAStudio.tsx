import { useMemo, useState } from 'react';
import { Panel, Segmented, Slider, Button } from '@/design-system';
import { Insight, Label, Chip } from './lib';

type SlotId = 'interface' | 'mic' | 'mic2' | 'phones' | 'kit' | 'booster' | 'monitors' | 'treatment';

interface Item {
  id: string;
  name: string;
  price: number;
  note: string;
  /** feature flags used by the rules */
  f?: {
    gain?: number; // max preamp gain dB
    micIns?: number;
    hiz?: boolean;
    usb?: boolean; // USB-capable mic
    xlr?: boolean; // XLR-capable mic
    condenser?: boolean;
    dynamic?: boolean;
    gainHungry?: boolean;
    closed?: boolean;
    open?: boolean;
    earbuds?: boolean;
    real?: boolean; // real absorption
    foam?: boolean;
    phone?: boolean;
  };
}

const SLOTS: { id: SlotId; name: string; icon: string; items: Item[] }[] = [
  { id: 'interface', name: 'Audio interface', icon: '🎛️', items: [
    { id: 'none', name: 'None yet', price: 0, note: 'USB mic or phone records on its own.' },
    { id: 'solo', name: 'Scarlett Solo (4th gen)', price: 139, note: '1 mic + 1 Hi-Z guitar in. Up to 69 dB gain.', f: { gain: 69, micIns: 1, hiz: true } },
    { id: 'evo4', name: 'Audient EVO 4', price: 129, note: '2 ins (1 Hi-Z), smart-gain, up to 58 dB.', f: { gain: 58, micIns: 2, hiz: true } },
    { id: '2i2', name: 'Scarlett 2i2 (4th gen)', price: 199, note: '2 combo ins, both Hi-Z capable, up to 69 dB.', f: { gain: 69, micIns: 2, hiz: true } },
    { id: 'm2', name: 'MOTU M2', price: 199, note: '2 combo ins, great meters & converters, 60 dB.', f: { gain: 60, micIns: 2, hiz: true } },
    { id: 'ssl2', name: 'SSL 2 (MkII)', price: 229, note: '2 combo ins, "4K" color switch, ~62 dB.', f: { gain: 62, micIns: 2, hiz: true } },
  ] },
  { id: 'mic', name: 'Main mic', icon: '🎤', items: [
    { id: 'phone', name: 'Phone built-in mic', price: 0, note: 'Free and surprisingly decent. Auto-processing is the enemy.', f: { phone: true } },
    { id: 'q2u', name: 'Samson Q2U', price: 70, note: 'USB + XLR dynamic. Headphone jack. Carries over later.', f: { usb: true, xlr: true, dynamic: true } },
    { id: 'atr', name: 'Audio-Technica ATR2100x', price: 99, note: 'USB-C + XLR dynamic. Headphone jack.', f: { usb: true, xlr: true, dynamic: true } },
    { id: 'mv7', name: 'Shure MV7+', price: 279, note: 'USB-C + XLR dynamic with onboard DSP (turn it off for music).', f: { usb: true, xlr: true, dynamic: true } },
    { id: 'sm57', name: 'Shure SM57', price: 109, note: 'The amp & snare legend. XLR only.', f: { xlr: true, dynamic: true } },
    { id: 'sm58', name: 'Shure SM58', price: 109, note: 'Live vocal legend. XLR only.', f: { xlr: true, dynamic: true } },
    { id: 'at2020', name: 'Audio-Technica AT2020', price: 99, note: 'Budget LDC-style condenser. Needs 48V and a quiet room.', f: { xlr: true, condenser: true } },
    { id: 'nt1', name: 'Rode NT1 (5th gen)', price: 269, note: 'Very quiet condenser, XLR + USB-C (32-bit float).', f: { xlr: true, usb: true, condenser: true } },
    { id: 'sm7b', name: 'Shure SM7B', price: 399, note: 'Broadcast/vocal dynamic. Needs ~60 dB+ of clean gain.', f: { xlr: true, dynamic: true, gainHungry: true } },
  ] },
  { id: 'mic2', name: 'Second mic', icon: '🎙️', items: [
    { id: 'none', name: 'None', price: 0, note: 'One mic does a lot. Really.' },
    { id: 'sm57', name: 'Shure SM57', price: 109, note: 'Close-mic your amp while the main mic does vocals.', f: { xlr: true, dynamic: true } },
    { id: 'q2u', name: 'Samson Q2U', price: 70, note: 'A second USB/XLR dynamic.', f: { usb: true, xlr: true, dynamic: true } },
    { id: 'at2020', name: 'Audio-Technica AT2020', price: 99, note: 'Condenser for acoustic guitar.', f: { xlr: true, condenser: true } },
  ] },
  { id: 'phones', name: 'Headphones', icon: '🎧', items: [
    { id: 'buds', name: 'Earbuds you own', price: 0, note: 'Fine for checks. Leak click into sensitive mics.', f: { earbuds: true } },
    { id: '7506', name: 'Sony MDR-7506', price: 99, note: 'Closed-back tracking classic since 1991.', f: { closed: true } },
    { id: 'm40x', name: 'ATH-M40x', price: 99, note: 'Closed-back, flatter than the M50x.', f: { closed: true } },
    { id: 'dt770', name: 'Beyerdynamic DT 770 Pro (80 Ω)', price: 159, note: 'Closed, very comfy, low bleed.', f: { closed: true } },
    { id: 'hd600', name: 'Sennheiser HD 600', price: 349, note: 'Open-back mixing reference. Leaks a lot.', f: { open: true } },
  ] },
  { id: 'kit', name: 'Cables & stand', icon: '🔌', items: [
    { id: 'none', name: 'Nothing', price: 0, note: 'Holding the phone? Handling noise.' },
    { id: 'tripod', name: 'Phone tripod + clamp', price: 20, note: 'The cheapest upgrade in recording.' },
    { id: 'basic', name: 'Boom stand + XLR + pop filter + guitar cable', price: 70, note: 'The boring stuff that makes it work.' },
  ] },
  { id: 'booster', name: 'Inline booster', icon: '⚡', items: [
    { id: 'none', name: 'None', price: 0, note: '' },
    { id: 'fethead', name: 'Triton FetHead', price: 89, note: '+27 dB clean gain for dynamics/ribbons (uses 48V).', f: { gain: 27 } },
    { id: 'cloud', name: 'Cloudlifter CL-1', price: 149, note: '+25 dB clean gain (uses 48V).', f: { gain: 25 } },
  ] },
  { id: 'monitors', name: 'Monitors', icon: '🔊', items: [
    { id: 'none', name: 'None (headphones only)', price: 0, note: 'Totally valid to start.' },
    { id: 'eris', name: 'PreSonus Eris 3.5 (pair)', price: 100, note: 'Tiny desktop speakers. Little real bass.' },
    { id: 'jbl', name: 'JBL 305P MkII (pair)', price: 300, note: 'Big sweet spot for the money.' },
    { id: 'hs5', name: 'Yamaha HS5 (pair)', price: 400, note: 'Honest, mid-forward. NS-10 lineage.' },
    { id: 'lp6', name: 'Kali LP-6 V2 (pair)', price: 400, note: 'Forum value favorite, good low end.' },
  ] },
  { id: 'treatment', name: 'Treatment', icon: '🧱', items: [
    { id: 'none', name: 'Nothing', price: 0, note: 'Bare walls = boxy recordings.' },
    { id: 'duvet', name: 'Duvets / closet booth', price: 0, note: 'Free and genuinely effective for recording.', f: { real: true } },
    { id: 'foam', name: '24 foam squares', price: 50, note: 'Looks pro. Mostly kills highs above ~1 kHz.', f: { foam: true } },
    { id: 'rw', name: '4 DIY mineral-wool panels', price: 150, note: '10 cm rockwool: real broadband absorption.', f: { real: true } },
  ] },
];

const PRESETS: Record<string, { budget: number; pick: Record<SlotId, string> }> = {
  Zero: { budget: 100, pick: { interface: 'none', mic: 'phone', mic2: 'none', phones: 'buds', kit: 'tripod', booster: 'none', monitors: 'none', treatment: 'duvet' } },
  'USB mic': { budget: 200, pick: { interface: 'none', mic: 'q2u', mic2: 'none', phones: '7506', kit: 'basic', booster: 'none', monitors: 'none', treatment: 'duvet' } },
  Starter: { budget: 550, pick: { interface: '2i2', mic: 'atr', mic2: 'sm57', phones: 'm40x', kit: 'basic', booster: 'none', monitors: 'none', treatment: 'duvet' } },
  Mid: { budget: 1500, pick: { interface: 'ssl2', mic: 'sm7b', mic2: 'at2020', phones: 'dt770', kit: 'basic', booster: 'fethead', monitors: 'lp6', treatment: 'rw' } },
};

const LEVEL_UP = [
  { id: 'phone', name: 'Phone + free app', test: () => true },
  { id: 'usbmic', name: 'USB/XLR mic', test: (p: Picks) => !!get('mic', p.mic).f?.usb },
  { id: 'pc', name: 'Computer + DAW', test: () => false },
  { id: 'iface', name: '2-in interface', test: (p: Picks) => (get('interface', p.interface).f?.micIns ?? 0) >= 1 },
  { id: 'sm57', name: 'SM57 for the amp', test: (p: Picks) => p.mic === 'sm57' || p.mic2 === 'sm57' },
  { id: 'closed', name: 'Closed headphones', test: (p: Picks) => !!get('phones', p.phones).f?.closed },
  { id: 'treat', name: 'Basic treatment', test: (p: Picks) => !!get('treatment', p.treatment).f?.real },
  { id: 'mons', name: 'Monitors', test: (p: Picks) => p.monitors !== 'none' && p.monitors !== 'eris' },
];

type Picks = Record<SlotId, string>;
const get = (slot: SlotId, id: string) => SLOTS.find((s) => s.id === slot)!.items.find((i) => i.id === id)!;

interface Warn { level: 'bad' | 'warn' | 'good'; text: string }

function evaluate(p: Picks, budget: number) {
  const iface = get('interface', p.interface);
  const mic = get('mic', p.mic);
  const mic2 = get('mic2', p.mic2);
  const ph = get('phones', p.phones);
  const boost = get('booster', p.booster);
  const treat = get('treatment', p.treatment);
  const total = SLOTS.reduce((a, s) => a + get(s.id, p[s.id]).price, 0);
  const hasIface = p.interface !== 'none';
  const w: Warn[] = [];

  if (total > budget) w.push({ level: 'bad', text: `Over budget by $${total - budget}. Something has to go (monitors and the second mic are the usual suspects).` });
  const micUsable = mic.f?.phone || (mic.f?.usb && !hasIface) || (mic.f?.xlr && hasIface);
  if (!micUsable) w.push({ level: 'bad', text: `${mic.name} is XLR-only: it needs an audio interface (or a mixer) to reach a computer.` });
  if (p.mic2 !== 'none') {
    if (!hasIface && !(mic2.f?.usb && mic.f?.usb)) w.push({ level: 'bad', text: `${mic2.name} can't connect without an interface.` });
    else if (!hasIface) w.push({ level: 'warn', text: 'Two USB mics: most DAWs can only use ONE USB audio device at a time (Mac aggregate devices are a fiddly exception). Plan on one at a time.' });
    else if ((iface.f?.micIns ?? 0) < 2) w.push({ level: 'bad', text: `${iface.name} has one mic input: you can't record both mics at once.` });
  }
  const preGain = (iface.f?.gain ?? 0) + (boost.f?.gain ?? 0);
  if ((mic.f?.gainHungry || mic2.f?.gainHungry) && hasIface) {
    if (preGain < 65) w.push({ level: 'bad', text: `SM7B on ~${iface.f?.gain} dB of gain: expect a quiet, hissy vocal. Add a FetHead/Cloudlifter or pick a 65 dB+ preamp.` });
    else if (p.booster === 'none') w.push({ level: 'warn', text: `SM7B on ${iface.f?.gain} dB: workable if you sing close. A booster buys clean headroom.` });
    else w.push({ level: 'good', text: `SM7B + booster = ${preGain} dB available. Plenty.` });
  }
  if (p.booster !== 'none' && !(mic.f?.dynamic && hasIface)) w.push({ level: 'warn', text: 'Inline boosters only help passive dynamic/ribbon mics on an interface. Wasted money here.' });
  if ((mic.f?.condenser || mic2.f?.condenser) && !treat.f?.real) w.push({ level: 'warn', text: 'Condenser + untreated room = the room on every take. Hang duvets behind you or choose a dynamic.' });
  if (ph.f?.open) w.push({ level: 'warn', text: 'Open-back cans leak the click and backing track into the mic. Great for mixing, bad for tracking vocals.' });
  if (ph.f?.earbuds) w.push({ level: 'warn', text: 'Earbuds are OK for a start, but a closed-back pair is the single biggest comfort upgrade for tracking.' });
  if (treat.f?.foam) w.push({ level: 'warn', text: 'Thin foam absorbs highs and does almost nothing below ~500 Hz. The bass problems stay.' });
  if (p.monitors !== 'none' && !hasIface) w.push({ level: 'warn', text: 'Monitors without an interface: you will be running them from a headphone jack. It works, but noisy and unbalanced.' });
  if (p.monitors !== 'none' && !treat.f?.real) w.push({ level: 'warn', text: 'Forum wisdom: treat the room before buying monitors. Untreated, they lie about the bass.' });
  if (p.kit === 'none') w.push({ level: 'warn', text: 'No stand or cables. Handheld mics/phones add handling noise; XLR mics need an XLR cable.' });
  if (hasIface && iface.f?.hiz) w.push({ level: 'good', text: 'Hi-Z input: you can record DI electric guitar and use amp sims / Neural Amp Modeler.' });
  if (mic.f?.usb && mic.f?.xlr) w.push({ level: 'good', text: `${mic.name} is a USB/XLR hybrid: it moves to your interface later. Nothing wasted.` });
  if (mic.f?.dynamic && !treat.f?.real) w.push({ level: 'good', text: 'Dynamic mic in an untreated room: smart. Low room pickup when you work it close.' });

  // readiness
  let vocals = 0;
  if (micUsable) vocals = mic.f?.phone ? 12 : mic.f?.dynamic || mic.f?.condenser ? 25 : 0;
  let guitar = 0;
  if (hasIface && iface.f?.hiz) guitar += 15;
  else if (mic.f?.dynamic && micUsable) guitar += 6; // mic the amp
  else if (mic.f?.phone) guitar += 4;
  if ((mic.f?.condenser || mic2.f?.condenser || p.mic2 === 'sm57' || p.mic === 'sm57') && hasIface) guitar += 10;
  else if (micUsable) guitar += 5;
  if (hasIface && (iface.f?.micIns ?? 0) >= 2) guitar += 0; // already counted via Hi-Z
  const monitor = ph.f?.closed ? 20 : ph.f?.open ? 12 : 8;
  const room = treat.f?.real ? (p.treatment === 'rw' ? 15 : 12) : treat.f?.foam ? 5 : mic.f?.dynamic ? 6 : 2;
  const kit = p.kit === 'basic' ? 5 : p.kit === 'tripod' ? (mic.f?.phone ? 5 : 2) : 0;
  const money = total <= budget ? 10 : 0;
  const penalty = w.filter((x) => x.level === 'bad').length * 8;
  const score = Math.max(0, Math.min(100, vocals + Math.min(25, guitar) + monitor + room + kit + money - penalty));
  return { total, warns: w, score, parts: { vocals, guitar: Math.min(25, guitar), monitor, room, kit, money } };
}

export default function BuildAStudio({ budget: initialBudget = 400 }: { budget?: number }) {
  const [budget, setBudget] = useState(initialBudget);
  const [picks, setPicks] = useState<Picks>({ interface: 'none', mic: 'phone', mic2: 'none', phones: 'buds', kit: 'none', booster: 'none', monitors: 'none', treatment: 'none' });
  const [preset, setPreset] = useState<string>('custom');
  const ev = useMemo(() => evaluate(picks, budget), [picks, budget]);
  const pickedLevelUps = LEVEL_UP.map((l) => ({ ...l, done: l.test(picks) }));
  const next = pickedLevelUps.find((l) => !l.done && l.id !== 'pc');
  const scoreColor = ev.score >= 80 ? '#5dff9e' : ev.score >= 55 ? '#ffb547' : '#ff4d5e';
  const pct = Math.min(1, ev.total / Math.max(1, budget));
  const R = 38, C = 2 * Math.PI * R;

  return (
    <Panel title="Build-a-Studio simulator" accent="var(--color-amber-deep)" right={<Chip color={scoreColor}>readiness {ev.score}</Chip>}>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Label>Presets</Label>
        <Segmented size="sm" value={preset} onChange={(v) => {
          setPreset(v);
          if (PRESETS[v]) { setBudget(PRESETS[v].budget); setPicks(PRESETS[v].pick); }
        }} options={[...Object.keys(PRESETS).map((k) => ({ value: k, label: k })), { value: 'custom', label: 'Custom' }]} />
      </div>
      <Slider label="Budget" min={0} max={2500} step={25} value={budget} onChange={(v) => { setBudget(v); setPreset('custom'); }} format={(v) => `$${v}`} />

      <div className="mt-4 grid md:grid-cols-[1fr_250px] gap-4">
        <div className="space-y-3 min-w-0">
          {SLOTS.map((s) => (
            <div key={s.id} className="rounded-xl border border-line bg-panel-2/40 p-3">
              <div className="flex items-center gap-2 mb-2">
                <span>{s.icon}</span>
                <Label>{s.name}</Label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {s.items.map((it) => {
                  const on = picks[s.id] === it.id;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      title={it.note}
                      onClick={() => { setPicks((p) => ({ ...p, [s.id]: it.id })); setPreset('custom'); }}
                      className={`text-left rounded-lg border px-2.5 py-1.5 text-xs transition-all ${on ? 'border-amber bg-amber/10 text-amber shadow-[0_0_14px_rgba(255,181,71,.25)]' : 'border-line-2 text-dim hover:text-text hover:border-amber/50'}`}
                    >
                      <span className="font-semibold">{it.name}</span>
                      <span className="font-mono ml-1.5 opacity-80">{it.price ? `$${it.price}` : 'free'}</span>
                    </button>
                  );
                })}
              </div>
              {get(s.id, picks[s.id]).note && <div className="text-[11px] text-faint mt-1.5">{get(s.id, picks[s.id]).note}</div>}
            </div>
          ))}
        </div>

        <div className="space-y-3 md:sticky md:top-20 self-start">
          <div className="rounded-xl border border-line bg-black/60 p-4 flex items-center gap-4">
            <svg width={92} height={92} className="-rotate-90 shrink-0">
              <circle cx={46} cy={46} r={R} stroke="#232838" strokeWidth={7} fill="none" />
              <circle cx={46} cy={46} r={R} stroke={scoreColor} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ev.score / 100)} style={{ filter: `drop-shadow(0 0 6px ${scoreColor})`, transition: 'stroke-dashoffset .5s, stroke .3s' }} />
            </svg>
            <div>
              <Label>Guitar + vocal readiness</Label>
              <div className="font-mono text-3xl" style={{ color: scoreColor, textShadow: `0 0 12px ${scoreColor}` }}>{ev.score}</div>
              <div className="text-[11px] text-dim font-mono">vox {ev.parts.vocals} · gtr {ev.parts.guitar} · cans {ev.parts.monitor} · room {ev.parts.room}</div>
            </div>
          </div>
          <div className="rounded-xl border border-line bg-black/60 p-4">
            <div className="flex justify-between items-baseline">
              <Label>Total</Label>
              <span className="font-mono text-lg" style={{ color: ev.total > budget ? '#ff4d5e' : '#5dff9e' }}>${ev.total} <span className="text-faint text-xs">/ ${budget}</span></span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-panel-3 overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${pct * 100}%`, background: ev.total > budget ? '#ff4d5e' : '#5dff9e', boxShadow: `0 0 10px ${ev.total > budget ? '#ff4d5e' : '#5dff9e'}` }} />
            </div>
            <div className="text-[10px] text-faint mt-1.5">Approximate US street prices, late 2026. Used gear is often 30-50% less.</div>
          </div>
          <div className="rounded-xl border border-line bg-black/60 p-4">
            <Label className="mb-2">Level Up path</Label>
            <ol className="space-y-1">
              {pickedLevelUps.map((l, i) => (
                <li key={l.id} className={`flex items-center gap-2 text-xs ${l.done ? 'text-green' : next?.id === l.id ? 'text-amber' : 'text-faint'}`}>
                  <span className="w-4 h-4 rounded-full border flex items-center justify-center text-[9px] font-mono shrink-0" style={{ borderColor: 'currentColor' }}>{l.done ? '✓' : i + 1}</span>
                  {l.name}{l.id === 'pc' && <span className="text-faint">(see M5)</span>}{next?.id === l.id && ' ← next'}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        {ev.warns.map((w, i) => (
          <div key={i} className={`rounded-lg border px-3 py-2 text-sm flex gap-2 ${w.level === 'bad' ? 'border-red/50 bg-red/5' : w.level === 'warn' ? 'border-amber/40 bg-amber/5' : 'border-green/40 bg-green/5'}`}>
            <span className={w.level === 'bad' ? 'text-red' : w.level === 'warn' ? 'text-amber' : 'text-green'}>{w.level === 'bad' ? '✖' : w.level === 'warn' ? '⚠' : '✓'}</span>
            <span className="text-text/90">{w.text}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-end">
        <Button size="sm" variant="subtle" onClick={() => { setPicks(PRESETS.Zero.pick); setBudget(initialBudget); setPreset('custom'); }}>Reset</Button>
      </div>
      <Insight color={scoreColor}>
        {ev.score >= 85
          ? `A ${ev.score}/100 rig: everything you need to make release-quality guitar + vocal demos. Now the bottleneck is you (in the best way).`
          : next
            ? `Best next upgrade for the money: ${next.name}. ${ev.total > budget ? 'But first, get back under budget.' : ''}`
            : 'Strong build. Spend what is left on lessons, strings and a good guitar setup.'}
      </Insight>
    </Panel>
  );
}
