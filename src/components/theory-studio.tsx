'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Piano, Guitar, Waves, Music2, CircleDot, Volume2, Play, Square, Download,
  RefreshCw, CheckCircle2, Sparkles, RotateCcw, Timer,
} from 'lucide-react';
import clsx from 'clsx';
import {
  CIRCLE_OF_FIFTHS, CHORD_PROGRESSIONS, CHORD_QUALITIES, SCALES,
  buildProgression, chordSymbol, encodeMidi, getChordNotes, getScaleNotes, midiToFreq,
  noteName, parseNote, type MidiEvent,
} from '@/lib/music-theory';
import { SonoraAudioEngine } from '@/lib/audio-engine';
import { useSonora } from '@/lib/progress-context';
import { t, UI, LOCALES } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { Badge, Eyebrow, Panel, Slider, Toggle } from './ui';

type Tab = 'piano' | 'scales' | 'chords' | 'intervals' | 'progressions' | 'circle' | 'metronome' | 'ear';

const PIANO_START = 36; // C2
const PIANO_END = 84;   // C6

export function TheoryStudio() {
  const { state, setLocale } = useSonora();
  const locale = state.locale;
  const [tab, setTab] = useState<Tab>('piano');

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'piano', label: t(UI.theory.tabs.piano, locale), icon: <Piano size={13} /> },
    { id: 'scales', label: t(UI.theory.tabs.scales, locale), icon: <Music2 size={13} /> },
    { id: 'chords', label: t(UI.theory.tabs.chords, locale), icon: <Guitar size={13} /> },
    { id: 'intervals', label: t(UI.theory.tabs.intervals, locale), icon: <Waves size={13} /> },
    { id: 'progressions', label: t(UI.theory.tabs.progressions, locale), icon: <RefreshCw size={13} /> },
    { id: 'circle', label: t(UI.theory.tabs.circle, locale), icon: <CircleDot size={13} /> },
    { id: 'metronome', label: t(UI.theory.tabs.metronome, locale), icon: <Timer size={13} /> },
    { id: 'ear', label: t(UI.theory.tabs.ear, locale), icon: <Volume2 size={13} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Eyebrow>{t(UI.nav.theory, locale)}</Eyebrow>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white">Music Theory Studio</h1>
          <p className="mt-1 text-xs text-slate-400">Interactive keyboards, scales, harmony, ear training and MIDI — all driven by a deterministic theory engine.</p>
        </div>
        <LocaleSwitch locale={locale} setLocale={setLocale} />
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-ink-700 bg-ink-950/60 p-1.5">
        {tabs.map((tb) => (
          <button key={tb.id} type="button" onClick={() => setTab(tb.id)}
            className={clsx('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              tab === tb.id ? 'bg-brass-500 text-ink-950' : 'text-slate-400 hover:bg-ink-800 hover:text-slate-200')}>
            {tb.icon}{tb.label}
          </button>
        ))}
      </div>

      <Panel className="p-5 sm:p-7">
        {tab === 'piano' && <PianoTab />}
        {tab === 'scales' && <ScalesTab />}
        {tab === 'chords' && <ChordsTab />}
        {tab === 'intervals' && <IntervalsTab />}
        {tab === 'progressions' && <ProgressionsTab />}
        {tab === 'circle' && <CircleTab />}
        {tab === 'metronome' && <MetronomeTab />}
        {tab === 'ear' && <EarTrainingTab />}
      </Panel>
    </div>
  );
}

function LocaleSwitch({ locale, setLocale }: { locale: Locale; setLocale: (l: Locale) => void }) {
  return (
    <div className="flex gap-1.5">
      {LOCALES.map((l) => (
        <button key={l.code} type="button" onClick={() => setLocale(l.code)}
          className={clsx('rounded-lg border px-2.5 py-1 text-[11px] font-semibold uppercase',
            locale === l.code ? 'border-brass-400 bg-brass-400/15 text-brass-300' : 'border-ink-700 text-slate-500')}>
          {l.code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ PIANO */

function PianoTab() {
  const { playTone, playChord, stop, exportMidi } = useTheoryAudio();
  const [rootMidi, setRootMidi] = useState(60); // C4
  const [wave, setWave] = useState<OscillatorType>('sine');
  const [held, setHeld] = useState<Set<number>>(new Set());
  const [chordQuality, setChordQuality] = useState<keyof typeof CHORD_QUALITIES>('maj');
  const [exportNotes, setExportNotes] = useState<MidiEvent[]>([]);

  const keys = useMemo(() => Array.from({ length: PIANO_END - PIANO_START + 1 }, (_, i) => PIANO_START + i), []);
  const isBlack = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);

  const press = async (midi: number) => {
    if (held.has(midi)) { setHeld((h) => { const n = new Set(h); n.delete(midi); return n; }); return; }
    setHeld((h) => new Set(h).add(midi));
    await playTone(midiToFreq(midi), 900, wave);
  };

  const notes = useMemo(() => held.size ? Array.from(held).sort((a, b) => a - b) : [rootMidi], [held, rootMidi]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-brass-400">Root note</div>
          <select className="input mt-1 w-40" value={rootMidi} onChange={(e) => setRootMidi(Number(e.target.value))}>
            {keys.filter((m) => m % 12 === 0 || m === rootMidi).map((m) => <option key={m} value={m}>{noteName(m)} ({m})</option>)}
          </select>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-brass-400">Waveform</div>
          <select className="input mt-1 w-32" value={wave} onChange={(e) => setWave(e.target.value as OscillatorType)}>
            <option value="sine">Sine</option><option value="triangle">Triangle</option><option value="square">Square</option><option value="sawtooth">Sawtooth</option>
          </select>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" className="btn-primary" onClick={() => { if (!held.size) setHeld(new Set([rootMidi])); else void stop(); }}>
            {held.size ? <><Square size={13} /> Stop</> : <><Play size={13} /> Root note</>}
          </button>
          <button type="button" className="btn-ghost !text-xs" onClick={() => { setHeld(new Set()); void stop(); }}><RotateCcw size={13} /> Clear</button>
        </div>
      </div>

      {/* Chord builder */}
      <div className="rounded-xl border border-ink-700 bg-ink-900/60 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brass-400">Chord on root</span>
          <select className="input w-24" value={chordQuality} onChange={(e) => setChordQuality(e.target.value as keyof typeof CHORD_QUALITIES)}>
            {Object.entries(CHORD_QUALITIES).map(([q, def]) => <option key={q} value={q}>{def.symbol}</option>)}
          </select>
          <span className="font-mono text-xs text-slate-400">{chordSymbol(rootMidi, chordQuality)} · {getChordNotes(rootMidi, chordQuality).map((n) => noteName(n)).join(' – ')}</span>
          <button type="button" className="btn-primary !py-1.5 !text-xs" onClick={async () => { await playChord(getChordNotes(rootMidi, chordQuality).map(midiToFreq)); }}>
            <Play size={12} /> Play chord
          </button>
        </div>
      </div>

      {/* Keyboard */}
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[760px] h-44 select-none">
          {keys.map((midi) => {
            const black = isBlack(midi);
            const active = held.has(midi);
            return (
              <div key={midi}
                className={clsx('group relative flex-1 cursor-pointer transition-colors', black ? 'h-28 mx-[3px]' : 'h-44')}
                onPointerDown={() => void press(midi)}
                onPointerUp={() => { setHeld((h) => { const n = new Set(h); n.delete(midi); return n; }); }}
                onPointerLeave={() => held.has(midi) && setHeld((h) => { const n = new Set(h); n.delete(midi); return n; })}
              >
                <div className={clsx(
                  'h-full w-full rounded-b-md border-x border-ink-700',
                  black ? 'bg-ink-800' : 'bg-slate-200 group-hover:bg-slate-100',
                  active ? (black ? 'bg-brass-400 ring-2 ring-brass-300' : 'bg-brass-300 ring-2 ring-brass-200') : '',
                )} />
                {!black && midi % 12 === 0 && <div className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-[9px] font-bold text-ink-700">{noteName(midi)}</div>}
                {!black && midi % 12 === 3 && <div className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-[9px] font-bold text-ink-800">{noteName(midi)}</div>}
                {!black && midi % 12 === 7 && <div className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-[9px] font-bold text-ink-800">{noteName(midi)}</div>}
              </div>
            );
          })}
        </div>
      </div>

      <MidiExportBar notes={notes} addNotes={(n) => setExportNotes((prev) => [...prev, ...n.map((midi) => ({ midi, startTick: 0, durationTick: 480 }))])} exportNotes={exportNotes}
        clear={() => setExportNotes([])} export={(n) => exportMidi(n)} />
    </div>
  );
}

function MidiExportBar({ notes, addNotes, exportNotes, clear, export: doExport }: {
  notes: number[]; addNotes: (n: number[]) => void; exportNotes: MidiEvent[]; clear: () => void; export: (e: MidiEvent[]) => void;
}) {
  const { state } = useSonora();
  const locale = state.locale;
  return (
    <div className="rounded-xl border border-signal-400/35 bg-signal-400/10 p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Sparkles size={14} className="text-signal-400" />
        <span className="font-bold">MIDI export (format 0)</span>
        <span className="text-slate-400">— add held/root notes to the sequence, then download a Standard MIDI File.</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn-ghost !py-1.5 !text-xs" onClick={() => addNotes(notes)}>+ Add current notes</button>
        <button type="button" className="btn-ghost !py-1.5 !text-xs" onClick={clear}>Clear sequence</button>
        <span className="font-mono text-[11px] text-slate-400">{exportNotes.length} events</span>
        <button type="button" className="btn-primary !py-1.5 !text-xs ml-auto" disabled={!exportNotes.length} onClick={() => doExport(exportNotes)}>
          <Download size={12} /> Download MIDI
        </button>
      </div>
      <p className="mt-2 text-[11px] text-slate-500">{t(UI.theory.midiNote, locale)}</p>
    </div>
  );
}

/* ---------------------------------------------------------------- SCALES */

function ScalesTab() {
  const { playChord, playTone } = useTheoryAudio();
  const [root, setRoot] = useState(60);
  const [scaleKey, setScaleKey] = useState<keyof typeof SCALES>('major');
  const notes = useMemo(() => getScaleNotes(root, scaleKey, 2), [root, scaleKey]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className="input w-36" value={root} onChange={(e) => setRoot(Number(e.target.value))}>
          {Array.from({ length: 24 }, (_, i) => 48 + i).map((m) => <option key={m} value={m}>{noteName(m)} ({m})</option>)}
        </select>
        <select className="input w-44" value={scaleKey} onChange={(e) => setScaleKey(e.target.value as keyof typeof SCALES)}>
          {Object.entries(SCALES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
        </select>
        <div className="ml-auto flex gap-2">
          <button type="button" className="btn-primary !py-1.5 !text-xs" onClick={() => void playChord(notes.slice(0, 8).map(midiToFreq))}><Play size={12} /> Play scale</button>
          <button type="button" className="btn-ghost !py-1.5 !text-xs" onClick={() => void playTone(midiToFreq(notes[0]), 700)}>Root tone</button>
        </div>
      </div>
      <p className="text-xs text-slate-400">{SCALES[scaleKey].description}</p>
      <div className="grid gap-2 sm:grid-cols-4 md:grid-cols-8">
        {notes.map((m, i) => (
          <div key={i} className="rounded-xl border border-ink-700 bg-ink-900/60 p-3 text-center">
            <div className="text-[10px] text-slate-500">degree {i + 1}</div>
            <div className="mt-1 text-base font-bold text-brass-300">{noteName(m)}</div>
            <div className="font-mono text-[10px] text-slate-500">{m} · {midiToFreq(m).toFixed(1)} Hz</div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4 font-mono text-xs text-slate-400">
        Intervals (semitones): {notes.slice(0, 7).map((n, i) => i ? (n - notes[i - 1]) : 0).join(' – ')}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- CHORDS */

function ChordsTab() {
  const { playChord } = useTheoryAudio();
  const [root, setRoot] = useState(60);
  const [quality, setQuality] = useState<keyof typeof CHORD_QUALITIES>('maj');
  const notes = useMemo(() => getChordNotes(root, quality), [root, quality]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className="input w-36" value={root} onChange={(e) => setRoot(Number(e.target.value))}>
          {Array.from({ length: 24 }, (_, i) => 48 + i).map((m) => <option key={m} value={m}>{noteName(m)} ({m})</option>)}
        </select>
        <select className="input w-52" value={quality} onChange={(e) => setQuality(e.target.value as keyof typeof CHORD_QUALITIES)}>
          {Object.entries(CHORD_QUALITIES).map(([q, v]) => <option key={q} value={q}>{v.symbol} — {v.name}</option>)}
        </select>
        <button type="button" className="btn-primary !py-1.5 !text-xs ml-auto" onClick={() => void playChord(notes.map(midiToFreq))}><Play size={12} /> Play chord</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {notes.map((m, i) => (
          <div key={i} className="rounded-xl border border-ink-700 bg-ink-900/60 p-4 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-brass-400">{['Root', 'Third', 'Fifth', 'Add', 'Seventh'][i] ?? 'Note'}</div>
            <div className="mt-1 text-xl font-bold text-white">{noteName(m)}</div>
            <div className="font-mono text-[10px] text-slate-500">{midiToFreq(m).toFixed(1)} Hz</div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4">
        <div className="text-xs font-bold text-brass-400">{CHORD_QUALITIES[quality].name} · {CHORD_QUALITIES[quality].symbol}</div>
        <p className="mt-1 text-xs text-slate-400">Built from intervals {CHORD_QUALITIES[quality].intervals.map((n) => `${n} st`).join(', ')} above the root. Stacking thirds is how all common chords are constructed.</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- INTERVALS */

function IntervalsTab() {
  const { playTone, playTwo } = useTheoryAudio();
  const [rootMidi, setRootMidi] = useState(60);
  const [semitones, setSemitones] = useState(7);
  const top = rootMidi + semitones;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className="input w-32" value={rootMidi} onChange={(e) => setRootMidi(Number(e.target.value))}>
          {Array.from({ length: 24 }, (_, i) => 48 + i).map((m) => <option key={m} value={m}>{noteName(m)}</option>)}
        </select>
        <Slider label="Interval (semitones)" value={semitones} min={0} max={24} step={1}
          onChange={setSemitones} hint={`${top} · ${midiToFreq(top).toFixed(1)} Hz`} />
        <div className="ml-auto flex gap-2">
          <button type="button" className="btn-primary !py-1.5 !text-xs" onClick={() => void playTwo(midiToFreq(rootMidi), midiToFreq(top), 600)}><Play size={12} /> Compare</button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-ink-700 bg-ink-900/60 p-4 text-center">
          <div className="text-2xl font-black text-brass-300">{noteName(rootMidi)}</div>
          <button type="button" className="btn-ghost mt-2 !py-1.5 !text-xs" onClick={() => void playTone(midiToFreq(rootMidi), 700)}>Play root</button>
        </div>
        <div className="rounded-xl border border-signal-400/40 bg-signal-400/10 p-4 text-center">
          <div className="text-2xl font-black text-signal-300">{noteName(top)}</div>
          <div className="mt-1 text-[11px] text-slate-400">{semitones} semitones above</div>
          <button type="button" className="btn-primary mt-2 !py-1.5 !text-xs" onClick={() => void playTone(midiToFreq(top), 700)}>Play interval</button>
        </div>
      </div>
      <Panel className="p-4 text-xs text-slate-400">
        <span className="font-bold text-brass-400">Intervals:</span> 0 = unison, 1 = minor 2nd, 3 = minor 3rd, 4 = major 3rd, 5 = perfect 4th, 7 = perfect 5th, 9 = major 6th, 10 = minor 7th, 12 = octave. Compare the two notes with the <strong>Compare</strong> button to hear the distance.
      </Panel>
    </div>
  );
}

/* ----------------------------------------------------------- PROGRESSIONS */

function ProgressionsTab() {
  const { playChord } = useTheoryAudio();
  const [root, setRoot] = useState(60);
  const [progressionIdx, setProgressionIdx] = useState(0);
  const [step, setStep] = useState(0);
  const progressions = CHORD_PROGRESSIONS;
  const prog = progressions[progressionIdx];
  const chords = useMemo(() => buildProgression(root, progressionIdx), [root, progressionIdx]);
  const current = chords[step];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className="input w-32" value={root} onChange={(e) => { setRoot(Number(e.target.value)); setStep(0); }}>
          {Array.from({ length: 24 }, (_, i) => 48 + i).map((m) => <option key={m} value={m}>{noteName(m)}</option>)}
        </select>
        <select className="input w-56" value={progressionIdx} onChange={(e) => { setProgressionIdx(Number(e.target.value)); setStep(0); }}>
          {progressions.map((_, i) => <option key={i} value={i}>Progression {i + 1} ({progressions[i].map((c) => c.roman).join('–')})</option>)}
        </select>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" className="btn-ghost !py-1.5 !text-xs" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>◀ Prev</button>
          <button type="button" className="btn-primary !py-1.5 !text-xs" onClick={() => { setStep((s) => (s + 1) % prog.length); void playChord(current.notes.map(midiToFreq)); }}>
            <Play size={12} /> Play step {step + 1}
          </button>
        </div>
      </div>
      <p className="text-xs text-slate-400">Progression {progressionIdx + 1} — <span className="font-mono text-brass-400">{prog.map((c) => c.roman).join(' → ')}</span> in the key of {noteName(root)}. Cycle through the harmonic progression chord by chord.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {chords.map((c, i) => (
          <button key={i} type="button" onClick={() => { setStep(i); void playChord(c.notes.map(midiToFreq)); }}
            className={clsx('rounded-xl border p-4 text-left transition-colors', i === step ? 'border-brass-400 bg-brass-400/10' : 'border-ink-700 bg-ink-900/60 hover:border-brass-500/50')}>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{prog[i].roman}</div>
            <div className="mt-1 text-lg font-black text-white">{c.symbol}</div>
            <div className="mt-0.5 font-mono text-[10px] text-slate-500">{c.notes.map((n) => noteName(n)).join(' – ')}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- CIRCLE */

function CircleTab() {
  const { playTone } = useTheoryAudio();
  const [selected, setSelected] = useState(0);
  const [sharp, setSharp] = useState(true);

  // 7 sharps/flats order for key signatures
  const signatures = sharp
    ? [0, 7, 2, 9, 4, 11, 6].map((m, i) => ({ note: i, sharps: i, flats: 0 }))
    : [0, 5, 10, 3, 8, 1, 6].map((m, i) => ({ note: i, sharps: 0, flats: i }));

  const majorNotes = useMemo(() => CIRCLE_OF_FIFTHS.map((n) => parseNote(n)!), []);
  const minorNotes = useMemo(() => majorNotes.map((m) => m - 3), []);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Badge tone="brass">Circle of fifths</Badge>
        <Toggle label="Sharp keys" checked={sharp} onChange={setSharp} />
        <Badge tone="muted">Click a key to play its tonic</Badge>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-brass-400">Major keys</div>
          <div className="grid grid-cols-6 gap-2">
            {majorNotes.map((m, i) => (
              <button key={i} type="button" onClick={() => { setSelected(i); void playTone(midiToFreq(m), 800); }}
                className={clsx('aspect-square rounded-xl border p-2 text-center transition-colors',
                  selected === i ? 'border-brass-400 bg-brass-400/15' : 'border-ink-700 bg-ink-900/60 hover:border-brass-500/50')}>
                <div className="text-sm font-black text-white">{noteName(m)}</div>
                <div className="text-[9px] text-slate-500">{i < 7 ? (sharp ? `${signatures[i].sharps}♯` : `${signatures[i].flats}♭`) : 'no sig'}</div>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-signal-400">Minor keys (relative)</div>
          <div className="grid grid-cols-6 gap-2">
            {minorNotes.map((m, i) => (
              <button key={i} type="button" onClick={() => { setSelected(i); void playTone(midiToFreq(m), 800); }}
                className={clsx('aspect-square rounded-xl border p-2 text-center transition-colors',
                  selected === i ? 'border-signal-400 bg-signal-400/15' : 'border-ink-700 bg-ink-900/60 hover:border-signal-500/50')}>
                <div className="text-sm font-black text-white">{noteName(m)}</div>
                <div className="text-[9px] text-slate-500">rel. {noteName(majorNotes[i])}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
      <Panel className="p-4 text-xs text-slate-400">
        Each step clockwise (C → G → D …) adds one sharp (or removes one flat). <span className="font-bold text-brass-400">{noteName(majorNotes[selected])} major</span> and <span className="font-bold text-signal-400">{noteName(minorNotes[selected])} minor</span> share a key signature — they are relative major/minor pairs.
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------- METRONOME */

function MetronomeTab() {
  const engineRef = useRef<SonoraAudioEngine | null>(null);
  const [bpm, setBpm] = useState(96);
  const [beat, setBeat] = useState(1);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | null>(null);
  const nextTimeRef = useRef(0);

  const tick = useCallback(() => {
    setBeat((b) => {
      const next = b % 4 === 4 ? 1 : b + 1;
      const accent = next === 1;
      engineRef.current?.playTone(accent ? 1200 : 800, accent ? 90 : 45);
      return next;
    });
  }, []);

  const start = useCallback(() => {
    if (running) { stop(); return; }
    engineRef.current ??= new SonoraAudioEngine();
    void engineRef.current.init().then(() => {
      const intervalMs = 60000 / bpm;
      let beatLocal = 0;
      nextTimeRef.current = performance.now() + 60;
      setRunning(true);
      const loop = () => {
        const now = performance.now();
        while (nextTimeRef.current <= now + 100) {
          beatLocal = beatLocal % 4 === 4 ? 1 : beatLocal + 1;
          nextTimeRef.current += intervalMs;
          tick();
          setBeat(beatLocal);
        }
        timerRef.current = window.setTimeout(loop, 25);
      };
      loop();
    });
  }, [bpm, running, tick]);

  const stop = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setRunning(false);
    engineRef.current?.stop().catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="aspect-square w-44 max-w-full rounded-3xl border-4 border-ink-700 bg-ink-950 flex flex-col items-center justify-center">
          <div className={clsx('h-20 w-20 rounded-full', running ? (beat === 1 ? 'bg-brass-400' : 'bg-signal-400') : 'bg-ink-800')} />
          <div className="mt-2 font-mono text-3xl font-black text-white">{beat}</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">of 4</div>
        </div>
        <div className="space-y-4">
          <Slider label="Tempo" value={bpm} min={40} max={240} step={1} unit=" BPM"
            onChange={(v) => { setBpm(v); }} hint="Standard notation: 40–60 grave · 66–120 allegro · 120–168 presto" />
          <div className="flex gap-2">
            <button type="button" onClick={start} className={clsx('btn-primary', running && '!bg-coral !from-coral')}>
              {running ? <><Square size={14} /> Stop</> : <><Play size={14} /> Start</>}
            </button>
            <button type="button" className="btn-ghost" onClick={() => { stop(); setBeat(1); }}>Reset</button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((b) => (
          <div key={b} className={clsx('rounded-xl border py-3 text-center text-xs font-bold',
            beat === b ? (b === 1 ? 'border-brass-400 bg-brass-400/15 text-brass-300' : 'border-signal-400 bg-signal-400/15 text-signal-300') : 'border-ink-700 bg-ink-900/60 text-slate-500')}>
            {b}<span className="ml-1 text-[10px] font-normal">{b === 1 ? 'ACCENT' : 'beat'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- EAR TRAINING */

function EarTrainingTab() {
  const { playTone } = useTheoryAudio();
  const [kind, setKind] = useState<'interval' | 'chord'>('interval');
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 24) + 48);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<null | { ok: boolean }>(null);

  const challenges = useMemo(() => {
    if (kind === 'interval') {
      const semis = [1, 3, 4, 7, 9, 12];
      const i = semis[Math.floor(Math.random() * semis.length)];
      return { notes: [seed, seed + i], label: `${i} semitones`, answer: String(i) };
    }
    const qualities: (keyof typeof CHORD_QUALITIES)[] = ['maj', 'min', 'dom7', 'maj7'];
    const q = qualities[Math.floor(Math.random() * qualities.length)];
    return { notes: getChordNotes(seed, q), label: CHORD_QUALITIES[q].name, answer: CHORD_QUALITIES[q].symbol };
  }, [kind, seed]);

  const check = () => {
    const ok = answer.trim().toLowerCase() === challenges.answer.toLowerCase();
    setResult({ ok });
    if (ok) setSeed((s) => s + (kind === 'interval' ? 5 : 3));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5">
          <button type="button" onClick={() => { setKind('interval'); setResult(null); setAnswer(''); }} className={clsx('btn-ghost !py-1.5 !text-xs', kind === 'interval' && '!border-brass-400 !text-brass-300')}>Intervals</button>
          <button type="button" onClick={() => { setKind('chord'); setResult(null); setAnswer(''); }} className={clsx('btn-ghost !py-1.5 !text-xs', kind === 'chord' && '!border-brass-400 !text-brass-300')}>Chords</button>
        </div>
        <button type="button" className="btn-primary !py-1.5 !text-xs"
          onClick={() => { setResult(null); setAnswer(''); void playTone(midiToFreq(challenges.notes[0]), 700); }}>
          <Play size={12} /> Play
        </button>
        <span className="ml-auto text-[11px] text-slate-500">The answer is a {kind} — estimate it, then check.</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <input className="input" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={kind === 'interval' ? 'e.g. 7' : 'e.g. Cmaj7'}
          onKeyDown={(e) => e.key === 'Enter' && check()} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        <button type="button" className="btn-primary shrink-0" onClick={check}>Check</button>
      </div>
      {result && (
        <div className={clsx('rounded-xl border p-4 text-sm font-semibold', result.ok ? 'border-signal-400/40 bg-signal-400/10 text-signal-300' : 'border-coral bg-coral/10 text-coral')}>
          {result.ok ? 'Correct! 🎯' : `Not quite — the answer was ${challenges.answer}.`}
        </div>
      )}
      <button type="button" className="btn-ghost !text-xs" onClick={() => { setSeed(Math.floor(Math.random() * 24) + 48); setResult(null); setAnswer(''); }}><RefreshCw size={12} /> New question</button>
    </div>
  );
}

/* ------------------------------------------------------------- AUDIO HOOK */

function useTheoryAudio() {
  const engineRef = useRef<SonoraAudioEngine | null>(null);
  engineRef.current ??= new SonoraAudioEngine();

  const init = useCallback(async () => { await engineRef.current!.init(); }, []);
  const playTone = useCallback(async (freq: number, durationMs: number, wave: OscillatorType = 'sine') => { await init(); await engineRef.current!.playTone(freq, durationMs, wave); }, [init]);
  const playChord = useCallback(async (freqs: number[], durationMs = 1200) => { await init(); await engineRef.current!.playChord(freqs, durationMs); }, [init]);
  const playTwo = useCallback(async (f1: number, f2: number, durationMs: number) => {
    await init();
    await engineRef.current!.playTone(f1, durationMs);
    await new Promise((r) => setTimeout(r, durationMs + 120));
    await engineRef.current!.playTone(f2, durationMs);
  }, [init]);
  const stop = useCallback(async () => { await engineRef.current!.stop(); }, []);

  const exportMidi = useCallback((events: MidiEvent[]) => {
    const bytes = encodeMidi(events);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/midi' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `sonora-theory-${Date.now()}.mid`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return { playTone, playChord, playTwo, stop, exportMidi };
}
