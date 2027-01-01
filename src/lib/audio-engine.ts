import type { FilterType } from './dsp';

export interface EQBandSettings {
  type: FilterType;
  frequency: number;
  gain: number;
  q: number;
  enabled: boolean;
}
export interface CompressorSettings {
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
  knee: number;
  makeup: number;
}

let sharedContext: AudioContext | null = null;

type AudioContextConstructor = typeof AudioContext;

function audioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as typeof window & { webkitAudioContext?: AudioContextConstructor };
  return window.AudioContext || w.webkitAudioContext || null;
}

export async function getAudioContext(): Promise<AudioContext> {
  const Ctor = audioContextConstructor();
  if (!Ctor) throw new Error('Web Audio API is not supported in this browser.');
  if (!sharedContext) sharedContext = new Ctor();
  if (sharedContext.state === 'suspended') await sharedContext.resume();
  return sharedContext;
}

export interface ToneHandle { stop: () => void; context: AudioContext }

/** Play a short, explicitly user-initiated tone with a safe gain envelope. */
export async function playTone(
  frequency = 440,
  duration = 0.8,
  waveform: OscillatorType = 'sine',
  volume = 0.12,
): Promise<ToneHandle> {
  const ctx = await getAudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(Math.max(20, Math.min(18000, frequency)), ctx.currentTime);
  const now = ctx.currentTime;
  const safeVolume = Math.max(0.001, Math.min(0.35, volume));
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(safeVolume, now + 0.015);
  gain.gain.setValueAtTime(safeVolume, now + Math.max(0.02, duration - 0.08));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.03);
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  return { context: ctx, stop: () => { try { oscillator.stop(); } catch { /* already stopped */ } oscillator.disconnect(); gain.disconnect(); } };
}

/** Schedule a sequence of MIDI notes without requiring a DAW or external audio file. */
export async function playNotes(notes: number[], spacing = 0.28, waveform: OscillatorType = 'triangle', volume = 0.09): Promise<ToneHandle> {
  const ctx = await getAudioContext();
  const master = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);
  const oscillators: OscillatorNode[] = [];
  const start = ctx.currentTime + 0.03;
  notes.forEach((midi, index) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const at = start + index * spacing;
    osc.type = waveform;
    osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(1, at + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.12, spacing * 0.9));
    osc.connect(env).connect(master);
    osc.start(at);
    osc.stop(at + Math.max(0.14, spacing));
    oscillators.push(osc);
  });
  const last = start + notes.length * spacing + 0.1;
  const timer = window.setTimeout(() => { oscillators.forEach((o) => o.disconnect()); master.disconnect(); }, (last - ctx.currentTime) * 1000 + 100);
  return { context: ctx, stop: () => { window.clearTimeout(timer); oscillators.forEach((o) => { try { o.stop(); } catch { /* noop */ } o.disconnect(); }); master.disconnect(); } };
}

let workletPromise: Promise<AudioWorkletNode | null> | null = null;

async function makeWorkletNode(ctx: AudioContext): Promise<AudioWorkletNode | null> {
  if (!ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') return null;
  if (!workletPromise) {
    workletPromise = ctx.audioWorklet.addModule('/audio-processor.js').then(() =>
      new AudioWorkletNode(ctx, 'sonora-gain-processor', {
        numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1],
        parameterData: { gain: 1, drive: 1 },
      }),
    ).catch(() => null);
  }
  return workletPromise;
}

/**
 * A small real-time graph for the labs. Native BiquadFilterNode and
 * DynamicsCompressorNode provide the processing; the worklet adds a safe
 * gain/soft-clip stage when the browser supports AudioWorklet.
 */
export class LabAudioEngine {
  private ctx: AudioContext | null = null;
  private source: OscillatorNode | null = null;
  private nodes: AudioNode[] = [];
  private filters: BiquadFilterNode[] = [];
  private compressor: DynamicsCompressorNode | null = null;
  private output: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private worklet: AudioWorkletNode | null = null;

  async start(bands: EQBandSettings[], compressor: CompressorSettings, waveform: OscillatorType = 'sawtooth') {
    this.stop();
    const ctx = await getAudioContext();
    this.ctx = ctx;
    this.source = ctx.createOscillator();
    this.source.type = waveform;
    this.source.frequency.value = 220;
    const input = ctx.createGain();
    input.gain.value = 0.055;
    this.nodes.push(input);
    let tail: AudioNode = input;
    for (const band of bands.filter((b) => b.enabled)) {
      const filter = ctx.createBiquadFilter();
      filter.type = band.type;
      filter.frequency.value = Math.max(10, Math.min(ctx.sampleRate / 2 - 100, band.frequency));
      filter.Q.value = band.q;
      if (band.type === 'peaking' || band.type === 'lowshelf' || band.type === 'highshelf') filter.gain.value = band.gain;
      tail.connect(filter);
      tail = filter;
      this.filters.push(filter);
      this.nodes.push(filter);
    }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = compressor.threshold;
    comp.ratio.value = compressor.ratio;
    comp.attack.value = compressor.attack / 1000;
    comp.release.value = compressor.release / 1000;
    comp.knee.value = compressor.knee;
    tail.connect(comp);
    tail = comp;
    this.compressor = comp;
    this.nodes.push(comp);
    this.worklet = await makeWorkletNode(ctx);
    if (this.worklet) {
      tail.connect(this.worklet);
      tail = this.worklet;
      this.nodes.push(this.worklet);
    }
    const output = ctx.createGain();
    output.gain.value = Math.pow(10, compressor.makeup / 20) * 0.8;
    tail.connect(output);
    this.output = output;
    this.nodes.push(output);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.72;
    output.connect(analyser);
    analyser.connect(ctx.destination);
    this.analyser = analyser;
    this.nodes.push(analyser);
    this.source.connect(input);
    this.nodes.push(this.source);
    this.source.start();
  }

  updateCompressor(settings: CompressorSettings) {
    if (!this.ctx || !this.compressor) return;
    const now = this.ctx.currentTime;
    this.compressor.threshold.setTargetAtTime(settings.threshold, now, 0.02);
    this.compressor.ratio.setTargetAtTime(settings.ratio, now, 0.02);
    this.compressor.attack.setTargetAtTime(settings.attack / 1000, now, 0.02);
    this.compressor.release.setTargetAtTime(settings.release / 1000, now, 0.02);
    this.compressor.knee.setTargetAtTime(settings.knee, now, 0.02);
    if (this.output) this.output.gain.setTargetAtTime(Math.pow(10, settings.makeup / 20) * 0.8, now, 0.02);
  }

  updateBands(bands: EQBandSettings[]) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.filters.forEach((filter, index) => {
      const band = bands.filter((b) => b.enabled)[index];
      if (!band) return;
      filter.frequency.setTargetAtTime(band.frequency, now, 0.02);
      filter.Q.setTargetAtTime(band.q, now, 0.02);
      if (band.type === 'peaking' || band.type === 'lowshelf' || band.type === 'highshelf') filter.gain.setTargetAtTime(band.gain, now, 0.02);
    });
  }

  getAnalyser(): AnalyserNode | null { return this.analyser; }

  stop() {
    if (this.source) { try { this.source.stop(); } catch { /* already stopped */ } }
    this.nodes.forEach((node) => { try { node.disconnect(); } catch { /* noop */ } });
    this.source = null;
    this.filters = [];
    this.compressor = null;
    this.output = null;
    this.analyser = null;
    this.worklet = null;
    this.nodes = [];
    this.ctx = null;
  }
}

export function downloadBlob(data: BlobPart | Uint8Array, filename: string, type = 'application/octet-stream') {
  const blob = new Blob([data instanceof Uint8Array ? (new Uint8Array(data).buffer as ArrayBuffer) : data], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
