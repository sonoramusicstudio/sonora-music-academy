import type { Locale, LocalizedText } from './types';

export const LOCALES: { code: Locale; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'si', label: 'සිංහල', short: 'සිං' },
  { code: 'ta', label: 'தமிழ்', short: 'தமி' },
];

export const UI = {
  tagline: {
    en: 'Understand Sound. Create Music. Engineer Excellence.',
    si: 'ශබ්දය තේරුම් ගන්න. සංගීතය නිර්මාණය කරන්න. ඉංජිනේරු විශිෂ්ටත්වයට පත් වන්න.',
    ta: 'ஒலியைப் புரிந்து கொள்ளுங்கள். இசையை உருவாக்குங்கள். பொறியியல் சிறப்பை அடையுங்கள்.',
  },
  nav: {
    dashboard: { en: 'Dashboard', si: 'ප්‍රධාන පිටුව', ta: 'முகப்பு' },
    library: { en: 'Textbook Library', si: 'පාඨපොත් පුස්තකාලය', ta: 'பாடப்புத்தக நூலகம்' },
    theory: { en: 'Theory Studio', si: 'සංගීත සිද්ධාන්ත රූපක', ta: 'இசைக் கோட்பாட்டு ஸ்டூடியோ' },
    lab: { en: 'Audio Lab', si: 'ශ්‍රව්‍ය රසායනාගාරය', ta: 'ஒலி ஆய்வகம்' },
    daw: { en: 'DAW Academy', si: 'DAW ඇකඩමිය', ta: 'DAW அகாடமி' },
    tutor: { en: 'AI Tutor', si: 'AI ගුරුවරයා', ta: 'AI ஆசிரியர்' },
    admin: { en: 'Admin Studio', si: 'පරිපාලන මැදිරිය', ta: 'நிர்வாக ஸ்டூடியோ' },
    account: { en: 'Account', si: 'ගිණුම', ta: 'கணக்கு' },
  },
  common: {
    search: { en: 'Search lessons, terms, topics…', si: 'පාඩම්, පද, මාතෘකා සොයන්න…', ta: 'பாடங்கள், சொற்கள், தலைப்புகளைத் தேடுங்கள்…' },
    continue: { en: 'Continue learning', si: 'ඉගෙනුම දිගටම කරන්න', ta: 'கற்றலைத் தொடருங்கள்' },
    start: { en: 'Open chapter', si: 'පරිච්ඡේදය විවෘත කරන්න', ta: 'அத்தியாயத்தைத் திறக்கவும்' },
    minutes: { en: 'min read', si: 'මිනිත්තු කියවීම', ta: 'நிமிடம் படிக்க' },
    progress: { en: 'Progress', si: 'ප්‍රගතිය', ta: 'முன்னேற்றம்' },
    completed: { en: 'Completed', si: 'සම්පූර්ණයි', ta: 'நிறைவடைந்தது' },
    bookmark: { en: 'Bookmark', si: 'පිටු සලකුණ', ta: 'புத்தகக் குறி' },
    notes: { en: 'Notes', si: 'සටහන්', ta: 'குறிப்புகள்' },
    offline: { en: 'Offline ready', si: 'අන්තර්ජාලයෙන් තොරව සූදානම්', ta: 'இணையமின்றி தயார்' },
    online: { en: 'Online', si: 'අන්තර්ජාලය සක්‍රීයයි', ta: 'இணைப்பு உள்ளது' },
    save: { en: 'Save', si: 'සුරකින්න', ta: 'சேமி' },
    cancel: { en: 'Cancel', si: 'අවලංගු කරන්න', ta: 'ரத்து செய்' },
    close: { en: 'Close', si: 'වසන්න', ta: 'மூடு' },
    play: { en: 'Play', si: 'වාදනය', ta: 'இயக்கு' },
    stop: { en: 'Stop', si: 'නවත්වන්න', ta: 'நிறுத்து' },
    reset: { en: 'Reset', si: 'නැවත සකසන්න', ta: 'மீட்டமை' },
  },
  sections: {
    objectives: { en: 'Learning objectives', si: 'ඉගෙනුම් අරමුණු (Learning Objectives)', ta: 'கற்றல் நோக்கங்கள் (Learning Objectives)' },
    introduction: { en: 'Introduction', si: 'හැඳින්වීම (Introduction)', ta: 'அறிமுகம் (Introduction)' },
    core: { en: 'Core concepts', si: 'මූලික සංකල්ප (Core Concepts)', ta: 'அடிப்படைக் கருத்துகள் (Core Concepts)' },
    technical: { en: 'Technical explanation', si: 'තාක්ෂණික පැහැදිලි කිරීම (Technical Explanation)', ta: 'தொழில்நுட்ப விளக்கம் (Technical Explanation)' },
    diagrams: { en: 'Diagrams', si: 'රූප සටහන් (Diagrams)', ta: 'படங்கள் (Diagrams)' },
    formulas: { en: 'Formulas', si: 'සූත්‍ර (Formulas)', ta: 'சூத்திரங்கள் (Formulas)' },
    studio: { en: 'Real-world studio example', si: 'ස්ටූඩියෝ උදාහරණය (Studio Example)', ta: 'ஸ்டூடியோ உதாரணம் (Studio Example)' },
    audio: { en: 'Audio demonstrations', si: 'ශ්‍රව්‍ය නිරූපණ (Audio Demonstrations)', ta: 'ஒலி நிரூபணங்கள் (Audio Demonstrations)' },
    mistakes: { en: 'Common mistakes', si: 'බහුලව සිදුවන වැරදි (Common Mistakes)', ta: 'பொதுவான தவறுகள் (Common Mistakes)' },
    experiment: { en: 'Practical experiment', si: 'ප්‍රායෝගික පරීක්ෂණය (Practical Experiment)', ta: 'நடைமுறை பரிசோதனை (Practical Experiment)' },
    summary: { en: 'Chapter summary', si: 'පරිච්ඡේද සාරාංශය (Summary)', ta: 'அத்தியாயச் சுருக்கம் (Summary)' },
    exercises: { en: 'Exercises', si: 'අභ්‍යාස (Exercises)', ta: 'பயிற்சிகள் (Exercises)' },
    quiz: { en: 'Knowledge check', si: 'දැනුම පරීක්ෂාව (Quiz)', ta: 'அறிவுச் சோதனை (Quiz)' },
    references: { en: 'Further reading & references', si: 'වැඩිදුර කියවීම සහ යොමු (References)', ta: 'மேலும் படிக்கவும் & குறிப்புகள் (References)' },
    glossary: { en: 'Technical glossary', si: 'තාක්ෂණික පද මාලාව (Technical Glossary)', ta: 'தொழில்நுட்பச் சொற்களஞ்சியம் (Glossary)' },
  },
  theory: {
    tabs: {
      piano: { en: 'Keyboard', si: 'කේඩ්බෝර්ඩ්', ta: 'விசைப்பலகை' },
      scales: { en: 'Scales', si: 'ස්වර පෙළ', ta: 'ஸ்வர அலைவரிசை' },
      chords: { en: 'Chords', si: 'ස්වර සමූහ', ta: 'நாதக்கட்டு' },
      intervals: { en: 'Intervals', si: 'අන්තරාල', ta: 'இடைவெளிகள்' },
      progressions: { en: 'Progressions', si: 'ස්වර ගමන', ta: 'சொற்றொடர் அலைவரிசை' },
      circle: { en: 'Circle of 5ths', si: 'පස්වන ස්වර චක්‍රය', ta: 'ஐந்தாம் கட்ட வட்டம்' },
      metronome: { en: 'Metronome', si: 'මිට්‍රොනොම්', ta: 'மெட்ரோனோம்' },
      ear: { en: 'Ear training', si: 'සවන් පුහුණුව', ta: 'செவிப் பயிற்சி' },
    },
    midiNote: {
      en: 'Exports an SMF format 0 file with tempo 120 BPM. Use it in any DAW or mobile workstation.',
      si: '120 BPM තාලයෙන් SMF format 0 ආකෘතියෙන් බාගත කරයි. ඕනෑම DAW හෝ ජංගම වැඩසටහනෙන් භාවිතා කළ හැක.',
      ta: '120 BPM தாளத்தில் SMF format 0 வடிவத்தில் பதிவிறக்குகிறது. எந்த DAW அல்லது மொபைல் பணிமனையிலும் பயன்படுத்தலாம்.',
    },
  },
  lab: {
    presets: {
      en: 'Presets', si: 'පෙරසැකසුම්', ta: 'முன்னமைப்புகள்',
    },
    signal: {
      en: 'Signal source', si: 'සංගත මූලාශ්‍රය', ta: 'ஒலி ஆதாரம்',
    },
    eq: {
      en: 'Equalizer', si: 'සමීකරක', ta: 'சமன்படுத்தி',
    },
    compressor: {
      en: 'Compressor', si: 'සම්පීඩක', ta: 'அமுக்கி',
    },
    limiter: {
      en: 'Limiter', si: 'සීමාකරක', ta: 'வரம்புக்கட்டி',
    },
    reverb: {
      en: 'Reverb', si: 'ප්‍රතිස්පීඩනය', ta: 'எதிரொலி',
    },
    delay: {
      en: 'Delay', si: 'ප්‍රමාදය', ta: 'தாமதம்',
    },
    meters: {
      en: 'Meters', si: 'මීටර්', ta: 'அளவிகள்',
    },
    approx: {
      en: 'LUFS & true peak shown here are educational approximations (K-weighted, 4× oversampling), not calibrated mastering-meter measurements. Always verify with a calibrated loudness meter before delivery.',
      si: 'මෙහි දක්වා ඇති LUFS සහ සැබෑ උපරිම මීටර් අධ්‍යයන ආසන්නතා (K-weighted, 4× oversampling) වේ. ඒවා පරීක්ෂණාගාර මට්ටමේ මීටර් නොවේ. භාරදීමට පෙර ක්ෂණික මීටරයෙන් සත්‍යාපනය කරන්න.',
      ta: 'இங்கு காட்டப்படும் LUFS மற்றும் உண்மை உச்ச அளவிகள் கல்வி அண்ணளவாக்கங்கள் (K-weighted, 4× oversampling). இவை சரிபார்க்கப்பட்ட அளவிகள் அல்ல. வழங்குவதற்கு முன் தர அளவியால் சரிபார்க்கவும்.',
    },
    clip: {
      en: 'Clipping protection engaged — signal limited before meters.',
      si: 'ක්ලිප් වීමෙන් ආරක්ෂාව සක්‍රීය — මීටර් වලට පෙර සංගතය සීමා කර ඇත.',
      ta: 'வெட்டுதல் பாதுகாப்பு செயல்பாட்டில் — அளவிகளுக்கு முன் ஒலி வரம்பிடப்பட்டது.',
    },
  },
  daw: {
    intro: {
      en: 'Version-aware, textbook-first DAW guides. Features are described only as they exist in the stated version — no invented tools.',
      si: 'අනුවාද-අවබෝධ කරගත්, පාඨපොත-ප්‍රමුඛ DAW මාර්ගෝපදේශ. ලක්ෂණ දැක්වෙන්නේ සඳහන් අනුවාදයෙහි පවතින ආකාරයෙන් පමණි — කිසිදු නිර්මාණාත්මක මෙවලමක් නොදක්වයි.',
      ta: 'பதிப்பு-உணர்வுள்ள, பாடப்புத்தக-முன்னுரிமை DAW வழிகாட்டிகள். அம்சங்கள் குறிப்பிட்ட பதிப்பில் உள்ளபடி மட்டுமே விவரிக்கப்படுகின்றன — எந்த புதிய கருவியும் இல்லை.',
    },
  },
  tutor: {
    intro: {
      en: 'Grounded in the curriculum: every answer cites the textbook section it comes from. No external AI provider keys are used — reasoning runs locally.',
      si: 'පාඨපොත මත පදනම් වූවකි: ප්‍රතිදානයක් අතින් එය ලබාගත් පරිච්ඡේදය එකඟ කරයි. ප්‍රබලන සපයා ගන්නා AI පාරිභෝගිකයක් භාවිතා නොකරයි — යෙදුම දේශීයව අර්ථ දක්වයි.',
      ta: 'பாடப்புத்தகத்தை அடிப்படையாகக் கொண்டது: ஒவ்வொரு பதிலும் அது பெறப்பட்ட அத்தியாயத்தை மேற்கோள் காட்டுகிறது. வெளிப்புற AI சேவையக விசைகள் பயன்படுத்தப்படவில்லை — பகுப்பாய்வு உள்ளேயே நடக்கிறது.',
    },
    placeholder: {
      en: 'Ask about the chapter you are reading, or paste a question (e.g. “Why is 44.1 kHz used?”).',
      si: 'ඔබ කියවන පරිච්ඡේදය ගැන විමසන්න, හෝ ප්‍රශ්නයක් ඇතුළත් කරන්න (උදා: “44.1 kHz භාවිතා කරන්නේ ඇයි?”).',
      ta: 'நீங்கள் படிக்கும் அத்தியாயம் குறித்து கேளுங்கள் அல்லது கேள்வியை உள்ளிடுங்கள் (எ.கா. “44.1 kHz ஏன் பயன்படுத்தப்படுகிறது?”).',
    },
    source: {
      en: 'Source', si: 'මූලාශ්‍ර', ta: 'மூலம்',
    },
    noAnswer: {
      en: 'No grounded answer found. Try rephrasing your question using chapter terminology.',
      si: 'පදනම් වූ ප්‍රතිදානයක් සොයා නොගැනුණි. පරිච්ඡේද පදබඳ භාෂාවෙන් ප්‍රශ්නය නැවත ලියන්න.',
      ta: 'அடிப்படையான பதில் கிடைக்கவில்லை. அத்தியாய சொற்களஞ்சியத்தைப் பயன்படுத்தி கேள்வியை மாற்றி முயற்சிக்கவும்.',
    },
  },
  admin: {
    intro: {
      en: 'Admin Studio — manage curriculum, textbook chapters and audit logs. Restricted to the admin role (enforced server-side via RLS).',
      si: 'පරිපාලන මැදිරිය — වැටවල්, පාඨපොත් පරිච්ඡේද සහ පරීක්ෂණ දායකත්ව නිදර්ශනය මෙහෙයවන්න. පරිපාලක ධූරයට පමණක් සීමා වේ (RLS මගින් සේවාදීනව බලපවත්වයි).',
      ta: 'நிர்வாக ஸ்டூடியோ — பாடத்திட்டங்கள், பாடப்புத்தக அத்தியாயங்கள் மற்றும் தணிக்கைப் பதிவுகளை நிர்வகிக்கவும். நிர்வாகி பாத்திரத்திற்கு மட்டுமே வரையறுக்கப்பட்டுள்ளது (RLS மூலம் சர்வரில் பயன்படுத்தப்படுகிறது).',
    },
    seed: {
      en: 'Seed curriculum', si: 'වැටවල් සකස් කරන්න', ta: 'பாடத்திட்டத்தை நுழைக',
    },
    audit: {
      en: 'Audit log', si: 'පරීක්ෂණ දායකත්ව නිදර්ශන', ta: 'தணிக்கைப் பதிவு',
    },
  },
  account: {
    login: {
      en: 'Sign in', si: 'පිවිසෙන්න', ta: 'உள்நுழையவும்',
    },
    signup: {
      en: 'Create account', si: 'ගිණුම සෑදීම', ta: 'கணக்கை உருவாக்கவும்',
    },
    email: {
      en: 'Email', si: 'ඊමේල්', ta: 'மின்னஞ்சல்',
    },
    password: {
      en: 'Password', si: 'පාසවෝර්ඩ්', ta: 'கடவுச்சொல்',
    },
    signedInAs: {
      en: 'Signed in as', si: 'පිවිසීස්මෙන්', ta: 'உள்நுழைந்தவர்',
    },
    sync: {
      en: 'Sync progress to cloud', si: 'ප්‍රගතිය පවරන්න', ta: 'முன்னேற்றத்தை மேகத்தில் ஒருங்கிணைக்கவும்',
    },
    synced: {
      en: 'All changes synced', si: 'සියලු දේ එකඟ කර ඇත', ta: 'அனைத்து மாற்றங்களும் ஒருங்கிணைக்கப்பட்டன',
    },
    syncFailed: {
      en: 'Sync unavailable — progress stays on this device.',
      si: 'එකඟ කිරීම ලබා ගත නොහැක — ප්‍රගතිය මෙම උපාංගයෙන් නැවත වැටේ.',
      ta: 'ஒருங்கிணைப்பு கிடைக்கவில்லை — முன்னேற்றம் இந்த சாதனத்திலேயே உள்ளது.',
    },
    offlineData: {
      en: 'This device — progress is always stored here, even offline.',
      si: 'මෙම උපාංගය — ප්‍රගතිය නිරන්තරයෙන් මෙහි සුරක්ෂිත වේ, අන්තර්ජාලයෙන් තොරව පවා.',
      ta: 'இந்த சாதனம் — முன்னேற்றம் எப்போதும் இங்கேயே சேமிக்கப்படுகிறது, இணையமின்றியும் கூட.',
    },
    export: {
      en: 'Export my data', si: 'මගේ දත්ත අපනය කරන්න', ta: 'என் தரவை ஏற்றுமதி செய்க',
    },
    locale: {
      en: 'Interface language', si: 'අභ්‍යන්තර භාෂාව', ta: 'இடைமுக மொழி',
    },
    reading: {
      en: 'Reading display', si: 'කියවීමේ දර්ශනය', ta: 'வாசிப்பு காட்சி',
    },
    practice: {
      en: 'Weekly practice goal', si: 'සති පුර පුහුණු අරමුණ', ta: 'வார பயிற்சி இலக்கு',
    },
    logout: {
      en: 'Sign out', si: 'පිවිසීම අවසන් කරන්න', ta: 'வெளியேறு',
    },
  },
} as const;

export function t(value: LocalizedText | undefined, locale: Locale): string {
  if (!value) return '';
  return value[locale] || value.en;
}

export const GLOSSARY: Record<string, { si: string; ta: string; en: string }> = {
  Frequency: { si: 'සංඛ්‍යාතය (Frequency)', ta: 'அதிர்வெண் (Frequency)', en: 'Frequency' },
  Amplitude: { si: 'විස්තාරය (Amplitude)', ta: 'வீச்சு (Amplitude)', en: 'Amplitude' },
  Wavelength: { si: 'තරංග දිග (Wavelength)', ta: 'அலைநீளம் (Wavelength)', en: 'Wavelength' },
  Phase: { si: 'අවධිය (Phase)', ta: 'கட்டம் (Phase)', en: 'Phase' },
  Harmonic: { si: 'අනුනාදය (Harmonic)', ta: 'ஓர்மஸ் (Harmonic)', en: 'Harmonic' },
  Timbre: { si: 'ස්වර ගුණය (Timbre)', ta: 'ஒலி அமைப்பு (Timbre)', en: 'Timbre' },
  Decibel: { si: 'ඩෙසිබල් (Decibel / dB)', ta: 'டெசிபெல் (Decibel / dB)', en: 'Decibel' },
  Nyquist: { si: 'නයික්විස්ට් (Nyquist)', ta: 'நைக்விஸ்ட் (Nyquist)', en: 'Nyquist' },
  'Sampling rate': { si: 'නියැදුම් අනුපාතය (Sample Rate)', ta: 'மாதிரி விகிதம் (Sample Rate)', en: 'Sampling rate' },
  'Bit depth': { si: 'බිට් ගැඹුර (Bit Depth)', ta: 'பிட் ஆழம் (Bit Depth)', en: 'Bit depth' },
  Quantization: { si: 'පරිමාණකරණය (Quantization)', ta: 'அளப்படுத்தல் (Quantization)', en: 'Quantization' },
  Aliasing: { si: 'ඇලියාසිං (Aliasing)', ta: 'அலியாசிங் (Aliasing)', en: 'Aliasing' },
  Dither: { si: 'ඩිතර් (Dither)', ta: 'டிதர் (Dither)', en: 'Dither' },
  Equalization: { si: 'සමීකරණය (Equalization / EQ)', ta: 'சமநிலைப்படுத்தல் (Equalization / EQ)', en: 'Equalization' },
  Compression: { si: 'සම්පීඩනය (Compression)', ta: 'அமுக்கம் (Compression)', en: 'Compression' },
  Threshold: { si: 'සීමාව (Threshold)', ta: 'வாசல் (Threshold)', en: 'Threshold' },
  Ratio: { si: 'අනුපාතය (Ratio)', ta: 'விகிதம் (Ratio)', en: 'Ratio' },
  Attack: { si: 'ආරම්භ කාලය (Attack)', ta: 'தொடக்க நேரம் (Attack)', en: 'Attack' },
  Release: { si: 'නිදහස් කාලය (Release)', ta: 'விடுவிப்பு நேரம் (Release)', en: 'Release' },
  'Gain staging': { si: 'ලාභ පියවර (Gain Staging)', ta: 'ஆதாய நிலை (Gain Staging)', en: 'Gain staging' },
  'LUFS': { si: 'LUFS (Loudness Units Full Scale)', ta: 'LUFS (ஒலியளவு அலகு)', en: 'LUFS' },
  'True peak': { si: 'සැබෑ උපරිමය (True Peak)', ta: 'உண்மை உச்சம் (True Peak)', en: 'True peak' },
  'Pitch': { si: 'ස්වර උස (Pitch)', ta: 'சுருதி (Pitch)', en: 'Pitch' },
  'Interval': { si: 'අන්තරාලය (Interval)', ta: 'இடைவெளி (Interval)', en: 'Interval' },
  'Scale': { si: 'ස්වර පෙළ (Scale)', ta: 'ஸ்வரப்படி (Scale)', en: 'Scale' },
  'Chord': { si: 'ස්වර සමූහය (Chord)', ta: 'நாதக்கட்டு (Chord)', en: 'Chord' },
  'BPM': { si: 'BPM (පහරවල්/මිනිත්තුව)', ta: 'BPM (நிமிடத்திற்கு தாளங்கள்)', en: 'BPM' },
};

export function localizeTerm(term: string, locale: Locale): string {
  if (locale === 'en') return term;
  return GLOSSARY[term]?.[locale] ?? term;
}
