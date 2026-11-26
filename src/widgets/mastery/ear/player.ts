import { engine } from '@/audio/engine';

export interface PlayApi {
  ctx: AudioContext;
  /** per-play output (fades in/out, disconnected on stop) */
  out: GainNode;
  /** start time (ctx seconds) */
  t0: number;
  /** schedule a buffer; `when` is relative to t0 */
  buffer: (buf: AudioBuffer, o?: { when?: number; offset?: number; dur?: number; dest?: AudioNode }) => AudioBufferSourceNode;
  /** register a node so it gets disconnected when this play ends */
  keep: <T extends AudioNode>(n: T) => T;
}

interface Entry {
  gain: GainNode;
  nodes: AudioNode[];
  srcs: AudioScheduledSourceNode[];
  timer: number;
}

/** One-shot audition player: each play() cleanly replaces the previous one. */
export class EarPlayer {
  readonly out: GainNode;
  private cur: Entry | null = null;

  constructor() {
    this.out = engine.ctx.createGain();
    this.out.gain.value = 0.75;
    this.out.connect(engine.input);
  }

  /** `fn` builds the graph and returns its duration in seconds. */
  play(fn: (p: PlayApi) => number, onEnd?: () => void) {
    this.stop();
    const ctx = engine.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.out);
    const t0 = ctx.currentTime + 0.03;
    gain.gain.setTargetAtTime(1, t0, 0.004);
    const entry: Entry = { gain, nodes: [], srcs: [], timer: 0 };
    const api: PlayApi = {
      ctx,
      out: gain,
      t0,
      keep: (n) => {
        entry.nodes.push(n);
        return n;
      },
      buffer: (buf, o = {}) => {
        const s = ctx.createBufferSource();
        s.buffer = buf;
        s.connect(o.dest ?? gain);
        s.start(t0 + (o.when ?? 0), o.offset ?? 0, o.dur);
        entry.srcs.push(s);
        return s;
      },
    };
    const dur = fn(api);
    gain.gain.setTargetAtTime(0, t0 + Math.max(0.05, dur - 0.05), 0.015);
    entry.timer = window.setTimeout(() => {
      if (this.cur === entry) this.cur = null;
      this.cleanup(entry);
      onEnd?.();
    }, (dur + 0.25) * 1000);
    this.cur = entry;
  }

  stop() {
    const e = this.cur;
    if (!e) return;
    this.cur = null;
    clearTimeout(e.timer);
    e.gain.gain.cancelScheduledValues(engine.now);
    e.gain.gain.setTargetAtTime(0, engine.now, 0.01);
    window.setTimeout(() => this.cleanup(e), 80);
  }

  private cleanup(e: Entry) {
    e.srcs.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
      s.disconnect();
    });
    e.nodes.forEach((n) => n.disconnect());
    e.gain.disconnect();
    e.srcs = [];
    e.nodes = [];
  }

  dispose() {
    this.stop();
    window.setTimeout(() => this.out.disconnect(), 100);
  }
}
