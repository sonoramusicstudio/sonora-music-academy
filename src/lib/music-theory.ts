/**
 * SONORA Music Theory Engine — pure, deterministic, dependency-free.
 * MIDI note 60 = C4 = 261.625565 Hz (A4 = 69 = 440 Hz).
 */

export const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  naturalMinor: [0, 2, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  melodicMinor: [0, 2, 3, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  majorPentatonic: [0, 2, 4, 7, 9],
  minorPentatonic: [0, 3, 5, 7, 10],
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  wholeTone: [0, 2, 4, 6, 8, 10],
} as const;

export type ScaleName = keyof typeof SCALES;

export const CHORD_INTERVALS = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  major7: [0, 4, 7, 11],
  minor7: [0, 3, 7, 10],
  dominant7: [0, 4, 7, 10],
  diminished7: [0, 3, 6, 9],
  halfDiminished7: [0, 3, 6, 10],
  major9: [0, 4, 7, 11, 14],
  minor9: [0, 3, 7, 10, 14],
} as const;

export type ChordQuality = keyof typeof CHORD_INTERVALS;

export const INTERVAL_NAMES = [
  'Unison', 'Minor 2nd', 'Major 2nd', 'Minor 3rd', 'Major 3rd', 'Perfect 4th',
  'Tritone', 'Perfect 5th', 'Minor 6th', 'Major 6th', 'Minor 7th', 'Major 7th', 'Octave',
] as const;

export const CIRCLE_OF_FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#', 'F'] as const;

export function noteToMidi(note: string): number {
  const match = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(note.trim());
  if (!match) throw new Error(`Invalid note name: ${note}`);
  const letter = match[1].toUpperCase();
  const accidental = match[2];
  const octave = parseInt(match[3], 10);
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const offset = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0;
  return (octave + 1) * 12 + base[letter] + offset;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function freqToMidi(freq: number): number {
  if (freq <= 0) throw new Error('Frequency must be positive');
  return 69 + 12 * Math.log2(freq / 440);
}

export function noteName(midi: number, useFlats = false): string {
  const pc = ((Math.round(midi) % 12) + 12) % 12;
  const octave = Math.floor(Math.round(midi) / 12) - 1;
  return (useFlats ? NOTE_NAMES_FLAT[pc] : NOTE_NAMES_SHARP[pc]) + octave;
}

export function pitchClass(note: string): number {
  return ((noteToMidi(note + (/\d$/.test(note) ? '' : '4')) % 12) + 12) % 12;
}

export function buildScale(root: string, scale: ScaleName): number[] {
  const rootPc = pitchClass(root);
  const intervals = SCALES[scale];
  const midiRoot = 48 + rootPc; // C3..B3 base
  return intervals.map((i) => midiRoot + i);
}

export function buildChord(root: string, quality: ChordQuality): number[] {
  const rootPc = pitchClass(root);
  const midiRoot = 60 + rootPc;
  return CHORD_INTERVALS[quality].map((i) => midiRoot + i);
}

export function chordSymbol(root: string, quality: ChordQuality): string {
  const suffix: Record<ChordQuality, string> = {
    major: '', minor: 'm', diminished: 'dim', augmented: 'aug',
    sus2: 'sus2', sus4: 'sus4', major7: 'maj7', minor7: 'm7',
    dominant7: '7', diminished7: 'dim7', halfDiminished7: 'm7b5',
    major9: 'maj9', minor9: 'm9',
  };
  return `${root}${suffix[quality]}`;
}

export function intervalBetween(midiA: number, midiB: number): { semitones: number; name: string } {
  const distance = Math.abs(midiB - midiA);
  const semitones = distance % 12;
  const name = distance > 0 && semitones === 0 ? 'Octave' : INTERVAL_NAMES[semitones];
  return { semitones, name };
}

export function transpose(midi: number, semitones: number): number {
  return midi + semitones;
}

/** Generate a minimal Standard MIDI File (format 0, 1 track) with note events. */
export function generateMidiFile(notes: { midi: number; startTicks: number; durationTicks: number; velocity?: number }[], ticksPerQuarter = 480): Uint8Array {
  const events: { tick: number; data: number[] }[] = [];
  for (const n of notes) {
    const velocity = Math.max(1, Math.min(127, n.velocity ?? 96));
    events.push({ tick: Math.max(0, n.startTicks), data: [0x90, n.midi & 0x7f, velocity] });
    events.push({ tick: Math.max(0, n.startTicks + n.durationTicks), data: [0x80, n.midi & 0x7f, 0] });
  }
  events.sort((a, b) => a.tick - b.tick);
  const track: number[] = [];
  let last = 0;
  for (const e of events) {
    let delta = e.tick - last;
    last = e.tick;
    const varlen: number[] = [];
    do { varlen.unshift(delta & 0x7f); delta >>= 7; } while (delta > 0);
    track.push(...varlen, ...e.data);
  }
  track.push(0x00, 0xff, 0x2f, 0x00); // End of track
  const len = track.length;
  const u32 = (v: number) => [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
  const u16 = (v: number) => [(v >>> 8) & 0xff, v & 0xff];
  return new Uint8Array([
    0x4d, 0x54, 0x68, 0x64, ...u32(6), ...u16(0), ...u16(1), ...u16(ticksPerQuarter),
    0x4d, 0x54, 0x72, 0x6b, ...u32(len), ...track,
  ]);
}
