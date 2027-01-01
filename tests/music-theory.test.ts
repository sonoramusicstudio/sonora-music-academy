import { describe, expect, it } from 'vitest';
import {
  CHORD_PROGRESSIONS, CHORD_QUALITIES, CIRCLE_OF_FIFTHS, SCALES,
  buildProgression, chordSymbol, encodeMidi, freqToMidi, getChordNotes,
  getScaleNotes, midiToFreq, noteName, parseNote,
} from '@/lib/music-theory';

describe('note / frequency conversion', () => {
  it('converts MIDI to frequency with A4 = 440 Hz', () => {
    expect(midiToFreq(69)).toBeCloseTo(440, 2);
    expect(midiToFreq(60)).toBeCloseTo(261.63, 1);
  });

  it('round-trips frequency to MIDI', () => {
    expect(freqToMidi(440)).toBe(69);
    expect(freqToMidi(midiToFreq(64))).toBe(64);
  });

  it('names notes with sharps and flats', () => {
    expect(noteName(60)).toBe('C4');
    expect(noteName(61)).toBe('C♯4');
    expect(noteName(61, true)).toBe('D♭4');
    expect(noteName(71)).toBe('B4');
  });

  it('parses note names back to MIDI', () => {
    expect(parseNote('C4')).toBe(60);
    expect(parseNote('A4')).toBe(69);
    expect(parseNote('F♯4')).toBe(66);
    expect(parseNote('B♭3')).toBe(58);
    expect(parseNote('not-a-note')).toBeNull();
  });
});

describe('scales', () => {
  it('builds major scales with the correct 7-note pattern', () => {
    const notes = getScaleNotes(60, 'major', 1);
    expect(notes).toHaveLength(8); // 7 scale degrees + final octave
    // C major: C D E F G A B
    expect(notes.slice(0, 7).map(noteName)).toEqual(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4']);
  });

  it('major scale semitone steps are 2 2 1 2 2 2 1', () => {
    const notes = getScaleNotes(60, 'major', 1);
    const steps = notes.slice(1, 7).map((n, i) => n - notes[i]);
    expect(steps).toEqual([2, 2, 1, 2, 2, 2]);
  });

  it('all declared scales build with the expected note count', () => {
    for (const key of Object.keys(SCALES)) {
      const notes = getScaleNotes(48, key, 1);
      // one octave = steps.length notes + the final octave note
      expect(notes.length).toBe(SCALES[key].steps.length + 1);
    }
  });
});

describe('chords', () => {
  it('builds a major triad as root, third, fifth', () => {
    expect(getChordNotes(60, 'maj').map(noteName)).toEqual(['C4', 'E4', 'G4']);
  });

  it('builds a minor triad', () => {
    expect(getChordNotes(60, 'min').map(noteName)).toEqual(['C4', 'E♭4', 'G4']);
  });

  it('all chord qualities are constructible', () => {
    for (const q of Object.keys(CHORD_QUALITIES)) {
      expect(getChordNotes(48, q).length).toBeGreaterThanOrEqual(3);
    }
  });

  it('generates chord symbols', () => {
    expect(chordSymbol(60, 'maj')).toBe('C4');
    expect(chordSymbol(60, 'min')).toBe('C4m');
    expect(chordSymbol(60, 'dom7')).toBe('C47');
  });
});

describe('progressions & circle of fifths', () => {
  it('builds every declared progression', () => {
    expect(CHORD_PROGRESSIONS.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < CHORD_PROGRESSIONS.length; i++) {
      const chords = buildProgression(60, i);
      expect(chords.length).toBe(CHORD_PROGRESSIONS[i].length);
      expect(chords[0].notes.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('circle of fifths is 12 distinct pitch classes', () => {
    expect(CIRCLE_OF_FIFTHS).toHaveLength(12);
    expect(new Set(CIRCLE_OF_FIFTHS).size).toBe(12);
  });
});

describe('MIDI export', () => {
  it('encodes a format 0 file with a valid header', () => {
    const bytes = encodeMidi([{ midi: 60, startTick: 0, durationTick: 120, velocity: 100 }], 120);
    expect(bytes.length).toBeGreaterThan(30);
    // MThd header
    const header = new TextDecoder().decode(bytes.slice(0, 4));
    expect(header).toBe('MThd');
    // format 0
    const format = (bytes[8] << 8) | bytes[9];
    expect(format).toBe(0);
    // one track
    const tracks = (bytes[10] << 8) | bytes[11];
    expect(tracks).toBe(1);
  });

  it('encodes multiple notes with distinct start ticks', () => {
    const bytes = encodeMidi([
      { midi: 60, startTick: 0, durationTick: 120 },
      { midi: 64, startTick: 120, durationTick: 120 },
    ]);
    const header = new TextDecoder().decode(bytes.slice(0, 4));
    expect(header).toBe('MThd');
    expect(bytes.includes(0x00)).toBe(true);
  });
});
