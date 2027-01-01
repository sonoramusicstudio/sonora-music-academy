'use client';
import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines, ChevronDown, Download, Headphones, Pause, Play, RotateCcw,
  Sparkles, Volume2,
} from 'lucide-react';
import {
  CHORD_INTERVALS, CIRCLE_OF_FIFTHS, INTERVAL_NAMES, SCALES,
  buildChord, buildScale, chordSymbol, generateMidiFile, midiToFreq, noteName,
  type ChordQuality, type ScaleName,
} from '@/lib/music-theory';
import { playNotes, playTone, downloadBlob, type ToneHandle } from '@/lib/audio-engine';
import { useSonora } from '@/lib/progress-context';
import { t } from '@/lib/i18n';
import { Badge, Card, PageHeading } from './ui';

const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BLACK = new Set([1, 3, 6, 8, 10]);
const SCALE_LABELS: Record<ScaleName, string> = {
  major: 'Major (Ionian)', naturalMinor: 'Natural minor (Aeolian)', harmonicMinor: 'Harmonic minor',
  melodicMinor: 'Melodic minor', dorian: 'Dorian', phrygian: 'Phrygian', lydian: 'Lydian',
  mixolydian: 'Mixolydian', aeolian: 'Aeolian', locrian: 'Locrian', majorPentatonic: 'Major pentatonic',
  minorPentatonic: 'Minor pentatonic', chromatic: 'Chromatic', wholeTone: 'Whole tone',
};
const CHORD_LABELS: Record<ChordQuality, string> = {
  major: 'Major triad', minor: 'Minor triad', diminished: 'Diminished', augmented: 'Augmented',
  sus2: 'Suspended 2', sus4: 'Suspended 4', major7: 'Major seventh', minor7: 'Minor seventh',
  dominant7: 'Dominant seventh', diminished7: 'Diminished seventh', halfDiminished7: 'Half-diminished',
  major9: 'Major ninth', minor9: 'Minor ninth',
};

function Piano({ onNote, activeNote }: { onNote: (midi: number) => void; activeNote: number | null }) {
  const keys = Array.from({ length: 25 }, (_, i) => 48 + i);
  return <div className="overflow-x-auto pb-2 scrollbar-thin"><div className="flex min-w-[610px] gap-1 rounded-xl border border-line bg-[#07080b] p-3">{keys.map((midi) => { const pc = ((midi % 12) + 12) % 12; const black = BLACK.has(pc); const active = activeNote === midi; return <button key={midi} onClick={() => onNote(midi)} className={`relative flex h-36 w-10 shrink-0 flex-col items-center justify-end rounded-b-lg border pb-3 text-[10px] font-bold transition ${black ? 'h-24 border-[#30343d] bg-[#11131a] text-muted hover:bg-[#242833]' : 'border-[#d5d0c5] bg-gradient-to-b from-[#f4f1e9] to-[#c9c4b8] text-black hover:from-white'} ${active ? '!bg-amber !text-black shadow-glow' : ''}`} aria-label={`Play ${noteName(midi)}`}><span className="mb-1">{noteName(midi).replace(/\d/, '')}</span><span className="font-mono text-[8px] opacity-60">{noteName(midi).match(/\d/)?.[0]}</span></button>; })}</div></div>;
}

export function TheoryStudio() {
  const { state } = useSonora();
  const lang = state.language;
  const [root, setRoot] = useState('C');
  const [scale, setScale] = useState<ScaleName>('major');
  const [chordRoot, setChordRoot] = useState('C');
  const [quality, setQuality] = useState<ChordQuality>('major7');
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const [bpm, setBpm] = useState(100);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [beat, setBeat] = useState(0);
  const [meter, setMeter] = useState('4/4');
  const [intervalSize, setIntervalSize] = useState(7);
  const [intervalScore, setIntervalScore] = useState({ correct: 0, total: 0 });
  const [intervalFeedback, setIntervalFeedback] = useState('');
  const [audioError, setAudioError] = useState('');
  const audioRef = useRef<ToneHandle | null>(null);
  const scaleNotes = buildScale(root, scale);
  const chordNotes = buildChord(chordRoot, quality);
  const beatsPerBar = Number(meter.split('/')[0]);

  useEffect(() => () => { audioRef.current?.stop(); }, []);
  useEffect(() => {
    if (!metronomeOn) return;
    const interval = window.setInterval(() => {
      setBeat((b) => (b + 1) % beatsPerBar);
      void playTone(beat % beatsPerBar === 0 ? 1200 : 850, 0.045, 'square', 0.045).catch(() => {});
    }, 60000 / bpm);
    return () => window.clearInterval(interval);
  }, [metronomeOn, bpm, beatsPerBar, beat]);

  const run = async (fn: () => Promise<ToneHandle>, id?: number) => {
    setAudioError('');
    try { audioRef.current?.stop(); audioRef.current = await fn(); if (id !== undefined) { setActiveNote(id); window.setTimeout(() => setActiveNote(null), 350); } }
    catch (error) { setAudioError(error instanceof Error ? error.message : 'Audio could not be started.'); }
  };
  const playScale = () => void run(() => playNotes(scaleNotes, 0.3, 'triangle'));
  const playChord = () => void run(() => playNotes(chordNotes, 0.06, 'sawtooth', 0.055));
  const playInterval = () => void run(() => playNotes([60, 60 + intervalSize], 0.65, 'sine'));
  const answerInterval = (answer: number) => {
    const correct = answer === intervalSize;
    setIntervalScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
    setIntervalFeedback(correct ? `Correct — ${INTERVAL_NAMES[answer]} (${answer} semitones).` : `Not quite. The played interval was ${INTERVAL_NAMES[intervalSize]} (${intervalSize} semitones).`);
  };
  const exportMidi = () => {
    const midi = generateMidiFile(chordNotes.map((note, i) => ({ midi: note, startTicks: i * 480, durationTicks: 1920, velocity: 100 })));
    downloadBlob(midi, `sonora-${chordSymbol(chordRoot, quality).replace(/[^a-zA-Z0-9]/g, '')}.mid`, 'audio/midi');
  };

  return <div>
    <PageHeading eyebrow="Interactive music theory" title={t(lang, 'theory')} description="Play the theory, not just read about it. Every tool uses the same note, MIDI and frequency engine as the textbook." action={<Badge tone="mint"><Volume2 size={12} /> Web Audio ready</Badge>} />
    {audioError && <div className="mb-5 rounded-xl border border-coral/30 bg-coral/5 p-4 text-xs text-coral">{audioError}</div>}

    <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
      <section><Card className="p-5 sm:p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><div className="eyebrow mb-2">01 / Keyboard</div><h2 className="display text-2xl text-white">{t(lang, 'practicePiano')}</h2></div><span className="text-[11px] muted">C3 – C5 · click a key to hear it</span></div><Piano activeNote={activeNote} onNote={(midi) => void run(() => playTone(midiToFreq(midi), 0.7, 'triangle', 0.1), midi)} /><div className="mt-4 flex flex-wrap gap-2"><button className="secondary-button" onClick={() => void run(() => playNotes([60, 64, 67, 72], 0.25, 'triangle'))}><Play size={14} /> C major arpeggio</button><button className="secondary-button" onClick={() => void run(() => playNotes([60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72], 0.12, 'sine'))}><AudioLines size={14} /> Chromatic octave</button></div></Card>

        <Card className="mt-6 p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><div className="eyebrow mb-2">02 / Scale explorer</div><h2 className="display text-2xl text-white">{t(lang, 'scaleExplorer')}</h2></div><Badge>{scaleNotes.length} notes</Badge></div><div className="grid gap-4 sm:grid-cols-2"><label><span className="label">Root note</span><select className="input" value={root} onChange={(e) => setRoot(e.target.value)}>{ROOTS.map((r) => <option key={r}>{r}</option>)}</select></label><label><span className="label">Scale / mode</span><select className="input" value={scale} onChange={(e) => setScale(e.target.value as ScaleName)}>{Object.keys(SCALES).map((name) => <option key={name} value={name}>{SCALE_LABELS[name as ScaleName]}</option>)}</select></label></div><div className="mt-5 flex flex-wrap gap-2">{scaleNotes.map((note) => <button key={note} onClick={() => void run(() => playTone(midiToFreq(note), 0.55, 'triangle'), note)} className="rounded-lg border border-amber/25 bg-amber/[.07] px-3 py-2 font-mono text-xs text-gold transition hover:bg-amber/20">{noteName(note)}</button>)}</div><div className="mt-5 flex flex-wrap items-center gap-3"><button className="gold-button" onClick={playScale}><Play size={14} /> Play scale</button><span className="font-mono text-[11px] muted">{SCALES[scale].join(' · ')} semitones</span></div></Card>
      </section>

      <aside className="space-y-6">
        <Card className="p-5"><div className="eyebrow mb-2">03 / Chord explorer</div><h2 className="display text-2xl text-white">{t(lang, 'chordExplorer')}</h2><div className="mt-5 grid grid-cols-2 gap-3"><label><span className="label">Root</span><select className="input" value={chordRoot} onChange={(e) => setChordRoot(e.target.value)}>{ROOTS.map((r) => <option key={r}>{r}</option>)}</select></label><label><span className="label">Quality</span><select className="input" value={quality} onChange={(e) => setQuality(e.target.value as ChordQuality)}>{Object.keys(CHORD_INTERVALS).map((q) => <option key={q} value={q}>{CHORD_LABELS[q as ChordQuality]}</option>)}</select></label></div><div className="mt-5 rounded-xl border border-line bg-black/20 p-4"><div className="display text-3xl text-gold">{chordSymbol(chordRoot, quality)}</div><div className="mt-2 font-mono text-xs muted">{chordNotes.map((n) => noteName(n)).join(' · ')}</div></div><div className="mt-4 flex flex-wrap gap-2"><button className="gold-button" onClick={playChord}><Play size={14} /> Play chord</button><button className="secondary-button" onClick={exportMidi}><Download size={14} /> {t(lang, 'midiExport')}</button></div><p className="mt-4 text-[11px] leading-5 muted">Intervals: {CHORD_INTERVALS[quality].join(', ')} semitones from the root. MIDI export uses a standard format-0 file.</p></Card>

        <Card className="p-5"><div className="mb-4 flex items-center justify-between"><div className="eyebrow">04 / Metronome</div><Badge tone={metronomeOn ? 'mint' : 'muted'}>{metronomeOn ? 'Running' : 'Stopped'}</Badge></div><div className="flex items-end gap-4"><div className="display text-5xl text-gold">{bpm}</div><span className="pb-2 text-xs muted">BPM</span><div className="ml-auto flex gap-2">{[60, 80, 100, 120, 140].map((n) => <button key={n} onClick={() => setBpm(n)} className={`rounded-md px-2 py-1 text-[10px] ${bpm === n ? 'bg-amber/20 text-gold' : 'text-muted hover:text-white'}`}>{n}</button>)}</div></div><input aria-label="BPM" type="range" min="40" max="200" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="range mt-5" /><div className="mt-4 flex items-center gap-3"><select className="input !w-24" value={meter} onChange={(e) => { setMeter(e.target.value); setBeat(0); }}><option>4/4</option><option>3/4</option><option>6/8</option><option>2/4</option></select><button className="gold-button flex-1" onClick={() => { setMetronomeOn((on) => !on); setBeat(0); }}>{metronomeOn ? <Pause size={14} /> : <Play size={14} />}{metronomeOn ? 'Stop' : 'Start'}</button></div><div className="mt-4 flex gap-2">{Array.from({ length: beatsPerBar }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${beat === i ? 'bg-gold' : 'bg-line'}`} />)}</div></Card>

        <Card id="ear-training" className="scroll-mt-28 p-5"><div className="mb-4 flex items-center justify-between"><div className="eyebrow">05 / Interval trainer</div><Headphones size={17} className="text-mint" /></div><p className="text-xs leading-6 muted">Listen to two notes, then identify the distance. The answer is revealed after each attempt.</p><div className="my-5 flex items-center gap-3"><button className="gold-button flex-1" onClick={playInterval}><Play size={14} /> Play interval</button><span className="font-mono text-xs text-gold">{intervalScore.correct}/{intervalScore.total}</span></div><label><span className="label">Choose an interval</span><select className="input" value={intervalSize} onChange={(e) => { setIntervalSize(Number(e.target.value)); setIntervalFeedback(''); }}>{INTERVAL_NAMES.map((name, i) => <option key={name} value={i}>{name} · {i} st</option>)}</select></label><div className="mt-3 grid grid-cols-4 gap-2">{[2, 3, 4, 5, 7, 9, 12].map((n) => <button key={n} onClick={() => answerInterval(n)} className="secondary-button !px-1 !py-2 text-[10px]">{n} st</button>)}</div>{intervalFeedback && <p className="mt-4 rounded-lg border border-line bg-black/20 p-3 text-xs leading-5 text-gold">{intervalFeedback}</p>}<button className="mt-4 text-[11px] font-bold text-mint" onClick={() => { setIntervalScore({ correct: 0, total: 0 }); setIntervalFeedback(''); }}><RotateCcw size={12} className="mr-1 inline" /> Reset score</button></Card>
      </aside>
    </div>

    <Card className="mt-6 p-5"><div className="mb-4 flex items-center justify-between"><div><div className="eyebrow mb-2">Reference / Circle of fifths</div><h2 className="display text-xl text-white">Key relationships at a glance</h2></div><Sparkles size={18} className="text-amber" /></div><div className="grid grid-cols-6 gap-2 sm:grid-cols-12">{CIRCLE_OF_FIFTHS.map((note, i) => <div key={note} className={`rounded-lg border p-3 text-center ${i === 0 ? 'border-amber/50 bg-amber/10 text-gold' : 'border-line bg-black/20 text-white'}`}><div className="text-sm font-bold">{note}</div><div className="mt-1 text-[9px] muted">{i === 0 ? '0 ♯/♭' : i <= 7 ? `${i} ♯` : `${12 - i} ♭`}</div></div>)}</div></Card>
  </div>;
}
