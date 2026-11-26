import { engine } from './engine';

/** Create a buffer of white or pink noise. */
export function makeNoiseBuffer(ctx: BaseAudioContext, seconds = 2, kind: 'white' | 'pink' = 'white'): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  if (kind === 'white') {
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  } else {
    // Paul Kellet's refined pink noise filter
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  }
  return buf;
}

/**
 * A simple looping buffer player with a stable output node.
 * `out` persists across start/stop so you can wire your processing chain once.
 */
export class LoopPlayer {
  readonly out: GainNode;
  private src: AudioBufferSourceNode | null = null;
  private startedAt = 0;
  private offset = 0;
  playing = false;

  constructor(public buffer: AudioBuffer, private loop = true) {
    this.out = engine.ctx.createGain();
  }

  start(offset = 0, when = engine.now) {
    this.stop();
    const src = engine.ctx.createBufferSource();
    src.buffer = this.buffer;
    src.loop = this.loop;
    src.connect(this.out);
    src.onended = () => {
      if (this.src === src) this.playing = false;
    };
    src.start(when, offset % this.buffer.duration);
    this.src = src;
    this.startedAt = when - offset;
    this.offset = offset;
    this.playing = true;
  }

  stop() {
    if (this.src) {
      try {
        this.src.stop();
      } catch {
        /* already stopped */
      }
      this.src.disconnect();
      this.src = null;
    }
    this.playing = false;
  }

  /** Current playback position in seconds (wrapped for loops). */
  get position() {
    if (!this.playing) return 0;
    const t = engine.now - this.startedAt;
    return this.loop ? t % this.buffer.duration : Math.min(t, this.buffer.duration);
  }

  dispose() {
    this.stop();
    this.out.disconnect();
  }
}

/** Decode an audio file the user picked (File/Blob) into an AudioBuffer. */
export async function decodeFile(file: Blob): Promise<AudioBuffer> {
  const arr = await file.arrayBuffer();
  return await engine.ctx.decodeAudioData(arr);
}

/** Encode an AudioBuffer to a 16-bit PCM WAV Blob (for downloads). */
export function audioBufferToWav(buf: AudioBuffer): Blob {
  const ch = buf.numberOfChannels;
  const len = buf.length * ch * 2 + 44;
  const view = new DataView(new ArrayBuffer(len));
  const write = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  write(0, 'RIFF');
  view.setUint32(4, len - 8, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, ch, true);
  view.setUint32(24, buf.sampleRate, true);
  view.setUint32(28, buf.sampleRate * ch * 2, true);
  view.setUint16(32, ch * 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, buf.length * ch * 2, true);
  let o = 44;
  const chans = Array.from({ length: ch }, (_, i) => buf.getChannelData(i));
  for (let i = 0; i < buf.length; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, chans[c][i]));
      view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      o += 2;
    }
  }
  return new Blob([view], { type: 'audio/wav' });
}

/** Trigger a browser download of a Blob. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
