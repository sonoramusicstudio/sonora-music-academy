import type { CurriculumModule, DawPath, LocalizedText } from '../types';

const l = (en: string, si: string, ta: string): LocalizedText => ({ en, si, ta });

export const CURRICULUM: CurriculumModule[] = [
  {
    code: 'M01', level: 1,
    title: l('Music Fundamentals', 'සංගීත මූලික කරුණු', 'இசை அடிப்படைகள்'),
    summary: l('Sound, pitch, notes, octaves, notation, clefs, intervals and basic rhythm.', 'ශබ්දය, ස්වර උස, සටහන්, අෂ්ටක, සංගීත ලිපිය, කී ලක්ෂණ, අන්තරාල සහ මූලික රිද්මය.', 'ஒலி, சுருதி, நோட்டுகள், ஆக்டேவ், இசை எழுத்து, கீகள், இடைவெளிகள் மற்றும் அடிப்படை தாளம்.'),
    topics: ['What is music?', 'Sound and musical sound', 'Notes', 'Octaves', 'Pitch', 'Frequency', 'Musical notation', 'Clefs', 'Intervals', 'Basic rhythm'],
  },
  {
    code: 'M02', level: 2,
    title: l('Music Theory', 'සංගීත සිද්ධාන්තය', 'இசைக் கோட்பாடு'),
    summary: l('Scales, modes, triads, seventh chords, inversions, harmonic function and voice leading.', 'ස්වර පෙළ, මාදිලි, ත්‍රිත්ව ස්වර, සප්තම ස්වර, ප්‍රතිලෝමනය, හාර්මොනික් ක්‍රියාකාරිත්වය සහ ස්වර ගමන්.', 'ஸ்வரப்படிகள், மோடுகள், ட்ரையாட்கள், செவenthச் சோர்டுகள், இன்வெர்ஷன், ஹார்மோனிக் செயல்பாடு மற்றும் வாய்ஸ் லீடிங்.'),
    topics: ['Major scales', 'Natural / harmonic / melodic minor', 'Modes', 'Intervals', 'Triads', 'Seventh chords', 'Chord inversions', 'Chord functions', 'Harmonic analysis', 'Voice leading'],
  },
  {
    code: 'M03', level: 3,
    title: l('Rhythm & Composition', 'රිද්මය හා සංයෝජනය', 'தாளம் & படைப்பாக்கம்'),
    summary: l('BPM, meter, syncopation, groove, melody, chord progressions, arrangement and counterpoint.', 'BPM, මීටරය, සින්කොපේෂන්, ග්‍රූව්, මෙලොඩිය, ස්වර ප්‍රගමන, සැකැස්ම සහ ප්‍රතිස්වරත්වය.', 'BPM, மீட்டர், சின்கோபேஷன், க்ரூவ், மெல்லொடி, கார்ட் பிரக்ரெஷன், அரேஞ்ச்மென்ட் மற்றும் கவுண்டர்பாயிண்ட்.'),
    topics: ['BPM', 'Meter & time signatures', 'Syncopation', 'Groove', 'Melody construction', 'Harmony & chord progressions', 'Arrangement', 'Song structures', 'Counterpoint', 'Advanced composition'],
  },
  {
    code: 'M04', level: 4,
    title: l('Sound & Acoustics', 'ශබ්දය හා ධ්වනි විද්‍යාව', 'ஒலி & ஒலியியல்'),
    summary: l('Waveforms, phase, harmonics, timbre, decibels, room reflections, modes and studio treatment.', 'තරංග, අවධිය, අනුනාද, ස්වර ගුණය, ඩෙසිබල්, කාමර පරාවර්තන, රූම් මෝඩ් සහ ස්ටූඩියෝ ප්‍රතිකාර.', 'அலைகள், கட்டம், ஓர்மஸ்கள், டிம்ப்ரே, டெசிபெல், அறை எதிரொலி, ரூம் மோட்ஸ் மற்றும் ஸ்டூடியோ சிகிச்சை.'),
    topics: ['Sound waves', 'Frequency & wavelength', 'Amplitude', 'Phase', 'Harmonics', 'Timbre', 'Decibels', 'Reflection / absorption / diffusion', 'Reverberation', 'Room modes', 'Studio acoustics'],
  },
  {
    code: 'M05', level: 5,
    title: l('Digital Audio Engineering', 'ඩිජිටල් ශ්‍රව්‍ය ඉංජිනේරු විද්‍යාව', 'டிஜிட்டல் ஒலிப் பொறியியல்'),
    summary: l('Sampling, Nyquist-Shannon, bit depth, quantization, aliasing, dither, floating point and latency.', 'නියැදීම, නයික්විස්ට්-ෂැනන්, බිට් ගැඹුර, පරිමාණකරණය, ඇලියාසිං, ඩිතර්, පාවෙන ලක්ෂ්‍ය සහ ප්‍රමාදය.', 'மாதிரியெடுத்தல், நைக்விஸ்ட்-ஷானன், பிட் ஆழம், அளப்படுத்தல், அலியாசிங், டிதர், ஃப்ளோட்டிங் பாயிண்ட் மற்றும் தாமதம்.'),
    topics: ['Analog vs digital', 'Sampling & sample rate', 'Nyquist-Shannon theorem', 'Bit depth', 'Quantization', 'Aliasing', 'Digital clipping', 'Dither', 'DSP', 'Floating point audio', 'Audio formats', 'Latency'],
  },
  {
    code: 'M06', level: 6,
    title: l('Recording Engineering', 'පටිගත කිරීමේ ඉංජිනේරු විද්‍යාව', 'பதிவுப் பொறியியல்'),
    summary: l('Microphone types, polar patterns, placement, preamps, gain staging, comping and noise control.', 'මයික්‍රෆෝන වර්ග, ධ්‍රැව රටා, ස්ථානගත කිරීම, ප්‍රී-ඇම්ප්, ලාභ පියවර, කොම්පිං සහ ශබ්ද පාලනය.', 'மைக்ரோஃபோன் வகைகள், துருவ வடிவங்கள், நிலையமைப்பு, ப்ரீ-ஆம்ப், gain staging, comping மற்றும் இரைச்சல் கட்டுப்பாடு.'),
    topics: ['Dynamic / condenser / ribbon mics', 'Polar patterns', 'Microphone placement', 'Preamplifiers', 'Gain staging', 'Vocal recording', 'Instrument recording', 'Editing & comping', 'Noise control'],
  },
  {
    code: 'M07', level: 7,
    title: l('MIDI & Music Production', 'MIDI සහ සංගීත නිෂ්පාදනය', 'MIDI & இசை உற்பத்தி'),
    summary: l('DAW workflow, MIDI, virtual instruments, drum and bass programming, sampling and arrangement.', 'DAW ක්‍රියාවලිය, MIDI, අතථ්‍ය උපකරණ, ඩ්‍රම් සහ බේස් ප්‍රෝග්‍රෑමිං, සැම්පලිං සහ සැකැස්ම.', 'DAW பணிப்பாய்வு, MIDI, மெய்நிகர் கருவிகள், டிரம் & பாஸ் நிரலாக்கம், சாம்பிளிங் மற்றும் அரேஞ்ச்மென்ட்.'),
    topics: ['DAW fundamentals', 'MIDI', 'Virtual instruments', 'Drum programming', 'Bass programming', 'Sampling', 'Sound selection', 'Arrangement', 'Production workflow'],
  },
  {
    code: 'M08', level: 8,
    title: l('Synthesizers & Sound Design', 'සින්තසයිසර් සහ ශබ්ද නිර්මාණය', 'சinthசைசர்கள் & ஒலி வடிவமைப்பு'),
    summary: l('Oscillators, filters, envelopes, LFO, subtractive/FM/wavetable synthesis and synth programming.', 'ඔසිලේටර්, ෆිල්ටර්, එන්වලෝප්, LFO, සබ්ට්‍රැක්ටිව්/FM/වේව්ටේබල් සංශ්ලේෂණය සහ සින්ත් ප්‍රෝග්‍රෑමිං.', 'ஆஸிலேட்டர்கள், ஃபில்டர்கள், என்வெலோப்கள், LFO, கழித்தல்/FM/வேவ்டேபிள் தொகுப்பு மற்றும் சின்த் நிரலாக்கம்.'),
    topics: ['Oscillators & waveforms', 'Filters', 'Envelopes (ADSR)', 'LFO & modulation', 'Subtractive synthesis', 'FM synthesis', 'Wavetable synthesis', 'Sampling', 'Sound effects'],
  },
  {
    code: 'M09', level: 9,
    title: l('Mixing Engineering', 'මික්සිං ඉංජිනේරු විද්‍යාව', 'மிக்சிங் பொறியியல்'),
    summary: l('EQ, compression, expansion, saturation, reverb, delay, panning, phase, buses and automation.', 'EQ, සම්පීඩනය, විස්තාරණය, සැචුරේෂන්, රිවර්බ්, ඩිලේ, පෑනිං, අවධිය, බස් සහ ඔටෝමේෂන්.', 'EQ, அமுக்கம், விரிவாக்கம், சாட்டரேஷன், ரிவர்ப், டிலே, பேனிங், கட்டம், பஸ்கள் மற்றும் ஆட்டோமேஷன்.'),
    topics: ['Mix preparation & gain staging', 'Parametric EQ & filters', 'Compression (attack/release/ratio/threshold/knee)', 'Expansion & gating', 'Saturation & distortion', 'Reverb', 'Delay', 'Panning & stereo width', 'Phase', 'Automation', 'Bus & parallel processing', 'Vocal & instrument mixing'],
  },
  {
    code: 'M10', level: 10,
    title: l('Mastering Engineering', 'මාස්ටරිං ඉංජිනේරු විද්‍යාව', 'மாஸ்டரிங் பொறியியல்'),
    summary: l('Tonal balance, dynamic range, LUFS, true peak, oversampling, limiting, dither and delivery.', 'ස්වර සමබරතාව, ගතික පරාසය, LUFS, සැබෑ උපරිමය, ඕවර්සැම්පලිං, ලිමිටිං, ඩිතර් සහ බෙදාහැරීම.', 'நிறுவன சமநிலை, இயக்கவியல் வரம்பு, LUFS, உண்மை உச்சம், ஓவர்சாம்பிளிங், லிமிட்டிங், டிதர் மற்றும் விநியோகம்.'),
    topics: ['Mastering preparation', 'Tonal balance', 'Dynamic range', 'LUFS (integrated / short-term / momentary)', 'RMS', 'Sample peak & true peak', 'Oversampling', 'Limiting & clipping', 'Stereo compatibility', 'Dither', 'Export standards & delivery formats'],
  },
  {
    code: 'M11', level: 11,
    title: l('Advanced DSP', 'උසස් DSP', 'மேம்பட்ட DSP'),
    summary: l('FIR/IIR filters, FFT, convolution, impulse responses, phase response and audio measurement.', 'FIR/IIR ෆිල්ටර්, FFT, කන්වොලූෂන්, ඉම්පල්ස් ප්‍රතිචාර, අවධි ප්‍රතිචාර සහ ශ්‍රව්‍ය මිනුම්.', 'FIR/IIR ஃபில்டர்கள், FFT, கன்வொல்யூஷன், இம்பல்ஸ் ரெஸ்பான்ஸ், கட்ட மறுமொழி மற்றும் ஒலி அளவீடு.'),
    topics: ['Digital filters', 'FIR vs IIR', 'FFT', 'Convolution', 'Impulse responses', 'Frequency vs time domain', 'Oversampling', 'Phase response', 'Linear / minimum phase', 'Audio measurement'],
  },
  {
    code: 'M12', level: 12,
    title: l('Professional Studio Engineering', 'වෘත්තීය ස්ටූඩියෝ ඉංජිනේරු විද්‍යාව', 'தொழில்முறை ஸ்டூடியோ பொறியியல்'),
    summary: l('Studio planning, monitoring calibration, signal routing, session management and delivery.', 'ස්ටූඩියෝ සැලසුම, මොනිටර් ක්‍රමාංකනය, සංඥා මාර්ගගත කිරීම, සැසි කළමනාකරණය සහ බෙදාහැරීම.', 'ஸ்டூடியோ திட்டமிடல், மானிட்டர் கேலிப்ரேஷன், சிக்னல் ரூட்டிங், செஷன் மேலாண்மை மற்றும் விநியோகம்.'),
    topics: ['Studio planning', 'Monitoring systems', 'Room treatment', 'Studio calibration', 'Equipment integration', 'Signal routing', 'Session management', 'Recording / mixing / mastering workflows', 'Professional delivery'],
  },
];

export const DAW_PATHS: DawPath[] = [
  {
    id: 'cubase5', name: 'Cubase 5', version: '5.x',
    versionNote: l('Version-specific textbook. Features introduced in later Cubase versions are excluded.', 'අනුවාද-විශේෂිත පාඨපොත. පසුකාලීන Cubase අනුවාදවල එකතු වූ විශේෂාංග මෙහි නොඇතුළත් වේ.', 'பதிப்பு-குறிப்பிட்ட பாடப்புத்தகம். பிற்கால Cubase பதிப்புகளில் சேர்க்கப்பட்ட அம்சங்கள் விலக்கப்பட்டுள்ளன.'),
    description: l('Project setup, VST instruments, audio/MIDI editing, quantization, automation and export in Cubase 5.', 'Cubase 5 හි ප්‍රොජෙක්ට් සැකසුම, VST උපකරණ, සංස්කරණය, ක්වොන්ටයිසේෂන්, ඔටෝමේෂන් සහ එක්ස්පෝට්.', 'Cubase 5 இல் ப்ராஜெக்ட் அமைப்பு, VST கருவிகள், திருத்தம், குவாண்டைசேஷன், ஆட்டோமேஷன் மற்றும் ஏற்றுமதி.'),
    lessons: [
      { title: 'Interface & Project Setup', versionSpecific: true, notes: 'Project window, Inspector, Mixer, Transport; 44.1/48 kHz and 24-bit project settings.' },
      { title: 'Audio Tracks & Recording', versionSpecific: true, notes: 'Input routing, monitoring, record enable, hitpoints and audio waveforms.' },
      { title: 'MIDI Tracks & VST Instruments', versionSpecific: true, notes: 'VST Instrument rack, MIDI inserts, Key Editor, Logical Editor basics.' },
      { title: 'Editing & Quantization', versionSpecific: true, notes: 'Range selection, time warp, quantize panel (grid/iterative/strength).' },
      { title: 'Automation & Mixing', versionSpecific: true, notes: 'Write/Read/Touch automation, group tracks, insert/send FX architecture.' },
      { title: 'Exporting Audio', versionSpecific: true, notes: 'Audio Mixdown, Real-Time Export, 16-bit dither and sample-rate settings.' },
    ],
  },
  {
    id: 'studioone', name: 'Studio One', version: 'Modern',
    versionNote: l('Concept-focused path; verify menu names against your installed version.', 'සංකල්ප කේන්ද්‍රීය මාර්ගය; ඔබේ ස්ථාපිත අනුවාදය අනුව මෙනු නම් තහවුරු කරන්න.', 'கருத்து-சார்ந்த பாதை; நிறுவப்பட்ட பதிப்பின்படி மெனு பெயர்களைச் சரிபார்க்கவும்.'),
    description: l('Songs, arranged tracks, MIDI, mixing console, FX chains and bounce/export.', 'Songs, පෙළගැස්වූ ට්‍රැක්, MIDI, මික්සර්, FX දාම සහ බවුන්ස්/එක්ස්පෝට්.', 'Songs, டிராக்குகள், MIDI, மிக்சர், FX சங்கிலிகள் மற்றும் ஏற்றுமதி.'),
    lessons: [
      { title: 'Song Setup & Navigation', versionSpecific: false, notes: 'Song view, Arranger, Browser and global tracks.' },
      { title: 'Recording & Comping', versionSpecific: false, notes: 'Track inputs, layered takes and comp folders.' },
      { title: 'MIDI & Notation', versionSpecific: false, notes: 'Note editor, chord tracks and instrument presets.' },
      { title: 'Mixing & Automation', versionSpecific: false, notes: 'Console view, bus routing, automation lanes.' },
      { title: 'Mastering & Export', versionSpecific: false, notes: 'Master channel strip, export formats and metadata.' },
    ],
  },
  {
    id: 'protools', name: 'Pro Tools', version: 'Session-based',
    versionNote: l('Session-based workflow; hardware I/O and license tiers vary by edition.', 'සැසි-පාදක ක්‍රියාවලිය; දෘඩාංග I/O සහ බලපත්‍ර මට්ටම් සංස්කරණය අනුව වෙනස් වේ.', 'செஷன்-அடிப்படையிலான பணிப்பாய்வு; வன்பொருள் I/O மற்றும் உரிம நிலைகள் பதிப்புக்கு ஏற்ப மாறும்.'),
    description: l('Sessions, audio tracks, edits, buses, mixing and export across Pro Tools editions.', 'Sessions, ඔඩියෝ ට්‍රැක්, සංස්කරණ, බස්, මික්සිං සහ එක්ස්පෝට්.', 'செஷன்கள், ஆடியோ டிராக்குகள், திருத்தம், பஸ்கள், மிக்சிங் மற்றும் ஏற்றுமதி.'),
    lessons: [
      { title: 'Sessions & I/O Setup', versionSpecific: false, notes: 'Session setup, hardware buffer size, clock source and I/O paths.' },
      { title: 'Recording Audio Tracks', versionSpecific: false, notes: 'Track creation, record arming, input monitoring, playlists.' },
      { title: 'Editing & Comping', versionSpecific: false, notes: 'Selection, trim, fades, Beat Detective concepts and playlists.' },
      { title: 'Routing, Buses & Mixing', versionSpecific: false, notes: 'Send/return architecture, aux inputs, groups and automation.' },
      { title: 'Bounce & Delivery', versionSpecific: false, notes: 'Bounce to disk, offline vs real-time, dither and bit depth.' },
    ],
  },
];

export function getModule(code: string) {
  return CURRICULUM.find((m) => m.code === code);
}
