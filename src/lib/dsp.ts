/**
 * SONORA DSP math — educational models used by Audio Lab and tests.
 * Analytical biquad magnitude response follows the RBJ Audio EQ Cookbook.
 * Compressor and loudness calculators are clearly labelled educational approximations,
 * not calibrated professional metering.
 */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

export function gainToDb(gain: number): number {
  return gain <= 0 ? -Infinity : 20 * Math.log10(gain);
}

export function rmsToDbfs(rms: number): number {
  return gainToDb(clamp(rms, 1e-9, 1));
}

export type FilterType = 'peaking' | 'lowshelf' | 'highshelf' | 'lowpass' | 'highpass';

/** Magnitude response (dB) of a single RBJ biquad at frequency f. */
export function biquadMagnitudeDb(
  f: number,
  sampleRate: number,
  type: FilterType,
  cutoff: number,
  q: number,
  gainDb = 0,
): number {
  const w0 = (2 * Math.PI * clamp(cutoff, 10, sampleRate / 2 - 1)) / sampleRate;
  const cosw0 = Math.cos(w0);
  const sinw0 = Math.sin(w0);
  const alpha = sinw0 / (2 * clamp(q, 0.1, 30));
  const A = dbToGain(gainDb / 2);
  let b0: number, b1: number, b2: number, a0: number, a1: number, a2: number;

  switch (type) {
    case 'peaking':
      b0 = 1 + alpha * A; b1 = -2 * cosw0; b2 = 1 - alpha * A;
      a0 = 1 + alpha / A; a1 = -2 * cosw0; a2 = 1 - alpha / A;
      break;
    case 'lowshelf': {
      const k = 2 * Math.sqrt(A) * alpha;
      b0 = A * ((A + 1) - (A - 1) * cosw0 + k);
      b1 = 2 * A * ((A - 1) - (A + 1) * cosw0);
      b2 = A * ((A + 1) - (A - 1) * cosw0 - k);
      a0 = (A + 1) + (A - 1) * cosw0 + k;
      a1 = -2 * ((A - 1) + (A + 1) * cosw0);
      a2 = (A + 1) + (A - 1) * cosw0 - k;
      break;
    }
    case 'highshelf': {
      const k = 2 * Math.sqrt(A) * alpha;
      b0 = A * ((A + 1) + (A - 1) * cosw0 + k);
      b1 = -2 * A * ((A - 1) + (A + 1) * cosw0);
      b2 = A * ((A + 1) + (A - 1) * cosw0 - k);
      a0 = (A + 1) - (A - 1) * cosw0 + k;
      a1 = 2 * ((A - 1) - (A + 1) * cosw0);
      a2 = (A + 1) - (A - 1) * cosw0 - k;
      break;
    }
    case 'lowpass':
      b0 = (1 - cosw0) / 2; b1 = 1 - cosw0; b2 = (1 - cosw0) / 2;
      a0 = 1 + alpha; a1 = -2 * cosw0; a2 = 1 - alpha;
      break;
    case 'highpass':
      b0 = (1 + cosw0) / 2; b1 = -(1 + cosw0); b2 = (1 + cosw0) / 2;
      a0 = 1 + alpha; a1 = -2 * cosw0; a2 = 1 - alpha;
      break;
  }

  const w = (2 * Math.PI * clamp(f, 1, sampleRate / 2)) / sampleRate;
  const c1 = Math.cos(w), s1 = Math.sin(w);
  const c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
  const numRe = b0 + b1 * c1 + b2 * c2;
  const numIm = -(b1 * s1 + b2 * s2);
  const denRe = a0 + a1 * c1 + a2 * c2;
  const denIm = -(a1 * s1 + a2 * s2);
  const mag = Math.hypot(numRe, numIm) / Math.max(1e-12, Math.hypot(denRe, denIm));
  return gainToDb(Math.max(1e-9, mag));
}

/** Static gain reduction (dB, negative) for a feed-forward compressor with soft knee. */
export function compressorGainReductionDb(inputDb: number, thresholdDb: number, ratio: number, kneeDb = 0): number {
  const r = clamp(ratio, 1, 50);
  const knee = Math.max(0, kneeDb);
  const over = inputDb - thresholdDb;
  if (over <= -knee / 2) return 0;
  if (over >= knee / 2 || knee === 0) return -over * (1 - 1 / r);
  const x = over + knee / 2;
  return -((1 - 1 / r) * x * x) / (2 * knee);
}

/** Simple peak limiter transfer: output never exceeds ceiling (linear gain). */
export function limiterOutputDb(inputDb: number, ceilingDb: number): number {
  return Math.min(inputDb, ceilingDb);
}

/** RMS of a deterministic signal array. */
export function rms(samples: number[]): number {
  if (samples.length === 0) return 0;
  return Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);
}

/** Normalized correlation (-1..+1) between left and right channels. */
export function phaseCorrelation(left: number[], right: number[]): number {
  const n = Math.min(left.length, right.length);
  if (n === 0) return 0;
  let lr = 0, ll = 0, rr = 0;
  for (let i = 0; i < n; i++) {
    lr += left[i] * right[i];
    ll += left[i] * left[i];
    rr += right[i] * right[i];
  }
  const denom = Math.sqrt(ll * rr);
  return denom < 1e-12 ? 0 : clamp(lr / denom, -1, 1);
}

/** Educational ITU-R BS.1770-style K-weighting approximation (no gating). */
export function approximateLufs(samples: number[], sampleRate: number): number {
  if (samples.length === 0) return -70;
  // Pre-filter high shelf (+4 dB above ~1.5 kHz) + high-pass (~38 Hz), simplified.
  const hpAlpha = 1 - (2 * Math.PI * 38) / (sampleRate + 2 * Math.PI * 38);
  let y = 0, prevX = 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    y = hpAlpha * (y + samples[i] - prevX);
    prevX = samples[i];
    const highShelfBoost = 1.06; // ~+0.5 dB educational correction, not calibrated
    sum += (y * highShelfBoost) * (y * highShelfBoost);
  }
  const meanSquare = sum / samples.length;
  return -0.691 + 10 * Math.log10(Math.max(meanSquare, 1e-12));
}

/** Educational true-peak estimate using 4x Catmull–Rom interpolation.
 * This can reveal inter-sample overshoot, unlike linear interpolation, but it is
 * not a replacement for calibrated oversampling and a certified true-peak meter.
 */
export function estimateTruePeak(samples: number[], oversampling = 4): number {
  if (!samples.length) return 0;
  const steps = Math.max(1, Math.floor(oversampling));
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
  for (let i = 0; i < samples.length - 1; i++) {
    const p0 = samples[Math.max(0, i - 1)];
    const p1 = samples[i];
    const p2 = samples[i + 1];
    const p3 = samples[Math.min(samples.length - 1, i + 2)];
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const value = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
      peak = Math.max(peak, Math.abs(value));
    }
  }
  return peak;
}

export function formatFrequency(hz: number): string {
  return hz >= 1000 ? `${(hz / 1000).toFixed(hz >= 10000 ? 1 : 2)} kHz` : `${Math.round(hz)} Hz`;
}

export function dbScalePosition(db: number, min = -60, max = 6): number {
  return clamp((db - min) / (max - min), 0, 1) * 100;
}

/** Radix-2 FFT magnitude spectrum for deterministic educational visualizations. */
export function fftMagnitudes(samples: number[]): number[] {
  const n = samples.length;
  if (n === 0) return [];
  if ((n & (n - 1)) !== 0) throw new Error('FFT input length must be a power of two');
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = samples[i] ?? 0;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const tmp = re[i]; re[i] = re[j]; re[j] = tmp; }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const angle = -2 * Math.PI / size;
    const wRe = Math.cos(angle), wIm = Math.sin(angle);
    for (let start = 0; start < n; start += size) {
      let curRe = 1, curIm = 0;
      for (let j = 0; j < size / 2; j++) {
        const even = start + j, odd = even + size / 2;
        const oddRe = re[odd] * curRe - im[odd] * curIm;
        const oddIm = re[odd] * curIm + im[odd] * curRe;
        re[odd] = re[even] - oddRe; im[odd] = im[even] - oddIm;
        re[even] += oddRe; im[even] += oddIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe; curRe = nextRe;
      }
    }
  }
  const result: number[] = [];
  for (let i = 0; i < n / 2; i++) result.push(Math.hypot(re[i], im[i]) / (n / 2));
  return result;
}
