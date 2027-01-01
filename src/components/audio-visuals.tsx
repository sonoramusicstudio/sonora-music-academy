'use client';
import React, { useMemo } from 'react';
import { biquadMagnitudeDb, compressorGainReductionDb, fftMagnitudes, type FilterType } from '@/lib/dsp';
import type { CompressorSettings, EQBandSettings } from '@/lib/audio-engine';

const W = 720, H = 260, PAD = 34;
const xFor = (f: number) => PAD + (Math.log10(f / 20) / Math.log10(20000 / 20)) * (W - PAD * 2);
const yFor = (db: number) => PAD + ((24 - Math.max(-60, Math.min(24, db))) / 84) * (H - PAD * 2);

export function EQResponse({ bands, sampleRate = 48000 }: { bands: EQBandSettings[]; sampleRate?: number }) {
  const path = useMemo(() => {
    const points: string[] = [];
    for (let i = 0; i <= 180; i++) {
      const f = 20 * Math.pow(1000, i / 180);
      const db = bands.filter((b) => b.enabled).reduce((sum, b) => sum + biquadMagnitudeDb(f, sampleRate, b.type as FilterType, b.frequency, b.q, b.gain), 0);
      points.push(`${i === 0 ? 'M' : 'L'}${xFor(f).toFixed(2)},${yFor(db).toFixed(2)}`);
    }
    return points.join(' ');
  }, [bands, sampleRate]);
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="EQ magnitude response">
    <rect width={W} height={H} rx="12" fill="#0c0e13" />
    {[-60, -40, -20, 0, 12, 24].map((db) => <g key={db}><path d={`M${PAD} ${yFor(db)}H${W - PAD}`} stroke="#252a34" /><text x="4" y={yFor(db) + 3} fill="#8E95A8" fontSize="10">{db > 0 ? '+' : ''}{db} dB</text></g>)}
    {[20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].map((f) => <g key={f}><path d={`M${xFor(f)} ${PAD}V${H - PAD}`} stroke="#20252e" /><text x={xFor(f)} y={H - 10} textAnchor="middle" fill="#8E95A8" fontSize="9">{f >= 1000 ? `${f / 1000}k` : f}</text></g>)}
    <path d={path} fill="none" stroke="#F4C97A" strokeWidth="2.5" strokeLinejoin="round" />
    <path d={`M${PAD} ${yFor(0)}H${W - PAD}`} stroke="#5CC8A0" strokeOpacity=".45" strokeDasharray="4 5" />
  </svg>;
}

export function CompressorGraph({ settings }: { settings: CompressorSettings }) {
  const points: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const input = -60 + i * 0.6;
    const reduction = compressorGainReductionDb(input, settings.threshold, settings.ratio, settings.knee);
    const output = input + reduction + settings.makeup;
    const x = PAD + (i / 100) * (W - PAD * 2);
    const y = H - PAD - ((output + 60) / 60) * (H - PAD * 2);
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${Math.max(PAD, Math.min(H - PAD, y)).toFixed(2)}`);
  }
  const thresholdX = PAD + ((settings.threshold + 60) / 60) * (W - PAD * 2);
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Compressor transfer curve"><rect width={W} height={H} rx="12" fill="#0c0e13" />{[-60, -40, -20, 0].map((db) => <g key={db}><path d={`M${PAD} ${H - PAD - ((db + 60) / 60) * (H - PAD * 2)}H${W - PAD}`} stroke="#252a34" /><text x="4" y={H - PAD - ((db + 60) / 60) * (H - PAD * 2) + 3} fill="#8E95A8" fontSize="10">{db}</text></g>)}<path d={`M${PAD} ${H - PAD}L${W - PAD} ${PAD}`} stroke="#3a414e" strokeDasharray="5 5" /><path d={`M${thresholdX} ${PAD}V${H - PAD}`} stroke="#E07A5F" strokeDasharray="4 4" /><text x={thresholdX + 5} y={PAD + 14} fill="#E07A5F" fontSize="10">threshold</text><path d={points.join(' ')} fill="none" stroke="#F4C97A" strokeWidth="2.5" /><text x={W - 100} y={H - 10} fill="#8E95A8" fontSize="10">input level (dB) →</text></svg>;
}

export function Waveform({ samples, color = '#5CC8A0' }: { samples: number[]; color?: string }) {
  const path = useMemo(() => {
    if (!samples.length) return '';
    const stride = Math.max(1, Math.floor(samples.length / 500));
    return samples.filter((_, i) => i % stride === 0).map((sample, i, arr) => `${i === 0 ? 'M' : 'L'}${(i / Math.max(1, arr.length - 1)) * W},${H / 2 - sample * (H / 2 - PAD)}`).join(' ');
  }, [samples]);
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Waveform"><rect width={W} height={H} rx="12" fill="#0c0e13" /><path d={`M${PAD} ${H / 2}H${W - PAD}`} stroke="#303640" /><path d={path} fill="none" stroke={color} strokeWidth="1.8" /></svg>;
}

export function Spectrum({ samples }: { samples: number[] }) {
  const bars = useMemo(() => {
    if (samples.length < 2) return [] as { x: number; y: number; h: number }[];
    const size = 2 ** Math.floor(Math.log2(samples.length));
    const magnitudes = fftMagnitudes(samples.slice(0, size));
    const bins = 64;
    const values = Array.from({ length: bins }, (_, band) => {
      const start = Math.floor(band / bins * magnitudes.length);
      const end = Math.max(start + 1, Math.floor((band + 1) / bins * magnitudes.length));
      return Math.max(...magnitudes.slice(start, end), 0);
    });
    const max = Math.max(...values, 0.0001);
    return values.map((value, i) => { const h = (value / max) * (H - PAD * 2); return { x: PAD + i * ((W - PAD * 2) / bins), y: H - PAD - h, h }; });
  }, [samples]);
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="FFT frequency spectrum"><rect width={W} height={H} rx="12" fill="#0c0e13" />{bars.map((b, i) => <rect key={i} x={b.x} y={b.y} width={Math.max(2, (W - PAD * 2) / 64 - 2)} height={Math.max(1, b.h)} rx="2" fill={i > 40 ? '#E8A84B' : '#5CC8A0'} opacity={.35 + .6 * (i / 64)} />)}<path d={`M${PAD} ${H - PAD}H${W - PAD}`} stroke="#303640" /></svg>;
}

export function Meter({ label, value, unit, tone = 'mint' }: { label: string; value: string; unit?: string; tone?: 'mint' | 'amber' | 'coral' }) {
  return <div className="rounded-xl border border-line bg-black/20 p-4"><div className="text-[10px] font-bold uppercase tracking-[.12em] muted">{label}</div><div className={`display mt-2 text-2xl ${tone === 'mint' ? 'text-mint' : tone === 'amber' ? 'text-gold' : 'text-coral'}`}>{value}<span className="ml-1 font-sans text-xs">{unit}</span></div></div>;
}
