import { getDemoSong, type DemoStemId } from '@/audio/demoSong';

/** A balanced, sensibly panned stereo mixdown of the demo song stems ("the mix you'd send to mastering"). */
const MIX: Record<DemoStemId, { db: number; pan: number }> = {
  kick: { db: 0, pan: 0 },
  snare: { db: -1, pan: 0 },
  hats: { db: -5, pan: 0.25 },
  bass: { db: -2, pan: 0 },
  gtrL: { db: -4, pan: -0.8 },
  gtrR: { db: -4, pan: 0.8 },
  keys: { db: -6, pan: -0.2 },
  vox: { db: -1, pan: 0 },
};

let cache: Promise<AudioBuffer> | null = null;

/** Renders (once) the demo mix to a stereo AudioBuffer peaking at about −6 dBFS. Engine must be started. */
export function getDemoMix(): Promise<AudioBuffer> {
  if (!cache) cache = render();
  return cache;
}

async function render(): Promise<AudioBuffer> {
  const song = await getDemoSong();
  const sr = song.stems[0].buffer.sampleRate;
  const len = Math.max(...song.stems.map((s) => s.buffer.length));
  const ctx = new OfflineAudioContext(2, len, sr);
  song.stems.forEach((s) => {
    const cfg = MIX[s.id as DemoStemId] ?? { db: -3, pan: 0 };
    const src = ctx.createBufferSource();
    src.buffer = s.buffer;
    const g = ctx.createGain();
    g.gain.value = Math.pow(10, cfg.db / 20);
    const p = ctx.createStereoPanner();
    p.pan.value = cfg.pan;
    src.connect(g).connect(p).connect(ctx.destination);
    src.start(0);
  });
  const out = await ctx.startRendering();
  let peak = 0;
  for (let c = 0; c < out.numberOfChannels; c++) {
    const d = out.getChannelData(c);
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; }
  }
  const k = peak > 0 ? 0.5 / peak : 1; // −6 dBFS peak: a healthy pre-master
  for (let c = 0; c < out.numberOfChannels; c++) {
    const d = out.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] *= k;
  }
  return out;
}
