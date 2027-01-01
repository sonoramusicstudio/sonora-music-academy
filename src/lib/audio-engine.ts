// SONORA Web Audio Engine — graph management, AudioWorklet with native fallback,
// source generation, metering lifecycle and explicit resource cleanup.

import {
  biquadCoefficients, cascadeMagnitudeDb, clamp, dbToLinear, estimateTruePeak,
  generateTestSignal, kWeightApprox, linearToDb, phaseCorrelation, rms, staticGainReductionDb,
  type BiquadCoeffs, type TestSignalKind,
} from './dsp';

export interface EqBandSettings {
  enabled: boolean;
  type: 'peaking' | 'lowshelf' | 'highshelf';
  freq: number;
  gain: number;
  q: number;
}

export interface CompressorSettings {
  enabled: boolean;
  threshold: number;
  ratio: number;
  attack: number; // seconds
  release: number; // seconds
  knee: number;
  makeup: number; // dB
}

export interface LimiterSettings {
  enabled: boolean;
  ceiling: number; // dBFS
  inputGain: number; // dB
}

export interface ReverbSettings {
  enabled: boolean;
  roomSize: number; // seconds of IR decay
  damping: number; // 0..1
  preDelay: number; // seconds
  mix: number; // 0..1
}

export interface DelaySettings {
  enabled: boolean;
  time: number; // seconds
  feedback: number; // 0..0.9
  mix: number; // 0..1
}

export interface LabSettings {
  source: TestSignalKind;
  frequency: number;
  inputGain: number; // dB
  hpfEnabled: boolean;
  hpfFreq: number;
  lpfEnabled: boolean;
  lpfFreq: number;
  eq: EqBandSettings[];
  compressor: CompressorSettings;
  limiter: LimiterSettings;
  reverb: ReverbSettings;
  delay: DelaySettings;
  saturation: number; // dB drive, 0 = bypass
}

export const DEFAULT_LAB_SETTINGS: LabSettings = {
  source: 'sawtooth',
  frequency: 220,
  inputGain: -6,
  hpfEnabled: false, hpfFreq: 80,
  lpfEnabled: false, lpfFreq: 12000,
  eq: [
    { enabled: true, type: 'peaking', freq: 1000, gain: 0, q: 1 },
    { enabled: false, type: 'lowshelf', freq: 200, gain: 0, q: 0.7 },
    { enabled: false, type: 'highshelf', freq: 4000, gain: 0, q: 0.7 },
  ],
  compressor: { enabled: false, threshold: -24, ratio: 4, attack: 0.01, release: 0.15, knee: 6, makeup: 0 },
  limiter: { enabled: true, ceiling: -1, inputGain: 0 },
  reverb: { enabled: false, roomSize: 1.2, damping: 0.5, preDelay: 0.02, mix: 0.25 },
  delay: { enabled: false, time: 0.3, feedback: 0.35, mix: 0.25 },
  saturation: 0,
};

export interface MeteringSnapshot {
  peakDb: number;
  rmsDb: number;
  lufsApprox: number;
  truePeakDb: number;
  phaseCorrelation: number;
  gainReductionDb: number;
  workletActive: boolean;
  sampleRate: number;
}

export function computeEqResponse(settings: LabSettings, sampleRate = 48000, points = 128): { freq: number; db: number }[] {
  const coeffs: BiquadCoeffs[] = [];
  if (settings.hpfEnabled) coeffs.push(biquadCoefficients('highpass', sampleRate, settings.hpfFreq, 0.707));
  if (settings.lpfEnabled) coeffs.push(biquadCoefficients('lowpass', sampleRate, settings.lpfFreq, 0.707));
  for (const band of settings.eq) {
    if (band.enabled && Math.abs(band.gain) > 0.01) {
      coeffs.push(biquadCoefficients(band.type, sampleRate, band.freq, band.q, band.gain));
    }
  }
  const result: { freq: number; db: number }[] = [];
  for (let i = 0; i < points; i++) {
    const freq = 20 * Math.pow(1000, i / (points - 1)); // 20 Hz .. 20 kHz log
    result.push({ freq, db: coeffs.length ? cascadeMagnitudeDb(coeffs, freq, sampleRate) : 0 });
  }
  return result;
}

/** Deterministic offline EQ + metering analysis used by tests and educational readouts. */
export function analyzeBufferOffline(
  samples: Float32Array,
  sampleRate: number,
  settings: LabSettings = DEFAULT_LAB_SETTINGS,
): MeteringSnapshot {
  const coeffs: BiquadCoeffs[] = [];
  if (settings.hpfEnabled) coeffs.push(biquadCoefficients('highpass', sampleRate, settings.hpfFreq, 0.707));
  if (settings.lpfEnabled) coeffs.push(biquadCoefficients('lowpass', sampleRate, settings.lpfFreq, 0.707));
  for (const band of settings.eq) {
    if (band.enabled && Math.abs(band.gain) > 0.01) {
      coeffs.push(biquadCoefficients(band.type, sampleRate, band.freq, band.q, band.gain));
    }
  }
  // Transposed Direct Form II state per biquad
  const states = coeffs.map(() => ({ s1: 0, s2: 0 }));
  const gains = dbToLinear(settings.inputGain + (settings.compressor.enabled ? settings.compressor.makeup : 0));
  const ceilingLin = dbToLinear(settings.limiter.enabled ? settings.limiter.ceiling : 0);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    let x = samples[i] * gains;
    for (let k = 0; k < coeffs.length; k++) {
      const c = coeffs[k];
      const st = states[k];
      const y = c.b0 * x + st.s1;
      st.s1 = c.b1 * x - c.a1 * y + st.s2;
      st.s2 = c.b2 * x - c.a2 * y;
      x = y;
    }
    out[i] = settings.limiter.enabled ? clamp(x, -ceilingLin, ceilingLin) : x;
  }
  const weighted = kWeightApprox(out, sampleRate);
  return {
    peakDb: linearToDb(peakOf(out)),
    rmsDb: linearToDb(rms(out)),
    lufsApprox: rms(weighted) > 0 ? -0.691 + 10 * Math.log10(rms(weighted) ** 2) : -120,
    truePeakDb: linearToDb(estimateTruePeak(out)),
    phaseCorrelation: 1,
    gainReductionDb: settings.compressor.enabled
      ? staticGainReductionDb(linearToDb(peakOf(samples)) + settings.inputGain, {
          thresholdDb: settings.compressor.threshold,
          ratio: settings.compressor.ratio,
          attackMs: settings.compressor.attack * 1000,
          releaseMs: settings.compressor.release * 1000,
          kneeDb: settings.compressor.knee,
        })
      : 0,
    workletActive: false,
    sampleRate,
  };
}

function peakOf(a: Float32Array): number {
  let m = 0;
  for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i]));
  return m;
}

/** Real-time Web Audio graph for the SONORA Audio Lab. */
export class SonoraAudioEngine {
  private ctx: AudioContext | null = null;
  private sourceNode: AudioBufferSourceNode | OscillatorNode | MediaStreamAudioSourceNode | null = null;
  private mediaStream: MediaStream | null = null;
  private inputGain: GainNode | null = null;
  private hpf: BiquadFilterNode | null = null;
  private lpf: BiquadFilterNode | null = null;
  private eqNodes: BiquadFilterNode[] = [];
  private compressor: DynamicsCompressorNode | null = null;
  private makeupGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private reverbPreDelay: DelayNode | null = null;
  private convolver: ConvolverNode | null = null;
  private reverbWet: GainNode | null = null;
  private reverbDry: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayWet: GainNode | null = null;
  private delayDry: GainNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private shaperNode: WaveShaperNode | null = null;
  private analyser: AnalyserNode | null = null;
  private outputGain: GainNode | null = null;
  private workletLoaded = false;
  private running = false;
  private settings: LabSettings = DEFAULT_LAB_SETTINGS;

  get sampleRate(): number { return this.ctx?.sampleRate ?? 48000; }
  get isRunning(): boolean { return this.running; }
  get usesWorklet(): boolean { return this.workletLoaded && !!this.workletNode; }

  async init(): Promise<void> {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('Web Audio API is not supported in this browser.');
    const ctx = new Ctor();
    this.ctx = ctx;

    this.inputGain = ctx.createGain();
    this.hpf = ctx.createBiquadFilter(); this.hpf.type = 'highpass';
    this.lpf = ctx.createBiquadFilter(); this.lpf.type = 'lowpass';
    this.eqNodes = [0, 1, 2].map(() => {
      const n = ctx.createBiquadFilter();
      n.type = 'peaking';
      return n;
    });
    this.compressor = ctx.createDynamicsCompressor();
    this.makeupGain = ctx.createGain();
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.001;
    this.limiter.release.value = 0.05;
    this.limiter.knee.value = 0;

    this.reverbPreDelay = ctx.createDelay(1);
    this.convolver = ctx.createConvolver();
    this.reverbWet = ctx.createGain();
    this.reverbDry = ctx.createGain();
    this.delayNode = ctx.createDelay(2);
    this.delayFeedback = ctx.createGain();
    this.delayWet = ctx.createGain();
    this.delayDry = ctx.createGain();
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.75;
    this.outputGain = ctx.createGain();
    this.outputGain.gain.value = 0.6;

    // Main serial path
    this.inputGain.connect(this.hpf);
    this.hpf.connect(this.lpf);
    let cursor: AudioNode = this.lpf;
    for (const eq of this.eqNodes) { cursor.connect(eq); cursor = eq; }
    cursor.connect(this.compressor);
    this.compressor.connect(this.makeupGain);
    this.makeupGain.connect(this.limiter);

    // Reverb parallel send from limiter output
    this.limiter.connect(this.reverbDry);
    this.limiter.connect(this.reverbPreDelay);
    this.reverbPreDelay.connect(this.convolver);
    this.convolver.connect(this.reverbWet);
    this.reverbDry.connect(this.delayDry);
    this.reverbWet.connect(this.delayDry);

    // Delay parallel send
    this.delayDry.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delayWet);
    this.delayDry.connect(this.analyser);
    this.delayWet.connect(this.analyser);
    this.analyser.connect(this.outputGain);
    this.outputGain.connect(ctx.destination);

    // Load AudioWorklet asynchronously; keep native WaveShaper fallback
    try {
      if (ctx.audioWorklet) {
        await ctx.audioWorklet.addModule(`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/audio-processor.js`);
        this.workletLoaded = true;
        this.workletNode = new AudioWorkletNode(ctx, 'sonora-saturation');
        this.analyser.disconnect();
        this.analyser.connect(this.workletNode);
        this.workletNode.connect(this.outputGain);
      }
    } catch {
      this.workletLoaded = false;
      this.shaperNode = ctx.createWaveShaper();
      this.shaperNode.curve = this.makeSaturationCurve(0) as Float32Array<ArrayBuffer>;
      this.analyser.disconnect();
      this.analyser.connect(this.shaperNode);
      this.shaperNode.connect(this.outputGain);
    }

    this.applySettings(this.settings);
  }

  private makeSaturationCurve(driveDb: number): Float32Array {
    const n = 2048;
    const curve = new Float32Array(n);
    const gain = Math.pow(10, driveDb / 20);
    const norm = Math.max(1, Math.tanh(gain));
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(x * gain) / norm;
    }
    return curve;
  }

  private buildImpulseResponse(seconds: number, damping: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.max(1, Math.floor(ctx.sampleRate * clamp(seconds, 0.15, 4)));
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2 + damping * 4);
        data[i] = (Math.random() * 2 - 1) * decay * (1 - damping * 0.5);
      }
    }
    return buffer;
  }

  applySettings(settings: LabSettings): void {
    this.settings = settings;
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const setParam = (p: AudioParam, v: number) => p.setTargetAtTime(v, now, 0.015);

    setParam(this.inputGain!.gain, dbToLinear(clamp(settings.inputGain, -60, 12)));
    this.hpf!.frequency.setTargetAtTime(clamp(settings.hpfFreq, 20, 10000), now, 0.015);
    this.hpf!.Q.value = 0.707;
    this.lpf!.frequency.setTargetAtTime(clamp(settings.lpfFreq, 100, 20000), now, 0.015);
    this.lpf!.Q.value = 0.707;

    settings.eq.forEach((band, i) => {
      const node = this.eqNodes[i];
      node.type = band.type;
      node.frequency.setTargetAtTime(clamp(band.freq, 20, 20000), now, 0.015);
      node.Q.setTargetAtTime(clamp(band.q, 0.1, 20), now, 0.015);
      node.gain.setTargetAtTime(band.enabled ? clamp(band.gain, -24, 24) : 0, now, 0.015);
    });

    const c = settings.compressor;
    setParam(this.compressor!.threshold, c.enabled ? clamp(c.threshold, -60, 0) : 0);
    setParam(this.compressor!.ratio, c.enabled ? clamp(c.ratio, 1, 20) : 1);
    setParam(this.compressor!.attack, clamp(c.attack, 0.001, 0.5));
    setParam(this.compressor!.release, clamp(c.release, 0.01, 1.5));
    setParam(this.compressor!.knee, clamp(c.knee, 0, 40));
    setParam(this.makeupGain!.gain, c.enabled ? dbToLinear(clamp(c.makeup, -12, 24)) : 1);

    const lim = settings.limiter;
    setParam(this.limiter!.threshold, lim.enabled ? clamp(lim.ceiling, -24, 0) : 0);
    setParam(this.limiter!.ratio, lim.enabled ? 20 : 1);

    const rev = settings.reverb;
    setParam(this.reverbDry!.gain, rev.enabled ? 1 - rev.mix : 1);
    setParam(this.reverbWet!.gain, rev.enabled ? rev.mix : 0);
    setParam(this.reverbPreDelay!.delayTime, clamp(rev.preDelay, 0, 0.5));
    if (rev.enabled) this.convolver!.buffer = this.buildImpulseResponse(rev.roomSize, rev.damping);

    const dly = settings.delay;
    setParam(this.delayDry!.gain, dly.enabled ? 1 - dly.mix : 1);
    setParam(this.delayWet!.gain, dly.enabled ? dly.mix : 0);
    setParam(this.delayNode!.delayTime, clamp(dly.time, 0.01, 1.8));
    setParam(this.delayFeedback!.gain, dly.enabled ? clamp(dly.feedback, 0, 0.88) : 0);

    if (this.workletNode) {
      this.workletNode.parameters.get('drive')?.setTargetAtTime(settings.saturation, now, 0.02);
      this.workletNode.parameters.get('mix')?.setTargetAtTime(settings.saturation > 0 ? 1 : 0, now, 0.02);
    } else if (this.shaperNode) {
      this.shaperNode.curve = this.makeSaturationCurve(settings.saturation > 0 ? settings.saturation : 0) as Float32Array<ArrayBuffer>;
      this.shaperNode.oversample = '2x';
    }
  }

  private stopSource(): void {
    try {
      if (this.sourceNode && 'stop' in this.sourceNode) this.sourceNode.stop();
    } catch { /* already stopped */ }
    this.sourceNode?.disconnect();
    this.sourceNode = null;
    this.mediaStream?.getTracks().forEach((tr) => tr.stop());
    this.mediaStream = null;
    this.running = false;
  }

  async startSource(kind: TestSignalKind | 'microphone', frequency = 220): Promise<void> {
    await this.init();
    this.stopSource();
    const ctx = this.ctx!;
    if (kind === 'microphone') {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone input is unavailable.');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;
      this.sourceNode = ctx.createMediaStreamSource(stream);
    } else {
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
      buffer.copyToChannel(generateTestSignal(kind, ctx.sampleRate, 2, frequency) as Float32Array<ArrayBuffer>, 0);
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.loop = true;
      this.sourceNode = node;
    }
    this.sourceNode.connect(this.inputGain!);
    if ('start' in this.sourceNode) this.sourceNode.start();
    this.running = true;
  }

  /** Play a short one-shot tone (used by theory studio, ear training and chapter demos). */
  async playTone(freq: number, durationMs = 400, wave: OscillatorType = 'sine', gain = 0.22): Promise<void> {
    await this.init();
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = clamp(freq, 20, 8000);
    const start = ctx.currentTime;
    const dur = clamp(durationMs, 40, 6000) / 1000;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(env);
    env.connect(ctx.destination); // bypass lab chain for clean educational tones
    osc.start(start);
    osc.stop(start + dur + 0.02);
    osc.onended = () => { osc.disconnect(); env.disconnect(); };
  }

  async playChord(freqs: number[], durationMs = 900, wave: OscillatorType = 'triangle'): Promise<void> {
    await this.init();
    freqs.forEach((f, i) => {
      window.setTimeout(() => void this.playTone(f, durationMs, wave, 0.12), i * 35);
    });
  }

  async playChapterDemo(kind: 'tone' | 'eq' | 'compression' | 'rhythm' | 'chord' | 'noise', frequency = 440, durationMs = 1800): Promise<void> {
    await this.init();
    const ctx = this.ctx!;
    const dur = clamp(durationMs, 200, 6000) / 1000;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    if (kind === 'noise') {
      const n = generateTestSignal('pink', ctx.sampleRate, dur, frequency);
      data.set(n);
    } else if (kind === 'compression' || kind === 'rhythm') {
      const n = generateTestSignal('dynamic', ctx.sampleRate, dur, frequency);
      data.set(n);
    } else if (kind === 'chord') {
      const chord = [1, 1.25, 1.5, 2].map((m) => frequency * m);
      for (let i = 0; i < data.length; i++) {
        const t = i / ctx.sampleRate;
        const env = Math.min(1, t * 4) * Math.exp(-t * 0.9);
        let v = 0;
        for (const f of chord) v += Math.sin(2 * Math.PI * f * t) / (chord.length * 2);
        data[i] = v * env;
      }
    } else {
      for (let i = 0; i < data.length; i++) {
        const t = i / ctx.sampleRate;
        const env = Math.min(1, t * 10) * Math.min(1, (dur - t) * 10);
        let v = Math.sin(2 * Math.PI * frequency * t);
        if (kind === 'eq') v += 0.45 * Math.sin(2 * Math.PI * frequency * 3 * t) + 0.2 * Math.sin(2 * Math.PI * frequency * 5 * t);
        data[i] = clamp(v * 0.35 * env, -0.95, 0.95);
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = 0.55;
    src.connect(g);
    g.connect(ctx.destination);
    src.start();
    src.onended = () => { src.disconnect(); g.disconnect(); };
  }

  getWaveform(target: Uint8Array | Float32Array): void {
    if (!this.analyser) return;
    if (target instanceof Uint8Array) this.analyser.getByteTimeDomainData(target as Uint8Array<ArrayBuffer>);
    else this.analyser.getFloatTimeDomainData(target as Float32Array<ArrayBuffer>);
  }

  getSpectrum(target: Uint8Array | Float32Array): void {
    if (!this.analyser) return;
    if (target instanceof Uint8Array) this.analyser.getByteFrequencyData(target as Uint8Array<ArrayBuffer>);
    else this.analyser.getFloatFrequencyData(target as Float32Array<ArrayBuffer>);
  }

  getMetering(): MeteringSnapshot {
    const ctx = this.ctx;
    const analyser = this.analyser;
    if (!ctx || !analyser || !this.running) {
      return {
        peakDb: -120, rmsDb: -120, lufsApprox: -120, truePeakDb: -120,
        phaseCorrelation: 1, gainReductionDb: 0,
        workletActive: this.usesWorklet, sampleRate: this.sampleRate,
      };
    }
    const buf = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buf);
    const peakLin = peakOf(buf);
    const rmsLin = rms(buf);
    const weighted = kWeightApprox(buf, ctx.sampleRate);
    const weightedRms = rms(weighted);
    const gr = this.compressor?.reduction ?? 0;
    return {
      peakDb: linearToDb(peakLin),
      rmsDb: linearToDb(rmsLin),
      lufsApprox: weightedRms > 0 ? -0.691 + 10 * Math.log10(weightedRms ** 2) : -120,
      truePeakDb: linearToDb(estimateTruePeak(buf, 4)),
      phaseCorrelation: phaseCorrelation(buf, buf),
      gainReductionDb: gr,
      workletActive: this.usesWorklet,
      sampleRate: ctx.sampleRate,
    };
  }

  async stop(): Promise<void> {
    this.stopSource();
    if (this.ctx && this.ctx.state !== 'closed') await this.ctx.suspend();
  }

  async dispose(): Promise<void> {
    this.stopSource();
    this.workletNode?.disconnect();
    this.shaperNode?.disconnect();
    this.outputGain?.disconnect();
    if (this.ctx && this.ctx.state !== 'closed') await this.ctx.close();
    this.ctx = null;
    this.workletNode = null;
    this.shaperNode = null;
  }
}
