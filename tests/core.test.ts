import { describe, expect, it } from 'vitest';
import {
  buildChord, buildScale, chordSymbol, freqToMidi, generateMidiFile, intervalBetween,
  midiToFreq, noteName, noteToMidi,
} from '@/lib/music-theory';
import {
  biquadMagnitudeDb, compressorGainReductionDb, estimateTruePeak, fftMagnitudes,
  limiterOutputDb, phaseCorrelation, rms, rmsToDbfs,
} from '@/lib/dsp';
import {
  addNote, defaultState, loadState, saveState, setProgress, toggleBookmark,
  toggleOfflineDownload, type StorageLike,
} from '@/lib/storage-test-helpers';
import { CHAPTERS } from '@/lib/content/chapters';
import { CURRICULUM } from '@/lib/content/curriculum';
import { groundedTutorAnswer, retrieveGroundedChapters } from '@/lib/tutor';
import { DICTIONARY, t } from '@/lib/i18n';

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
  clear() { this.values.clear(); }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  get length() { return this.values.size; }
}

describe('music theory engine', () => {
  it('uses MIDI 60 = C4 and A4 = 440 Hz', () => {
    expect(noteToMidi('C4')).toBe(60);
    expect(noteToMidi('A4')).toBe(69);
    expect(noteToMidi('C#4')).toBe(61);
    expect(midiToFreq(69)).toBe(440);
    expect(midiToFreq(60)).toBeCloseTo(261.625565, 5);
    expect(freqToMidi(440)).toBeCloseTo(69, 8);
    expect(noteName(60)).toBe('C4');
  });

  it('builds major scales and seventh chords deterministically', () => {
    expect(buildScale('C', 'major')).toEqual([48, 50, 52, 53, 55, 57, 59]);
    expect(buildChord('C', 'major7')).toEqual([60, 64, 67, 71]);
    expect(chordSymbol('A', 'minor7')).toBe('Am7');
  });

  it('rejects invalid notes and non-positive frequencies', () => {
    expect(() => noteToMidi('not-a-note')).toThrow();
    expect(() => freqToMidi(0)).toThrow();
  });

  it('distinguishes an octave from a unison', () => {
    expect(intervalBetween(60, 60).name).toBe('Unison');
    expect(intervalBetween(60, 72).name).toBe('Octave');
  });

  it('writes a standard MIDI header and track', () => {
    const bytes = generateMidiFile([{ midi: 60, startTicks: 0, durationTicks: 480 }]);
    expect(Array.from(bytes.slice(0, 4))).toEqual([77, 84, 104, 100]);
    expect(Array.from(bytes.slice(14, 18))).toEqual([77, 84, 114, 107]);
    expect(bytes.length).toBeGreaterThan(22);
  });
});

describe('educational DSP math', () => {
  it('matches the peaking filter gain at its centre frequency', () => {
    expect(biquadMagnitudeDb(1000, 48000, 'peaking', 1000, 1, 6)).toBeCloseTo(6, 1);
  });

  it('attenuates low frequencies with a high-pass filter', () => {
    expect(biquadMagnitudeDb(20, 48000, 'highpass', 1000, 0.707)).toBeLessThan(-30);
  });

  it('calculates static and soft-knee compression', () => {
    expect(compressorGainReductionDb(-12, -20, 4)).toBeCloseTo(-6, 6);
    expect(compressorGainReductionDb(-30, -20, 4)).toBe(0);
    expect(compressorGainReductionDb(-18, -20, 4, 6)).toBeLessThan(0);
  });

  it('limits peaks and computes RMS/correlation', () => {
    expect(limiterOutputDb(-2, -1)).toBe(-2);
    expect(limiterOutputDb(2, -1)).toBe(-1);
    expect(limiterOutputDb(-10, -1)).toBe(-10);
    expect(rms([1, -1, 1, -1])).toBeCloseTo(1, 8);
    expect(rmsToDbfs(1)).toBeCloseTo(0, 8);
    expect(phaseCorrelation([1, 2], [1, 2])).toBeCloseTo(1, 8);
    expect(phaseCorrelation([1, 2], [-1, -2])).toBeCloseTo(-1, 8);
  });

  it('finds a known FFT bin and estimates inter-sample peaks', () => {
    const n = 1024;
    const samples = Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * 10 * i / n));
    const spectrum = fftMagnitudes(samples);
    expect(spectrum.indexOf(Math.max(...spectrum))).toBe(10);
    expect(estimateTruePeak([0, 1], 4)).toBeCloseTo(1, 8);
  });
});

describe('local learning state', () => {
  it('round-trips state and clamps progress', () => {
    const storage = new MemoryStorage();
    const initial = defaultState();
    saveState(initial, storage as unknown as Storage);
    expect(loadState(storage as unknown as Storage).version).toBe(1);
    const progressed = setProgress(initial, 'pitch-frequency-octaves', 140);
    expect(progressed.progress['pitch-frequency-octaves'].percent).toBe(100);
    expect(progressed.progress['pitch-frequency-octaves'].completed).toBe(true);
  });

  it('toggles bookmarks, notes and offline downloads', () => {
    let state = defaultState();
    state = toggleBookmark(state, 'pitch-frequency-octaves', 'intro');
    expect(state.bookmarks).toHaveLength(1);
    state = toggleBookmark(state, 'pitch-frequency-octaves', 'intro');
    expect(state.bookmarks).toHaveLength(0);
    state = addNote(state, 'pitch-frequency-octaves', 'intro', '  Remember the octave ratio.  ');
    expect(state.notes[0].content).toBe('Remember the octave ratio.');
    state = toggleOfflineDownload(state, 'pitch-frequency-octaves');
    expect(state.offlineDownloads).toContain('pitch-frequency-octaves');
  });
});

describe('content and grounded tutor', () => {
  it('has unique slugs, localized titles and all required chapter parts', () => {
    expect(new Set(CHAPTERS.map((c) => c.slug)).size).toBe(CHAPTERS.length);
    expect(CURRICULUM).toHaveLength(12);
    for (const chapter of CHAPTERS) {
      expect(chapter.title.en).toBeTruthy();
      expect(chapter.title.si).toBeTruthy();
      expect(chapter.title.ta).toBeTruthy();
      expect(chapter.objectives.length).toBeGreaterThan(0);
      expect(chapter.sections.length).toBeGreaterThan(0);
      expect(chapter.formulas.length).toBeGreaterThan(0);
      expect(chapter.quiz.length).toBeGreaterThan(0);
      expect(chapter.references.length).toBeGreaterThan(0);
    }
  });

  it('retrieves relevant citations and handles unknown topics honestly', () => {
    expect(retrieveGroundedChapters('parametric EQ')[0].slug).toBe('eq-fundamentals');
    const result = groundedTutorAnswer('How does compression work?');
    expect(result.citations.length).toBeGreaterThan(0);
    expect(result.answer).toContain('Compression');
    expect(groundedTutorAnswer('underwater basket weaving').citations).toHaveLength(0);
  });

  it('provides all three interface dictionaries', () => {
    for (const lang of ['en', 'si', 'ta'] as const) {
      expect(DICTIONARY[lang].dashboard).toBeTruthy();
      expect(t(lang, 'library')).toBeTruthy();
    }
  });
});
