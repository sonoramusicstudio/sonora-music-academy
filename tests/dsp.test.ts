import { describe, expect, it } from 'vitest';
import {
  approximateIntegratedLufs, biquadCoefficients, biquadMagnitude,
  cascadeMagnitudeDb, dbToLinear, estimateTruePeak, generateTestSignal,
  linearToDb, phaseCorrelation, peak, rms, softClip,
  staticGainReductionDb, stepCompressorEnvelope,
} from '@/lib/dsp';

describe('unit conversions', () => {
  it('converts dB to linear and back', () => {
    expect(dbToLinear(0)).toBeCloseTo(1, 5);
    expect(dbToLinear(-6)).toBeCloseTo(0.5, 2);
    expect(linearToDb(1)).toBeCloseTo(0, 5);
    expect(linearToDb(0.5)).toBeCloseTo(-6.02, 2);
  });
});

describe('biquad filters', () => {
  const sr = 48000;

  it('a low-pass at cutoff has ~0.707 (−3 dB) magnitude at f0', () => {
    const c = biquadCoefficients('lowpass', sr, 1000, 0.707);
    const mag = biquadMagnitude(c, 1000, sr);
    expect(mag).toBeCloseTo(0.707, 2);
  });

  it('low-pass attenuates well above cutoff and passes below', () => {
    const c = biquadCoefficients('lowpass', sr, 1000, 0.707);
    expect(biquadMagnitude(c, 100, sr)).toBeGreaterThan(0.99);
    expect(biquadMagnitude(c, 8000, sr)).toBeLessThan(0.1);
  });

  it('high-pass is the mirror of low-pass', () => {
    const c = biquadCoefficients('highpass', sr, 1000, 0.707);
    expect(biquadMagnitude(c, 100, sr)).toBeLessThan(0.1);
    expect(biquadMagnitude(c, 8000, sr)).toBeGreaterThan(0.99);
  });

  it('cascades multiple stages with dB gains', () => {
    const stages = [
      biquadCoefficients('lowpass', sr, 2000, 0.707),
      biquadCoefficients('peaking', sr, 1000, 1, 3),
    ];
    const total = cascadeMagnitudeDb(stages, 1000, sr);
    // peaking +3 dB at 1 kHz, lowpass at 2 kHz ≈ 0 dB there
    expect(total).toBeGreaterThan(2.5);
  });
});

describe('meters & analysis', () => {
  it('computes peak and RMS of a full-scale sine', () => {
    const sine = Float32Array.from(generateTestSignal('sine', 48000, 0.1, 440), (v) => v * 2);
    expect(peak(sine)).toBeCloseTo(1, 3);
    expect(rms(sine)).toBeCloseTo(0.707, 2);
    expect(linearToDb(rms(sine))).toBeCloseTo(-3.01, 2);
  });

  it('full-scale sine is near 0 dBFS peak / −3 dBFS RMS', () => {
    const sine = Float32Array.from(generateTestSignal('sine', 48000, 0.1, 440), (v) => v * 2);
    expect(linearToDb(peak(sine))).toBeGreaterThan(-0.5);
    expect(linearToDb(rms(sine))).toBeCloseTo(-3.01, 2);
  });

  it('estimates true peak with oversampling for band-limited signals', () => {
    const sine = Float32Array.from(generateTestSignal('sine', 48000, 0.1, 1000), (v) => v * 2);
    const tp = estimateTruePeak(sine, 4);
    expect(linearToDb(tp)).toBeGreaterThan(-1);
    expect(tp).toBeGreaterThanOrEqual(peak(sine) - 0.01);
  });

  it('integrated LUFS approximation on a full-scale sine is in a sane range', () => {
    const left = Float32Array.from(generateTestSignal('sine', 48000, 1, 1000), (v) => v * 2);
    const lufs = approximateIntegratedLufs(left, 48000);
    // loud, near-full-scale tone: expect roughly −3 to +2 LUFS
    expect(lufs).toBeGreaterThan(-6);
    expect(lufs).toBeLessThan(2);
  });

  it('phase correlation is +1 for identical signals and low for decorrelated noise', () => {
    const a = generateTestSignal('sine', 48000, 0.2, 440);
    const same = generateTestSignal('sine', 48000, 0.2, 440);
    const noiseA = generateTestSignal('pink', 48000, 0.2, 440, 1);
    const noiseB = generateTestSignal('pink', 48000, 0.2, 440, 999);
    expect(phaseCorrelation(a, same)).toBeCloseTo(1, 2);
    expect(phaseCorrelation(noiseA, noiseB)).toBeLessThan(0.2);
  });
});

describe('soft clip & compressor', () => {
  it('soft clip keeps values bounded', () => {
    expect(softClip(0)).toBe(0);
    expect(Math.abs(softClip(5))).toBeLessThanOrEqual(1);
    expect(Math.abs(softClip(-5))).toBeLessThanOrEqual(1);
  });

  it('static gain reduction: above threshold compresses by ratio', () => {
    const p = { thresholdDb: -24, ratio: 4, attackMs: 5, releaseMs: 150, kneeDb: 0 };
    // 0 dBFS input → output gain reduction
    const gr = staticGainReductionDb(0, p);
    expect(gr).toBeCloseTo(-(0 - -24) * (1 - 1 / 4), 2);
    expect(gr).toBeLessThan(-17.9);
  });

  it('below threshold there is no gain reduction', () => {
    const p = { thresholdDb: -24, ratio: 4, attackMs: 5, releaseMs: 150, kneeDb: 0 };
    expect(staticGainReductionDb(-30, p)).toBeCloseTo(0, 5);
  });

  it('soft knee compresses gradually from the knee start to the threshold', () => {
    const straight = { thresholdDb: -24, ratio: 4, attackMs: 5, releaseMs: 150, kneeDb: 0 };
    const knee = { thresholdDb: -24, ratio: 4, attackMs: 5, releaseMs: 150, kneeDb: 12 };
    // at the knee start (-30): no compression yet
    expect(staticGainReductionDb(-30, knee)).toBeCloseTo(0, 5);
    // at the threshold (-24): soft knee has already begun, gently (well under 2 dB)
    const atThreshold = Math.abs(staticGainReductionDb(-24, knee));
    expect(atThreshold).toBeGreaterThan(0);
    expect(atThreshold).toBeLessThan(2);
    // hard knee has zero GR exactly at threshold
    expect(staticGainReductionDb(-24, straight)).toBeCloseTo(0, 5);
    // both curves converge at the knee end (-18)
    expect(staticGainReductionDb(-18, knee)).toBeCloseTo(staticGainReductionDb(-18, straight), 2);
  });

  it('envelope follower converges toward static target', () => {
    const p = { thresholdDb: -24, ratio: 4, attackMs: 5, releaseMs: 150, kneeDb: 0 };
    let gr = 0;
    for (let i = 0; i < 2000; i++) {
      gr = stepCompressorEnvelope(0, gr, p, 0.001);
    }
    expect(gr).toBeCloseTo(staticGainReductionDb(0, p), 2);
  });
});
