import type { ModuleInfo } from '../types';

export const CURRICULUM: ModuleInfo[] = [
  {
    level: 1, slug: 'music-fundamentals',
    title: { en: 'Music Fundamentals', si: 'සංගීත මූලිකත්වය', ta: 'இசை அடிப்படைகள்' },
    description: {
      en: 'Notes, pitch, frequency, octaves, notation, clefs, intervals and basic rhythm.',
      si: 'සටහන්, ස්වරූපය, සංඛ්‍යාතය, ඔක්ටේව්, සංගීත ලිපිය, Clef, Interval සහ මූලික රිද්මය.',
      ta: 'குறிப்புகள், சுருதி, அதிர்வெண், ஆக்டேவ், இசை எழுத்து, Clef, Interval மற்றும் அடிப்படை தாளம்.',
    },
    topics: ['What is music?', 'Sound and musical sound', 'Notes & octaves', 'Pitch & frequency', 'Musical notation & clefs', 'Intervals', 'Basic rhythm'],
    lessonCount: 7,
  },
  {
    level: 2, slug: 'music-theory',
    title: { en: 'Music Theory', si: 'සංගීත සිද්ධාන්තය', ta: 'இசைக் கோட்பாடு' },
    description: {
      en: 'Scales, modes, triads, seventh chords, inversions, harmonic function and voice leading.',
      si: 'Scales, Modes, Triads, Seventh Chords, Inversions, සුසංයෝග ක්‍රියාකාරිත්වය සහ Voice leading.',
      ta: 'Scales, Modes, Triads, Seventh Chords, Inversions, நாத இயக்கம் மற்றும் Voice leading.',
    },
    topics: ['Major & minor scales', 'Modes', 'Intervals', 'Triads & seventh chords', 'Chord inversions', 'Chord functions', 'Harmonic analysis', 'Voice leading'],
    lessonCount: 8,
  },
  {
    level: 3, slug: 'rhythm-composition',
    title: { en: 'Rhythm & Composition', si: 'රිද්මය සහ රචනය', ta: 'தாளம் மற்றும் படைப்பாக்கம்' },
    description: {
      en: 'BPM, meter, syncopation, groove, melody, chord progressions, arrangement and counterpoint.',
      si: 'BPM, Meter, Syncopation, Groove, තනුව, Chord progression, සැකැස්ම සහ Counterpoint.',
      ta: 'BPM, Meter, Syncopation, Groove, மெல்லிசை, Chord progression, அமைப்பு மற்றும் Counterpoint.',
    },
    topics: ['BPM & meter', 'Time signatures', 'Syncopation & groove', 'Melody construction', 'Chord progressions', 'Song structures', 'Counterpoint'],
    lessonCount: 7,
  },
  {
    level: 4, slug: 'sound-acoustics',
    title: { en: 'Sound & Acoustics', si: 'ශබ්දය සහ ධ්වනි විද්‍යාව', ta: 'ஒலி மற்றும் ஒலியியல்' },
    description: {
      en: 'Waveforms, amplitude, phase, harmonics, decibels, room modes and studio acoustics.',
      si: 'තරංග, විස්තාරය, Phase, Harmonics, ඩෙසිබල්, Room modes සහ ස්ටූඩියෝ ධ්වනි විද්‍යාව.',
      ta: 'அலைகள், வீச்சு, Phase, Harmonics, டெசிபெல், Room modes மற்றும் ஸ்டூடியோ ஒலியியல்.',
    },
    topics: ['Sound waves', 'Frequency & wavelength', 'Amplitude & phase', 'Harmonics & timbre', 'Decibels', 'Reflection & absorption', 'Reverberation & room modes', 'Studio acoustics'],
    lessonCount: 8,
  },
  {
    level: 5, slug: 'digital-audio-engineering',
    title: { en: 'Digital Audio Engineering', si: 'ඩිජිටල් ශ්‍රව්‍ය ඉංජිනේරු විද්‍යාව', ta: 'டிஜிட்டல் ஆடியோ பொறியியல்' },
    description: {
      en: 'Sampling, Nyquist-Shannon, bit depth, quantization, aliasing, dither, latency and formats.',
      si: 'Sampling, Nyquist-Shannon, Bit depth, Quantization, Aliasing, Dither, Latency සහ ආකෘති.',
      ta: 'Sampling, Nyquist-Shannon, Bit depth, Quantization, Aliasing, Dither, Latency மற்றும் வடிவங்கள்.',
    },
    topics: ['Analog vs digital', 'Sampling rate', 'Nyquist-Shannon theorem', 'Bit depth & quantization', 'Aliasing', 'Digital clipping & dither', 'Floating point audio', 'Latency & buffers'],
    lessonCount: 8,
  },
  {
    level: 6, slug: 'recording-engineering',
    title: { en: 'Recording Engineering', si: 'පටිගත කිරීමේ ඉංජිනේරු විද්‍යාව', ta: 'பதிவுப் பொறியியல்' },
    description: {
      en: 'Microphone types, polar patterns, placement, preamps, gain staging, comping and noise control.',
      si: 'මයික්‍රෆෝන වර්ග, Polar patterns, ස්ථානගත කිරීම, Preamp, Gain staging සහ ශබ්ද පාලනය.',
      ta: 'மைக்ரோஃபோன் வகைகள், Polar patterns, நிலைப்படுத்தல், Preamp, Gain staging மற்றும் இரைச்சல் கட்டுப்பாடு.',
    },
    topics: ['Dynamic / condenser / ribbon', 'Polar patterns', 'Microphone placement', 'Preamplifiers', 'Gain staging', 'Vocal & instrument recording', 'Editing & comping', 'Noise control'],
    lessonCount: 8,
  },
  {
    level: 7, slug: 'midi-music-production',
    title: { en: 'MIDI & Music Production', si: 'MIDI සහ සංගීත නිෂ්පාදනය', ta: 'MIDI மற்றும் இசை உற்பத்தி' },
    description: {
      en: 'DAW fundamentals, MIDI messages, virtual instruments, drum & bass programming, arrangement.',
      si: 'DAW මූලිකත්වය, MIDI පණිවිඩ, Virtual instruments, Drum/Bass programming සහ Arrangement.',
      ta: 'DAW அடிப்படைகள், MIDI செய்திகள், Virtual instruments, Drum/Bass நிரலாக்கம் மற்றும் Arrangement.',
    },
    topics: ['DAW fundamentals', 'MIDI protocol', 'Virtual instruments', 'Drum programming', 'Bass programming', 'Sampling & sound selection', 'Arrangement workflow'],
    lessonCount: 7,
  },
  {
    level: 8, slug: 'synthesizers-sound-design',
    title: { en: 'Synthesizers & Sound Design', si: 'සින්තසයිසර් සහ ශබ්ද නිර්මාණය', ta: 'சின்தசைசர்கள் மற்றும் ஒலி வடிவமைப்பு' },
    description: {
      en: 'Oscillators, filters, envelopes, LFO, subtractive, FM and wavetable synthesis.',
      si: 'Oscillators, Filters, Envelopes, LFO, Subtractive, FM සහ Wavetable සංශ්ලේෂණය.',
      ta: 'Oscillators, Filters, Envelopes, LFO, Subtractive, FM மற்றும் Wavetable தொகுப்பு.',
    },
    topics: ['Oscillators & waveforms', 'Filter topologies', 'ADSR envelopes', 'LFO & modulation', 'Subtractive synthesis', 'FM synthesis', 'Wavetable & sampling', 'Sound effects'],
    lessonCount: 8,
  },
  {
    level: 9, slug: 'mixing-engineering',
    title: { en: 'Mixing Engineering', si: 'මික්සිං ඉංජිනේරු විද්‍යාව', ta: 'மிக்ஸிங் பொறியியல்' },
    description: {
      en: 'Gain staging, EQ, compression, dynamics, reverb, delay, panning, automation and bus processing.',
      si: 'Gain staging, EQ, Compression, Dynamics, Reverb, Delay, Panning, Automation සහ Bus processing.',
      ta: 'Gain staging, EQ, Compression, Dynamics, Reverb, Delay, Panning, Automation மற்றும் Bus processing.',
    },
    topics: ['Mix preparation', 'Gain staging', 'Parametric EQ & filters', 'Compression', 'Expansion & gating', 'Saturation', 'Reverb & delay', 'Panning & stereo width', 'Automation & buses', 'Vocal & full-song mixing'],
    lessonCount: 10,
  },
  {
    level: 10, slug: 'mastering-engineering',
    title: { en: 'Mastering Engineering', si: 'මාස්ටරිං ඉංජිනේරු විද්‍යාව', ta: 'மாஸ்டரிங் பொறியியல்' },
    description: {
      en: 'Tonal balance, LUFS, true peak, limiting, dithering, stereo compatibility and delivery.',
      si: 'Tonal balance, LUFS, True peak, Limiting, Dithering, Stereo compatibility සහ බෙදාහැරීම.',
      ta: 'Tonal balance, LUFS, True peak, Limiting, Dithering, Stereo compatibility மற்றும் விநியோகம்.',
    },
    topics: ['Mastering preparation', 'Tonal balance', 'Dynamic range', 'LUFS & loudness', 'True peak & oversampling', 'Limiting', 'Stereo compatibility', 'Dither & export standards'],
    lessonCount: 8,
  },
  {
    level: 11, slug: 'advanced-dsp',
    title: { en: 'Advanced DSP', si: 'උසස් DSP', ta: 'மேம்பட்ட DSP' },
    description: {
      en: 'FIR/IIR filters, FFT, convolution, impulse responses, phase response and measurement.',
      si: 'FIR/IIR ෆිල්ටර්, FFT, Convolution, Impulse responses, Phase response සහ මිනුම්.',
      ta: 'FIR/IIR வடிகட்டிகள், FFT, Convolution, Impulse responses, Phase response மற்றும் அளவீடு.',
    },
    topics: ['FIR & IIR filters', 'FFT', 'Convolution', 'Impulse responses', 'Linear vs minimum phase', 'Oversampling', 'Audio measurement'],
    lessonCount: 7,
  },
  {
    level: 12, slug: 'professional-studio-engineering',
    title: { en: 'Professional Studio Engineering', si: 'වෘත්තීය ස්ටූඩියෝ ඉංජිනේරු විද්‍යාව', ta: 'தொழில்முறை ஸ்டூடியோ பொறியியல்' },
    description: {
      en: 'Studio planning, monitoring calibration, signal routing, workflows and professional delivery.',
      si: 'ස්ටූඩියෝ සැලසුම් කිරීම, Monitoring calibration, Signal routing සහ වෘත්තීය බෙදාහැරීම.',
      ta: 'ஸ்டூடியோ திட்டமிடல், Monitoring calibration, Signal routing மற்றும் தொழில்முறை விநியோகம்.',
    },
    topics: ['Studio planning', 'Monitoring systems', 'Room treatment', 'Calibration', 'Signal routing', 'Session management', 'Professional delivery'],
    lessonCount: 7,
  },
];

export const DAW_PATHS = [
  {
    id: 'cubase-5', name: 'Cubase 5', versionNote: 'Version-specific textbook — features restricted to Cubase 5 (2009).',
    topics: ['Interface & project setup', 'Audio & MIDI tracks', 'VST instruments', 'Recording & editing', 'Quantization', 'Automation', 'Mixing console', 'Audio export'],
  },
  {
    id: 'studio-one', name: 'Studio One', versionNote: 'Arrangement workflow and modern mixing environment.',
    topics: ['Interface & songs', 'Recording', 'MIDI & notation', 'Arranger track', 'Mixing & FX chains', 'Automation', 'Mastering & export'],
  },
  {
    id: 'pro-tools', name: 'Pro Tools', versionNote: 'Session-based signal routing and bus architecture.',
    topics: ['Sessions & tracks', 'Recording', 'Editing & comping', 'Routing & buses', 'Inserts & sends', 'Mix & automation', 'Bounce & delivery'],
  },
];
