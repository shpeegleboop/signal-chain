import { createDrumKit, createGuitar, createPoly, useAudioResource } from './lib';
import { STYLE_INFO, type BarEvents, type BandStyle } from './band';

export interface BandMutes {
  drums?: boolean;
  bass?: boolean;
  comp?: boolean;
}

export type Band = ReturnType<typeof makeBand>;

function makeBand() {
  return { kit: createDrumKit(), bass: createPoly('bass'), gtr: createGuitar(), pad: createPoly('pad'), keys: createPoly('keys') };
}
function disposeBand(b: Band) {
  b.kit.dispose();
  b.bass.dispose();
  b.gtr.dispose();
  b.pad.dispose();
  b.keys.dispose();
}

/** The session band's instruments (null until created). */
export const useBand = () => useAudioResource(makeBand, disposeBand);

/** Play one bar of band events starting at audio time t0. spb = seconds per beat. */
export function playBar(band: Band, ev: BarEvents, t0: number, spb: number, st: BandStyle, mutes: BandMutes = {}) {
  if (!mutes.drums) ev.drums.forEach(([lane, b, v]) => band.kit.trigger(lane, t0 + b * spb, v));
  if (!mutes.bass) ev.bass.forEach(([m, b, d, v]) => band.bass.play([m], d * spb, t0 + b * spb, v));
  if (mutes.comp) return;
  const kind = STYLE_INFO[st].comp;
  ev.comp.forEach((e) => {
    const t = t0 + e.beat * spb;
    if (kind === 'keys') band.keys.play(e.midis, e.dur * spb, t, e.vel);
    else if (kind === 'pad') band.pad.play(e.midis, e.dur * spb, t, e.vel);
    else if (e.single || e.midis.length === 1) e.midis.forEach((m) => band.gtr.pluck(m, t, e.vel));
    else band.gtr.strum(e.midis, t, e.vel, e.dir ?? 'down', e.dur < 0.2 ? 0.008 : 0.016);
  });
  ev.pad.forEach((e) => band.pad.play(e.midis, e.dur * spb, t0 + e.beat * spb, e.vel));
}
