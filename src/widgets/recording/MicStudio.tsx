import { useCallback, useEffect, useRef, useState } from 'react';
import { engine } from '@/audio/engine';
import { audioBufferToWav, downloadBlob } from '@/audio/sources';
import { Button, Led, LevelMeter, Panel, PowerGate, Readout, Scope, Slider, Toggle, WaveformView, useThrottledState } from '@/design-system';
import { Insight, makeClick, playOnce, safeStop, type InsightTone } from './lib';

interface Take {
  id: number;
  buffer: AudioBuffer;
  peakDb: number;
  name: string;
}

type Status = 'idle' | 'asking' | 'ready' | 'denied' | 'error';

function coach(peak: number): { t: string; tone: InsightTone; label: string } {
  if (peak < -60) return { label: 'NO SIGNAL', tone: 'info', t: 'No signal. Is the right input selected? Is the mic muted (many USB mics have a mute button or tap-to-mute)?' };
  if (peak < -30) return { label: 'TOO QUIET', tone: 'warn', t: 'Too quiet. Move closer, or raise the input level: the gain knob on a USB mic, its companion app, or your OS sound settings (the browser can\'t change hardware gain).' };
  if (peak < -18) return { label: 'A BIT LOW', tone: 'info', t: 'A bit low but usable: 24-bit recording has plenty of headroom. Nudge it up so your loudest parts land in the green target zone.' };
  if (peak < -6) return { label: 'PERFECT', tone: 'good', t: 'Perfect! Peaks are in the −18 to −6 dBFS target zone: loud and clean, with headroom for the unexpected loud strum or belted note.' };
  if (peak < -1) return { label: 'HOT', tone: 'warn', t: 'Hot. You\'re close to the ceiling: back off a few dB or move back a little. Headroom is free; clipping is forever.' };
  return { label: 'TOO HOT', tone: 'bad', t: 'TOO HOT: you\'re hitting 0 dBFS. That\'s digital clipping and it can\'t be undone. Turn the gain down or back away from the mic.' };
}

function noiseVerdict(db: number) {
  if (db < -65) return 'Excellent: a very quiet room and a quiet mic.';
  if (db < -55) return 'Good: background noise will disappear under the performance.';
  if (db < -45) return 'Noisy: fans, traffic or a computer are audible. Turn off what you can, close windows, move away from the PC.';
  return 'Very noisy: you\'ll hear this between phrases. Find a quieter room or time, or get closer to the mic and lower its gain.';
}

function Inner({ bpm: bpm0 = 90 }: { bpm?: number }) {
  const [status, setStatus] = useState<Status>('idle');
  const [err, setErr] = useState('');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>('');
  const [monitor, setMonitor] = useState(false);
  const [countIn, setCountIn] = useState(true);
  const [clickOn, setClickOn] = useState(false);
  const [bpm, setBpm] = useState(bpm0);
  const [phase, setPhase] = useState<'idle' | 'count' | 'rec'>('idle');
  const [beat, setBeat] = useState(0);
  const [takes, setTakes] = useState<Take[]>([]);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [peak, setPeak] = useThrottledState(-90, 120);
  const [clip, setClip] = useState(false);
  const [noise, setNoise] = useState<number | null>(null);
  const [measuring, setMeasuring] = useState(false);

  const io = useRef<{
    stream: MediaStream;
    src: MediaStreamAudioSourceNode;
    an: AnalyserNode;
    proc: ScriptProcessorNode;
    sink: GainNode;
    mon: GainNode;
  } | null>(null);
  const rec = useRef<{ startAt: number; chunks: Float32Array[]; on: boolean }>({ startAt: 0, chunks: [], on: false });
  const peaks = useRef<{ t: number; db: number }[]>([]);
  const noiseAcc = useRef<{ sum: number; n: number } | null>(null);
  const timers = useRef<number[]>([]);
  const clickSrcs = useRef<AudioBufferSourceNode[]>([]);
  const playSrc = useRef<AudioBufferSourceNode | null>(null);
  const playStart = useRef<{ t: number; dur: number }>({ t: 0, dur: 1 });
  const takeNo = useRef(1);

  const teardown = useCallback(() => {
    const cur = io.current;
    if (!cur) return;
    cur.stream.getTracks().forEach((t) => t.stop());
    cur.proc.onaudioprocess = null;
    [cur.src, cur.an, cur.proc, cur.sink, cur.mon].forEach((n) => n.disconnect());
    io.current = null;
  }, []);

  const clearTimers = () => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
    clickSrcs.current.forEach(safeStop);
    clickSrcs.current = [];
  };

  const open = useCallback(
    async (id?: string) => {
      setStatus('asking');
      setErr('');
      teardown();
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not support microphone access (or the page is not served over HTTPS).');
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, ...(id ? { deviceId: { exact: id } } : {}) },
        });
        const ctx = engine.ctx;
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 2048;
        const proc = ctx.createScriptProcessor(4096, 1, 1);
        const sink = ctx.createGain();
        sink.gain.value = 0;
        const mon = ctx.createGain();
        mon.gain.value = 0;
        src.connect(an);
        src.connect(proc).connect(sink).connect(engine.input);
        src.connect(mon).connect(engine.input);
        proc.onaudioprocess = (e) => {
          const d = e.inputBuffer.getChannelData(0);
          const r = rec.current;
          if (r.on && e.playbackTime + e.inputBuffer.duration >= r.startAt) {
            const skip = Math.max(0, Math.floor((r.startAt - e.playbackTime) * ctx.sampleRate));
            r.chunks.push(d.slice(skip));
          }
          const na = noiseAcc.current;
          if (na) {
            for (let i = 0; i < d.length; i++) na.sum += d[i] * d[i];
            na.n += d.length;
          }
        };
        io.current = { stream, src, an, proc, sink, mon };
        setStatus('ready');
        const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
        setDevices(list);
        const used = stream.getAudioTracks()[0]?.getSettings().deviceId;
        if (used) setDeviceId(used);
      } catch (e) {
        const name = (e as { name?: string }).name;
        if (name === 'NotAllowedError' || name === 'SecurityError') {
          setStatus('denied');
        } else {
          setStatus('error');
          setErr((e as Error).message || String(e));
        }
      }
    },
    [teardown],
  );

  useEffect(() => {
    const off = engine.onStopAll(() => {
      safeStop(playSrc.current);
      setPlayingId(null);
    });
    return () => {
      off();
      clearTimers();
      safeStop(playSrc.current);
      teardown();
    };
  }, [teardown]);

  useEffect(() => {
    io.current?.mon.gain.setTargetAtTime(monitor ? 1 : 0, engine.now, 0.02);
  }, [monitor, status]);

  const onLevel = useCallback(
    (p: number) => {
      const now = performance.now();
      peaks.current.push({ t: now, db: p });
      while (peaks.current.length && now - peaks.current[0].t > 2000) peaks.current.shift();
      const mx = peaks.current.reduce((a, b) => Math.max(a, b.db), -90);
      setPeak(mx);
      if (p > -0.3) setClip(true);
    },
    [setPeak],
  );

  const scheduleClicks = (from: number, beats: number, spb: number) => {
    const hi = makeClick(true), lo = makeClick(false);
    for (let i = 0; i < beats; i++) {
      clickSrcs.current.push(playOnce(i % 4 === 0 ? hi : lo, engine.input, from + i * spb, 0, undefined, 0.8));
    }
  };

  const startRec = () => {
    if (!io.current) return;
    clearTimers();
    safeStop(playSrc.current);
    setPlayingId(null);
    const spb = 60 / bpm;
    const now = engine.now + 0.1;
    const startAt = countIn ? now + spb * 4 : now;
    if (countIn) {
      scheduleClicks(now, 4, spb);
      setPhase('count');
      for (let i = 0; i < 4; i++) timers.current.push(window.setTimeout(() => setBeat(i + 1), (0.1 + i * spb) * 1000));
      timers.current.push(window.setTimeout(() => setPhase('rec'), (startAt - engine.now) * 1000));
    } else setPhase('rec');
    if (clickOn) scheduleClicks(startAt, 4 * 64, spb); // click continues for up to 64 bars
    rec.current = { startAt, chunks: [], on: true };
  };

  const stopRec = () => {
    clearTimers();
    const r = rec.current;
    r.on = false;
    setPhase('idle');
    setBeat(0);
    const len = r.chunks.reduce((a, c) => a + c.length, 0);
    if (len < engine.ctx.sampleRate * 0.2) return;
    const data = new Float32Array(len);
    let o = 0;
    let pk = 0;
    r.chunks.forEach((c) => {
      data.set(c, o);
      o += c.length;
    });
    for (let i = 0; i < data.length; i++) pk = Math.max(pk, Math.abs(data[i]));
    const buf = engine.ctx.createBuffer(1, len, engine.ctx.sampleRate);
    buf.copyToChannel(data, 0);
    const n = takeNo.current++;
    setTakes((t) => [...t, { id: n, buffer: buf, peakDb: pk > 0 ? 20 * Math.log10(pk) : -90, name: `Take ${n}` }]);
  };

  const play = (t: Take) => {
    safeStop(playSrc.current);
    if (playingId === t.id) {
      setPlayingId(null);
      return;
    }
    const s = playOnce(t.buffer, engine.input);
    s.onended = () => {
      if (playSrc.current === s) setPlayingId(null);
    };
    playSrc.current = s;
    playStart.current = { t: engine.now, dur: t.buffer.duration };
    setPlayingId(t.id);
  };

  const measureNoise = () => {
    noiseAcc.current = { sum: 0, n: 0 };
    setMeasuring(true);
    setNoise(null);
    timers.current.push(
      window.setTimeout(() => {
        const na = noiseAcc.current;
        noiseAcc.current = null;
        setMeasuring(false);
        if (na && na.n) setNoise(10 * Math.log10(na.sum / na.n + 1e-12));
      }, 3000),
    );
  };

  if (status !== 'ready') {
    return (
      <Panel title="Mic Input Studio" accent="#5dff9e">
        <div className="flex flex-col items-center text-center gap-4 py-6">
          <div className="w-20 h-20 rounded-full border-2 border-green/60 flex items-center justify-center shadow-[0_0_30px_rgba(93,255,158,.3)] text-3xl">🎙️</div>
          <div className="max-w-md text-sm text-dim leading-relaxed">
            Use your <b className="text-text">phone, USB mic or laptop mic</b> as a real recording input. Audio stays in your browser; nothing is uploaded. We
            turn off the browser's echo cancellation, noise suppression and auto-gain so you hear what your mic really captures.
          </div>
          {status === 'denied' && (
            <Insight tone="bad">
              Microphone access was blocked. Click the lock/mic icon in your browser's address bar, allow the microphone for this site, then try again. (On phones,
              also check the browser's permission in system settings.)
            </Insight>
          )}
          {status === 'error' && <Insight tone="bad">Couldn't open the mic: {err}</Insight>}
          <Button variant="primary" size="lg" onClick={() => open()} disabled={status === 'asking'}>
            {status === 'asking' ? 'Waiting for permission…' : 'Enable microphone'}
          </Button>
          <div className="text-[11px] text-faint">Use headphones if you turn on monitoring, or you'll get feedback.</div>
        </div>
      </Panel>
    );
  }

  const c = coach(peak);
  const recording = phase !== 'idle';
  return (
    <Panel
      title="Mic Input Studio"
      accent="#5dff9e"
      right={
        <div className="flex items-center gap-2">
          <Led on={phase === 'rec'} color="#ff4d5e" size={10} />
          <span className="font-mono text-xs text-dim">{phase === 'rec' ? 'REC' : phase === 'count' ? `COUNT ${beat}` : 'READY'}</span>
        </div>
      }
    >
      <div className="grid md:grid-cols-[auto_1fr] gap-5 items-start">
        <div className="flex gap-3 items-stretch">
          <div className="relative">
            <LevelMeter analyser={io.current?.an ?? null} height={190} width={18} onLevel={onLevel} />
            {/* target zone −18..−6 dBFS */}
            <div
              className="absolute left-0 pointer-events-none border-y border-green/70"
              style={{ width: 18, top: 190 - ((-6 + 60) / 63) * 190, height: ((12) / 63) * 190, background: 'rgba(93,255,158,.12)', boxShadow: '0 0 10px rgba(93,255,158,.4)' }}
            />
          </div>
          <div className="flex flex-col gap-2 justify-between">
            <Readout label="Peak (2 s)" value={peak < -60 ? '−∞' : `${peak.toFixed(1)}`} color={c.tone === 'good' ? '#5dff9e' : c.tone === 'bad' ? '#ff4d5e' : '#ffb547'} />
            <Readout label="Coach" value={c.label} color={c.tone === 'good' ? '#5dff9e' : c.tone === 'bad' ? '#ff4d5e' : c.tone === 'warn' ? '#ffb547' : '#35e0ff'} />
            <button type="button" onClick={() => setClip(false)} className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-dim font-semibold" title="Click to reset">
              <Led on={clip} color="#ff4d5e" size={10} /> Clip {clip ? '(reset)' : ''}
            </button>
          </div>
        </div>
        <div className="space-y-3 min-w-0">
          <Scope analyser={io.current?.an ?? null} height={100} color="#5dff9e" gain={2} />
          <div className="flex flex-wrap gap-2 items-center">
            {!recording ? (
              <Button variant="danger" onClick={startRec}>
                ● Record take
              </Button>
            ) : (
              <Button variant="primary" onClick={stopRec}>
                ■ Stop
              </Button>
            )}
            <Button size="sm" onClick={measureNoise} disabled={measuring || recording}>
              {measuring ? 'Stay silent… 3 s' : 'Measure room noise'}
            </Button>
            {devices.length > 1 && (
              <select
                className="bg-panel-2 border border-line-2 rounded-lg text-xs px-2 py-1.5 max-w-[220px]"
                value={deviceId}
                onChange={(e) => {
                  setDeviceId(e.target.value);
                  open(e.target.value);
                }}
              >
                {devices.map((d, i) => (
                  <option key={d.deviceId || i} value={d.deviceId}>
                    {d.label || `Input ${i + 1}`}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 items-center">
            <Toggle on={countIn} onChange={setCountIn} label="1-bar count-in" />
            <Toggle on={clickOn} onChange={setClickOn} label="Click during take" color="var(--color-amber)" />
            <Toggle on={monitor} onChange={setMonitor} label="Monitor (headphones!)" color="var(--color-red)" />
          </div>
          <Slider label="Tempo" value={bpm} min={50} max={180} step={1} onChange={setBpm} format={(v) => `${v} BPM`} />
          {noise !== null && (
            <Insight tone={noise < -55 ? 'good' : noise < -45 ? 'warn' : 'bad'}>
              Room noise floor: <b className="font-mono">{noise.toFixed(1)} dBFS RMS</b>. {noiseVerdict(noise)}
            </Insight>
          )}
        </div>
      </div>
      <div className="mt-4">
        <Insight tone={c.tone}>{c.t}</Insight>
      </div>
      {monitor && (
        <div className="mt-2 text-[11px] text-faint">
          Browser monitoring adds latency (often 20–60 ms). For playing along, use your USB mic's headphone jack (zero-latency direct monitoring) instead.
        </div>
      )}
      <div className="mt-5 space-y-3">
        <div className="text-[10px] uppercase tracking-[0.14em] text-dim font-semibold">Takes ({takes.length})</div>
        {takes.length === 0 && <div className="text-sm text-faint">No takes yet. Record a few: three to six full takes is the pro habit.</div>}
        {takes.map((t) => (
          <div key={t.id} className="rounded-xl border border-line bg-panel-2/50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-3">
                <span className="font-display font-semibold">{t.name}</span>
                <span className="font-mono text-[11px] text-dim">{t.buffer.duration.toFixed(1)} s</span>
                <span className={`font-mono text-[11px] ${t.peakDb > -1 ? 'text-red' : t.peakDb > -18 ? 'text-green' : 'text-amber'}`}>peak {t.peakDb.toFixed(1)} dBFS</span>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" active={playingId === t.id} onClick={() => play(t)}>
                  {playingId === t.id ? '■ Stop' : '▶ Play'}
                </Button>
                <Button size="sm" onClick={() => downloadBlob(audioBufferToWav(t.buffer), `signal-path-${t.name.toLowerCase().replace(' ', '-')}.wav`)}>
                  ⤓ WAV
                </Button>
                <Button
                  size="sm"
                  variant="subtle"
                  onClick={() => {
                    if (playingId === t.id) safeStop(playSrc.current);
                    setTakes((all) => all.filter((x) => x.id !== t.id));
                  }}
                >
                  ✕
                </Button>
              </div>
            </div>
            <WaveformView
              buffer={t.buffer}
              height={64}
              color={t.peakDb > -1 ? '#ff4d5e' : '#5dff9e'}
              playhead={playingId === t.id ? () => Math.min(1, (engine.now - playStart.current.t) / playStart.current.dur) : undefined}
            />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function MicStudio(props: { bpm?: number }) {
  return (
    <PowerGate label="Power on the booth">
      <Inner {...props} />
    </PowerGate>
  );
}
