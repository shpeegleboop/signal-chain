import { engine, dbToGain } from './engine';

export interface StemDef {
  id: string;
  name: string;
  buffer: AudioBuffer;
  color?: string;
}

/**
 * One channel strip:
 *   source → clipGain → [insert chain] → fader → panner → (mute/solo gate) → analyser → out(bus)
 *                                                  └→ sends[i] (post-fader) → aux bus i
 */
export class Channel {
  readonly clipGain: GainNode;
  readonly fader: GainNode;
  readonly panner: StereoPannerNode;
  readonly gate: GainNode;
  readonly analyser: AnalyserNode;
  readonly sends: GainNode[] = [];
  private insertIn: AudioNode | null = null;
  private insertOut: AudioNode | null = null;
  muted = false;
  soloed = false;
  faderDb = 0;

  constructor(public stem: StemDef, out: AudioNode) {
    const ctx = engine.ctx;
    this.clipGain = ctx.createGain();
    this.fader = ctx.createGain();
    this.panner = ctx.createStereoPanner();
    // Mono-sum into the panner so pan uses an equal-power pan law (not stereo balance).
    this.panner.channelCount = 1;
    this.panner.channelCountMode = 'explicit';
    this.gate = ctx.createGain();
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.clipGain.connect(this.fader);
    this.fader.connect(this.panner).connect(this.gate).connect(this.analyser).connect(out);
  }

  /** Replace the insert chain between clip gain and fader. Pass nulls to clear. */
  setInsert(input: AudioNode | null, output: AudioNode | null) {
    this.clipGain.disconnect();
    if (this.insertOut) this.insertOut.disconnect(this.fader);
    this.insertIn = input;
    this.insertOut = output;
    if (input && output) {
      this.clipGain.connect(input);
      output.connect(this.fader);
    } else {
      this.clipGain.connect(this.fader);
    }
  }

  setFaderDb(db: number) {
    this.faderDb = db;
    this.fader.gain.setTargetAtTime(db <= -60 ? 0 : dbToGain(db), engine.now, 0.015);
  }

  setPan(p: number) {
    this.panner.pan.setTargetAtTime(Math.max(-1, Math.min(1, p)), engine.now, 0.015);
  }

  addSend(bus: AudioNode, levelDb = -Infinity) {
    const g = engine.ctx.createGain();
    g.gain.value = isFinite(levelDb) ? dbToGain(levelDb) : 0;
    this.gate.connect(g).connect(bus);
    this.sends.push(g);
    return g;
  }

  dispose() {
    [this.clipGain, this.fader, this.panner, this.gate, this.analyser, ...this.sends].forEach((n) => n.disconnect());
  }
}

/**
 * Plays a set of stems in perfect sync (looped by default), each through its own Channel,
 * summed into `bus` (which you can process) → engine.input.
 */
export class Multitrack {
  readonly channels: Channel[];
  readonly bus: GainNode;
  readonly busAnalyser: AnalyserNode;
  private sources: AudioBufferSourceNode[] = [];
  private startedAt = 0;
  playing = false;
  private unregister: () => void;

  constructor(stems: StemDef[], public loop = true) {
    const ctx = engine.ctx;
    this.bus = ctx.createGain();
    this.busAnalyser = ctx.createAnalyser();
    this.busAnalyser.fftSize = 2048;
    this.bus.connect(this.busAnalyser).connect(engine.input);
    this.channels = stems.map((s) => new Channel(s, this.bus));
    this.unregister = engine.onStopAll(() => this.stop());
  }

  get duration() {
    return Math.max(...this.channels.map((c) => c.stem.buffer.duration));
  }

  start(offset = 0) {
    this.stop();
    const ctx = engine.ctx;
    const when = ctx.currentTime + 0.05;
    this.sources = this.channels.map((ch) => {
      const src = ctx.createBufferSource();
      src.buffer = ch.stem.buffer;
      src.loop = this.loop;
      src.connect(ch.clipGain);
      src.start(when, offset);
      return src;
    });
    this.startedAt = when - offset;
    this.playing = true;
  }

  stop() {
    this.sources.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* noop */
      }
      s.disconnect();
    });
    this.sources = [];
    this.playing = false;
  }

  get position() {
    if (!this.playing) return 0;
    const t = engine.now - this.startedAt;
    return this.loop ? ((t % this.duration) + this.duration) % this.duration : Math.min(t, this.duration);
  }

  /** Apply mute/solo logic across channels. */
  updateMuteSolo() {
    const anySolo = this.channels.some((c) => c.soloed);
    this.channels.forEach((c) => {
      const audible = anySolo ? c.soloed : !c.muted;
      c.gate.gain.setTargetAtTime(audible ? 1 : 0, engine.now, 0.01);
    });
  }

  dispose() {
    this.stop();
    this.unregister();
    this.channels.forEach((c) => c.dispose());
    this.bus.disconnect();
    this.busAnalyser.disconnect();
  }
}
