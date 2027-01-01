'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Waves, Activity, Gauge, Volume2, SlidersHorizontal, SlidersVertical, Waves as ReverbIcon,
  Timer, Play, Square, Download, AlertTriangle, RotateCcw, Mic, Sparkles,
} from 'lucide-react';
import clsx from 'clsx';
import type { LabSettings, MeteringSnapshot } from '@/lib/audio-engine';
import { DEFAULT_LAB_SETTINGS, SonoraAudioEngine, analyzeBufferOffline } from '@/lib/audio-engine';
import { TestSignalKind, generateTestSignal } from '@/lib/dsp';
import { useSonora } from '@/lib/progress-context';
import { t, UI } from '@/lib/i18n';
import { Badge, Eyebrow, MeterBar, Panel, Slider, Toggle } from './ui';

type Preset = {
  id: string;
  name: string;
  patch: (s: LabSettings) => LabSettings;
};

const PRESETS: Preset[] = [
  { id: 'flat', name: 'Flat / reference', patch: (s) => ({ ...s, eq: s.eq.map((b) => ({ ...b, enabled: false, gain: 0 })) as LabSettings['eq'], hpfEnabled: false, lpfEnabled: false, compressor: { ...s.compressor, enabled: false }, saturation: 0 }) as LabSettings },
  { id: 'master', name: 'Mastering glue', patch: (s) => ({ ...s, compressor: { ...s.compressor, enabled: true, threshold: -20, ratio: 2, attack: 0.005, release: 0.12, knee: 4, makeup: 2 }, limiter: { ...s.limiter, enabled: true, ceiling: -1.0, inputGain: 0 }, saturation: 0.5 }) as LabSettings },
  { id: 'voxp', name: 'Vocal presence', patch: (s) => ({ ...s, eq: [{ enabled: true, type: 'peaking', freq: 3000, gain: 3.5, q: 1.2 }, { enabled: true, type: 'highshelf', freq: 6000, gain: 2, q: 0.7 }, { enabled: true, type: 'lowshelf', freq: 120, gain: -3, q: 0.7 }] }) as LabSettings },
  { id: 'bass', name: 'Bass tighten', patch: (s) => ({ ...s, hpfEnabled: true, hpfFreq: 40, lpfEnabled: true, lpfFreq: 9000, eq: [{ enabled: true, type: 'peaking', freq: 120, gain: -4, q: 1.5 }, { enabled: true, type: 'peaking', freq: 350, gain: 3, q: 1 }, { enabled: false, type: 'highshelf', freq: 4000, gain: 0, q: 0.7 }] }) as LabSettings },
  { id: 'room', name: 'Reverb space', patch: (s) => ({ ...s, reverb: { enabled: true, roomSize: 1.8, damping: 0.4, preDelay: 0.03, mix: 0.28 }, delay: { enabled: false, time: 0.3, feedback: 0.3, mix: 0 } }) as LabSettings },
  { id: 'slap', name: 'Slap delay', patch: (s) => ({ ...s, delay: { enabled: true, time: 0.18, feedback: 0.35, mix: 0.22 }, reverb: { enabled: false, roomSize: 0.8, damping: 0.7, preDelay: 0.01, mix: 0 } }) as LabSettings },
];

const SIGNAL_LABELS: Record<TestSignalKind, string> = {
  sine: 'Sine (single tone)', sawtooth: 'Sawtooth (harmonics)', square: 'Square (odd harmonics)',
  triangle: 'Triangle', pink: 'Pink noise (spectral)', dynamic: 'Dynamic (compressor demo)', impulse: 'Impulse (click)',
};

export function AudioLab() {
  const { state, setLocale } = useSonora();
  const locale = state.locale;
  const [settings, setSettings] = useState<LabSettings>(DEFAULT_LAB_SETTINGS);
  const [playing, setPlaying] = useState(false);
  const [snapshot, setSnapshot] = useState<MeteringSnapshot>(() => analyzeBufferOffline(generateTestSignal('sine', 48000, 2), 48000, DEFAULT_LAB_SETTINGS));
  const [offlineSnapshot, setOfflineSnapshot] = useState<MeteringSnapshot | null>(null);

  const engineRef = useRef<SonoraAudioEngine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spectrumRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  // Clipping protection: the limiter is always engaged as a safety ceiling while running.
  const clipProtect = settings.limiter.enabled;

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    void engineRef.current?.dispose();
  }, []);

  const apply = useCallback((patch: Partial<LabSettings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const setEq = useCallback((i: number, patch: Partial<LabSettings['eq'][number]>) =>
    setSettings((s) => ({ ...s, eq: s.eq.map((b, bi) => (bi === i ? { ...b, ...patch } : b)) })), []);

  const runOffline = useCallback(() => {
    const sr = 48000;
    const src = generateTestSignal(settings.source === 'impulse' ? 'impulse' : settings.source, sr, settings.frequency);
    setOfflineSnapshot(analyzeBufferOffline(src, sr, settings));
  }, [settings]);

  const start = useCallback(async () => {
    const engine = engineRef.current ?? (engineRef.current = new SonoraAudioEngine());
    await engine.init();
    engine.applySettings(settings);
    await engine.startSource(settings.source);
    setPlaying(true);
    const loop = () => {
      const snap = engine.getMetering();
      setSnapshot(snap);
      drawWaveform(engine.getWaveform, canvasRef.current);
      drawSpectrum(engine.getSpectrum, spectrumRef.current);
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();
  }, [settings]);

  const stop = useCallback(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    void engineRef.current?.stop();
    setPlaying(false);
  }, []);

  const reset = useCallback(() => { stop(); setSettings(DEFAULT_LAB_SETTINGS); }, [stop]);

  const downloadAnalysis = useCallback(() => {
    const snap = offlineSnapshot ?? snapshot;
    const rows = [
      ['Signal', SIGNAL_LABELS[settings.source]],
      ['Sample rate', '48000 Hz (analysis)'],
      ['EQ bands', settings.eq.map((b, i) => `${i + 1}: ${b.type} ${b.freq}Hz ${b.gain}dB q${b.q}`).join(' | ')],
      ['Compressor', settings.compressor.enabled ? `thr ${settings.compressor.threshold}dB ratio ${settings.compressor.ratio}:1 attack ${settings.compressor.attack}s release ${settings.compressor.release}s knee ${settings.compressor.knee}dB` : 'off'],
      ['Limiter', settings.limiter.enabled ? `ceiling ${settings.limiter.ceiling}dBFS` : 'off'],
      ['Peak dBFS', snap.peakDb.toFixed(2)],
      ['RMS dBFS', snap.rmsDb.toFixed(2)],
      ['LUFS (approx)', snap.lufsApprox.toFixed(1)],
      ['True peak (approx)', snap.truePeakDb.toFixed(2)],
      ['Phase correlation', snap.phaseCorrelation.toFixed(3)],
      ['Gain reduction', snap.gainReductionDb.toFixed(2)],
    ];
    const csv = 'metric,value\n' + rows.map((r) => `"${r[0]}","${r[1]}"`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `sonora-lab-analysis-${Date.now()}.csv`;
    a.click(); URL.revokeObjectURL(a.href);
  }, [offlineSnapshot, snapshot, settings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>{t(UI.nav.lab, locale)}</Eyebrow>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white">Audio Engineering Lab</h1>
          <p className="mt-1 text-xs text-slate-400">EQ, dynamics, time effects and measurement — hear and measure every change. Sound is generated locally in your browser; nothing is uploaded.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={playing ? 'signal' : 'muted'} className="capitalize">{playing ? 'running' : 'idle'}</Badge>
          <button type="button" className="btn-ghost" onClick={() => setLocale(locale === 'en' ? 'si' : locale === 'si' ? 'ta' : 'en')}>🌐 {locale.toUpperCase()}</button>
        </div>
      </div>

      {/* Presets + transport */}
      <Panel className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brass-400"><Sparkles size={12} /> {t(UI.lab.presets, locale)}</span>
          {PRESETS.map((p) => (
            <button key={p.id} type="button" onClick={() => setSettings(p.patch(DEFAULT_LAB_SETTINGS))}
              className="rounded-lg border border-ink-700 px-2.5 py-1.5 text-xs text-slate-300 hover:border-brass-500/50 hover:text-brass-300">{p.name}</button>
          ))}
          <div className="ml-auto flex gap-2">
            <button type="button" className="btn-ghost !py-1.5 !text-xs" onClick={reset}><RotateCcw size={13} /> {t(UI.common.reset, locale)}</button>
            {playing ? (
              <button type="button" className="btn-primary !py-1.5 !text-xs !bg-coral !from-coral" onClick={stop}><Square size={13} /> Stop</button>
            ) : (
              <button type="button" className="btn-primary !py-1.5 !text-xs" onClick={() => void start()}><Play size={13} /> Start signal</button>
            )}
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left: controls */}
        <div className="space-y-4">
          {/* Signal source */}
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Waves size={15} className="text-brass-400" /> {t(UI.lab.signal, locale)}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <select className="input" value={settings.source} onChange={(e) => apply({ source: e.target.value as TestSignalKind })}>
                {Object.entries(SIGNAL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <Slider label="Frequency" value={settings.frequency} min={20} max={20000} step={1} unit=" Hz"
                onChange={(v) => apply({ frequency: v })} hint={settings.frequency < 200 ? 'Sub / bass region' : settings.frequency > 4000 ? 'Presence / brilliance' : 'Mid range'} />
            </div>
            <div className="mt-3"><Slider label="Input gain" value={settings.inputGain} min={-60} max={12} step={0.5} unit=" dB" onChange={(v) => apply({ inputGain: v })} /></div>
            {clipProtect && <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-signal-400/40 bg-signal-400/10 px-3 py-1.5 text-xs font-semibold text-signal-300"><AlertTriangle size={12} /> {t(UI.lab.clip, locale)}</div>}
          </Panel>

          {/* EQ */}
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><SlidersHorizontal size={15} className="text-brass-400" /> {t(UI.lab.eq, locale)}</h3>
            <div className="mt-4 space-y-4">
              {settings.eq.map((band, i) => (
                <div key={i} className="rounded-xl border border-ink-700 bg-ink-900/50 p-3">
                  <div className="flex items-center gap-2">
                    <Toggle label={`Band ${i + 1} (${band.type})`} checked={band.enabled} onChange={(v) => setEq(i, { enabled: v })} />
                    <div className="ml-auto flex items-center gap-2">
                      <select className="input !w-32 !py-1 text-[11px]" value={band.type} onChange={(e) => setEq(i, { type: e.target.value as LabSettings['eq'][number]['type'] })}>
                        {['peaking', 'lowshelf', 'highshelf', 'notch'].map((ty) => <option key={ty} value={ty}>{ty}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <Slider label="Freq" value={band.freq} min={20} max={20000} step={1} unit=" Hz" onChange={(v) => setEq(i, { freq: v })} />
                    <Slider label="Gain" value={band.gain} min={-18} max={18} step={0.5} unit=" dB" onChange={(v) => setEq(i, { gain: v })} />
                    <Slider label="Q" value={band.q} min={0.1} max={10} step={0.1} onChange={(v) => setEq(i, { q: v })} />
                  </div>
                </div>
              ))}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-900/50 p-3">
                  <Toggle label="HPF" checked={settings.hpfEnabled} onChange={(v) => apply({ hpfEnabled: v })} />
                  <input type="range" min={20} max={500} value={settings.hpfFreq} onChange={(e) => apply({ hpfFreq: Number(e.target.value) })} className="w-40 accent-brass" />
                  <span className="font-mono text-[11px] text-slate-400">{settings.hpfFreq} Hz</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-900/50 p-3">
                  <Toggle label="LPF" checked={settings.lpfEnabled} onChange={(v) => apply({ lpfEnabled: v })} />
                  <input type="range" min={1000} max={20000} step={100} value={settings.lpfFreq} onChange={(e) => apply({ lpfFreq: Number(e.target.value) })} className="w-40 accent-brass" />
                  <span className="font-mono text-[11px] text-slate-400">{settings.lpfFreq} Hz</span>
                </div>
              </div>
            </div>
          </Panel>

          {/* Compressor */}
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><SlidersVertical size={15} className="text-brass-400" /> {t(UI.lab.compressor, locale)}</h3>
            <div className="mt-3"><Toggle label="Compressor on" checked={settings.compressor.enabled} onChange={(v) => apply({ compressor: { ...settings.compressor, enabled: v } })} /></div>
            <div className={clsx('mt-4 space-y-3', !settings.compressor.enabled && 'pointer-events-none opacity-40')}>
              <Slider label="Threshold" value={settings.compressor.threshold} min={-60} max={0} step={0.5} unit=" dB" onChange={(v) => apply({ compressor: { ...settings.compressor, threshold: v } })} />
              <Slider label="Ratio" value={settings.compressor.ratio} min={1} max={20} step={0.5} unit=":1" onChange={(v) => apply({ compressor: { ...settings.compressor, ratio: v } })} hint={`${settings.compressor.ratio}:1 above threshold`} />
              <Slider label="Attack" value={settings.compressor.attack} min={0.001} max={0.5} step={0.001} unit=" s" onChange={(v) => apply({ compressor: { ...settings.compressor, attack: v } })} />
              <Slider label="Release" value={settings.compressor.release} min={0.01} max={1.5} step={0.01} unit=" s" onChange={(v) => apply({ compressor: { ...settings.compressor, release: v } })} />
              <Slider label="Knee" value={settings.compressor.knee} min={0} max={40} step={1} unit=" dB" onChange={(v) => apply({ compressor: { ...settings.compressor, knee: v } })} />
              <Slider label="Makeup gain" value={settings.compressor.makeup} min={-12} max={24} step={0.5} unit=" dB" onChange={(v) => apply({ compressor: { ...settings.compressor, makeup: v } })} />
            </div>
          </Panel>

          {/* Limiter */}
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Gauge size={15} className="text-brass-400" /> {t(UI.lab.limiter, locale)}</h3>
            <div className="mt-3"><Toggle label="Limiter on" checked={settings.limiter.enabled} onChange={(v) => apply({ limiter: { ...settings.limiter, enabled: v } })} /></div>
            <div className={clsx('mt-4 space-y-3', !settings.limiter.enabled && 'pointer-events-none opacity-40')}>
              <Slider label="Ceiling" value={settings.limiter.ceiling} min={-24} max={0} step={0.5} unit=" dBFS" onChange={(v) => apply({ limiter: { ...settings.limiter, ceiling: v } })} hint="Clipping protection target" />
            </div>
          </Panel>

          {/* Reverb + Delay */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Panel className="p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white"><ReverbIcon size={15} className="text-brass-400" /> {t(UI.lab.reverb, locale)}</h3>
              <div className="mt-3"><Toggle label="Reverb on" checked={settings.reverb.enabled} onChange={(v) => apply({ reverb: { ...settings.reverb, enabled: v } })} /></div>
              <div className={clsx('mt-4 space-y-3', !settings.reverb.enabled && 'pointer-events-none opacity-40')}>
                <Slider label="Room size" value={settings.reverb.roomSize} min={0.2} max={4} step={0.1} unit=" s" onChange={(v) => apply({ reverb: { ...settings.reverb, roomSize: v } })} />
                <Slider label="Damping" value={settings.reverb.damping} min={0} max={1} step={0.05} onChange={(v) => apply({ reverb: { ...settings.reverb, damping: v } })} />
                <Slider label="Pre-delay" value={settings.reverb.preDelay} min={0} max={0.5} step={0.01} unit=" s" onChange={(v) => apply({ reverb: { ...settings.reverb, preDelay: v } })} />
                <Slider label="Mix" value={settings.reverb.mix} min={0} max={1} step={0.05} onChange={(v) => apply({ reverb: { ...settings.reverb, mix: v } })} />
              </div>
            </Panel>
            <Panel className="p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Timer size={15} className="text-brass-400" /> {t(UI.lab.delay, locale)}</h3>
              <div className="mt-3"><Toggle label="Delay on" checked={settings.delay.enabled} onChange={(v) => apply({ delay: { ...settings.delay, enabled: v } })} /></div>
              <div className={clsx('mt-4 space-y-3', !settings.delay.enabled && 'pointer-events-none opacity-40')}>
                <Slider label="Time" value={settings.delay.time} min={0.01} max={1.8} step={0.01} unit=" s" onChange={(v) => apply({ delay: { ...settings.delay, time: v } })} />
                <Slider label="Feedback" value={settings.delay.feedback} min={0} max={0.88} step={0.01} onChange={(v) => apply({ delay: { ...settings.delay, feedback: v } })} />
                <Slider label="Mix" value={settings.delay.mix} min={0} max={1} step={0.05} onChange={(v) => apply({ delay: { ...settings.delay, mix: v } })} />
              </div>
            </Panel>
          </div>
        </div>

        {/* Right: meters + visualization */}
        <div className="space-y-4">
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Activity size={15} className="text-brass-400" /> {t(UI.lab.meters, locale)}</h3>
            <div className="mt-4 space-y-3">
              <MeterBar label="Peak" valueDb={snapshot.peakDb} tone="brass" />
              <MeterBar label="RMS" valueDb={snapshot.rmsDb} tone="signal" />
              <MeterBar label="LUFS (approx)" valueDb={clamp(snapshot.lufsApprox, -60, 0)} tone="signal" />
              <MeterBar label="True peak (approx)" valueDb={snapshot.truePeakDb} tone="coral" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-center">
              <Stat label="Phase correlation" value={snapshot.phaseCorrelation.toFixed(3)} tone="signal" />
              <Stat label="Gain reduction" value={`${snapshot.gainReductionDb.toFixed(1)} dB`} tone="brass" />
            </div>
            <button type="button" className="btn-ghost mt-4 w-full !py-1.5 !text-xs" onClick={runOffline}><Activity size={12} /> Deterministic offline analysis</button>
            <button type="button" className="btn-ghost mt-2 w-full !py-1.5 !text-xs" onClick={downloadAnalysis} disabled={!offlineSnapshot}><Download size={12} /> Export CSV</button>
          </Panel>

          <Panel className="p-4">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-brass-400">Waveform</div>
            <canvas ref={canvasRef} className="h-28 w-full bg-ink-950" />
          </Panel>
          <Panel className="p-4">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-brass-400">Spectrum / FFT</div>
            <canvas ref={spectrumRef} className="h-28 w-full bg-ink-950" />
          </Panel>
        </div>
      </div>

      <div className="rounded-xl border border-brass-500/35 bg-brass-400/5 p-4">
        <div className="flex items-start gap-2 text-xs text-slate-400">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-brass-400" />
          <span>{t(UI.lab.approx, locale)}</span>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: 'brass' | 'signal' }) {
  return (
    <div className="rounded-xl border border-ink-700 bg-ink-900/50 p-3">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className={clsx('mt-1 font-mono text-lg font-black', tone === 'signal' ? 'text-signal-400' : 'text-brass-300')}>{value}</div>
    </div>
  );
}

function clamp(v: number, min: number, max: number) { return Math.min(max, Math.max(min, v)); }

function drawWaveform(getWave: (t: Uint8Array) => void, canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const buf = new Uint8Array(canvas.width);
  getWave(buf);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#4FE0C0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < buf.length; i++) {
    const v = (buf[i] - 128) / 128;
    const y = canvas.height / 2 - (v * canvas.height / 2) * 0.9;
    if (i === 0) ctx.moveTo(i, y); else ctx.lineTo(i, y);
  }
  ctx.stroke();
}

function drawSpectrum(getSpec: (t: Uint8Array) => void, canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const buf = new Uint8Array(canvas.width);
  getSpec(buf);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const step = 2;
  for (let i = 0; i < buf.length; i += step) {
    const h = (buf[i] / 255) * canvas.height * 0.95;
    const hue = 38 + (i / buf.length) * 60;
    ctx.fillStyle = `hsl(${hue} 80% 60%)`;
    ctx.fillRect(i, canvas.height - h, step - 1, h);
  }
}
