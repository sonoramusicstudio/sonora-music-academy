'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, AudioLines, CheckCircle2, Headphones, Play, Plus, RotateCcw,
  Square, Trash2, Volume2, BarChart3 as WaveformIcon,
} from 'lucide-react';
import {
  approximateLufs, compressorGainReductionDb, estimateTruePeak, fftMagnitudes, gainToDb,
  phaseCorrelation, rms, rmsToDbfs,
} from '@/lib/dsp';
import { midiToFreq } from '@/lib/music-theory';
import {
  LabAudioEngine, playTone, type CompressorSettings, type EQBandSettings, type ToneHandle,
} from '@/lib/audio-engine';
import type { FilterType } from '@/lib/dsp';
import { useSonora } from '@/lib/progress-context';
import { t } from '@/lib/i18n';
import { Badge, Card, PageHeading } from './ui';
import { CompressorGraph, EQResponse, Meter, Spectrum, Waveform } from './audio-visuals';

type Tab = 'eq' | 'compressor' | 'analysis' | 'ear';
const DEFAULT_COMPRESSOR: CompressorSettings = { threshold: -24, ratio: 4, attack: 15, release: 180, knee: 6, makeup: 6 };
const DEFAULT_BANDS: EQBandSettings[] = [
  { type: 'highpass', frequency: 80, gain: 0, q: 0.707, enabled: true },
  { type: 'peaking', frequency: 1000, gain: 0, q: 1, enabled: false },
  { type: 'highshelf', frequency: 8000, gain: 0, q: 0.707, enabled: false },
];

function Slider({ label, value, min, max, step = 1, unit = '', onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  return <label className="block"><div className="mb-2 flex items-center justify-between gap-3"><span className="text-[11px] font-semibold muted">{label}</span><span className="font-mono text-[11px] text-gold">{value}{unit}</span></div><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="range" /></label>;
}

function LiveSpectrum({ values }: { values: number[] }) {
  return <div className="flex h-36 items-end gap-[2px] rounded-xl border border-line bg-[#0c0e13] p-3">{values.length ? values.map((v, i) => <div key={i} className="min-w-[2px] flex-1 rounded-t-sm bg-gradient-to-t from-mint/40 to-gold" style={{ height: `${Math.max(2, v * 100)}%`, opacity: .35 + v * .65 }} />) : <div className="m-auto text-xs muted">Start the audio graph to see a live spectrum.</div>}</div>;
}

function makeAnalysisSamples(kind: 'tone' | 'percussion' | 'out-of-phase'): number[] {
  const n = 2048;
  return Array.from({ length: n }, (_, i) => {
    const time = i / 48000;
    if (kind === 'percussion') return Math.sin(2 * Math.PI * 180 * time) * Math.exp(-time * 18) * 0.8 + Math.sin(2 * Math.PI * 1200 * time) * Math.exp(-time * 35) * 0.25;
    if (kind === 'out-of-phase') return Math.sin(2 * Math.PI * 440 * time) * (i % 2 === 0 ? 1 : -1) * 0.35;
    return Math.sin(2 * Math.PI * 440 * time) * 0.7 + Math.sin(2 * Math.PI * 880 * time) * 0.18;
  });
}

export function AudioLab() {
  const { state } = useSonora();
  const lang = state.language;
  const [tab, setTab] = useState<Tab>('eq');
  const [bands, setBands] = useState<EQBandSettings[]>(DEFAULT_BANDS);
  const [selectedBand, setSelectedBand] = useState(0);
  const [compressor, setCompressor] = useState<CompressorSettings>(DEFAULT_COMPRESSOR);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [liveSpectrum, setLiveSpectrum] = useState<number[]>([]);
  const engineRef = useRef<LabAudioEngine | null>(null);
  const toneRef = useRef<ToneHandle | null>(null);
  const [analysisKind, setAnalysisKind] = useState<'tone' | 'percussion' | 'out-of-phase'>('tone');
  const [earNote, setEarNote] = useState(69);
  const [earScore, setEarScore] = useState({ correct: 0, total: 0 });
  const [earFeedback, setEarFeedback] = useState('');

  const samples = useMemo(() => makeAnalysisSamples(analysisKind), [analysisKind]);
  const metrics = useMemo(() => {
    const peak = Math.max(...samples.map((s) => Math.abs(s)), 0.000001);
    const truePeak = estimateTruePeak(samples, 4);
    return {
      peakDb: gainToDb(peak), rmsDb: rmsToDbfs(rms(samples)), lufs: approximateLufs(samples, 48000),
      truePeakDb: gainToDb(truePeak), correlation: phaseCorrelation(samples, analysisKind === 'out-of-phase' ? samples.map((s) => -s) : samples),
      spectrum: fftMagnitudes(samples),
    };
  }, [samples, analysisKind]);
  const currentBand = bands[selectedBand] ?? bands[0];
  const currentReduction = compressorGainReductionDb(-12, compressor.threshold, compressor.ratio, compressor.knee);

  useEffect(() => {
    engineRef.current = new LabAudioEngine();
    return () => { engineRef.current?.stop(); toneRef.current?.stop(); };
  }, []);
  useEffect(() => {
    if (!playing || tab === 'analysis' || tab === 'ear') return;
    let frame = 0;
    const analyser = engineRef.current?.getAnalyser();
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const update = () => {
      analyser.getByteFrequencyData(data);
      setLiveSpectrum(Array.from(data.slice(0, 96)).map((v) => v / 255));
      frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, [playing, tab]);
  useEffect(() => {
    if (!playing) return;
    if (tab === 'eq') engineRef.current?.updateBands(bands);
    if (tab === 'compressor') engineRef.current?.updateCompressor(compressor);
  }, [bands, compressor, playing, tab]);

  const startAudio = async () => {
    setAudioError('');
    try {
      toneRef.current?.stop();
      if (!engineRef.current) engineRef.current = new LabAudioEngine();
      const activeBands = tab === 'eq' ? bands : bands.map((b) => ({ ...b, enabled: false }));
      const comp = tab === 'compressor' ? compressor : { ...DEFAULT_COMPRESSOR, ratio: 1, threshold: 0, makeup: 0 };
      await engineRef.current.start(activeBands, comp, tab === 'compressor' ? 'square' : 'sawtooth');
      setPlaying(true);
    } catch (error) { setAudioError(error instanceof Error ? error.message : 'The audio graph could not start.'); }
  };
  const stopAudio = () => { engineRef.current?.stop(); toneRef.current?.stop(); setPlaying(false); setLiveSpectrum([]); };
  const changeTab = (next: Tab) => { stopAudio(); setTab(next); };
  const updateBand = (patch: Partial<EQBandSettings>) => setBands((current) => current.map((band, i) => i === selectedBand ? { ...band, ...patch } : band));
  const addBand = () => setBands((current) => [...current, { type: 'peaking', frequency: 2500, gain: 3, q: 1, enabled: true }]);
  const removeBand = () => { if (bands.length <= 1) return; setBands((current) => current.filter((_, i) => i !== selectedBand)); setSelectedBand(0); };
  const playEar = async () => { try { toneRef.current?.stop(); toneRef.current = await playTone(midiToFreq(earNote), 1, 'sine', 0.12); } catch (error) { setAudioError(error instanceof Error ? error.message : 'Audio could not start.'); } };
  const answerEar = (answer: number) => { const correct = answer === earNote; setEarScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 })); setEarFeedback(correct ? 'Correct — identify the pitch class and octave next time.' : `The tone was ${noteLabel(earNote)}. Try another listen.`); };

  return <div>
    <PageHeading eyebrow="Web Audio API · AudioWorklet · educational DSP" title={t(lang, 'lab')} description="Shape sound and inspect what changes. These tools run locally in your browser; no private audio is uploaded." action={<Badge tone={playing ? 'mint' : 'muted'}>{playing ? <><span className="h-1.5 w-1.5 rounded-full bg-mint" /> Graph running</> : 'Audio idle'}</Badge>} />

    <div className="no-print mb-6 flex flex-wrap gap-2">{([
      { id: 'eq', label: t(lang, 'eqLab'), icon: AudioLines },
      { id: 'compressor', label: t(lang, 'compressorLab'), icon: Activity },
      { id: 'analysis', label: t(lang, 'analyzerLab'), icon: WaveformIcon },
      { id: 'ear', label: t(lang, 'earTraining'), icon: Headphones },
    ] as const).map((item) => <button key={item.id} onClick={() => changeTab(item.id)} className={`secondary-button ${tab === item.id ? '!border-amber/50 !bg-amber/10 !text-gold' : ''}`}><item.icon size={15} />{item.label}</button>)}</div>
    {audioError && <div className="mb-5 rounded-xl border border-coral/30 bg-coral/5 p-4 text-xs text-coral">{audioError}</div>}

    {(tab === 'eq' || tab === 'compressor') && <div className="mb-5 flex flex-wrap items-center gap-3"><button className={playing ? 'secondary-button !border-coral/40 !text-coral' : 'gold-button'} onClick={playing ? stopAudio : () => void startAudio()}>{playing ? <Square size={14} /> : <Play size={14} />}{playing ? 'Stop audio' : tab === 'eq' ? 'Start EQ demo' : 'Start compressor demo'}</button><span className="text-[11px] muted">A 220 Hz oscillator is generated locally. Audio starts only after your click.</span>{playing && <button className="secondary-button !py-2 text-[11px]" onClick={stopAudio}>Reset graph</button>}</div>}

    {tab === 'eq' && <div className="grid gap-6 xl:grid-cols-[1fr_1.25fr]">
      <Card className="p-5"><div className="mb-5 flex items-center justify-between"><div><div className="eyebrow mb-2">Signal chain / EQ</div><h2 className="display text-2xl text-white">Parametric bands</h2></div><button className="secondary-button !p-2" onClick={addBand} title="Add band"><Plus size={16} /></button></div><div className="mb-5 flex flex-wrap gap-2">{bands.map((band, i) => <button key={i} onClick={() => setSelectedBand(i)} className={`rounded-lg border px-3 py-2 text-[10px] font-bold ${i === selectedBand ? 'border-amber/50 bg-amber/10 text-gold' : 'border-line muted'}`}>{band.type} · {band.frequency} Hz</button>)}</div>{currentBand && <div className="space-y-5"><div className="grid grid-cols-2 gap-3"><label><span className="label">Filter type</span><select className="input" value={currentBand.type} onChange={(e) => updateBand({ type: e.target.value as FilterType })}><option value="highpass">High-pass</option><option value="lowpass">Low-pass</option><option value="peaking">Peaking</option><option value="lowshelf">Low shelf</option><option value="highshelf">High shelf</option></select></label><label><span className="label">Enabled</span><select className="input" value={currentBand.enabled ? 'yes' : 'no'} onChange={(e) => updateBand({ enabled: e.target.value === 'yes' })}><option value="yes">Active</option><option value="no">Bypassed</option></select></label></div><Slider label="Frequency" value={currentBand.frequency} min={20} max={20000} step={10} unit=" Hz" onChange={(frequency) => updateBand({ frequency })} /><Slider label="Gain" value={currentBand.gain} min={-24} max={24} step={0.5} unit=" dB" onChange={(gain) => updateBand({ gain })} /><Slider label="Q / bandwidth" value={currentBand.q} min={0.1} max={12} step={0.1} onChange={(q) => updateBand({ q })} /><div className="flex items-center justify-between"><span className="text-[11px] muted">Q = centre frequency ÷ −3 dB bandwidth</span><button className="text-[11px] text-coral" onClick={removeBand}><Trash2 size={13} className="mr-1 inline" />Remove</button></div></div>}</Card>
      <div className="space-y-5"><Card className="p-4"><div className="mb-3 flex items-center justify-between"><span className="text-[11px] font-bold text-white">Magnitude response</span><Badge tone="amber">RBJ biquad model</Badge></div><EQResponse bands={bands} /></Card><Card className="p-4"><div className="mb-3 text-[11px] font-bold text-white">Live spectrum</div><LiveSpectrum values={liveSpectrum} /></Card><div className="rounded-xl border border-amber/20 bg-amber/[.05] p-4 text-[11px] leading-5 muted"><strong className="text-gold">Try this:</strong> enable the peaking band, raise gain to +6 dB, and compare Q = 0.7 with Q = 8. Watch the curve narrow without changing the other bands.</div></div>
    </div>}

    {tab === 'compressor' && <div className="grid gap-6 xl:grid-cols-[1fr_1.25fr]">
      <Card className="p-5"><div className="eyebrow mb-2">Dynamics / feed-forward model</div><h2 className="display mb-6 text-2xl text-white">Compressor controls</h2><div className="space-y-5"><Slider label="Threshold" value={compressor.threshold} min={-60} max={0} unit=" dB" onChange={(threshold) => setCompressor((c) => ({ ...c, threshold }))} /><Slider label="Ratio" value={compressor.ratio} min={1} max={20} step={0.5} unit=":1" onChange={(ratio) => setCompressor((c) => ({ ...c, ratio }))} /><div className="grid grid-cols-2 gap-4"><Slider label="Attack" value={compressor.attack} min={1} max={100} unit=" ms" onChange={(attack) => setCompressor((c) => ({ ...c, attack }))} /><Slider label="Release" value={compressor.release} min={20} max={1000} unit=" ms" onChange={(release) => setCompressor((c) => ({ ...c, release }))} /></div><Slider label="Knee" value={compressor.knee} min={0} max={12} unit=" dB" onChange={(knee) => setCompressor((c) => ({ ...c, knee }))} /><Slider label="Makeup gain" value={compressor.makeup} min={-12} max={18} unit=" dB" onChange={(makeup) => setCompressor((c) => ({ ...c, makeup }))} /></div><button className="secondary-button mt-6" onClick={() => setCompressor(DEFAULT_COMPRESSOR)}><RotateCcw size={14} /> Reset settings</button></Card>
      <div className="space-y-5"><Card className="p-4"><div className="mb-3 flex items-center justify-between"><span className="text-[11px] font-bold text-white">Transfer curve</span><Badge tone="amber">Static gain model</Badge></div><CompressorGraph settings={compressor} /></Card><div className="grid grid-cols-2 gap-3"><Meter label="Gain reduction @ −12 dB" value={`${currentReduction.toFixed(1)}`} unit="dB" tone="coral" /><Meter label="Makeup" value={`+${compressor.makeup}`} unit="dB" tone="amber" /></div><Card className="p-4"><div className="mb-3 text-[11px] font-bold text-white">Live spectrum</div><LiveSpectrum values={liveSpectrum} /></Card><div className="rounded-xl border border-mint/20 bg-mint/[.05] p-4 text-[11px] leading-5 muted">Attack and release shape the time domain; this graph shows the static level relationship. Listen for transient preservation and pumping rather than chasing a number.</div></div>
    </div>}

    {tab === 'analysis' && <div className="space-y-6"><div className="flex flex-wrap gap-2"><button className={`secondary-button ${analysisKind === 'tone' ? '!border-amber/50 !text-gold' : ''}`} onClick={() => setAnalysisKind('tone')}>Harmonic tone</button><button className={`secondary-button ${analysisKind === 'percussion' ? '!border-amber/50 !text-gold' : ''}`} onClick={() => setAnalysisKind('percussion')}>Percussive burst</button><button className={`secondary-button ${analysisKind === 'out-of-phase' ? '!border-amber/50 !text-gold' : ''}`} onClick={() => setAnalysisKind('out-of-phase')}>Out-of-phase pair</button></div><div className="grid gap-5 lg:grid-cols-2"><Card className="p-4"><div className="mb-3 text-[11px] font-bold text-white">Waveform</div><Waveform samples={samples} /></Card><Card className="p-4"><div className="mb-3 text-[11px] font-bold text-white">FFT magnitude spectrum</div><Spectrum samples={samples} /></Card></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><Meter label="Sample peak" value={metrics.peakDb.toFixed(1)} unit="dBFS" tone="amber" /><Meter label="RMS" value={metrics.rmsDb.toFixed(1)} unit="dBFS" /><Meter label="Approx. LUFS" value={metrics.lufs.toFixed(1)} unit="LUFS" /><Meter label="True-peak est." value={metrics.truePeakDb.toFixed(1)} unit="dBTP" tone="coral" /><Meter label="Phase correlation" value={metrics.correlation.toFixed(2)} /></div><div className="rounded-xl border border-amber/25 bg-amber/[.05] p-4 text-xs leading-6 muted"><strong className="text-gold">Educational approximation:</strong> LUFS uses a simplified K-weighting-style filter without standardized gating; true peak uses linear interpolation rather than calibrated oversampling. Use a certified meter for delivery decisions.</div></div>}

    {tab === 'ear' && <div className="grid gap-6 lg:grid-cols-[1fr_1fr]"><Card className="p-6"><div className="eyebrow mb-2">Pitch recognition</div><h2 className="display text-2xl text-white">What note did you hear?</h2><p className="mt-3 text-xs leading-6 muted">The tone is synthesized locally. Choose the pitch class, then listen again to compare.</p><button className="gold-button mt-6" onClick={() => void playEar()}><Play size={15} /> Play tone</button><div className="mt-6 grid grid-cols-2 gap-2">{[{ midi: 60, name: 'C4' }, { midi: 64, name: 'E4' }, { midi: 67, name: 'G4' }, { midi: 69, name: 'A4' }].map((option) => <button key={option.midi} onClick={() => answerEar(option.midi)} className="secondary-button">{option.name}</button>)}</div>{earFeedback && <p className="mt-5 rounded-lg border border-line bg-black/20 p-3 text-xs leading-5 text-gold">{earFeedback}</p>}<div className="mt-5 flex items-center justify-between text-xs muted"><span>Score</span><span className="font-mono text-mint">{earScore.correct} / {earScore.total}</span></div></Card><Card className="p-6"><div className="eyebrow mb-2">Choose a new tone</div><h2 className="display text-2xl text-white">Frequency ↔ pitch</h2><div className="mt-6 grid grid-cols-2 gap-3">{[60, 64, 67, 69].map((midi) => <button key={midi} onClick={() => { setEarNote(midi); setEarFeedback(''); }} className={`rounded-lg border p-3 text-left ${earNote === midi ? 'border-amber/50 bg-amber/10 text-gold' : 'border-line muted'}`}><div className="text-sm font-bold">{noteLabel(midi)}</div><div className="mt-1 font-mono text-[10px]">{midiToFreq(midi).toFixed(1)} Hz</div></button>)}</div><div className="mt-6 rounded-xl border border-line bg-black/20 p-4 text-xs leading-6 muted">Pitch is the perceptual correlate of frequency. Equal-tempered notes use a 2^(1/12) semitone ratio; A4 is the 440 Hz reference.</div><button className="secondary-button mt-5" onClick={() => { setEarScore({ correct: 0, total: 0 }); setEarFeedback(''); }}><RotateCcw size={14} /> Reset score</button></Card></div>}

    <div className="mt-8 grid gap-3 sm:grid-cols-3"><Card className="p-4"><div className="text-xs font-semibold text-white">Limiter Lab</div><p className="mt-2 text-[11px] leading-5 muted">Ceiling, input gain and true-peak visualization are next in the lab roadmap.</p><Badge>Planned</Badge></Card><Card className="p-4"><div className="text-xs font-semibold text-white">Reverb & Delay</div><p className="mt-2 text-[11px] leading-5 muted">Room size, decay, pre-delay, feedback and sync exercises are mapped in the curriculum.</p><Badge>Planned</Badge></Card><Card className="p-4"><div className="text-xs font-semibold text-white">Private audio</div><p className="mt-2 text-[11px] leading-5 muted">Upload and private project storage require explicit consent and owner-only RLS policies.</p><Badge tone="mint">Privacy first</Badge></Card></div>
  </div>;
}

function noteLabel(midi: number): string {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  return `${names[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}
