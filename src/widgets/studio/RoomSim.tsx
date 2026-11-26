import { useEffect, useMemo, useRef, useState } from 'react';
import { Panel, Slider, Toggle, Button, Readout, useWidth, bandColor, fmt } from '@/design-system';
import { Insight, Label, Chip } from './lib';

const C = 343; // speed of sound, m/s
type Wall = 'left' | 'right' | 'front' | 'back';
interface Pt { x: number; y: number }
interface PanelPos { wall: Wall; pos: number }
type DragTarget = { kind: 'spkL' } | { kind: 'spkR' } | { kind: 'chair' } | { kind: 'panel'; i: number };

const PANEL_LEN = 0.6;
const WALL_NAMES: Record<Wall, string> = { left: 'left wall', right: 'right wall', front: 'front wall', back: 'back wall' };
const SPK_COLORS = { L: '#ffb547', R: '#ff3d8b' };

interface Ray { spk: 'L' | 'R'; wall: Wall; p: Pt; along: number; extraMs: number; levelDb: number; covered: boolean; notch: number }

function reflections(spk: Pt, lst: Pt, L: number, W: number, panels: PanelPos[], name: 'L' | 'R'): Ray[] {
  const out: Ray[] = [];
  const direct = Math.hypot(spk.x - lst.x, spk.y - lst.y);
  const walls: { wall: Wall; img: Pt }[] = [
    { wall: 'left', img: { x: -spk.x, y: spk.y } },
    { wall: 'right', img: { x: 2 * W - spk.x, y: spk.y } },
    { wall: 'front', img: { x: spk.x, y: -spk.y } },
    { wall: 'back', img: { x: spk.x, y: 2 * L - spk.y } },
  ];
  for (const { wall, img } of walls) {
    let t: number;
    if (wall === 'left') t = (0 - img.x) / (lst.x - img.x);
    else if (wall === 'right') t = (W - img.x) / (lst.x - img.x);
    else if (wall === 'front') t = (0 - img.y) / (lst.y - img.y);
    else t = (L - img.y) / (lst.y - img.y);
    if (!isFinite(t) || t < 0 || t > 1) continue;
    const p = { x: img.x + t * (lst.x - img.x), y: img.y + t * (lst.y - img.y) };
    const along = wall === 'left' || wall === 'right' ? p.y : p.x;
    const max = wall === 'left' || wall === 'right' ? L : W;
    if (along < 0 || along > max) continue;
    const path = Math.hypot(img.x - lst.x, img.y - lst.y);
    const covered = panels.some((pn) => pn.wall === wall && Math.abs(pn.pos - along) <= PANEL_LEN / 2 + 0.05);
    const extra = path - direct;
    out.push({ spk: name, wall, p, along, extraMs: (extra / C) * 1000, levelDb: 20 * Math.log10(direct / path) - (covered ? 12 : 0), covered, notch: extra > 0 ? C / (2 * extra) : 0 });
  }
  return out;
}

/** Axial modes along a dimension */
const axial = (D: number, fmax = 300) => {
  const m: number[] = [];
  for (let n = 1; n * C / (2 * D) <= fmax; n++) m.push((n * C) / (2 * D));
  return m;
};

/** Modal bass response at the listener (simple modal sum of axial modes, magnitude in dB) */
function bassResponse(f: number, dims: { L: number; W: number; H: number }, src: Pt[], lst: Pt, Q: number) {
  let re = 1, im = 0;
  const add = (D: number, sPos: number[], lPos: number) => {
    for (let n = 1; n <= 8; n++) {
      const fn = (n * C) / (2 * D);
      if (fn > 400) break;
      const cs = sPos.reduce((a, s) => a + Math.cos((n * Math.PI * s) / D), 0) / sPos.length;
      const cl = Math.cos((n * Math.PI * lPos) / D);
      const A = 0.42 * cs * cl;
      const r = f / fn;
      const dr = 1 - r * r, di = r / Q;
      const den = dr * dr + di * di;
      re += (A * dr) / den;
      im += (-A * di) / den;
    }
  };
  add(dims.L, src.map((s) => s.y), lst.y);
  add(dims.W, src.map((s) => s.x), lst.x);
  add(dims.H, [1.2], 1.2);
  return 20 * Math.log10(Math.max(1e-3, Math.hypot(re, im)));
}

export default function RoomSim({ length: initL = 4, width: initW = 3.2 }: { length?: number; width?: number }) {
  const [L, setL] = useState(initL);
  const [W, setW] = useState(initW);
  const [H, setH] = useState(2.5);
  const [spkL, setSpkL] = useState<Pt>({ x: initW / 2 - 0.6, y: 0.5 });
  const [spkR, setSpkR] = useState<Pt>({ x: initW / 2 + 0.6, y: 0.5 });
  const [chair, setChair] = useState<Pt>({ x: initW / 2, y: initL * 0.5 });
  const [panels, setPanels] = useState<PanelPos[]>([
    { wall: 'back', pos: initW * 0.25 },
    { wall: 'back', pos: initW * 0.75 },
  ]);
  const [traps, setTraps] = useState(false);
  const [showRays, setShowRays] = useState(true);
  const [wrap, cw] = useWidth<HTMLDivElement>(600);
  const canvas = useRef<HTMLCanvasElement>(null);
  const graph = useRef<HTMLCanvasElement>(null);
  const drag = useRef<DragTarget | null>(null);

  // keep objects inside when the room shrinks
  useEffect(() => {
    const fit = (p: Pt): Pt => ({ x: Math.min(W - 0.15, Math.max(0.15, p.x)), y: Math.min(L - 0.15, Math.max(0.15, p.y)) });
    setSpkL(fit); setSpkR(fit); setChair(fit);
    setPanels((ps) => ps.map((p) => ({ ...p, pos: Math.min((p.wall === 'left' || p.wall === 'right' ? L : W) - 0.3, Math.max(0.3, p.pos)) })));
  }, [L, W]);

  const CH = Math.min(420, Math.max(280, cw * 0.62));
  const pad = 26;
  const scale = Math.min((cw - pad * 2) / W, (CH - pad * 2) / L);
  const ox = (cw - W * scale) / 2, oy = (CH - L * scale) / 2;
  const toS = (p: Pt) => ({ x: ox + p.x * scale, y: oy + p.y * scale });
  const toM = (x: number, y: number): Pt => ({ x: (x - ox) / scale, y: (y - oy) / scale });

  const rays = useMemo(() => [...reflections(spkL, chair, L, W, panels, 'L'), ...reflections(spkR, chair, L, W, panels, 'R')], [spkL, spkR, chair, L, W, panels]);
  const sideRays = rays.filter((r) => r.wall === 'left' || r.wall === 'right');
  const uncovered = rays.filter((r) => !r.covered && r.wall !== 'front');
  const seatPct = chair.y / L;
  const dLR = Math.hypot(spkL.x - spkR.x, spkL.y - spkR.y);
  const dL = Math.hypot(spkL.x - chair.x, spkL.y - chair.y);
  const dR = Math.hypot(spkR.x - chair.x, spkR.y - chair.y);
  const triErr = (Math.max(dLR, dL, dR) - Math.min(dLR, dL, dR)) / Math.max(dLR, dL, dR);
  const Q = traps ? 3.5 : 9;
  const modes = { L: axial(L), W: axial(W), H: axial(H) };

  // response curve and its "lumpiness"
  const curve = useMemo(() => {
    const pts: { f: number; db: number }[] = [];
    for (let i = 0; i <= 220; i++) {
      const f = 20 * Math.pow(300 / 20, i / 220);
      pts.push({ f, db: bassResponse(f, { L, W, H }, [spkL, spkR], chair, Q) });
    }
    const dbs = pts.map((p) => p.db);
    const mean = dbs.reduce((a, b) => a + b, 0) / dbs.length;
    const spread = Math.max(...dbs) - Math.min(...dbs);
    const worstNull = pts.reduce((a, b) => (b.db < a.db ? b : a), pts[0]);
    const worstPeak = pts.reduce((a, b) => (b.db > a.db ? b : a), pts[0]);
    return { pts, mean, spread, worstNull, worstPeak };
  }, [L, W, H, spkL, spkR, chair, Q]);

  const goodSeat = seatPct >= 0.34 && seatPct <= 0.42;
  const goodTri = triErr < 0.12;
  const sideCovered = sideRays.length > 0 && sideRays.every((r) => r.covered);
  const mixReady = goodSeat && goodTri && sideCovered && traps;

  // draw room
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = cw * dpr; c.height = CH * dpr;
    c.style.width = `${cw}px`; c.style.height = `${CH}px`;
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cw, CH);
    const a = toS({ x: 0, y: 0 }), b = toS({ x: W, y: L });
    // floor grid (0.5 m)
    g.strokeStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x <= W; x += 0.5) { const p = toS({ x, y: 0 }); g.beginPath(); g.moveTo(p.x, a.y); g.lineTo(p.x, b.y); g.stroke(); }
    for (let y = 0; y <= L; y += 0.5) { const p = toS({ x: 0, y }); g.beginPath(); g.moveTo(a.x, p.y); g.lineTo(b.x, p.y); g.stroke(); }
    // 38% line
    const y38 = toS({ x: 0, y: L * 0.38 }).y;
    g.fillStyle = 'rgba(93,255,158,0.07)';
    g.fillRect(a.x, toS({ x: 0, y: L * 0.34 }).y, b.x - a.x, (0.08 * L) * scale);
    g.setLineDash([6, 6]);
    g.strokeStyle = 'rgba(93,255,158,0.55)';
    g.beginPath(); g.moveTo(a.x, y38); g.lineTo(b.x, y38); g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(93,255,158,0.8)';
    g.font = '600 9px Inter, sans-serif';
    g.fillText('38% OF LENGTH', a.x + 6, y38 - 4);
    // corner traps
    if (traps) {
      [[0, 0], [W, 0], [0, L], [W, L]].forEach(([x, y]) => {
        const p = toS({ x, y });
        const s = 0.45 * scale;
        g.fillStyle = 'rgba(155,107,255,0.35)';
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x + (x ? -s : s), p.y);
        g.lineTo(p.x, p.y + (y ? -s : s));
        g.closePath();
        g.fill();
      });
    }
    // walls
    g.strokeStyle = '#4a5168';
    g.lineWidth = 4;
    g.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    g.lineWidth = 1;
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.font = '600 9px Inter, sans-serif';
    g.textAlign = 'center';
    g.fillText('FRONT WALL', (a.x + b.x) / 2, a.y - 8);
    g.fillText(`${W.toFixed(1)} m × ${L.toFixed(1)} m`, (a.x + b.x) / 2, b.y + 16);
    g.textAlign = 'start';
    // triangle
    const sl = toS(spkL), sr = toS(spkR), ch = toS(chair);
    g.fillStyle = goodTri ? 'rgba(93,255,158,0.06)' : 'rgba(255,181,71,0.05)';
    g.strokeStyle = goodTri ? 'rgba(93,255,158,0.4)' : 'rgba(255,181,71,0.3)';
    g.beginPath(); g.moveTo(sl.x, sl.y); g.lineTo(sr.x, sr.y); g.lineTo(ch.x, ch.y); g.closePath(); g.fill(); g.stroke();
    // rays
    if (showRays) {
      rays.forEach((r) => {
        const s = toS(r.spk === 'L' ? spkL : spkR), p = toS(r.p);
        const col = r.covered ? 'rgba(120,130,150,0.25)' : SPK_COLORS[r.spk];
        g.strokeStyle = col;
        g.lineWidth = r.covered ? 1 : 1.6;
        g.globalAlpha = r.wall === 'front' ? 0.35 : 0.9;
        if (!r.covered) { g.shadowColor = col; g.shadowBlur = 8; }
        g.setLineDash(r.covered ? [3, 4] : []);
        g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(p.x, p.y); g.lineTo(ch.x, ch.y); g.stroke();
        g.setLineDash([]);
        g.shadowBlur = 0;
        g.globalAlpha = 1;
        // reflection point
        g.beginPath();
        g.arc(p.x, p.y, r.covered ? 4 : 6, 0, Math.PI * 2);
        g.fillStyle = r.covered ? '#5d6375' : '#fff';
        g.shadowColor = SPK_COLORS[r.spk];
        g.shadowBlur = r.covered ? 0 : 14;
        g.fill();
        g.shadowBlur = 0;
      });
      // direct
      [spkL, spkR].forEach((s, i) => {
        const p = toS(s);
        g.strokeStyle = i ? SPK_COLORS.R : SPK_COLORS.L;
        g.globalAlpha = 0.5;
        g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(ch.x, ch.y); g.stroke();
        g.globalAlpha = 1;
      });
    }
    // panels
    panels.forEach((pn) => {
      const along0 = pn.pos - PANEL_LEN / 2, along1 = pn.pos + PANEL_LEN / 2;
      const th = 0.1 * scale + 3;
      let p0: Pt, p1: Pt;
      if (pn.wall === 'left') { p0 = toS({ x: 0, y: along0 }); p1 = toS({ x: 0, y: along1 }); g.fillStyle = '#35e0ff'; g.fillRect(p0.x, p0.y, th, p1.y - p0.y); }
      else if (pn.wall === 'right') { p0 = toS({ x: W, y: along0 }); p1 = toS({ x: W, y: along1 }); g.fillStyle = '#35e0ff'; g.fillRect(p0.x - th, p0.y, th, p1.y - p0.y); }
      else if (pn.wall === 'front') { p0 = toS({ x: along0, y: 0 }); p1 = toS({ x: along1, y: 0 }); g.fillStyle = '#35e0ff'; g.fillRect(p0.x, p0.y, p1.x - p0.x, th); }
      else { p0 = toS({ x: along0, y: L }); p1 = toS({ x: along1, y: L }); g.fillStyle = '#35e0ff'; g.fillRect(p0.x, p0.y - th, p1.x - p0.x, th); }
    });
    g.shadowBlur = 0;
    // speakers (pointing at the chair)
    ([['L', spkL], ['R', spkR]] as const).forEach(([n, s]) => {
      const p = toS(s);
      const ang = Math.atan2(chair.y - s.y, chair.x - s.x);
      g.save();
      g.translate(p.x, p.y);
      g.rotate(ang - Math.PI / 2);
      g.fillStyle = '#161a25';
      g.strokeStyle = SPK_COLORS[n];
      g.lineWidth = 2;
      g.shadowColor = SPK_COLORS[n];
      g.shadowBlur = 12;
      g.beginPath(); g.roundRect(-11, -9, 22, 18, 3); g.fill(); g.stroke();
      g.shadowBlur = 0;
      g.beginPath(); g.arc(0, 4, 4, 0, Math.PI * 2); g.stroke();
      g.restore();
      g.fillStyle = SPK_COLORS[n];
      g.font = '700 10px "JetBrains Mono", monospace';
      g.fillText(n, p.x - 3, p.y - 14);
    });
    // chair
    g.beginPath();
    g.arc(ch.x, ch.y, 13, 0, Math.PI * 2);
    g.fillStyle = '#0b0d13';
    g.fill();
    const chairCol = goodSeat ? '#5dff9e' : '#ece8e1';
    g.strokeStyle = chairCol;
    g.lineWidth = 2;
    g.shadowColor = chairCol;
    g.shadowBlur = 10;
    g.stroke();
    g.shadowBlur = 0;
    g.font = '14px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('🎧', ch.x, ch.y + 1);
    g.textAlign = 'start';
    g.textBaseline = 'alphabetic';
  });

  // draw bass graph
  const [gwrap, gw] = useWidth<HTMLDivElement>(600);
  const GH = 170;
  useEffect(() => {
    const c = graph.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = gw * dpr; c.height = GH * dpr;
    c.style.width = `${gw}px`; c.style.height = `${GH}px`;
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, gw, GH);
    const fx = (f: number) => (Math.log(f / 20) / Math.log(300 / 20)) * gw;
    const range = 24;
    const fy = (db: number) => GH / 2 - ((db - curve.mean) / range) * (GH / 2 - 14);
    // grid
    g.font = '9px "JetBrains Mono", monospace';
    [30, 40, 50, 60, 80, 100, 150, 200, 250].forEach((f) => {
      const x = fx(f);
      g.strokeStyle = 'rgba(255,255,255,0.06)';
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, GH); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillText(`${f}`, x + 2, GH - 4);
    });
    [-12, 0, 12].forEach((d) => {
      const y = GH / 2 - (d / range) * (GH / 2 - 14);
      g.strokeStyle = d === 0 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)';
      g.beginPath(); g.moveTo(0, y); g.lineTo(gw, y); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillText(`${d > 0 ? '+' : ''}${d}`, 3, y - 2);
    });
    // mode markers
    (['L', 'W', 'H'] as const).forEach((k, ki) => {
      modes[k].forEach((f) => {
        const x = fx(f);
        g.strokeStyle = ['#ffb547', '#ff3d8b', '#9b6bff'][ki];
        g.globalAlpha = 0.45;
        g.setLineDash([2, 3]);
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 12); g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      });
    });
    // curve with band gradient
    const grad = g.createLinearGradient(0, 0, gw, 0);
    grad.addColorStop(0, bandColor(25));
    grad.addColorStop(fx(60) / gw, bandColor(60));
    grad.addColorStop(fx(250) / gw, bandColor(250));
    grad.addColorStop(1, bandColor(299));
    g.beginPath();
    curve.pts.forEach((p, i) => {
      const x = fx(p.f), y = Math.max(2, Math.min(GH - 2, fy(p.db)));
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.strokeStyle = grad;
    g.lineWidth = 2.4;
    g.shadowColor = '#3b82f6';
    g.shadowBlur = 10;
    g.stroke();
    g.shadowBlur = 0;
    g.lineTo(gw, GH); g.lineTo(0, GH); g.closePath();
    g.globalAlpha = 0.12;
    g.fillStyle = grad;
    g.fill();
    g.globalAlpha = 1;
    // worst null marker
    const nx = fx(curve.worstNull.f), ny = Math.min(GH - 6, fy(curve.worstNull.db));
    g.fillStyle = '#ff4d5e';
    g.beginPath(); g.arc(nx, ny, 4, 0, Math.PI * 2); g.fill();
    g.fillText(`null ${Math.round(curve.worstNull.f)} Hz`, Math.min(gw - 80, nx + 6), Math.max(22, ny - 4));
  });

  // interaction
  const hit = (x: number, y: number): DragTarget | null => {
    const near = (p: Pt, r: number) => { const s = toS(p); return Math.hypot(s.x - x, s.y - y) < r; };
    if (near(chair, 18)) return { kind: 'chair' };
    if (near(spkL, 16)) return { kind: 'spkL' };
    if (near(spkR, 16)) return { kind: 'spkR' };
    for (let i = 0; i < panels.length; i++) {
      const pn = panels[i];
      const c = pn.wall === 'left' ? { x: 0, y: pn.pos } : pn.wall === 'right' ? { x: W, y: pn.pos } : pn.wall === 'front' ? { x: pn.pos, y: 0 } : { x: pn.pos, y: L };
      const s = toS(c);
      const half = (PANEL_LEN / 2) * scale + 6;
      const horiz = pn.wall === 'front' || pn.wall === 'back';
      if (horiz ? Math.abs(s.x - x) < half && Math.abs(s.y - y) < 14 : Math.abs(s.y - y) < half && Math.abs(s.x - x) < 14) return { kind: 'panel', i };
    }
    return null;
  };
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = hit(e.clientX - r.left, e.clientY - r.top);
    if (!t) return;
    drag.current = t;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (!drag.current) {
      e.currentTarget.style.cursor = hit(x, y) ? 'grab' : 'default';
      return;
    }
    const m = toM(x, y);
    const p = { x: Math.min(W - 0.15, Math.max(0.15, m.x)), y: Math.min(L - 0.15, Math.max(0.15, m.y)) };
    const d = drag.current;
    if (d.kind === 'chair') setChair(p);
    else if (d.kind === 'spkL') setSpkL(p);
    else if (d.kind === 'spkR') setSpkR(p);
    else {
      // snap panel to nearest wall
      const dists: [Wall, number][] = [['left', m.x], ['right', W - m.x], ['front', m.y], ['back', L - m.y]];
      const wall = dists.sort((u, v) => u[1] - v[1])[0][0];
      const along = wall === 'left' || wall === 'right' ? m.y : m.x;
      const max = wall === 'left' || wall === 'right' ? L : W;
      const pos = Math.min(max - PANEL_LEN / 2, Math.max(PANEL_LEN / 2, along));
      setPanels((ps) => ps.map((pp, i) => (i === d.i ? { wall, pos } : pp)));
    }
  };
  const onUp = () => { drag.current = null; };

  const addPanel = () => { if (panels.length < 8) setPanels((ps) => [...ps, { wall: (ps.length % 2 ? 'right' : 'left') as Wall, pos: L * 0.25 }]); };
  const autoPanels = () => {
    const side = sideRays.map((r) => ({ wall: r.wall, pos: r.along }));
    setPanels([...side, { wall: 'back' as Wall, pos: W * 0.3 }, { wall: 'back' as Wall, pos: W * 0.7 }].slice(0, 8));
  };

  let insight: string;
  if (mixReady) insight = 'Mix-ready layout: 38%-ish seat, equilateral triangle, side reflections absorbed and corner traps calming the modes. This is what forum folks mean by "treat first, then buy speakers".';
  else if (Math.abs(seatPct - 0.5) < 0.04) insight = `Dead center (${Math.round(seatPct * 100)}%): you are sitting in the null of the first length mode (${Math.round(modes.L[0])} Hz) and every odd harmonic of it. Bass notes vanish here. Slide toward the 38% line.`;
  else if (!sideCovered && sideRays.length) {
    const r = sideRays.find((x) => !x.covered)!;
    insight = `The ${r.spk} speaker bounces off the ${WALL_NAMES[r.wall]} ${r.along.toFixed(2)} m from the front wall, arriving ${r.extraMs.toFixed(1)} ms late at only ${r.levelDb.toFixed(1)} dB. That comb-filters your hearing, first notch near ${fmt.hz(r.notch)}. Drag a cyan panel onto the glowing point.`;
  } else if (!goodTri) insight = `Your triangle is off by ${Math.round(triErr * 100)}%. Make the speaker-to-speaker distance match each speaker-to-ear distance so the stereo image locks in the middle.`;
  else if (!traps) insight = `Bass swings ${curve.spread.toFixed(0)} dB between ${Math.round(curve.worstPeak.f)} Hz and ${Math.round(curve.worstNull.f)} Hz. Panels on walls do little here: toggle corner bass traps and watch the lumps shrink.`;
  else insight = `Bass spread now ${curve.spread.toFixed(0)} dB. Fine-tune the seat between 34% and 42% of the length.`;

  return (
    <Panel title="Room simulator" accent="var(--color-cyan)" right={mixReady ? <Chip color="var(--color-green)">★ mix-ready</Chip> : <Chip color="var(--color-dim)">{uncovered.length} live reflections</Chip>}>
      <div className="grid sm:grid-cols-3 gap-x-4 gap-y-1 mb-3">
        <Slider label="Length" min={2.5} max={7} step={0.1} value={L} onChange={setL} format={(v) => `${v.toFixed(1)} m`} />
        <Slider label="Width" min={2} max={6} step={0.1} value={W} onChange={setW} format={(v) => `${v.toFixed(1)} m`} />
        <Slider label="Height" min={2.2} max={3.5} step={0.05} value={H} onChange={setH} format={(v) => `${v.toFixed(2)} m`} />
      </div>
      <div className="flex flex-wrap gap-2 items-center mb-3">
        <Toggle on={traps} onChange={setTraps} label="Corner bass traps" color="var(--color-violet)" />
        <Toggle on={showRays} onChange={setShowRays} label="Rays" color="var(--color-amber)" />
        <div className="flex-1" />
        <Button size="sm" onClick={() => setChair((c) => ({ ...c, y: L * 0.38 }))}>Seat at 38%</Button>
        <Button size="sm" onClick={addPanel} disabled={panels.length >= 8}>+ Panel</Button>
        <Button size="sm" variant="subtle" onClick={autoPanels}>Mirror trick ✨</Button>
      </div>
      <div ref={wrap} className="relative rounded-xl overflow-hidden bg-black/80 border border-line">
        <canvas ref={canvas} className="block touch-none" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
        <div className="absolute left-3 top-2 text-[10px] uppercase tracking-[0.14em] text-faint font-semibold hidden sm:block">Drag speakers, 🎧 chair and cyan panels</div>
      </div>

      <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
        <Readout label="Seat position" value={`${Math.round(seatPct * 100)}% of L`} color={goodSeat ? 'var(--color-green)' : 'var(--color-amber)'} />
        <Readout label="Triangle error" value={`${Math.round(triErr * 100)}%`} color={goodTri ? 'var(--color-green)' : 'var(--color-amber)'} />
        <Readout label="Bass spread" value={`${curve.spread.toFixed(0)} dB`} color={curve.spread < 14 ? 'var(--color-green)' : 'var(--color-red)'} />
        <Readout label="Live side reflections" value={`${sideRays.filter((r) => !r.covered).length}/${sideRays.length}`} color={sideCovered ? 'var(--color-green)' : 'var(--color-pink)'} />
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
          <Label>Bass response at your seat (20–300 Hz, axial modes)</Label>
          <div className="flex gap-3 text-[10px] font-mono">
            <span className="text-amber">┆ length</span><span className="text-pink">┆ width</span><span className="text-violet">┆ height</span>
          </div>
        </div>
        <div ref={gwrap} className="rounded-xl overflow-hidden bg-black/80 border border-line">
          <canvas ref={graph} className="block" />
        </div>
        <div className="mt-2 text-xs text-dim font-mono leading-relaxed">
          f = c / 2L → length {modes.L.slice(0, 4).map((f) => Math.round(f)).join(', ')} Hz · width {modes.W.slice(0, 3).map((f) => Math.round(f)).join(', ')} Hz · height {modes.H.slice(0, 2).map((f) => Math.round(f)).join(', ')} Hz
        </div>
      </div>

      {sideRays.length > 0 && (
        <div className="mt-3 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-xs">
            <thead><tr className="bg-panel-2 text-faint uppercase tracking-wider text-[10px]"><th className="text-left px-3 py-1.5">Reflection</th><th className="text-right px-3">Late by</th><th className="text-right px-3">Level</th><th className="text-right px-3">1st notch</th></tr></thead>
            <tbody>
              {rays.filter((r) => r.wall !== 'front').map((r, i) => (
                <tr key={i} className={`border-t border-line/60 ${r.covered ? 'text-faint' : ''}`}>
                  <td className="px-3 py-1"><span style={{ color: SPK_COLORS[r.spk] }}>{r.spk}</span> → {WALL_NAMES[r.wall]} {r.covered && '(absorbed)'}</td>
                  <td className="text-right px-3 font-mono">{r.extraMs.toFixed(1)} ms</td>
                  <td className="text-right px-3 font-mono">{r.levelDb.toFixed(1)} dB</td>
                  <td className="text-right px-3 font-mono">{fmt.hz(r.notch)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Label className="mt-2">Simplified model: axial modes only, ceiling reflection not shown (that is what a ceiling "cloud" panel is for).</Label>
      <Insight color={mixReady ? 'var(--color-green)' : 'var(--color-cyan)'}>{insight}</Insight>
    </Panel>
  );
}
