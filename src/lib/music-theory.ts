// Deterministic music theory engine — SONORA
export const NOTE_NAMES_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;
export const NOTE_NAMES_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

export const SEMITONE_TO_NAME: Record<number, string> = {
  0: 'C', 1: 'C♯/D♭', 2: 'D', 3: 'D♯/E♭', 4: 'E', 5: 'F',
  6: 'F♯/G♭', 7: 'G', 8: 'G♯/A♭', 9: 'A', 10: 'A♯/B♭', 11: 'B',
};

export const INTERVAL_NAMES: Record<number, string> = {
  0: 'Unison (P1)', 1: 'Minor 2nd (m2)', 2: 'Major 2nd (M2)', 3: 'Minor 3rd (m3)',
  4: 'Major 3rd (M3)', 5: 'Perfect 4th (P4)', 6: 'Tritone (A4/d5)', 7: 'Perfect 5th (P5)',
  8: 'Minor 6th (m6)', 9: 'Major 6th (M6)', 10: 'Minor 7th (m7)', 11: 'Major 7th (M7)',
  12: 'Octave (P8)',
};

export const SCALES: Record<string, { name: string; steps: number[]; description: string }> = {
  major: { name: 'Major (Ionian)', steps: [2, 2, 1, 2, 2, 2, 1], description: 'Bright, stable diatonic scale' },
  naturalMinor: { name: 'Natural Minor (Aeolian)', steps: [2, 1, 2, 2, 1, 2, 2], description: 'Relative minor of major' },
  harmonicMinor: { name: 'Harmonic Minor', steps: [2, 1, 2, 2, 1, 3, 1], description: 'Raised 7th for dominant V' },
  melodicMinor: { name: 'Melodic Minor (ascending)', steps: [2, 1, 2, 2, 2, 2, 1], description: 'Raised 6th and 7th ascending' },
  dorian: { name: 'Dorian', steps: [2, 1, 2, 2, 2, 1, 2], description: 'Minor with natural 6th' },
  phrygian: { name: 'Phrygian', steps: [1, 2, 2, 2, 1, 2, 2], description: 'Minor with flat 2nd' },
  lydian: { name: 'Lydian', steps: [2, 2, 2, 1, 2, 2, 1], description: 'Major with sharp 4th' },
  mixolydian: { name: 'Mixolydian', steps: [2, 2, 1, 2, 2, 1, 2], description: 'Major with flat 7th' },
  locrian: { name: 'Locrian', steps: [1, 2, 2, 1, 2, 2, 2], description: 'Diminished fifth' },
  pentatonicMajor: { name: 'Major Pentatonic', steps: [2, 2, 3, 2, 3], description: 'Five-note melodic scale' },
  pentatonicMinor: { name: 'Minor Pentatonic', steps: [3, 2, 2, 3, 2], description: 'Blues/rock foundation' },
  blues: { name: 'Blues Hexatonic', steps: [3, 2, 1, 1, 3, 2], description: 'Minor pentatonic + blue note' },
  chromatic: { name: 'Chromatic', steps: Array(12).fill(1), description: 'All twelve semitones' },
};

export const CHORD_QUALITIES: Record<string, { intervals: number[]; symbol: string; name: string }> = {
  maj: { intervals: [0, 4, 7], symbol: '', name: 'Major triad' },
  min: { intervals: [0, 3, 7], symbol: 'm', name: 'Minor triad' },
  dim: { intervals: [0, 3, 6], symbol: 'dim', name: 'Diminished triad' },
  aug: { intervals: [0, 4, 8], symbol: 'aug', name: 'Augmented triad' },
  maj7: { intervals: [0, 4, 7, 11], symbol: 'maj7', name: 'Major seventh' },
  min7: { intervals: [0, 3, 7, 10], symbol: 'm7', name: 'Minor seventh' },
  dom7: { intervals: [0, 4, 7, 10], symbol: '7', name: 'Dominant seventh' },
  dim7: { intervals: [0, 3, 6, 9], symbol: 'dim7', name: 'Diminished seventh' },
  m7b5: { intervals: [0, 3, 6, 10], symbol: 'm7♭5', name: 'Half-diminished seventh' },
  sus2: { intervals: [0, 2, 7], symbol: 'sus2', name: 'Suspended second' },
  sus4: { intervals: [0, 5, 7], symbol: 'sus4', name: 'Suspended fourth' },
};

export const CHORD_PROGRESSIONS: { name: string; roman: string; quality: string; rootOffset: number }[][] = [
  [
    { name: 'I', roman: 'I', quality: 'maj', rootOffset: 0 },
    { name: 'V', roman: 'V', quality: 'maj', rootOffset: 7 },
    { name: 'vi', roman: 'vi', quality: 'min', rootOffset: 9 },
    { name: 'IV', roman: 'IV', quality: 'maj', rootOffset: 5 },
  ],
  [
    { name: 'ii7', roman: 'ii7', quality: 'min7', rootOffset: 2 },
    { name: 'V7', roman: 'V7', quality: 'dom7', rootOffset: 7 },
    { name: 'Imaj7', roman: 'Imaj7', quality: 'maj7', rootOffset: 0 },
    { name: 'vi7', roman: 'vi7', quality: 'min7', rootOffset: 9 },
  ],
  [
    { name: 'i', roman: 'i', quality: 'min', rootOffset: 0 },
    { name: '♭VI', roman: '♭VI', quality: 'maj', rootOffset: 8 },
    { name: '♭III', roman: '♭III', quality: 'maj', rootOffset: 3 },
    { name: '♭VII', roman: '♭VII', quality: 'maj', rootOffset: 10 },
  ],
];

export const CIRCLE_OF_FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'F'];

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function freqToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

export function noteName(midi: number, useFlats = false): string {
  const pc = ((Math.round(midi) % 12) + 12) % 12;
  const octave = Math.floor(Math.round(midi) / 12) - 1;
  return `${(useFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[pc]}${octave}`;
}

export function parseNote(name: string): number | null {
  const match = /^([A-Ga-g])([#♯b♭]?)(-?\d+)$/.exec(name.trim());
  if (!match) return null;
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let semitone = base[match[1].toUpperCase()];
  if (match[2] === '#' || match[2] === '♯') semitone += 1;
  if (match[2] === 'b' || match[2] === '♭') semitone -= 1;
  return (parseInt(match[3], 10) + 1) * 12 + semitone;
}

export function intervalName(semitones: number): string {
  const abs = Math.abs(semitones);
  if (abs > 12) return `${Math.floor(abs / 12)} octaves + ${intervalName(abs % 12)}`;
  return INTERVAL_NAMES[abs] ?? `${abs} semitones`;
}

export function getScaleNotes(rootMidi: number, scaleKey: string, octaves = 2): number[] {
  const steps = SCALES[scaleKey]?.steps;
  if (!steps) return [];
  const notes: number[] = [];
  let current = rootMidi;
  for (let o = 0; o < octaves; o++) {
    for (const step of steps) {
      notes.push(current);
      current += step;
    }
  }
  notes.push(current);
  return notes;
}

export function getChordNotes(rootMidi: number, quality: string): number[] {
  const q = CHORD_QUALITIES[quality];
  if (!q) return [];
  return q.intervals.map((i) => rootMidi + i);
}

export function chordSymbol(rootMidi: number, quality: string, useFlats = false): string {
  const q = CHORD_QUALITIES[quality];
  if (!q) return '';
  return `${noteName(rootMidi, useFlats)}${q.symbol}`;
}

export function buildProgression(rootMidi: number, progressionIndex = 0): { symbol: string; notes: number[] }[] {
  const prog = CHORD_PROGRESSIONS[progressionIndex % CHORD_PROGRESSIONS.length];
  return prog.map((step) => {
    const r = rootMidi + step.rootOffset;
    return { symbol: chordSymbol(r, step.quality), notes: getChordNotes(r, step.quality) };
  });
}

export interface MidiEvent {
  midi: number;
  startTick: number;
  durationTick: number;
  velocity?: number;
}

/** Minimal Standard MIDI File (format 0) encoder with tempo meta event. */
export function encodeMidi(events: MidiEvent[], tempoBpm = 120): Uint8Array {
  const ticksPerQuarter = 480;
  const microPerQuarter = Math.round(60_000_000 / tempoBpm);
  const bytes: number[] = [];
  const u16 = (v: number) => bytes.push((v >> 8) & 0xff, v & 0xff);
  const u32 = (v: number) => bytes.push((v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff);
  const vlq = (v: number) => {
    let buffer = v & 0x7f;
    while ((v >>= 7) > 0) buffer = (buffer << 8) | ((v & 0x7f) | 0x80);
    while (true) {
      bytes.push(buffer & 0xff);
      if (buffer & 0x80) buffer >>= 8;
      else break;
    }
  };

  // Header chunk
  bytes.push(0x4d, 0x54, 0x68, 0x64); // MThd
  u32(6);
  u16(0); // format 0
  u16(1); // one track
  u16(ticksPerQuarter);

  const track: number[] = [];
  const tvlq = (v: number) => {
    let buffer = v & 0x7f;
    while ((v >>= 7) > 0) buffer = (buffer << 8) | ((v & 0x7f) | 0x80);
    while (true) {
      track.push(buffer & 0xff);
      if (buffer & 0x80) buffer >>= 8;
      else break;
    }
  };
  // Tempo meta event at tick 0
  tvlq(0);
  track.push(0xff, 0x51, 0x03,
    (microPerQuarter >> 16) & 0xff, (microPerQuarter >> 8) & 0xff, microPerQuarter & 0xff);

  type Timed = { tick: number; order: number; data: number[] };
  const list: Timed[] = [];
  events.forEach((e, idx) => {
    const vel = Math.max(1, Math.min(127, e.velocity ?? 96));
    list.push({ tick: e.startTick, order: 0, data: [0x90, e.midi & 0x7f, vel] });
    list.push({ tick: e.startTick + e.durationTick, order: 1, data: [0x80, e.midi & 0x7f, 0] });
    void idx;
  });
  list.sort((a, b) => a.tick - b.tick || a.order - b.order);
  let prev = 0;
  for (const item of list) {
    tvlq(item.tick - prev);
    track.push(...item.data);
    prev = item.tick;
  }
  tvlq(0);
  track.push(0xff, 0x2f, 0x00); // End of track

  bytes.push(0x4d, 0x54, 0x72, 0x6b); // MTrk
  u32(track.length);
  bytes.push(...track);
  return new Uint8Array(bytes);
}
