import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Tone from 'tone';
import { engine } from '@/audio/engine';
import { Button, Knob, Panel, PlayButton, PowerGate, Segmented, Toggle, useRaf, useWidth } from '@/design-system';
import { createGuitar, createPoly, exportMidi, rng, useAudioResource, usePlayback, type Guitar, type Poly } from './lib';
import { KEY_ROOTS_CHROMATIC, SCALES, midiName, pcOf, usesFlats } from './theory';
import { Insight, Select } from './ui';

interface N {
  id: number;
  midi: number;
  start: number; // beats
  dur: number; // beats
  vel: number; // 1..127
}
type InstId = 'keys' | 'pluck' | 'pad' | 'lead' | 'bass';
type Instruments = { poly: Record<Exclude<InstId, 'pluck'>, Poly>; gtr: Guitar };

const BARS = 4;
const BEATS = BARS * 4;
const HI = 83; // B5
const LO = 36; // C2
const ROWS = HI - LO + 1;
const ROW_H = 13;
const KEYW = 40;
const VEL_H = 64;
const BLACK = [1, 3, 6, 8, 10];

let nid = 1;
const mk = (start: number, midi: number, dur: number, vel = 96): N => ({ id: nid++, midi, start, dur, vel });

const PRESETS: Record<string, () => N[]> = {
  empty: () => [],
  melody: () =>
    [
      [0, 69, 0.5, 100], [0.5, 72, 0.5, 78], [1, 74, 0.5, 88], [1.5, 76, 1, 104], [2.5, 74, 0.5, 72], [3, 72, 0.5, 84], [3.5, 69, 0.5, 76],
      [4, 67, 1, 96], [5, 69, 1.5, 100], [6.5, 72, 0.5, 74], [7, 69, 1, 90],
      [8, 76, 0.5, 104], [8.5, 79, 0.5, 86], [9, 81, 1, 112], [10, 79, 0.5, 80], [10.5, 76, 0.5, 76], [11, 74, 1, 92],
      [12, 72, 0.5, 96], [12.5, 74, 0.5, 74], [13, 72, 0.5, 82], [13.5, 69, 2.5, 100],
    ].map(([s, m, d, v]) => mk(s, m, d, v)),
  bass: () =>
    [
      [45, 57, 42],
      [41, 53, 47],
      [48, 60, 44],
      [43, 55, 44],
    ].flatMap(([r, o, a], bar) => [
      mk(bar * 4, r, 0.75, 110), mk(bar * 4 + 1.5, r, 0.45, 80), mk(bar * 4 + 2, r, 0.9, 100), mk(bar * 4 + 3, o, 0.45, 90), mk(bar * 4 + 3.5, a, 0.45, 76),
    ]),
  chords: () =>
    [
      [57, 60, 64],
      [53, 57, 60],
      [55, 60, 64],
      [55, 59, 62],
    ].flatMap((ch, bar) => ch.flatMap((m) => [mk(bar * 4, m, 2, 96), mk(bar * 4 + 2, m, 2, 72)])),
};

const GRIDS = [
  { v: '1', label: '1/4', b: 1 },
  { v: '0.5', label: '1/8', b: 0.5 },
  { v: '0.25', label: '1/16', b: 0.25 },
  { v: '0.125', label: '1/32', b: 0.125 },
];

function Inner({ inst, root: r0 = 'A', scale: s0 = 'minor pentatonic', preset = 'melody', bpm: b0 = 96 }: { inst: Instruments; root?: string; scale?: string; preset?: string; bpm?: number }) {
  const [notes, setNotes] = useState<N[]>(() => (PRESETS[preset] ?? PRESETS.melody)());
  const [root, setRoot] = useState(r0);
  const [scale, setScale] = useState(SCALES[s0] ? s0 : 'minor pentatonic');
  const [lock, setLock] = useState(false);
  const [grid, setGrid] = useState(0.25);
  const [snap, setSnap] = useState(true);
  const [tool, setTool] = useState<'draw' | 'erase' | 'chord'>('draw');
  const [instId, setInstId] = useState<InstId>(preset === 'bass' ? 'bass' : preset === 'chords' ? 'pad' : 'pluck');
  const [bpm, setBpm] = useState(b0);
  const [strength, setStrength] = useState(1);
  const [sel, setSel] = useState<number | null>(null);
  const [lastLen, setLastLen] = useState(0.5);
  const [status, setStatus] = useState<string | null>(null);
  const { playing, start, stop } = usePlayback();

  const [wrap, width] = useWidth<HTMLDivElement>(860);
  const colW = Math.max(11, (width - KEYW - 14) / (BEATS * 4));
  const W = Math.round(KEYW + colW * BEATS * 4);
  const H = ROWS * ROW_H;
  const rollRef = useRef<HTMLCanvasElement>(null);
  const velRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ t: number; beat: number; bpm: number } | null>(null);

  const rootPc = pcOf(root);
  const flats = usesFlats(root);
  const scalePcs = useMemo(() => SCALES[scale].steps.map((s) => (rootPc + s) % 12), [scale, rootPc]);
  const live = useRef({ notes, instId, bpm });
  live.current = { notes, instId, bpm };

  const sound = useCallback(
    (id: InstId, midis: number[], dur: number, time: number, vel: number) => {
      if (id === 'pluck') midis.forEach((m) => inst.gtr.pluck(m, time, vel));
      else inst.poly[id].play(midis, dur, time, vel);
    },
    [inst],
  );

  // scroll to the notes on mount
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ms = notes.map((n) => n.midi);
    const mid = ms.length ? (Math.max(...ms) + Math.min(...ms)) / 2 : 64;
    el.scrollTop = Math.max(0, (HI - mid) * ROW_H - el.clientHeight / 2);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (playing) Tone.getTransport().bpm.value = bpm;
    else anchor.current = null;
  }, [bpm, playing]);

  const play = () => {
    if (playing) return stop();
    let bar = 0;
    start(bpm, (t) =>
      t.scheduleRepeat((time) => {
        const L = live.current;
        const b = bar++ % BARS;
        const spb = 60 / L.bpm;
        anchor.current = { t: time, beat: b * 4, bpm: L.bpm };
        L.notes.forEach((n) => {
          if (n.start >= b * 4 && n.start < b * 4 + 4) sound(L.instId, [n.midi], Math.max(0.05, n.dur * spb * 0.98), time + (n.start - b * 4) * spb, n.vel / 127);
        });
      }, '1m'),
    );
  };

  /* ---------------- drawing ---------------- */
  const playhead = () => {
    const a = anchor.current;
    if (!a || !playing) return -1;
    const pos = a.beat + ((engine.now - a.t) * a.bpm) / 60;
    return pos < a.beat ? -1 : pos % BEATS;
  };

  const draw = useCallback(() => {
    const c = rollRef.current, v = velRef.current;
    if (!c || !v) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const [cv, h] of [[c, H], [v, VEL_H]] as const) {
      if (cv.width !== W * dpr || cv.height !== h * dpr) {
        cv.width = W * dpr;
        cv.height = h * dpr;
        cv.style.width = `${W}px`;
        cv.style.height = `${h}px`;
      }
    }
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    // rows
    for (let i = 0; i < ROWS; i++) {
      const m = HI - i;
      const pc = m % 12;
      const y = i * ROW_H;
      const inScale = scalePcs.includes(pc);
      g.fillStyle = pc === rootPc ? 'rgba(255,181,71,0.13)' : inScale ? 'rgba(52,211,153,0.07)' : BLACK.includes(pc) ? '#07080c' : '#0c0e14';
      g.fillRect(KEYW, y, W - KEYW, ROW_H);
      if (lock && !inScale) {
        g.fillStyle = 'rgba(0,0,0,0.45)';
        g.fillRect(KEYW, y, W - KEYW, ROW_H);
      }
      g.fillStyle = 'rgba(255,255,255,0.04)';
      g.fillRect(KEYW, y + ROW_H - 1, W - KEYW, 1);
      // piano key
      g.fillStyle = BLACK.includes(pc) ? '#14171f' : '#d9d3c7';
      g.fillRect(0, y, KEYW - (BLACK.includes(pc) ? 12 : 2), ROW_H - 1);
      if (inScale) {
        g.fillStyle = pc === rootPc ? '#ffb547' : '#34d399';
        g.fillRect(KEYW - 5, y + 2, 3, ROW_H - 5);
      }
      if (pc === 0) {
        g.fillStyle = '#06070b';
        g.font = '600 8px Inter, sans-serif';
        g.fillText(`C${Math.floor(m / 12) - 1}`, 3, y + ROW_H - 3);
      }
    }
    // grid
    const step = colW * 4 * grid;
    for (let x = KEYW, k = 0; x <= W + 0.5; x += step, k++) {
      const beat = k * grid;
      g.fillStyle = beat % 4 === 0 ? 'rgba(255,181,71,0.35)' : beat % 1 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)';
      g.fillRect(Math.round(x), 0, 1, H);
    }
    // notes
    notes.forEach((n) => {
      const x = KEYW + n.start * 4 * colW;
      const y = (HI - n.midi) * ROW_H;
      const w = Math.max(3, n.dur * 4 * colW - 1);
      const out = !scalePcs.includes(n.midi % 12);
      const a = n.vel / 127;
      const col = out ? '#ff4d5e' : `hsl(${170 - a * 140} 90% ${50 + a * 12}%)`;
      g.shadowColor = col;
      g.shadowBlur = n.id === sel ? 14 : 6;
      g.fillStyle = col;
      g.globalAlpha = 0.55 + a * 0.45;
      g.beginPath();
      g.roundRect(x + 0.5, y + 1, w, ROW_H - 2, 3);
      g.fill();
      g.globalAlpha = 1;
      g.shadowBlur = 0;
      if (n.id === sel) {
        g.strokeStyle = '#fff';
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x + w - 3, y + 3, 2, ROW_H - 6);
    });
    const ph = playhead();
    if (ph >= 0) {
      const x = KEYW + ph * 4 * colW;
      g.fillStyle = '#ffb547';
      g.shadowColor = '#ffb547';
      g.shadowBlur = 10;
      g.fillRect(x - 1, 0, 2, H);
      g.shadowBlur = 0;
    }
    // velocity lane
    const h = v.getContext('2d')!;
    h.setTransform(dpr, 0, 0, dpr, 0, 0);
    h.clearRect(0, 0, W, VEL_H);
    h.fillStyle = '#07080c';
    h.fillRect(KEYW, 0, W - KEYW, VEL_H);
    h.fillStyle = '#9096a6';
    h.font = '600 8px Inter, sans-serif';
    h.fillText('VEL', 6, 14);
    for (let b = 0; b <= BEATS; b++) {
      h.fillStyle = b % 4 === 0 ? 'rgba(255,181,71,0.3)' : 'rgba(255,255,255,0.06)';
      h.fillRect(KEYW + b * 4 * colW, 0, 1, VEL_H);
    }
    notes.forEach((n) => {
      const x = KEYW + n.start * 4 * colW;
      const hh = (n.vel / 127) * (VEL_H - 8);
      const col = n.id === sel ? '#fff' : `hsl(${170 - (n.vel / 127) * 140} 90% 60%)`;
      h.fillStyle = col;
      h.fillRect(x, VEL_H - hh, 2, hh);
      h.beginPath();
      h.arc(x + 1, VEL_H - hh, 3, 0, Math.PI * 2);
      h.fill();
    });
    if (ph >= 0) {
      h.fillStyle = '#ffb547';
      h.fillRect(KEYW + ph * 4 * colW - 1, 0, 2, VEL_H);
    }
  }, [W, H, colW, notes, scalePcs, rootPc, grid, sel, lock, playing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(draw, [draw]);
  useRaf(draw, playing);

  /* ---------------- editing ---------------- */
  const snapPitch = (m: number) => {
    if (!lock) return m;
    for (let d = 0; d < 7; d++) {
      if (scalePcs.includes((m - d + 120) % 12)) return m - d;
      if (scalePcs.includes((m + d) % 12)) return m + d;
    }
    return m;
  };
  const q = (b: number, mode: 'round' | 'floor' = 'round') => (snap ? Math[mode](b / grid) * grid : Math.round(b * 64) / 64);
  const pos = (e: React.PointerEvent | React.MouseEvent) => {
    const r = rollRef.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    return { x, y, beat: (x - KEYW) / (colW * 4), midi: HI - Math.floor(y / ROW_H) };
  };
  const hit = (x: number, y: number) =>
    [...notes].reverse().find((n) => {
      const nx = KEYW + n.start * 4 * colW, ny = (HI - n.midi) * ROW_H;
      return x >= nx && x <= nx + n.dur * 4 * colW && y >= ny && y <= ny + ROW_H;
    });
  const drag = useRef<{ mode: 'move' | 'resize' | 'create' | 'erase'; id: number; b0: number; m0: number; s0: number; mi0: number; d0: number } | null>(null);
  const preview = (m: number, vel = 0.8) => !playing && sound(instId, [m], 0.3, Tone.now() + 0.01, vel);

  const diatonicTriad = (m: number) => {
    const pcs = SCALES[scale].steps.length === 7 ? scalePcs : SCALES.major.steps.map((s) => (rootPc + s) % 12);
    const base = snapPitchTo(m, pcs);
    const idx = pcs.indexOf(base % 12);
    const out = [base];
    let cur = base;
    for (let k = 1; k <= 2; k++) {
      const target = pcs[(idx + k * 2) % pcs.length];
      do cur++;
      while (cur % 12 !== target);
      out.push(cur);
    }
    return out;
  };

  const onDown = (e: React.PointerEvent) => {
    const p = pos(e);
    if (p.x < KEYW) {
      preview(p.midi);
      return;
    }
    (e.target as Element).setPointerCapture(e.pointerId);
    const n = hit(p.x, p.y);
    if (e.button === 2 || tool === 'erase') {
      if (n) setNotes((ns) => ns.filter((x) => x.id !== n.id));
      drag.current = { mode: 'erase', id: 0, b0: 0, m0: 0, s0: 0, mi0: 0, d0: 0 };
      return;
    }
    if (n) {
      setSel(n.id);
      const nx = KEYW + (n.start + n.dur) * 4 * colW;
      const mode = p.x > nx - 6 ? 'resize' : 'move';
      drag.current = { mode, id: n.id, b0: p.beat, m0: p.midi, s0: n.start, mi0: n.midi, d0: n.dur };
      if (mode === 'move') preview(n.midi, n.vel / 127);
      return;
    }
    const s = Math.max(0, Math.min(BEATS - grid, q(p.beat, 'floor')));
    const m = snapPitch(p.midi);
    if (tool === 'chord') {
      const tri = diatonicTriad(m).filter((x) => x <= HI);
      const created = tri.map((x) => mk(s, x, Math.max(grid, lastLen * 2), 90));
      setNotes((ns) => [...ns, ...created]);
      if (!playing) sound(instId, tri, 0.5, Tone.now() + 0.01, 0.75);
      setSel(created[0].id);
      return;
    }
    const nn = mk(s, m, Math.min(lastLen, BEATS - s), 96);
    setNotes((ns) => [...ns, nn]);
    setSel(nn.id);
    preview(m);
    drag.current = { mode: 'create', id: nn.id, b0: p.beat, m0: p.midi, s0: s, mi0: m, d0: nn.dur };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = pos(e);
    if (d.mode === 'erase') {
      const n = hit(p.x, p.y);
      if (n) setNotes((ns) => ns.filter((x) => x.id !== n.id));
      return;
    }
    setNotes((ns) =>
      ns.map((n) => {
        if (n.id !== d.id) return n;
        if (d.mode === 'move') {
          const s = Math.max(0, Math.min(BEATS - n.dur, q(d.s0 + (p.beat - d.b0))));
          const m = Math.max(LO, Math.min(HI, snapPitch(d.mi0 + (p.midi - d.m0))));
          if (m !== n.midi) preview(m, n.vel / 127);
          return { ...n, start: s, midi: m };
        }
        const end = Math.max(n.start + (snap ? grid : 1 / 64), Math.min(BEATS, q(p.beat)));
        return { ...n, dur: end - n.start };
      }),
    );
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && (d.mode === 'resize' || d.mode === 'create')) {
      const n = notes.find((x) => x.id === d.id);
      if (n) setLastLen(n.dur);
    }
  };

  // velocity lane drag
  const velDrag = useRef<number | null>(null);
  const velAt = (e: React.PointerEvent) => {
    const r = velRef.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const v = Math.round(Math.max(1, Math.min(127, ((VEL_H - y) / (VEL_H - 8)) * 127)));
    return { x, v };
  };
  const onVelDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    const { x, v } = velAt(e);
    const near = notes.filter((n) => Math.abs(KEYW + n.start * 4 * colW - x) < 6);
    const target = near.find((n) => n.id === sel) ?? near[0];
    if (!target) return;
    velDrag.current = target.id;
    setSel(target.id);
    setNotes((ns) => ns.map((n) => (n.id === target.id ? { ...n, vel: v } : n)));
  };
  const onVelMove = (e: React.PointerEvent) => {
    if (velDrag.current === null) return;
    const { v } = velAt(e);
    setNotes((ns) => ns.map((n) => (n.id === velDrag.current ? { ...n, vel: v } : n)));
  };

  // delete key
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel !== null && document.activeElement === wrap.current) {
        e.preventDefault();
        setNotes((ns) => ns.filter((n) => n.id !== sel));
        setSel(null);
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [sel, wrap]);

  /* ---------------- transforms ---------------- */
  const quantize = () => {
    const only = sel !== null && notes.some((x) => x.id === sel);
    const moved = notes.filter((n) => (!only || n.id === sel) && Math.abs(Math.round(n.start / grid) * grid - n.start) > 1e-4).length;
    setNotes((ns) =>
      ns.map((n) => {
        if (only && n.id !== sel) return n;
        const target = Math.round(n.start / grid) * grid;
        return { ...n, start: Math.min(BEATS - grid, n.start + (target - n.start) * strength) };
      }),
    );
    setStatus(`Quantized ${moved} note${moved === 1 ? '' : 's'} to ${GRIDS.find((x) => x.b === grid)?.label} at ${Math.round(strength * 100)}% strength.`);
  };
  const humanize = () => {
    const r = rng(Math.floor(Math.random() * 1e6));
    setNotes((ns) => ns.map((n) => ({ ...n, start: Math.max(0, n.start + (r() - 0.5) * 0.06), vel: Math.round(Math.max(20, Math.min(127, n.vel + (r() - 0.5) * 26))) })));
    setStatus(`Humanized: starts nudged up to ±${Math.round(((0.03 * 60) / bpm) * 1000)} ms, velocities ±13. Quantize again to snap back.`);
  };
  const exportMid = () =>
    exportMidi(`piano-roll-${root}-${scale.replace(/ /g, '-')}-${bpm}bpm.mid`, bpm, [
      { name: `Piano roll (${instId})`, program: { keys: 4, pluck: 25, pad: 89, lead: 80, bass: 33 }[instId], notes: notes.map((n) => ({ midi: n.midi, beat: n.start, dur: n.dur, vel: n.vel / 127 })) },
    ]);

  // stats for insight
  const outCount = notes.filter((n) => !scalePcs.includes(n.midi % 12)).length;
  const offGrid = notes.filter((n) => Math.abs(n.start / 0.25 - Math.round(n.start / 0.25)) > 0.02);
  const avgOffMs = offGrid.length ? (offGrid.reduce((a, n) => a + Math.abs(n.start - Math.round(n.start / 0.25) * 0.25), 0) / offGrid.length) * (60 / bpm) * 1000 : 0;
  const vels = notes.map((n) => n.vel);
  const vSpread = vels.length ? Math.max(...vels) - Math.min(...vels) : 0;
  const selNote = notes.find((n) => n.id === sel);

  return (
    <Panel title="Piano Roll Playground" accent="#35e0ff" right={<PlayButton playing={playing} onToggle={play} label={playing ? 'Stop' : 'Loop'} />}>
      <div className="flex flex-wrap items-end gap-3 mb-3">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Tool</span>
          <Segmented size="sm" value={tool} onChange={setTool} options={[{ value: 'draw', label: '✎ Draw' }, { value: 'chord', label: '♫ Chord' }, { value: 'erase', label: '⌫ Erase' }]} />
        </div>
        <Select label="Key" value={root} onChange={setRoot} options={KEY_ROOTS_CHROMATIC.map((k) => ({ value: k, label: k }))} />
        <Select label="Scale" value={scale} onChange={setScale} options={Object.entries(SCALES).map(([k, s]) => ({ value: k, label: s.label }))} />
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Grid</span>
          <Segmented size="sm" value={String(grid)} onChange={(v) => setGrid(Number(v))} options={GRIDS.map((g) => ({ value: g.v, label: g.label }))} />
        </div>
        <Select label="Sound" value={instId} onChange={setInstId} options={[{ value: 'pluck', label: 'Plucked guitar' }, { value: 'keys', label: 'E-piano' }, { value: 'pad', label: 'Pad' }, { value: 'lead', label: 'Square lead' }, { value: 'bass', label: 'Synth bass' }]} />
        <Knob label="Tempo" value={bpm} min={50} max={180} step={1} onChange={setBpm} format={(v) => `${Math.round(v)} BPM`} size={52} color="#35e0ff" defaultValue={96} />
      </div>

      <div ref={wrap} tabIndex={0} className="rounded-xl border border-line bg-black/80 overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-cyan/40">
        <div style={{ width: W }}>
          <div ref={scrollRef} className="overflow-y-auto overflow-x-hidden" style={{ height: 300 }}>
            <canvas
              ref={rollRef}
              className="block touch-none"
              style={{ cursor: tool === 'erase' ? 'not-allowed' : 'crosshair' }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onContextMenu={(e) => e.preventDefault()}
              onDoubleClick={(e) => {
                const p = pos(e);
                const n = hit(p.x, p.y);
                if (n) setNotes((ns) => ns.filter((x) => x.id !== n.id));
              }}
            />
          </div>
          <div className="border-t border-line">
            <canvas ref={velRef} className="block touch-none cursor-ns-resize" onPointerDown={onVelDown} onPointerMove={onVelMove} onPointerUp={() => (velDrag.current = null)} />
          </div>
        </div>
      </div>
      <div className="text-[11px] text-faint mt-1.5 leading-relaxed">
        Click empty space to draw (drag to set length) · drag a note to move · drag its right edge to resize · right-click or double-click to delete · drag the dots in the VEL lane to set velocity · click the keys to audition.
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-3">
        <Toggle on={lock} onChange={setLock} label="Scale lock" color="var(--color-green)" />
        <Toggle on={snap} onChange={setSnap} label="Snap to grid" color="var(--color-cyan)" />
        <Knob label="Q strength" value={strength} min={0} max={1} onChange={setStrength} format={(v) => `${Math.round(v * 100)}%`} size={48} color="#35e0ff" defaultValue={1} />
        <Button size="sm" onClick={quantize}>Quantize{sel !== null ? ' selected' : ' all'}</Button>
        <Button size="sm" onClick={humanize}>Humanize</Button>
        <div className="flex gap-2 ml-auto">
          {Object.keys(PRESETS).map((k) => (
            <Button key={k} size="sm" variant="subtle" onClick={() => { setNotes(PRESETS[k]()); setSel(null); setStatus(null); }}>
              {k}
            </Button>
          ))}
          <Button size="sm" variant="primary" onClick={exportMid}>Export .mid</Button>
        </div>
      </div>

      <Insight color="#35e0ff">
        {status ? <>{status} </> : null}
        {selNote ? (
          <>
            Selected: <b>{midiName(selNote.midi, flats)}</b> · beat {(selNote.start + 1).toFixed(2)} · length {selNote.dur} beats · velocity <span className="font-mono">{selNote.vel}</span>.{' '}
          </>
        ) : null}
        {notes.length} notes in {root} {SCALES[scale].label}.{' '}
        {outCount ? <span className="text-red">{outCount} outside the scale (red): color tones or mistakes? Turn on scale lock to make wrong notes impossible.</span> : 'Every note is inside the scale.'}{' '}
        {offGrid.length ? `${offGrid.length} notes sit off the 1/16 grid by ~${avgOffMs.toFixed(0)} ms on average: that's "feel".` : 'Everything is dead on the grid.'}{' '}
        {vSpread < 6 && notes.length > 2 ? 'All velocities are nearly identical: robotic.' : ''}
      </Insight>
    </Panel>
  );
}

function snapPitchTo(m: number, pcs: number[]) {
  for (let d = 0; d < 7; d++) {
    if (pcs.includes((m - d + 120) % 12)) return m - d;
    if (pcs.includes((m + d) % 12)) return m + d;
  }
  return m;
}

function makeInstruments(): Instruments {
  return { poly: { keys: createPoly('keys'), pad: createPoly('pad'), lead: createPoly('lead'), bass: createPoly('bass') }, gtr: createGuitar() };
}
function disposeInstruments(i: Instruments) {
  Object.values(i.poly).forEach((p) => p.dispose());
  i.gtr.dispose();
}

type Props = { root?: string; scale?: string; preset?: string; bpm?: number };
function Ready(props: Props) {
  const inst = useAudioResource(makeInstruments, disposeInstruments);
  return inst ? <Inner inst={inst} {...props} /> : null;
}

export default function PianoRoll(props: Props) {
  return (
    <PowerGate>
      <Ready {...props} />
    </PowerGate>
  );
}
