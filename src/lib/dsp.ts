// Deterministic DSP utilities — SONORA Audio Lab
// Educational implementations; browser metering is an approximation, not calibrated professional metering.

export type BiquadType = 'lowpass' | 'highpass' | 'peaking' | 'lowshelf' | 'highshelf' | 'notch';

export interface BiquadCoeffs {
  b0: number; b1: number; b2: number; a1: number; a2: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function dbToLinear(db: number): number {
  return Math.pow(10, db / 20);
}

export function linearToDb(linear: number): number {
  return linear <= 1e-12 ? -120 : 20 * Math.log10(linear);
}

/** RBJ Audio EQ Cookbook biquad coefficients. */
export function biquadCoefficients(
  type: BiquadType,
  sampleRate: number,
  freq: number,
  q: number,
  gainDb = 0,
): BiquadCoeffs {
  const fs = Math.max(8000, sampleRate);
  const f0 = clamp(freq, 10, fs / 2 - 100);
  const w0 = (2 * Math.PI * f0) / fs;
  const cosw = Math.cos(w0);
  const sinw = Math.sin(w0);
  const Q = clamp(q, 0.1, 30);
  const A = Math.pow(10, gainDb / 40);
  const alpha = sinw / (2 * Q);

  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;

  switch (type) {
    case 'lowpass':
      b0 = (1 - cosw) / 2; b1 = 1 - cosw; b2 = (1 - cosw) / 2;
      a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
      break;
    case 'highpass':
      b0 = (1 + cosw) / 2; b1 = -(1 + cosw); b2 = (1 + cosw) / 2;
      a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
      break;
    case 'peaking':
      b0 = 1 + alpha * A; b1 = -2 * cosw; b2 = 1 - alpha * A;
      a0 = 1 + alpha / A; a1 = -2 * cosw; a2 = 1 - alpha / A;
      break;
    case 'notch':
      b0 = 1; b1 = -2 * cosw; b2 = 1;
      a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
      break;
    case 'lowshelf': {
      const beta = 2 * Math.sqrt(A) * alpha;
      b0 = A * ((A + 1) - (A - 1) * cosw + beta);
      b1 = 2 * A * ((A - 1) - (A + 1) * cosw);
      b2 = A * ((A + 1) - (A - 1) * cosw - beta);
      a0 = (A + 1) + (A - 1) * cosw + beta;
      a1 = -2 * ((A - 1) + (A + 1) * cosw);
      a2 = (A + 1) + (A - 1) * cosw - beta;
      break;
    }
    case 'highshelf': {
      const beta = 2 * Math.sqrt(A) * alpha;
      b0 = A * ((A + 1) + (A - 1) * cosw + beta);
      b1 = -2 * A * ((A - 1) + (A + 1) * cosw);
      b2 = A * ((A + 1) + (A - 1) * cosw - beta);
      a0 = (A + 1) - (A - 1) * cosw + beta;
      a1 = 2 * ((A - 1) - (A + 1) * cosw);
      a2 = (A + 1) - (A - 1) * cosw - beta;
      break;
    }
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}

/** Magnitude response |H(e^{jw})| of a biquad at a given analysis frequency. */
export function biquadMagnitude(c: BiquadCoeffs, analysisFreq: number, sampleRate: number): number {
  const w = (2 * Math.PI * clamp(analysisFreq, 0.01, sampleRate / 2)) / sampleRate;
  const cw = Math.cos(w), sw = Math.sin(w);
  const c2w = Math.cos(2 * w), s2w = Math.sin(2 * w);
  const numRe = c.b0 + c.b1 * cw + c.b2 * c2w;
  const numIm = -(c.b1 * sw + c.b2 * s2w);
  const denRe = 1 + c.a1 * cw + c.a2 * c2w;
  const denIm = -(c.a1 * sw + c.a2 * s2w);
  return Math.hypot(numRe, numIm) / Math.max(1e-9, Math.hypot(denRe, denIm));
}

export function cascadeMagnitudeDb(
  filters: BiquadCoeffs[],
  analysisFreq: number,
  sampleRate: number,
): number {
  let mag = 1;
  for (const f of filters) mag *= biquadMagnitude(f, analysisFreq, sampleRate);
  return linearToDb(mag);
}

export interface CompressorParams {
  thresholdDb: number;
  ratio: number;
  attackMs: number;
  releaseMs: number;
  kneeDb: number;
}

/** Static gain reduction in dB for a given input level and compressor settings. */
export function staticGainReductionDb(inputDb: number, p: CompressorParams): number {
  const T = p.thresholdDb;
  const R = clamp(p.ratio, 1, 50);
  const W = Math.max(0, p.kneeDb);
  if (W === 0) {
    return -Math.max(0, inputDb - T) * (1 - 1 / R);
  }
  const start = T - W / 2;
  const end = T + W / 2;
  if (inputDb <= start) return 0;
  if (inputDb >= end) return -(inputDb - T) * (1 - 1 / R);
  const x = inputDb - start;
  return -((1 / R - 1) * x * x) / (2 * W);
}

/** Feed-forward envelope follower with exponential attack/release smoothing. */
export function stepCompressorEnvelope(
  inputDb: number,
  prevGainReductionDb: number,
  p: CompressorParams,
  dtSeconds: number,
): number {
  const target = staticGainReductionDb(inputDb, p); // <= 0
  const coefficient = target < prevGainReductionDb
    ? 1 - Math.exp(-dtSeconds / Math.max(0.0005, p.attackMs / 1000))
    : 1 - Math.exp(-dtSeconds / Math.max(0.001, p.releaseMs / 1000));
  return prevGainReductionDb + coefficient * (target - prevGainReductionDb);
}

export function rms(samples: Float32Array | number[]): number {
  if (!samples.length) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / samples.length);
}

export function peak(samples: Float32Array | number[]): number {
  let max = 0;
  for (let i = 0; i < samples.length; i++) max = Math.max(max, Math.abs(samples[i]));
  return max;
}

/** Simple one-pole K-weighting approximation (high-pass + high shelf) for educational LUFS. */
export function kWeightApprox(samples: Float32Array, sampleRate: number): Float32Array {
  const out = new Float32Array(samples.length);
  const hp = biquadCoefficients('highpass', sampleRate, 60, 0.707);
  const shelf = biquadCoefficients('highshelf', sampleRate, 1500, 0.707, 4);
  let h1 = 0, h2 = 0, s1 = 0, s2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    const hpOut = hp.b0 * x + h1;
    h1 = hp.b1 * x - hp.a1 * hpOut + h2;
    h2 = hp.b2 * x - hp.a2 * hpOut;
    const shelfOut = shelf.b0 * hpOut + s1;
    s1 = shelf.b1 * hpOut - shelf.a1 * shelfOut + s2;
    s2 = shelf.b2 * hpOut - shelf.a2 * shelfOut;
    out[i] = shelfOut;
  }
  return out;
}

export function approximateIntegratedLufs(samples: Float32Array, sampleRate: number): number {
  if (!samples.length) return -120;
  const weighted = kWeightApprox(samples, sampleRate);
  const meanSquare = rms(weighted) ** 2;
  return -0.691 + 10 * Math.log10(Math.max(meanSquare, 1e-12));
}

/** 4x linear-interpolation oversampled true-peak estimate. */
export function estimateTruePeak(samples: Float32Array, factor = 4): number {
  let max = peak(samples);
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    for (let k = 1; k < factor; k++) {
      const frac = k / factor;
      max = Math.max(max, Math.abs(a + (b - a) * frac));
    }
  }
  return max;
}

export function phaseCorrelation(left: Float32Array, right: Float32Array): number {
  const n = Math.min(left.length, right.length);
  if (!n) return 1;
  let lr = 0, ll = 0, rr = 0;
  for (let i = 0; i < n; i++) {
    lr += left[i] * right[i];
    ll += left[i] * left[i];
    rr += right[i] * right[i];
  }
  const denom = Math.sqrt(ll * rr);
  return denom < 1e-12 ? 1 : clamp(lr / denom, -1, 1);
}

export type TestSignalKind = 'sine' | 'sawtooth' | 'square' | 'triangle' | 'pink' | 'dynamic' | 'impulse';

/** Deterministic pseudo-random generator for reproducible noise tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateTestSignal(
  kind: TestSignalKind,
  sampleRate: number,
  seconds: number,
  frequency = 440,
  seed = 12345,
): Float32Array {
  const n = Math.max(1, Math.floor(sampleRate * seconds));
  const out = new Float32Array(n);
  const rand = mulberry32(seed);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const phase = (t * frequency) % 1;
    switch (kind) {
      case 'sine': out[i] = Math.sin(2 * Math.PI * frequency * t) * 0.5; break;
      case 'sawtooth': out[i] = (2 * phase - 1) * 0.45; break;
      case 'square': out[i] = (phase < 0.5 ? 1 : -1) * 0.4; break;
      case 'triangle': out[i] = (1 - 4 * Math.abs(phase - 0.5)) * 0.5; break;
      case 'impulse': out[i] = i === Math.floor(sampleRate * 0.05) ? 0.9 : 0; break;
      case 'pink': {
        const white = rand() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = clamp((b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06, -0.95, 0.95);
        b6 = white * 0.115926;
        break;
      }
      case 'dynamic': {
        // Alternating quiet and loud bursts to demonstrate gain reduction
        const burst = Math.floor(t * 2.5) % 2 === 0 ? 0.75 : 0.12;
        const fade = Math.min(1, t * 20, (seconds - t) * 20);
        out[i] = Math.sin(2 * Math.PI * 220 * t) * burst * clamp(fade, 0, 1);
        break;
      }
    }
  }
  return out;
}

export function softClip(x: number): number {
  return Math.tanh(x);
}

/** Hann-windowed DFT magnitude at a set of frequencies, for deterministic spectrum tests. */
export function dftMagnitudeAt(samples: Float32Array, sampleRate: number, freq: number): number {
  let re = 0, im = 0;
  const n = samples.length;
  for (let i = 0; i < n; i++) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    const angle = (2 * Math.PI * freq * i) / sampleRate;
    re += samples[i] * w * Math.cos(angle);
    im -= samples[i] * w * Math.sin(angle);
  }
  return (2 * Math.hypot(re, im)) / n;
}
