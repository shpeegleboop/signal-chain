import * as Tone from 'tone';
import { create } from 'zustand';

/**
 * SIGNAL PATH audio engine.
 *
 * One shared AudioContext for the whole app. Everything a widget plays should end
 * at `engine.input` (NOT ctx.destination) so it passes the master volume and the
 * hearing-safety limiter.
 *
 *   widget nodes → engine.input → masterGain → safetyLimiter → masterAnalyser → destination
 *
 * Tone.js shares the same context, so Tone nodes can be connected with
 * `toneNode.connect(engine.input)` (Tone accepts native AudioNodes).
 */

interface EngineState {
  started: boolean;
  masterVolume: number; // 0..1 linear
  setStarted: (v: boolean) => void;
  setMasterVolume: (v: number) => void;
}

export const useEngineStore = create<EngineState>((set) => ({
  started: false,
  masterVolume: 0.7,
  setStarted: (started) => set({ started }),
  setMasterVolume: (masterVolume) => {
    engine.setMasterVolume(masterVolume);
    set({ masterVolume });
  },
}));

class Engine {
  private _ctx: AudioContext | null = null;
  private _input: GainNode | null = null;
  private _master: GainNode | null = null;
  private _limiter: DynamicsCompressorNode | null = null;
  private _analyser: AnalyserNode | null = null;
  private stopHandlers = new Set<() => void>();

  /** Must be called from a user gesture (click/key). Safe to call repeatedly. */
  async start(): Promise<AudioContext> {
    if (!this._ctx) {
      const ctx = new AudioContext({ latencyHint: 'interactive' });
      Tone.setContext(ctx);
      const input = ctx.createGain();
      const master = ctx.createGain();
      master.gain.value = useEngineStore.getState().masterVolume;
      // Hearing-safety brickwall-ish limiter on the master bus.
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -3;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.1;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      input.connect(master).connect(limiter).connect(analyser).connect(ctx.destination);
      this._ctx = ctx;
      this._input = input;
      this._master = master;
      this._limiter = limiter;
      this._analyser = analyser;
    }
    if (this._ctx.state !== 'running') await this._ctx.resume();
    await Tone.start();
    useEngineStore.getState().setStarted(true);
    return this._ctx;
  }

  get started() {
    return !!this._ctx && this._ctx.state === 'running';
  }

  /** The AudioContext. Throws if the engine hasn't been started — gate UI with <PowerGate>. */
  get ctx(): AudioContext {
    if (!this._ctx) throw new Error('Audio engine not started. Wrap the widget in <PowerGate>.');
    return this._ctx;
  }

  /** Connect everything you want to hear here. */
  get input(): GainNode {
    if (!this._input) throw new Error('Audio engine not started.');
    return this._input;
  }

  /** Post-limiter analyser of everything the app outputs. */
  get masterAnalyser(): AnalyserNode {
    if (!this._analyser) throw new Error('Audio engine not started.');
    return this._analyser;
  }

  get now(): number {
    return this._ctx ? this._ctx.currentTime : 0;
  }

  setMasterVolume(v: number) {
    if (this._master && this._ctx) this._master.gain.setTargetAtTime(v, this._ctx.currentTime, 0.02);
  }

  /**
   * Register a stop handler. Calling `engine.stopAll()` (e.g. the global stop button / route change)
   * invokes every registered handler. Returns an unregister function — call it on unmount.
   */
  onStopAll(fn: () => void): () => void {
    this.stopHandlers.add(fn);
    return () => this.stopHandlers.delete(fn);
  }

  stopAll() {
    this.stopHandlers.forEach((fn) => {
      try {
        fn();
      } catch {
        /* ignore */
      }
    });
    try {
      Tone.getTransport().stop();
    } catch {
      /* ignore */
    }
  }
}

export const engine = new Engine();

/** dB ↔ linear helpers */
export const dbToGain = (db: number) => Math.pow(10, db / 20);
export const gainToDb = (g: number) => (g <= 0 ? -Infinity : 20 * Math.log10(g));
