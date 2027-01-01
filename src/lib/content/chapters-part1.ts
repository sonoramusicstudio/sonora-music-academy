import type { Chapter, LocalizedText } from '../types';

export const L = (en: string, si: string, ta: string): LocalizedText => ({ en, si, ta });

const EN_ONLY_NOTE = L('', '', '');

export const PART1: Chapter[] = [
  // ─────────────────────────── M01 · CH 01 ───────────────────────────
  {
    slug: 'sound-and-musical-sound',
    number: 1, moduleCode: 'M01', difficulty: 'foundation', minutes: 14,
    title: L('Sound, Waves & Musical Sound', 'ශබ්දය, තරංග සහ සංගීත ශබ්දය', 'ஒலி, அலைகள் & இசை ஒலி'),
    subtitle: L('How air pressure becomes pitch, loudness and timbre', 'වායු පීඩනය ස්වර උස, ඝෝෂාව සහ ස්වර ගුණය බවට පත්වන ආකාරය', 'காற்றழுத்தம் சுருதி, ஒலியளவு மற்றும் திம்ப்ரே ஆக மாறும் விதம்'),
    objectives: [
      L('Define sound as a pressure wave in a medium.', 'ශබ්දය මාධ්‍යයක පීඩන තරංගයක් ලෙස අර්ථ දක්වන්න.', 'ஒலியை ஊடகத்தில் உள்ள அழுத்த அலையாக வரையறுக்கவும்.'),
      L('Relate frequency (Hz) to pitch and amplitude to loudness.', 'සංඛ්‍යාතය (Hz) ස්වර උසටත් විස්තාරය ඝෝෂාවටත් සම්බන්ධ කරන්න.', 'அதிர்வெண் (Hz) சுருதிக்கும் வீச்சு ஒலியளவுக்கும் தொடர்புபடுத்தவும்.'),
      L('Explain why two notes at the same pitch can sound different.', 'එකම ස්වර උස ඇති සටහන් දෙකක් වෙනස් ලෙස ඇසීමට හේතුව පැහැදිලි කරන්න.', 'ஒரே சுருதியிலான இரு நோட்டுகள் வேறுபடுக் கேட்பதற்கான காரணத்தை விளக்கவும்.'),
      L('Use decibels correctly for level relationships.', 'මට්ටම් සම්බන්ධතා සඳහා ඩෙසිබල් නිවැරදිව භාවිත කරන්න.', 'நிலைத் தொடர்புகளுக்கு டெசிபெலைச் சரியாகப் பயன்படுத்தவும்.'),
    ],
    sections: [
      {
        key: 'introduction',
        heading: L('Introduction', 'හැඳින්වීම', 'அறிமுகம்'),
        paragraphs: [
          L('Sound is a mechanical disturbance that travels through a medium — usually air — as alternating regions of compression and rarefaction. A vibrating string, a loudspeaker cone, or a vocal cord pushes nearby air molecules; those molecules push their neighbours, and the disturbance propagates outward at roughly 343 m/s at 20 °C.',
             'ශබ්දය යනු වායුව වැනි මාධ්‍යයක් හරහා සම්පීඩන හා විරලීම් ලෙස ගමන් කරන යාන්ත්‍රික කම්පනයකි. කම්පනය වන තන්තුවක්, ස්පීකර් කෝන් එකක් හෝ ස්වර තන්තුවක් අසල වායු අංශු තල්ලු කරයි; ඒ අංශු අසල්වැසියන් තල්ලු කරමින් තරංගය ඉදිරියට යයි. 20 °C දී එහි වේගය ආසන්න වශයෙන් 343 m/s වේ.',
             'ஒலி என்பது காற்று போன்ற ஊடகத்தில் அழுத்தம் மற்றும் அரிதாக்கம் எனப் பயணிக்கும் இயந்திர அலைவு ஆகும். அதிரும் நூல், ஸ்பீக்கர் கோன் அல்லது குரல் நார் அருகிலுள்ள காற்று மூலக்கூறுகளைத் தள்ளுகிறது; அவை அடுத்தவற்றைத் தள்ளி அலை முன்னோக்கிச் செல்கிறது. 20 °C இல் வேகம் சுமார் 343 m/s.'),
          L('When the vibration repeats regularly and falls within human hearing (about 20 Hz – 20 kHz), we perceive it as a musical tone. Below that range we feel rhythm or infrasound; above it lies ultrasound. The study of that transition from physics to perception is the foundation of all audio engineering.',
             'කම්පනය නිතිපතා පුනරාවර්තනය වී මනුෂ්‍ය ශ්‍රවණ පරාසයේ (ආසන්න වශයෙන් 20 Hz – 20 kHz) පවතින විට අපි එය සංගීත ස්වරයක් ලෙස වටහා ගනිමු. මෙම භෞතික විද්‍යාවේ සිට සංවේදනය දක්වා ඇති පරිවර්තනය සියලු ශ්‍රව්‍ය ඉංජිනේරු විද්‍යාවේ පදනමයි.',
             'அதிர்வு ஒழுங்காகத் திரும்பி மனிதக் கேட்பு வரம்பில் (சுமார் 20 Hz – 20 kHz) இருந்தால் அதை இசைத் தொனியாக உணர்கிறோம். இயற்பியலிலிருந்து உணர்வுக்கான இந்த மாற்றம் அனைத்து ஒலிப் பொறியியலுக்கும் அடிப்படை.'),
        ],
      },
      {
        key: 'core',
        heading: L('Core concepts', 'මූලික සංකල්ප', 'அடிப்படைக் கருத்துகள்'),
        paragraphs: [
          L('A sine wave is the simplest periodic waveform: one frequency, no overtones. Its period T is the time for one complete cycle, and its frequency f = 1/T is measured in hertz (Hz). Wavelength λ equals speed divided by frequency (λ = c / f), so low frequencies have long wavelengths and are harder to control in small rooms.',
             'සයින් තරංගය සරලම ආවර්ත තරංග රූපයයි: එක් සංඛ්‍යාතයක්, අනුනාද නැත. එක් සම්පූර්ණ චක්‍රයක කාලය T වන අතර සංඛ්‍යාතය f = 1/T හර්ට්ස් (Hz) වලින් මැනේ. තරංග දිග λ = c / f වේ; අඩු සංඛ්‍යාතවල තරංග දිග වැඩි බැවින් කුඩා කාමරවල ඒවා පාලනය කිරීම අපහසුය.',
             'சைன் அலை என்பது எளிமையான அலைவடிவம்: ஒரே அதிர்வெண், ஓர்மஸ்கள் இல்லை. ஒரு முழுச் சுழற்சியின் நேரம் T; அதிர்வெண் f = 1/T ஹெர்ட்ஸ் (Hz). அலைநீளம் λ = c / f; குறைந்த அதிர்வெண்களுக்கு நீண்ட அலைநீளம் இருப்பதால் சிறு அறைகளில் அவற்றைக் கட்டுப்படுத்துவது கடினம்.'),
          L('Amplitude is the size of the pressure excursion. Doubling amplitude produces roughly +6 dB in voltage and +6 dB in acoustic pressure (about +6 dB SPL), which most listeners describe as noticeably louder but not "twice as loud" — loudness perception also depends on frequency and duration.',
             'විස්තාරය යනු පීඩන විෂමතාවයේ ප්‍රමාණයයි. විස්තාරය දෙගුණ කිරීම වෝල්ටීයතාවයේ සහ ධ්වනි පීඩනයේ ආසන්න වශයෙන් +6 dB වැඩිවීමක් ඇති කරයි; එය "දෙගුණයක් ඝෝෂාකාරී" ලෙස නොදැනේ, මන්ද ඝෝෂා සංවේදනය සංඛ්‍යාතය සහ කාලය මත ද රඳා පවතී.',
             'வீச்சு என்பது அழுத்த மாற்றத்தின் அளவு. வீச்சை இரட்டிப்பாக்குவது மின்னழுத்தம் மற்றும் ஒலியழுத்தத்தில் சுமார் +6 dB அதிகரிப்பை உருவாக்குகிறது; இது "இருமடங்கு loud" என உணரப்படுவதில்லை, ஏனெனில் ஒலியளவு உணர்வு அதிர்வெண் மற்றும் காலத்தையும் சார்ந்தது.'),
        ],
        bullets: [
          L('Pitch ↔ fundamental frequency (f₀).', 'ස්වර උස ↔ මූලික සංඛ්‍යාතය (f₀).', 'சுருதி ↔ அடிப்படை அதிர்வெண் (f₀).'),
          L('Loudness ↔ amplitude / level, weighted by ear sensitivity.', 'ඝෝෂාව ↔ විස්තාරය / මට්ටම, කන් සංවේදීතාව අනුව බර කළ යුතුය.', 'ஒலியளவு ↔ வீச்சு / நிலை, செவிண் உணர்திறனால் எடையிடப்படுகிறது.'),
          L('Timbre ↔ harmonic spectrum + envelope + phase behaviour.', 'ස්වර ගුණය ↔ අනුනාද වර්ණාවලිය + එන්වලෝප් + අවධි හැසිරීම.', 'திம்ப்ரே ↔ ஓர்மஸ் நிறமாலை + என்வெலோப் + கட்ட நடத்தை.'),
        ],
      },
      {
        key: 'technical',
        heading: L('Technical explanation', 'තාක්ෂණික පැහැදිලි කිරීම', 'தொழில்நுட்ப விளக்கம்'),
        paragraphs: [
          L('Most musical sounds are complex periodic waves. French mathematician Joseph Fourier showed that any periodic waveform can be decomposed into a sum of sine waves at integer multiples of the fundamental: f₀, 2f₀, 3f₀ … These are the harmonics (or partials). The relative amplitudes of the harmonics form the spectrum and determine timbre: a flute is dominated by the fundamental, while a sawtooth wave contains strong harmonics at every integer multiple.',
             'බොහෝ සංගීත ශබ්ද සංකීර්ණ ආවර්ත තරංග වේ. ෆූරියර් පෙන්වා දුන් පරිදි ඕනෑම ආවර්ත තරංගයක් මූලික සංඛ්‍යාතයේ පූර්ණ ගුණාකාර සයින් තරංග එකතුවක් ලෙස දැක්විය හැක: f₀, 2f₀, 3f₀ … මේවා අනුනාද (harmonics) වේ. ඒවායේ සාපේක්ෂ විස්තාර වර්ණාවලිය සෑදී ස්වර ගුණය තීරණය කරයි: ෆ්ලූට් එකක මූලික සංඛ්‍යාතය ප්‍රධාන වන අතර සෝ-ටූත් තරංගයක සෑම ගුණාකාරයකම ප්‍රබල අනුනාද ඇත.',
             'பெரும்பாலான இசை ஒலிகள் கூட்டுப் பொருள் அலைகள். ஃபூரியர் காட்டியபடி, எந்த ஒரு காலயலை அலையும் அடிப்படை அதிர்வெண்ணின் முழு மடங்குகளாகப் பிரிக்கலாம்: f₀, 2f₀, 3f₀ … இவை ஓர்மஸ்கள். இவற்றின் ஒப்பீட்டு வீச்சு நிறமாலையை உருவாக்கி திம்ப்ரேயைத் தீர்மானிக்கிறது: புல்லாங்குழலில் அடிப்படை ஆதிக்கம் செலுத்தும்; செட்டூத் அலையில் அனைத்து மடங்குகளும் வலுவாக இருக்கும்.'),
          L('Decibels express ratios on a logarithmic scale: dB = 20 log₁₀(V₂/V₁) for voltage or pressure, and dB = 10 log₁₀(P₂/P₁) for power. Logarithms match human hearing much better than linear ratios. SPL (Sound Pressure Level) references 20 µPa, the approximate threshold of hearing at 1 kHz.',
             'ඩෙසිබල් යනු ල඘ුගණක පරිමාණයක අනුපාත ප්‍රකාශ කරයි: වෝල්ටීයතාව හෝ පීඩනය සඳහා dB = 20 log₁₀(V₂/V₁) සහ බලය සඳහා dB = 10 log₁₀(P₂/P₁). මිනිස් සවන්දීමට රේඛීය අනුපාතවලට වඩා ල඘ුගණක අනුපාත වඩාත් ගැළපේ. SPL මූලාශ්‍රය 20 µPa වේ.',
             'டெசிபெல் என்பது மடக்கை அளவுகோலில் விகிதங்களை வெளிப்படுத்துகிறது: மின்னழுத்தம்/அழுத்தத்திற்கு dB = 20 log₁₀(V₂/V₁), திறனுக்கு dB = 10 log₁₀(P₂/P₁). மனிதக் கேட்புக்கு நேர்கோட்டு விகிதங்களைவிட மடக்கை பொருத்தமானது. SPL 20 µPa ஐ அடிப்படையாகக் கொள்கிறது.'),
        ],
        callout: L('Studio rule of thumb: +3 dB = double the power; +6 dB = double the voltage/amplitude; +10 dB is roughly perceived as twice as loud.', 'ස්ටූඩියෝ නීතිය: +3 dB = බලය දෙගුණය; +6 dB = වෝල්ටීයතාව/විස්තාරය දෙගුණය; +10 dB ආසන්න වශයෙන් "දෙගුණයක් ඝෝෂාකාරී" ලෙස දැනේ.', 'ஸ்டூடியோ நியதி: +3 dB = திறன் இருமடங்கு; +6 dB = மின்னழுத்தம்/வீச்சு இருமடங்கு; +10 dB சுமார் "இருமடங்கு ஒலியளவு" ஆக உணரப்படுகிறது.'),
      },
    ],
    formulas: [
      { label: 'Frequency & period', expression: 'f = 1 / T', note: 'f in Hz, T in seconds' },
      { label: 'Wave speed', expression: 'c = f · λ', note: 'c ≈ 343 m/s in dry air at 20 °C' },
      { label: 'Voltage / pressure ratio', expression: 'dB = 20 · log₁₀(V₂ / V₁)', note: 'Use 10·log for power ratios' },
    ],
    diagrams: [
      { id: 'wave', caption: L('A sine wave: one cycle, peak amplitude and period T.', 'සයින් තරංගය: එක් චක්‍රයක්, උපරිම විස්තාරය සහ කාලය T.', 'சைன் அலை: ஒரு சுழற்சி, உச்ச வீச்சு மற்றும் காலம் T.'), kind: 'wave' },
      { id: 'spectrum', caption: L('Harmonic spectrum of a fundamental plus overtones.', 'මූලික සංඛ්‍යාතය හා අනුනාද වල වර්ණාවලිය.', 'அடிப்படை மற்றும் ஓர்மஸ்களின் நிறமாலை.'), kind: 'spectrum' },
    ],
    studioExample: L('A vocalist records a note at A4 = 440 Hz. The fundamental gives the perceived pitch, but the formant resonances of the vocal tract boost harmonics around 700 Hz, 1.2 kHz and 2.6 kHz. An EQ cut at 300 Hz removes boxiness without changing the pitch — because pitch lives in f₀, while colour lives in the harmonic balance.', 'ගායකයෙකු A4 = 440 Hz සටහනක් පටිගත කරයි. මූලික සංඛ්‍යාතය ස්වර උස දෙන අතර ස්වර නාලයේ අනුනාද 700 Hz, 1.2 kHz, 2.6 kHz වටා අනුනාද වැඩි කරයි. 300 Hz කැපීමෙන් ස්වර උස වෙනස් නොකර "පෙට්ටි ගතිය" ඉවත් කළ හැකිය — මන්ද ස්වර උස f₀ මතත්, වර්ණය අනුනාද සමබරතාවය මතත් රඳා පවතී.', 'ஒரு பாடகர் A4 = 440 Hz நோட்டைப் பதிவு செய்கிறார். அடிப்படை சுருதியைத் தருகிறது; குரல் வளையத்தின் ஃபார்மන්ட் அனுத்தொனிகள் 700 Hz, 1.2 kHz, 2.6 kHz அருகே உயர்த்தப்படுகின்றன. 300 Hz ஐக் குறைப்பதால் சுருதி மாறாமல் "பெட்டி ஒலி" நீங்குகிறது — சுருதி f₀ இலும், நிறம் ஓர்மஸ் சமநிலையிலும் உள்ளது.'),
    audioDemos: [
      { id: 'sine-440', title: L('Pure sine · 440 Hz', 'පිරිසිදු සයින් · 440 Hz', 'தூய சைன் · 440 Hz'), description: 'One frequency, no harmonics', kind: 'tone', frequency: 440, durationMs: 1800 },
      { id: 'saw-440', title: L('Sawtooth · 440 Hz', 'සෝ-ටූත් · 440 Hz', 'செட்டூத் · 440 Hz'), description: 'Same pitch, rich harmonic series', kind: 'chord', durationMs: 1800 },
    ],
    commonMistakes: [
      L('Confusing loudness (perception) with amplitude (physical measurement).', 'ඝෝෂාව (සංවේදනය) සහ විස්තාරය (භෞතික මිනුම) එකම දේ ලෙස සැලකීම.', 'ஒலியளவு (உணர்வு) மற்றும் வீச்சு (இயற்பியல் அளவீடு) ஆகியவற்றை ஒன்றாகக் கருதுதல்.'),
      L('Adding dB values linearly (two 60 dB sources are ~63 dB, not 120 dB).', 'dB අගයන් රේඛීයව එකතු කිරීම (60 dB මූලාශ්‍ර දෙකක් ~63 dB වේ, 120 dB නොවේ).', 'dB மதிப்புகளை நேர்கோட்டில் கூட்டுதல் (60 dB இரு மூலங்கள் ~63 dB, 120 dB அல்ல).'),
      L('Assuming a higher sample rate extends audible pitch range.', 'වැඩි sample rate එකක් ශ්‍රව්‍ය ස්වර පරාසය විහිදුවන බව වරදවා වටහා ගැනීම.', 'அதிக மாதிரி விகிதம் கேட்கும் சுருதி வரம்பை நீட்டிக்கும் என்று தவறாக நினைத்தல்.'),
    ],
    experiment: L('Open the Audio Lab → Analysis. Play the 440 Hz test tone and watch the spectrum peak at 440 Hz. Switch to the sawtooth source and observe peaks at 440, 880, 1320, 1760 Hz. Lower the generator level by 6 dB and confirm the waveform amplitude halves while the frequency bin does not move.', 'Audio Lab → Analysis විවෘත කරන්න. 440 Hz පරීක්ෂණ ස්වරය වාදනය කර වර්ණාවලියේ 440 Hz උපරිමය නිරීක්ෂණය කරන්න. සෝ-ටූත් බවට මාරු වී 440, 880, 1320, 1760 Hz උපරිම බලන්න. මට්ටම 6 dB අඩු කර විස්තාරය අඩක් වන නමුත් සංඛ්‍යාතය නොවෙනස් වන බව තහවුරු කරන්න.', 'Audio Lab → Analysis ஐத் திறக்கவும். 440 Hz சோதனைத் தொனியை இயக்கி 440 Hz உச்சத்தைக் காண்க. செட்டூத் ஆதாரத்திற்கு மாறி 440, 880, 1320, 1760 Hz உச்சங்களைப் பார்க்கவும். நிலையை 6 dB குறைத்து வீச்சு பாதியாகும் ஆனால் அதிர்வெண் அசையாது என்பதை உறுதிப்படுத்தவும்.'),
    summary: [
      L('Sound is a pressure wave whose frequency maps to pitch and amplitude relates to level.', 'ශබ්දය පීඩන තරංගයකි; එහි සංඛ්‍යාතය ස්වර උසටත් විස්තාරය මට්ටමටත් සම්බන්ධ වේ.', 'ஒலி அழுத்த அலை; அதிர்வெண் சுருதிக்கும் வீச்சு நிலைக்கும் தொடர்புடையது.'),
      L('Harmonics determine timbre; the fundamental determines perceived pitch.', 'අනුනාද ස්වර ගුණය තීරණය කරයි; මූලික සංඛ්‍යාතය ස්වර උස තීරණය කරයි.', 'ஓர்மஸ்கள் திம்ப்ரேயைத் தீர்மானிக்கின்றன; அடிப்படை சுருதியைத் தீர்மானிக்கிறது.'),
      L('Decibels are logarithmic ratios; use 20·log for amplitude and 10·log for power.', 'ඩෙසිබල් ල඘ුගණක අනුපාතයකි; විස්තාරයට 20·log ද, බලයට 10·log ද භාවිත කරන්න.', 'டெசிபெல் மடக்கை விகிதம்; வீச்சுக்கு 20·log, திறனுக்கு 10·log.'),
    ],
    exercises: [
      L('A tone has a period of 2.5 ms. Calculate its frequency and wavelength in air at 20 °C.', 'එක් තරංගයක කාලය 2.5 ms නම් සංඛ්‍යාතය සහ 20 °C වාතයේ තරංග දිග ගණනය කරන්න.', 'ஒரு அலையின் காலம் 2.5 ms எனில் அதிர்வெண் மற்றும் 20 °C காற்றில் அலைநீளத்தைக் கணக்கிடுங்கள்.'),
      L('A signal rises from 0.5 V to 2.0 V. Express the change in dB.', 'සංඥාවක් 0.5 V සිට 2.0 V දක්වා වැඩි වේ. වෙනස dB වලින් දක්වන්න.', 'ஒரு சிக்னல் 0.5 V இலிருந்து 2.0 V ஆக உயர்கிறது. மாற்றத்தை dB இல் தரவும்.'),
      L('List three instruments with the same fundamental but different timbre, and explain why.', 'එකම මූලික සංඛ්‍යාතය ඇති නමුත් වෙනස් ස්වර ගුණයක් ඇති උපකරණ තුනක් දක්වා හේතුව පැහැදිලි කරන්න.', 'ஒரே அடிப்படை அதிர்வெண் கொண்டிருந்தும் வேறு திம்ப்ரே கொண்ட மூன்று கருவிகளைப் பட்டியலிட்டு விளக்கவும்.'),
    ],
    quiz: [
      {
        id: 'q1', prompt: L('What is the frequency of a wave with a period of 4 ms?', 'කාලය 4 ms වන තරංගයක සංඛ්‍යාතය කීයද?', '4 ms காலமுள்ள அலையின் அதிர்வெண் என்ன?'),
        options: [L('25 Hz', '25 Hz', '25 Hz'), L('250 Hz', '250 Hz', '250 Hz'), L('400 Hz', '400 Hz', '400 Hz'), L('4000 Hz', '4000 Hz', '4000 Hz')],
        correct: 1,
        explanation: L('f = 1 / 0.004 = 250 Hz.', 'f = 1 / 0.004 = 250 Hz.', 'f = 1 / 0.004 = 250 Hz.'),
      },
      {
        id: 'q2', prompt: L('Doubling amplitude corresponds to approximately:', 'විස්තාරය දෙගුණ කිරීම ආසන්න වශයෙන් කීයට සමානද?', 'வீச்சை இரட்டிப்பாக்குவது தோராயமாக எத்தனை dB?'),
        options: [L('+3 dB', '+3 dB', '+3 dB'), L('+6 dB', '+6 dB', '+6 dB'), L('+10 dB', '+10 dB', '+10 dB'), L('+20 dB', '+20 dB', '+20 dB')],
        correct: 1,
        explanation: L('20 log₁₀(2) ≈ +6.02 dB.', '20 log₁₀(2) ≈ +6.02 dB.', '20 log₁₀(2) ≈ +6.02 dB.'),
      },
      {
        id: 'q3', prompt: L('Which property mainly determines an instrument’s timbre?', 'උපකරණයක ස්වර ගුණය ප්‍රධාන වශයෙන් තීරණය කරන්නේ කුමක්ද?', 'கருவியின் திம்ப்ரேயை முதன்மையாகத் தீர்மானிப்பது எது?'),
        options: [L('Only the fundamental frequency', 'මූලික සංඛ්‍යාතය පමණි', 'அடிப்படை அதிர்வெண் மட்டும்'), L('The harmonic spectrum and envelope', 'අනුනාද වර්ණාවලිය සහ එන්වලෝප්', 'ஓர்மஸ் நிறமாலை மற்றும் என்வெலோப்'), L('The sample rate', 'නියැදුම් අනුපාතය', 'மாதிரி விகிதம்'), L('The cable length', 'කේබල් දිග', 'கேபிள் நீளம்')],
        correct: 1,
        explanation: L('Timbre arises from the relative strength of harmonics and the amplitude envelope over time.', 'ස්වර ගුණය අනුනාදවල සාපේක්ෂ ශක්තිය සහ කාලයත් සමඟ විස්තාර එන්වලෝප් මත රඳා පවතී.', 'திம்ப்ரே ஓர்மஸ்களின் ஒப்பீட்டு வலிமை மற்றும் கால அளவிலான வீச்சு என்வெலோப் மீது தங்கியுள்ளது.'),
      },
    ],
    references: [
      'Fletcher, H. & Rossing, T. D. — The Physics of Musical Instruments (Springer)',
      'Everest, F. A. — The Master Handbook of Acoustics (McGraw-Hill)',
      'ISO 226:2003 — Acoustics: Normal equal-loudness-level contours',
    ],
    glossary: [
      { term: 'Frequency', si: 'සංඛ්‍යාතය (Frequency)', ta: 'அதிர்வெண் (Frequency)', definition: 'Cycles per second, in hertz (Hz).' },
      { term: 'Amplitude', si: 'විස්තාරය (Amplitude)', ta: 'வீச்சு (Amplitude)', definition: 'Peak deviation of a waveform from zero.' },
      { term: 'Harmonic', si: 'අනුනාදය (Harmonic)', ta: 'ஓர்மஸ் (Harmonic)', definition: 'Integer multiple of the fundamental frequency.' },
      { term: 'Timbre', si: 'ස්වර ගුණය (Timbre)', ta: 'ஒலி அமைப்பு (Timbre)', definition: 'Perceived sound colour distinct from pitch and loudness.' },
      { term: 'Decibel', si: 'ඩෙසිබල් (Decibel)', ta: 'டெசிபெல் (Decibel)', definition: 'Logarithmic unit for level ratios.' },
    ],
  },

  // ─────────────────────────── M01 · CH 02 ───────────────────────────
  {
    slug: 'notes-intervals-octaves',
    number: 2, moduleCode: 'M01', difficulty: 'foundation', minutes: 13,
    title: L('Notes, Octaves & Intervals', 'සටහන්, අෂ්ටක සහ අන්තරාල', 'நோட்டுகள், ஆக்டேவ்கள் & இடைவெளிகள்'),
    subtitle: L('Mapping frequency to the twelve-tone grid', 'සංඛ්‍යාතය දොළොස්-ස්වර ජාලයට සිතියම් කිරීම', 'அதிர்வெண்ணை 12-ஸ்வர அமைப்புக்கு இணைத்தல்'),
    objectives: [
      L('Name the twelve pitch classes and their sharps/flats.', 'දොළොස් ස්වර පන්ති සහ ඒවායේ sharp/flat නම් දැනගන්න.', 'பன்னிரு சுருதி வகைகள் மற்றும் அவற்றின் sharp/flat பெயர்களை அறியவும்.'),
      L('Calculate frequencies using equal temperament.', 'සම-ස්වරාධාරය (equal temperament) භාවිතයෙන් සංඛ්‍යාත ගණනය කරන්න.', 'சம-ஸ்வர முறையில் அதிர்வெண்களைக் கணக்கிடவும்.'),
      L('Identify intervals by semitone distance and quality.', 'අර්ධ-ස්වර දුර සහ ගුණය අනුව අන්තරාල හඳුනාගන්න.', 'அரை-ஸ்வர தூரம் மற்றும் தன்மையைப் பொறுத்து இடைவெளியை அடையாளம் காணவும்.'),
    ],
    sections: [
      {
        key: 'introduction',
        heading: L('Introduction', 'හැඳින්වීම', 'அறிமுகம்'),
        paragraphs: [
          L('Western tonal music divides the octave into twelve equally spaced semitones. Each semitone multiplies frequency by the twelfth root of two (≈ 1.05946). After twelve steps the frequency has doubled — that ratio 2:1 is perceived as the same note name an octave apart.',
             'බටහිර ස්වර පද්ධතිය අෂ්ටකය එකම පරතරයක් ඇති අර්ධ-ස්වර දොළහකට බෙදයි. සෑම අර්ධ-ස්වරයක්ම සංඛ්‍යාතය 2 දහවන මූලය (≈ 1.05946) ගුණ කරයි. පියවර දොළහකින් පසු සංඛ්‍යාතය දෙගුණ වී 2:1 අනුපාතයක් ඇති කරයි — එය එකම නම ඇති අෂ්ටකයක් ලෙස දැනේ.',
             'மேற்கத்திய சுருதி முறை ஆக்டேவை சமமான 12 அரை-ஸ்வரங்களாகப் பிரிக்கிறது. ஒவ்வொரு அரை-ஸ்வரமும் அதிர்வெண்ணை 2ஆம் பத்தாம் மூலம் (≈ 1.05946) பெருக்குகிறது. 12 படிகளுக்குப் பின் அதிர்வெண் இரட்டிப்பாகி 2:1 விகிதம் உருவாகிறது — இது ஒரே பெயருடைய ஆக்டேவாக உணரப்படுகிறது.'),
        ],
      },
      {
        key: 'core',
        heading: L('Core concepts', 'මූලික සංකල්ප', 'அடிப்படைக் கருத்துகள்'),
        paragraphs: [
          L('The pitch classes are C, C♯/D♭, D, D♯/E♭, E, F, F♯/G♭, G, G♯/A♭, A, A♯/B♭, B. MIDI maps them to integer note numbers with C4 (middle C) = 60 and A4 = 69 (440 Hz). Frequency follows f(n) = 440 · 2^((n−69)/12).',
             'ස්වර පන්ති වන්නේ C, C♯/D♭, D, D♯/E♭, E, F, F♯/G♭, G, G♯/A♭, A, A♯/B♭, B ය. MIDI ඒවාට අංක ලබා දෙයි: C4 (මැද C) = 60, A4 = 69 (440 Hz). සංඛ්‍යාතය f(n) = 440 · 2^((n−69)/12) වේ.',
             'சுருதி வகைகள்: C, C♯/D♭, D, D♯/E♭, E, F, F♯/G♭, G, G♯/A♭, A, A♯/B♭, B. MIDI இவற்றுக்கு எண்களை ஒதுக்குகிறது: C4 = 60, A4 = 69 (440 Hz). அதிர்வெண் f(n) = 440 · 2^((n−69)/12).'),
          L('An interval is the distance between two pitches. Its numeric name counts letter names (C→E = a third), while its quality (perfect, major, minor, augmented, diminished) depends on the exact semitone count. A major third is 4 semitones; a minor third is 3. Intervals smaller than an octave are simple; larger ones are compound.',
             'අන්තරාලයක් යනු ස්වර දෙකක දුරයි. එහි සංඛ්‍යාත්මක නම අකුරු ගණන අනුවයි (C→E = තුන්වන); ගුණය (perfect, major, minor, augmented, diminished) නිශ්චිත අර්ධ-ස්වර ගණන මත රඳා පවතී. මේජර් තර්ඩ් එකක් අර්ධ-ස්වර 4 කි; මයිනර් තර්ඩ් එකක් 3 කි.',
             'இடைவெளி என்பது இரு சுருதிகளுக்கிடையேயுள்ள தூரம். அதன் எண் பெயர் எழுத்துகளின் எண்ணிக்கையைப் பொறுத்தது (C→E = மூன்றாம்); தன்மை (perfect, major, minor) அரை-ஸ்வர எண்ணிக்கையைப் பொறுத்தது. மேஜர் தர்ட் = 4 அரை-ஸ்வரங்கள்; மைனர் தர்ட் = 3.'),
        ],
      },
      {
        key: 'technical',
        heading: L('Technical explanation', 'තාක්ෂණික පැහැදිලි කිරීම', 'தொழில்நுட்ப விளக்கம்'),
        paragraphs: [
          L('In 12-tone equal temperament (12-TET), the exact 3:2 perfect fifth (701.96 cents) is tempered to 700 cents — a 1.96-cent compromise. This tiny discrepancy allows music to modulate to every key without retuning, at the cost of pure acoustic intervals. On a piano, stretched tuning compensates slightly for inharmonicity of stiff strings.',
             '12-ස්වර සම උෂ්ණත්වයේ (12-TET) නිශ්චිත 3:2 පරිපූර්ණ පස්වන (701.96 cents) 700 cents දක්වා සකස් කෙරේ — 1.96-cent සම්මුතියකි. මෙය සෑම කී එකකටම මාරු වීමට ඉඩ දෙයි. පියානෝවල දෘඩ තන්තුවල අනුනාද විෂමතාව සමනය කිරීමට "stretched tuning" යොදා ගනී.',
             '12-ஸ்வர சமநிலை (12-TET) முறையில் தூய 3:2 ஐந்தாம் இடைவெளி (701.96 cents) 700 cents ஆகச் சரிசெய்யப்படுகிறது — 1.96-cent சமரசம். இது எந்தக் கீக்கும் மாற அனுமதிக்கிறது. பியானோவில் கடின நூல்களின் ஓர்மஸ் விலகலை ஈடுசெய்ய "stretched tuning" பயன்படுத்தப்படுகிறது.'),
        ],
      },
    ],
    formulas: [
      { label: 'Equal temperament', expression: 'f(n) = 440 · 2^((n − 69) / 12)', note: 'n = MIDI note number (A4 = 69)' },
      { label: 'Cents between frequencies', expression: 'c = 1200 · log₂(f₂ / f₁)', note: '1 semitone = 100 cents' },
    ],
    diagrams: [{ id: 'piano', caption: L('One octave on the piano keyboard: white and black keys.', 'පියානෝ යතුරුපුවරුවේ එක් අෂ්ටකයක්: සුදු සහ කළු යතුරු.', 'பியானோ விசைப்பலகையில் ஒரு ஆக்டேவ்: வெள்ளை & கருப்பு விசைகள்.'), kind: 'piano' }],
    studioExample: L('When transposing a vocal melody up a minor third (3 semitones) to suit a singer, multiply every note’s MIDI number by adding 3 — never change the tempo. In Cubase 5, the Transpose function in the MIDI menu shifts pitch while preserving timing.', 'ගායකයෙකුට ගැළපෙන පරිදි මෙලොඩියක් මයිනර් තර්ඩ් එකක් (අර්ධ-ස්වර 3) ඉහළට මාරු කිරීමේදී සෑම MIDI සටහනකටම +3 එකතු කරන්න; ටෙම්පෝව වෙනස් නොකරන්න. Cubase 5 හි MIDI → Transpose මෙය සිදු කරයි.', 'பாடகருக்குஏற்றவாறு மெல்லொடியை மைனர் தர்ட் (3 அரை-ஸ்வரம்) உயர்த்தும்போது ஒவ்வொரு MIDI நோட்டிலும் +3 கூட்டவும்; வேகத்தை மாற்ற வேண்டாம். Cubase 5 இல் MIDI → Transpose இதைச் செய்கிறது.'),
    audioDemos: [
      { id: 'c4', title: L('C4 · 261.63 Hz', 'C4 · 261.63 Hz', 'C4 · 261.63 Hz'), description: 'Middle C', kind: 'tone', frequency: 261.63, durationMs: 1400 },
      { id: 'c5', title: L('C5 · 523.25 Hz (one octave up)', 'C5 · 523.25 Hz (එක් අෂ්ටකයක් ඉහළ)', 'C5 · 523.25 Hz (ஒரு ஆக்டேவ் மேல்)'), description: 'Exactly double the frequency', kind: 'tone', frequency: 523.25, durationMs: 1400 },
    ],
    commonMistakes: [
      L('Thinking an octave is 8 semitones — it is 12 semitones (8 letter names).', 'අෂ්ටකය අර්ධ-ස්වර 8 ක් යැයි සිතීම — එය අර්ධ-ස්වර 12 ක් (අකුරු නම් 8) වේ.', 'ஆக்டேவ் 8 அரை-ஸ்வரங்கள் என்று நினைத்தல் — அது 12 அரை-ஸ்வரங்கள் (8 எழுத்துப் பெயர்கள்).'),
      L('Confusing enharmonic spellings (D♯ vs E♭) with different pitches in 12-TET.', '12-TET හි D♯ සහ E♭ වෙනස් ස්වර ලෙස සැලකීම.', '12-TET இல் D♯ மற்றும் E♭ வேறு சுருதிகள் என்று கருதுதல்.'),
    ],
    experiment: L('In the Theory Studio, click C4 then C5 on the virtual piano and compare the frequencies shown. Step through every black key between them and confirm there are exactly 12 semitones.', 'Theory Studio හි C4 සහ C5 ක්ලික් කර සංඛ්‍යාත සංසන්දනය කරන්න. අතරමැදි කළු යතුරු පියවරෙන් පියවර ගොස් අර්ධ-ස්වර 12 ක් ඇති බව තහවුරු කරන්න.', 'Theory Studio இல் C4, C5 களை அழுத்தி அதிர்வெண்களை ஒப்பிடுங்கள். இடையே உள்ள கருப்பு விசைகளை ஒவ்வொன்றாக அழுத்தி 12 அரை-ஸ்வரங்கள் உள்ளன என உறுதிப்படுத்தவும்.'),
    summary: [L('Twelve equal semitones make an octave (2:1 frequency ratio).', 'සමාන අර්ධ-ස්වර දොළහක් අෂ්ටකයක් (2:1) සාදයි.', '12 சம அரை-ஸ்வரங்கள் ஒரு ஆக்டேவ் (2:1) உருவாக்குகின்றன.'), L('MIDI note 69 = A4 = 440 Hz is the tuning reference.', 'MIDI 69 = A4 = 440 Hz සුසර කිරීමේ මූලාශ්‍රයයි.', 'MIDI 69 = A4 = 440 Hz சுருதி அடிப்படை.')],
    exercises: [L('Calculate the frequency of MIDI note 72 (C5).', 'MIDI 72 (C5) සටහනේ සංඛ්‍යාතය ගණනය කරන්න.', 'MIDI 72 (C5) நோட்டின் அதிர்வெண்ணைக் கணக்கிடுங்கள்.'), L('Name the interval from D to F and from D to F♯.', 'D→F සහ D→F♯ අන්තරාල නම් කරන්න.', 'D→F மற்றும் D→F♯ இடைவெளிகளுக்குப் பெயரிடுங்கள்.')],
    quiz: [
      { id: 'q1', prompt: L('How many semitones are in one octave?', 'එක් අෂ්ටකයක අර්ධ-ස්වර කීයක් තිබේද?', 'ஒரு ஆக்டேவில் எத்தனை அரை-ஸ்வரங்கள் உள்ளன?'),
        options: [L('7', '7', '7'), L('8', '8', '8'), L('12', '12', '12'), L('16', '16', '16')], correct: 2, explanation: L('12 equally spaced semitones double the frequency.', 'සමාන අර්ධ-ස්වර 12 ක් සංඛ්‍යාතය දෙගුණ කරයි.', '12 அரை-ஸ்வரங்கள் அதிர்வெண்ணை இரட்டிப்பாக்குகின்றன.') },
      { id: 'q2', prompt: L('Which MIDI number is A4 (440 Hz)?', 'A4 (440 Hz) සඳහා MIDI අංකය කීයද?', 'A4 (440 Hz) க்கான MIDI எண் எது?'),
        options: [L('60', '60', '60'), L('69', '69', '69'), L('72', '72', '72'), L('440', '440', '440')], correct: 1, explanation: L('By convention A4 = MIDI 69.', 'සම්මතය අනුව A4 = MIDI 69.', 'நிர்ணயம்: A4 = MIDI 69.') },
    ],
    references: ['American National Standards Institute — ANSI S3.0001-2013 (MIDI)', 'Tonal Harmony · Kostka & Payne'],
    glossary: [
      { term: 'Pitch', si: 'ස්වර උස (Pitch)', ta: 'சுருதி (Pitch)', definition: 'Perceived highness/lowness of a tone.' },
      { term: 'Interval', si: 'අන්තරාලය (Interval)', ta: 'இடைவெளி (Interval)', definition: 'Distance between two pitches, in semitones and letter names.' },
      { term: 'Scale', si: 'ස්වර පෙළ (Scale)', ta: 'ஸ்வரப்படி (Scale)', definition: 'Ordered set of pitch classes.' },
    ],
  },

  // ─────────────────────────── M02 · CH 03 ───────────────────────────
  {
    slug: 'scales-and-modes',
    number: 3, moduleCode: 'M02', difficulty: 'foundation', minutes: 16,
    title: L('Scales, Key Signatures & Modes', 'ස්වර පෙළ, කී ලක්ෂණ සහ මාදිලි', 'ஸ்வரப்படிகள், கீ குறியீடுகள் & மோடுகள்'),
    subtitle: L('Major, natural/harmonic/melodic minor and the seven church modes', 'මේජර්, ස්වාභාවික/හාර්මොනික්/මෙලොඩික් මයිනර් සහ මාදිලි හත', 'மேஜர், இயற்கை/ஹார்மோனிக்/மெல்லொடிக் மைனர் மற்றும் ஏழு மோடுகள்'),
    objectives: [
      L('Construct major and minor scales from interval patterns.', 'අන්තරාල රටා වලින් මේජර් සහ මයිනර් ස්වර පෙළ ගොඩනගන්න.', 'இடைவெளி அமைப்பிலிருந்து மேஜர் மற்றும் மைனர் ஸ்வரப்படிகளை உருவாக்கவும்.'),
      L('Distinguish the three forms of the minor scale.', 'මයිනර් ස්වර පෙළේ ආකාර තුන වෙන් කර හඳුනාගන්න.', 'மைனர் ஸ்வரப்படியின் மூன்று வடிவங்களை வேறுபடுத்தவும்.'),
      L('Derive all seven modes from the major scale.', 'මේජර් ස්වර පෙළෙන් මාදිලි හත උපුටා ගන්න.', 'மேஜர் ஸ்வரப்படியிலிருந்து ஏழு மோடுகளைப் பெறவும்.'),
    ],
    sections: [
      { key: 'introduction', heading: L('Introduction', 'හැඳින්වීම', 'அறிமுகம்'),
        paragraphs: [L('A scale is a map of which pitches a melody or harmony draws from. The major scale — the familiar "do re mi fa sol la ti do" — is built from the semitone pattern 2-2-1-2-2-2-1. Starting the exact same sequence of notes on a different degree produces a mode with its own emotional character.', 'ස්වර පෙළක් යනු මෙලොඩියක් හෝ හාර්මොනියක් භාවිත කරන ස්වරවල සිතියමයි. මේජර් ස්වර පෙළ 2-2-1-2-2-2-1 අර්ධ-ස්වර රටාවෙන් සාදේ. එම සටහන් අනුපිළිවෙළම වෙනත් ස්වරයකින් ඇරඹීමෙන් වෙනස් ස්වභාවයක් ඇති මාදිලියක් ලැබේ.', 'ஸ்வரப்படி என்பது மெல்லொடி அல்லது ஹார்மோனி எந்தச் சுருதிகளைப் பயன்படுத்துகிறது என்பதன் வரைபடம். மேஜர் ஸ்வரப்படி 2-2-1-2-2-2-1 என்ற அரை-ஸ்வர அமைப்பில் அமைகிறது. அதே நோட்டுகளை வேறு படியில் தொடங்குவதால் தனி குணம் கொண்ட மோடு கிடைக்கிறது.')] },
      { key: 'core', heading: L('Core concepts', 'මූලික සංකල්ප', 'அடிப்படைக் கருத்துகள்'),
        paragraphs: [L('Natural minor uses 2-1-2-2-1-2-2 (relative major is a minor third above: A minor ↔ C major). Harmonic minor raises the 7th degree to create a leading tone and a dominant major/V chord; this produces the characteristic augmented second between ♭6 and ♯7. Melodic minor raises both 6th and 7th degrees ascending and reverts to natural minor descending.',
          'ස්වාභාවික මයිනර් 2-1-2-2-1-2-2 රටාව භාවිත කරයි (සාපේක්ෂ මේජර් මයිනර් තර්ඩ් එකක් ඉහළින්: A minor ↔ C major). හාර්මොනික් මයිනර් 7වන ස්වරය ඉහළට ගෙන ප්‍රධාන මේජර් V ස්වරසමූහයක් සාදයි; මෙයින් ♭6 සහ ♯7 අතර විශේෂිත වර්ධිත දෙවනක් ඇති වේ. මෙලොඩික් මයිනර් ඉහළට යන විට 6 සහ 7 දෙකම ඉහළට ගෙන පහළට යන විට ස්වාභාවික මයිනර් වෙත නැවතේ.',
          'இயற்கை மைனர் 2-1-2-2-1-2-2 அமைப்பைப் பயன்படுத்துகிறது (தொடர்புடைய மேஜர் மூன்றாம் இடைவெளி மேலே: A minor ↔ C major). ஹார்மோனிக் மைனர் 7ஆம் படியை உயர்த்தி மேஜர் V கார்டை உருவாக்குகிறது; இது ♭6–♯7 இடையே உயர்த்தப்பட்ட இரண்டாம் இடைவெளியைத் தருகிறது. மெல்லொடிக் மைனர் ஏறும்போது 6 மற்றும் 7ஐ உயர்த்தி இறங்கும்போது இயற்கை மைனருக்குத் திரும்புகிறது.')] },
      { key: 'technical', heading: L('Technical explanation', 'තාක්ෂණික පැහැදිලි කිරීම', 'தொழில்நுட்ப விளக்கம்'),
        paragraphs: [L('The seven diatonic modes of C major are: Ionian (C, bright/major), Dorian (D, minor with natural 6), Phrygian (E, minor with ♭2), Lydian (F, major with ♯4), Mixolydian (G, major with ♭7), Aeolian (A, natural minor), Locrian (B, diminished 5th — unstable tonic). In film and game scoring, Dorian and Lydian are staple colour palettes; in pop, Mixolydian gives a folk-rock lift.',
          'C මේජර්හි ස්වදේශීය මාදිලි හත: Ionian (C, දීප්තිමත්), Dorian (D, ස්වාභාවික 6 සහිත මයිනර්), Phrygian (E, ♭2 සහිත මයිනර්), Lydian (F, ♯4 සහිත මේජර්), Mixolydian (G, ♭7 සහිත මේජර්), Aeolian (A, ස්වාභාවික මයිනර්), Locrian (B, අඩු පස්වන — අස්ථිර ටොනික්). චිත්‍රපට සංගීතයේ Dorian සහ Lydian බහුලව යොදා ගනී.',
          'C மேஜரின் ஏழு டயட்டோனிக் மோடுகள்: Ionian (C), Dorian (D, இயற்கை 6), Phrygian (E, ♭2), Lydian (F, ♯4), Mixolydian (G, ♭7), Aeolian (A), Locrian (B, குறைந்த 5). திரைப்பட இசையில் Dorian மற்றும் Lydian பரவலாகப் பயன்படுகின்றன.')] },
    ],
    formulas: [{ label: 'Major scale pattern', expression: 'W – W – H – W – W – W – H', note: 'W = 2 semitones (whole), H = 1 semitone (half)' }],
    diagrams: [{ id: 'piano', caption: L('Visualise scale degrees on the keyboard.', 'යතුරුපුවරුවේ ස්වර පෙළ පියවර දැක්වීම.', 'விசைப்பலகையில் ஸ்வரப்படிப் படிகள்.'), kind: 'piano' }],
    studioExample: L('A producer writing a melancholic but hopeful chord loop chooses D Dorian (D minor with a natural B): Dm7 → G7. The natural 6th (B) keeps it from sounding heavy like D natural minor (which has B♭).', 'දුක්බර නමුත් බලාපොරොත්තු සහිත කෝඩ් ලූපයක් ලියන නිෂ්පාදකයෙක් D Dorian (ස්වාභාවික B සහිත D මයිනර්) තෝරයි: Dm7 → G7. ස්වාභාවික 6වන (B) නිසා බර ගතියක් නොඑයි.', 'சோகமான ஆனால் நம்பிக்கை தரும் கார்ட் லூப்புக்கு D Dorian (இயற்கை B கொண்ட D மைனர்) தேர்வு: Dm7 → G7. இயற்கை 6ஆம் (B) கனமான உணர்வைத் தடுக்கிறது.'),
    audioDemos: [{ id: 'cmaj', title: L('C major scale', 'C මේජර් ස්වර පෙළ', 'C மேஜர் ஸ்வரப்படி'), description: 'C D E F G A B C', kind: 'chord', durationMs: 2200 }],
    commonMistakes: [L('Applying the natural minor 7th in a harmonic-minor cadence, losing the dominant V chord.', 'හාර්මොනික් මයිනර් කැඩන්ස් එකකදී ස්වාභාවික 7වන භාවිත කර V මේජර් ස්වරසමූහය නැති කර ගැනීම.', 'ஹார்மோனிக் மைனர் கேடன்சில் இயற்கை 7ஐப் பயன்படுத்தி மேஜர் V கார்டை இழப்பது.')],
    experiment: L('In Theory Studio → Scale Explorer, select C Ionian then D Dorian. Notice the identical key signatures but different tonic centres.', 'Theory Studio → Scale Explorer හි C Ionian සහ D Dorian තෝරන්න. එකම කී ලක්ෂණයත් වෙනස් ටොනික් එකත් නිරීක්ෂණය කරන්න.', 'Theory Studio → Scale Explorer இல் C Ionian, D Dorian ஆகியவற்றைத் தேர்ந்தெடுக்கவும். ஒரே கீ குறியீடு, வேறு டானிக் என்பதைக் காண்க.'),
    summary: [L('Major = 2-2-1-2-2-2-1; natural minor = 2-1-2-2-1-2-2.', 'මේජර් = 2-2-1-2-2-2-1; ස්වාභාවික මයිනර් = 2-1-2-2-1-2-2.', 'மேஜர் = 2-2-1-2-2-2-1; இயற்கை மைனர் = 2-1-2-2-1-2-2.'), L('Modes are rotations of the major scale around a new tonic.', 'මාදිලි යනු මේජර් ස්වර පෙළ නව ටොනික් එකක් වටා භ්‍රමණය වීමයි.', 'மோடுகள் மேஜர் ஸ்வரப்படியின் புதிய டானிக்கில் தொடங்கும் சுழற்சிகள்.')],
    exercises: [L('Write the notes of G major and E harmonic minor.', 'G මේජර් සහ E හාර්මොනික් මයිනර් ස්වර ලියන්න.', 'G மேஜர் மற்றும் E ஹார்மோனிக் மைனர் ஸ்வரங்களை எழுதுங்கள்.'), L('Which mode has a ♯4 and a major 3rd?', '♯4 සහ මේජර් 3වන ඇත්තේ කුමන මාදිලියේද?', '♯4 மற்றும் மேஜர் 3ஆம் கொண்ட மோடு எது?')],
    quiz: [
      { id: 'q1', prompt: L('Which scale degree is raised in harmonic minor?', 'හාර්මොනික් මයිනර්හි ඉහළට ගනු ලබන්නේ කුමන ස්වරයද?', 'ஹார்மோனிக் மைனரில் எந்தப் படி உயர்த்தப்படுகிறது?'),
        options: [L('2nd', '2වන', '2ஆம்'), L('3rd', '3වන', '3ஆம்'), L('7th', '7වන', '7ஆம்'), L('4th', '4වන', '4ஆம்')], correct: 2, explanation: L('Raising the 7th creates the leading tone for a strong V–i cadence.', '7වන ඉහළට ගැනීමෙන් ප්‍රබල V–i කැඩන්ස් එකක් සඳහා leading tone ලැබේ.', '7ஆம் படி உயர்த்தப்பட்டு V–i கேடன்சுக்கு லீடிங் டோன் கிடைக்கிறது.') },
      { id: 'q2', prompt: L('D Dorian shares its notes with which major scale?', 'D Dorian එකේ සටහන් කුමන මේජර් ස්වර පෙළ හා සමානද?', 'D Dorian எந்த மேஜர் ஸ்வரப்படியுடன் நோட்டுகளைப் பகிர்ந்து கொள்கிறது?'),
        options: [L('D major', 'D මේජර්', 'D மேஜர்'), L('C major', 'C මේජර්', 'C மேஜர்'), L('F major', 'F මේජර්', 'F மேஜர்'), L('G major', 'G මේජර්', 'G மேஜர்')], correct: 1, explanation: L('D Dorian is the 2nd mode of C major.', 'D Dorian යනු C මේජර්හි 2වන මාදිලියයි.', 'D Dorian என்பது C மேஜரின் 2ஆம் மோடு.') },
    ],
    references: ['Tonal Harmony · Kostka & Payne', 'The Jazz Theory Book · Mark Levine'],
    glossary: [{ term: 'Scale', si: 'ස්වර පෙළ (Scale)', ta: 'ஸ்வரப்படி (Scale)', definition: 'Ordered pitch-class collection.' }, { term: 'Chord', si: 'ස්වර සමූහය (Chord)', ta: 'நாதக்கட்டு (Chord)', definition: 'Three or more notes sounded together.' }],
  },

  // ─────────────────────────── M02 · CH 04 ───────────────────────────
  {
    slug: 'triads-and-harmony',
    number: 4, moduleCode: 'M02', difficulty: 'intermediate', minutes: 18,
    title: L('Triads, Seventh Chords & Harmony', 'ත්‍රිත්ව ස්වර, සප්තම ස්වර සහ හාර්මොනිය', 'ட்ரையாட்கள், 7ஆம் கார்டுகள் & ஹார்மோனி'),
    subtitle: L('Stacking thirds, chord functions and voice leading', 'තුන්වන අන්තරාල ගොඩගැසීම, ක්‍රියාකාරිත්වය සහ ස්වර ගමන්', 'மூன்றாம் இடைவெளிகள், செயல்பாடு மற்றும் வாய்ஸ் லீடிங்'),
    objectives: [
      L('Build major, minor, diminished and augmented triads.', 'මේජර්, මයිනර්, අඩු සහ වර්ධිත ත්‍රිත්ව ස්වර ගොඩනගන්න.', 'மேஜர், மைனர், குறைந்த மற்றும் உயர்த்தப்பட்ட ட்ரையாட்களை உருவாக்கவும்.'),
      L('Identify tonic, subdominant and dominant functions.', 'ටොනික්, සබ්ඩොමිනන්ට් සහ ඩොමිනන්ට් ක්‍රියාකාරිත්ව හඳුනාගන්න.', 'டானிக், சப்டொமினண்ட், டொமினண்ட் செயல்பாடுகளை அடையாளம் காணவும்.'),
      L('Apply smooth voice leading between chords.', 'ස්වරසමූහ අතර සුමට ස්වර ගමන් යොදන්න.', 'கார்டுகளுக்கிடையே மென்மையான வாய்ஸ் லீடிங்கைப் பயன்படுத்தவும்.'),
    ],
    sections: [
      { key: 'introduction', heading: L('Introduction', 'හැඳින්වීම', 'அறிமுகம்'),
        paragraphs: [L('A triad is three notes built by stacking two thirds above a root: root, third, fifth. The quality of those thirds (major or minor) determines whether the chord sounds stable, melancholic or tense. Adding a seventh above the fifth yields a seventh chord, the basic harmonic vocabulary of jazz, soul, film and contemporary pop.', 'ත්‍රිත්ව ස්වරයක් යනු මූලික ස්වරයෙන් ඉහළට තුන්වන අන්තරාල දෙකක් ගොඩගැසීමෙන් සෑදෙන සටහන් තුනකි: root, third, fifth. ඒ තුන්වන අන්තරාලවල ගුණය අනුව ස්වරසමූහය ස්ථිර, දුක්බර හෝ ආතති සහගත වේ. පස්වනට ඉහළින් සප්තමයක් එක් කිරීමෙන් සප්තම ස්වරසමූහයක් ලැබේ.', 'ட்ரையாட் என்பது மூலச் சுருதிக்கு மேல் இரு மூன்றாம் இடைவெளிகளை அடுக்கிச் சேர்க்கப்படும் மூன்று நோட்டுகள்: ரூட், தர்ட், ஃபிஃப்த். அந்த இடைவெளிகளின் தன்மை கார்டின் உணர்வை நிர்ணயிக்கிறது. ஃபிஃப்த்திற்கு மேல் ஏழாம் இடைவெளியைச் சேர்ப்பது செவenthச் சோர்ட் ஆகும்.')] },
      { key: 'core', heading: L('Core concepts', 'මූලික සංකල්ප', 'அடிப்படைக் கருத்துகள்'),
        paragraphs: [L('Triad recipes in semitones above the root: major (4+3), minor (3+4), diminished (3+3), augmented (4+4). In a major key, diatonic triads on degrees I–VII are: I major, ii minor, iii minor, IV major, V major, vi minor, vii° diminished. Roman numerals describe function independent of key.', 'අර්ධ-ස්වර වලින් ත්‍රිත්ව සූත්‍ර: මේජර් (4+3), මයිනර් (3+4), අඩු (3+3), වර්ධිත (4+4). මේජර් කී එකක I–VII පියවරවල ස්වදේශීය ත්‍රිත්ව: I මේජර්, ii මයිනර්, iii මයිනර්, IV මේජර්, V මේජර්, vi මයිනර්, vii° අඩු. රෝමානු අකුරු කී එකෙන් ස්වාධීනව ක්‍රියාකාරිත්වය පෙන්වයි.', 'அரை-ஸ்வரங்களில் ட்ரையாட் அமைப்பு: மேஜர் (4+3), மைனர் (3+4), குறைந்த (3+3), உயர்த்தப்பட்ட (4+4). மேஜர் கீயில் I–VII: I மேஜர், ii மைனர், iii மைனர், IV மேஜர், V மேஜர், vi மைனர், vii° குறைந்த. ரோமான் எண்கள் கீயைப் பொருட்படுத்தாமல் செயல்பாட்டைக் காட்டுகின்றன.')] },
      { key: 'technical', heading: L('Technical explanation', 'තාක්ෂණික පැහැදිලි කිරීම', 'தொழில்நுட்ப விளக்கம்'),
        paragraphs: [L('Functional harmony groups chords into three zones: Tonic (I, vi — rest/home), Subdominant (IV, ii — departure), and Dominant (V, vii° — tension demanding resolution). The V→I progression is driven by the leading tone (7th degree) rising by semitone to the tonic and the chordal 4th falling to the 3rd. Inversions (root position, 1st, 2nd) change the bass note without changing chord quality; a 2nd-inversion V (V6/4) is unstable and acts as a cadential decoration.', 'ක්‍රියාකාරී හාර්මොනිය ස්වරසමූහ කලාප තුනකට බෙදයි: ටොනික් (I, vi — විවේකය), සබ්ඩොමිනන්ට් (IV, ii — පිටවීම), ඩොමිනන්ට් (V, vii° — විසඳුම ඉල්ලන ආතතිය). V→I ගමනේදී leading tone අර්ධ-ස්වරයකින් ටොනික් වෙත ඉහළටත් 4වන ස්වරය 3වනට පහළටත් ගමන් කරයි. ප්‍රතිලෝමන (inversions) බේස් ස්වරය වෙනස් කරයි; 2වන ප්‍රතිලෝමන V6/4 අස්ථිර වේ.', 'செயல்பாட்டு ஹார்மோனி கார்டுகளை மூன்று மண்டலங்களாகப் பிரிக்கிறது: டானிக் (I, vi — ஓய்வு), சப்டொமினண்ட் (IV, ii — புறப்பாடு), டொமினண்ட் (V, vii° — தீர்வு கோரும் பதற்றம்). V→I இல் லீடிங் டோன் அரை-ஸ்வரம் ஏறி டானிக்கையும் 4ஆம் படி 3ஆம் படிக்கு இறங்கியும் அமைகிறது. இன்வெர்ஷன்கள் பாஸ் நோட்டை மாற்றுகின்றன.')],
        callout: L('Voice leading principle: move each voice by the smallest distance that preserves the chord, and resolve the leading tone upward by semitone.', 'ස්වර ගමන් නීතිය: ස්වරසමූහය රැකගනිමින් එක් එක් ස්වරය කුඩාම දුරින් ගෙන යන්න; leading tone අර්ධ-ස්වරයකින් ඉහළට විසඳන්න.', 'வாய்ஸ் லீடிங் நியதி: கார்டைப் பாதுகாத்து ஒவ்வொரு குரலையும் குறைந்த தூரம் நகர்த்தவும்; லீடிங் டோனை அரை-ஸ்வரம் மேலே தீர்க்கவும்.') },
    ],
    formulas: [
      { label: 'Major triad', expression: 'root + 4 + 3 semitones', note: 'e.g. C–E–G' },
      { label: 'Minor triad', expression: 'root + 3 + 4 semitones', note: 'e.g. C–E♭–G' },
      { label: 'Dominant 7th', expression: 'root + 4 + 3 + 3 semitones', note: 'e.g. G–B–D–F' },
    ],
    diagrams: [{ id: 'signal-chain', caption: L('Functional harmony flow: Tonic → Subdominant → Dominant → Tonic.', 'ක්‍රියාකාරී හාර්මොනි ගමන: ටොනික් → සබ්ඩොමිනන්ට් → ඩොමිනන්ට් → ටොනික්.', 'செயல்பாட்டு ஹார்மோனி ஓட்டம்: டானிக் → சப்டொமினண்ட் → டொமினண்ட் → டானிக்.'), kind: 'signal-chain' }],
    studioExample: L('The classic I–V–vi–IV pop progression in C major is C–G–Am–F. Its emotional momentum comes from alternating stable tonic (C) and dominant (G) with the relative minor (Am) and subdominant (F). Adding sevenths (Cmaj7–G7–Am7–Fmaj7) smooths the voice leading because shared tones remain common.', 'C මේජර්හි සම්භාව්‍ය I–V–vi–IV ප්‍රගමනය C–G–Am–F වේ. ස්ථිර ටොනික් (C) සහ ඩොමිනන්ට් (G) අතර සාපේක්ෂ මයිනර් (Am) සහ සබ්ඩොමිනන්ට් (F) මාරු වීමෙන් චිත්තවේගී ගමනක් ඇති වේ. සප්තම එක් කිරීමෙන් (Cmaj7–G7–Am7–Fmaj7) පොදු ස්වර නිසා ස්වර ගමන් සුමට වේ.', 'C மேஜரின் I–V–vi–IV பிரக்ரெஷன் C–G–Am–F. டானிக் (C), டொமினண்ட் (G), தொடர்புடைய மைனர் (Am), சப்டொமினண்ட் (F) மாற்றம் உணர்ச்சி ஓட்டத்தைத் தருகிறது. 7ஆம் சேர்ப்பது (Cmaj7–G7–Am7–Fmaj7) பொதுநோட்டுகளால் வாய்ஸ் லீடிங்கை மென்மையாக்குகிறது.'),
    audioDemos: [{ id: 'progression', title: L('I–V–vi–IV in C major', 'C මේජර් I–V–vi–IV', 'C மேஜர் I–V–vi–IV'), description: 'C – G – Am – F', kind: 'chord', durationMs: 3200 }],
    commonMistakes: [L('Writing parallel perfect fifths or octaves between voices, which weakens independence.', 'ස්වර අතර සමාන්තර පරිපූර්ණ පස්වන හෝ අෂ්ටක භාවිත කිරීමෙන් ස්වර ස්වාධීනත්වය අඩු වේ.', 'குரல்களுக்கிடையே இணையான ஐந்தாம்/ஆக்டேவ் பயன்படுத்தி சுயாதீனத்தைக் குறைப்பது.')],
    experiment: L('In Theory Studio → Chord Explorer, build Cmaj7 and move each note to the nearest note of Am7. How many notes stay common?', 'Theory Studio → Chord Explorer හි Cmaj7 සාදා එක් එක් ස්වරය Am7 හි ආසන්නම සටහනට ගෙන යන්න. කීයක් පොදුද?', 'Theory Studio → Chord Explorer இல் Cmaj7 உருவாக்கி ஒவ்வொரு நோட்டையும் Am7 இலுள்ள அருகிலுள்ள நோட்டுக்கு நகர்த்தவும். எத்தனை பொதுவானவை?'),
    summary: [L('Triad quality comes from the stacked third intervals.', 'ත්‍රිත්ව ගුණය ගොඩගැසූ තුන්වන අන්තරාල මත රඳා පවතී.', 'ட்ரையாட் தன்மை அடுக்கப்பட்ட மூன்றாம் இடைவெளிகளைச் சார்ந்தது.'), L('Tonic, subdominant and dominant functions drive harmonic motion.', 'ටොනික්, සබ්ඩොමිනන්ට්, ඩොමිනන්ට් ක්‍රියාකාරිත්ව හාර්මොනි ගමන පාලනය කරයි.', 'டானிக், சப்டொமினண்ட், டொமினண்ட் செயல்பாடுகள் ஹார்மோனி இயக்கத்தை நடத்துகின்றன.')],
    exercises: [L('Spell the diatonic seventh chords of D major.', 'D මේජර්හි ස්වදේශීය සප්තම ස්වරසමූහ ලියන්න.', 'D மேஜரின் டயட்டோனிக் 7ஆம் கார்டுகளை எழுதுங்கள்.'), L('Analyse the Roman numerals of Am – Dm – E7 – Am.', 'Am – Dm – E7 – Am රෝමානු අකුරු වලින් විශ්ලේෂණය කරන්න.', 'Am – Dm – E7 – Am ஐ ரோமான் எண்களில் பகுப்பாய்வு செய்யுங்கள்.')],
    quiz: [
      { id: 'q1', prompt: L('A major triad contains which intervals above the root?', 'මේජර් ත්‍රිත්වයක මූලික ස්වරයෙන් ඉහළ අන්තරාල මොනවාද?', 'மேஜர் ட்ரையாடில் ரூட்டுக்கு மேல் எந்த இடைவெளிகள் உள்ளன?'),
        options: [L('3 + 4 semitones', '3 + 4', '3 + 4'), L('4 + 3 semitones', '4 + 3', '4 + 3'), L('3 + 3 semitones', '3 + 3', '3 + 3'), L('4 + 4 semitones', '4 + 4', '4 + 4')], correct: 1, explanation: L('Major third (4) + minor third (3) = perfect fifth (7).', 'මේජර් තුන්වන (4) + මයිනර් තුන්වන (3) = පරිපූර්ණ පස්වන (7).', 'மேஜர் தர்ட் (4) + மைனர் தர்ட் (3) = ஐந்தாம் (7).') },
      { id: 'q2', prompt: L('In C major, which chord has dominant function?', 'C මේජර්හි ඩොමිනන්ට් ක්‍රියාකාරිත්වය ඇත්තේ කුමන ස්වරසමූහයටද?', 'C மேஜரில் டொமினண்ட் செயல்பாடு கொண்ட கார்டு எது?'),
        options: [L('C major (I)', 'C මේජර් (I)', 'C மேஜர் (I)'), L('F major (IV)', 'F මේජර් (IV)', 'F மேஜர் (IV)'), L('G major (V)', 'G මේජර් (V)', 'G மேஜர் (V)'), L('A minor (vi)', 'A මයිනර් (vi)', 'A மைனர் (vi)')], correct: 2, explanation: L('The V chord contains the leading tone (B in C major) and resolves strongly to I.', 'V ස්වරසමූහයේ leading tone (B) ඇති බැවින් එය I වෙත ප්‍රබලව විසඳේ.', 'V கார்டில் லீடிங் டோன் (B) உள்ளதால் I க்குத் தெளிவாகத் தீர்கிறது.') },
    ],
    references: ['Tonal Harmony · Kostka & Payne', 'Jazz Harmony · Bert Ligon'],
    glossary: [{ term: 'Chord', si: 'ස්වර සමූහය (Chord)', ta: 'நாதக்கட்டு (Chord)', definition: 'Three or more simultaneous pitches.' }, { term: 'Interval', si: 'අන්තරාලය (Interval)', ta: 'இடைவெளி (Interval)', definition: 'Distance between two pitches.' }],
  },

  // ─────────────────────────── M04 · CH 05 ───────────────────────────
  {
    slug: 'acoustics-and-room-modes',
    number: 5, moduleCode: 'M04', difficulty: 'intermediate', minutes: 15,
    title: L('Room Acoustics & Studio Treatment', 'කාමර ධ්වනි විද්‍යාව සහ ස්ටූඩියෝ ප්‍රතිකාර', 'அறை ஒலியியல் & ஸ்டூடியோ சிகிச்சை'),
    subtitle: L('Reflections, absorption, diffusion, reverberation and modal control', 'පරාවර්තන, අවශෝෂණය, විසිරුම, පුනර්ධ්වනිය සහ මෝඩ පාලනය', 'எதிரொலி, உறிஞ்சுதல், பரவல், மறுஒலி மற்றும் மோட் கட்டுப்பாடு'),
    objectives: [
      L('Explain direct sound, early reflections and reverberant tail.', 'සෘජු ශබ්දය, මුල් පරාවර්තන සහ පුනර්ධ්වනි වැල පැහැදිලි කරන්න.', 'நேரடி ஒலி, ஆரம்ப எதிரொலி மற்றும் மறுஒலி வாலை விளக்கவும்.'),
      L('Calculate axial room modes from room dimensions.', 'කාමර මානයන්ගෙන් අක්ෂීය රූම් මෝඩ් ගණනය කරන්න.', 'அறை அளவுகளிலirுந்து அச்சு மோடுகளைக் கணக்கிடவும்.'),
      L('Choose appropriate treatment for a small listening room.', 'කුඩා ශ්‍රවණ කාමරයකට සුදුසු ප්‍රතිකාර තෝරන්න.', 'சிறு கேட்பறைக்குப் பொருத்தமான சிகிச்சையைத் தேர்ந்தெடுக்கவும்.'),
    ],
    sections: [
      { key: 'introduction', heading: L('Introduction', 'හැඳින්වීම', 'அறிமுகம்'),
        paragraphs: [L('Even the best microphone and converter cannot reveal a mix accurately in a room with strong reflections and modal peaks. The room is the last — and often most influential — component in the signal chain. Understanding how sound behaves in an enclosed space lets you treat the cause instead of fighting it with EQ.', 'ශක්තිමත් පරාවර්තන සහ මෝඩ් උපරිම ඇති කාමරයක ඉතාමත් හොඳ මයික්‍රෆෝනයක් හෝ කන්වර්ටරයක් වුවද මික්ස් එක නිවැරදිව පෙන්වන්නේ නැත. කාමරය සංඥා දාමයේ අවසන් — බොහෝ විට වැඩිම බලපෑමක් ඇති — අංගයයි. කාමරයේ ශබ්ද හැසිරීම තේරුම් ගැනීමෙන් EQ වලින් සටන් කිරීම වෙනුවට මූලික හේතුවට ප්‍රතිකාර කළ හැකිය.', 'வலுவான எதிரொலிகள் மற்றும் மோட் உச்சங்களுள்ள அறையில் சிறந்த மைக் அல்லது கன்வர்டரும் மிக்சைத் துல்லியமாகக் காட்டாது. அறை என்பது சிக்னல் சங்கிலியிலிருந்து கடைசி, பெரும்பாலும் அதிக தாக்கம் கொண்ட கூறு. அறை நடத்தையைப் புரிந்து EQ-யுடன் போராடுவதற்குப் பதிலாக அடிப்படைக் காரணத்தைச் சரிசெய்யலாம்.')] },
      { key: 'core', heading: L('Core concepts', 'මූලික සංකල්ප', 'அடிப்படைக் கருத்துகள்'),
        paragraphs: [L('Direct sound reaches the listener first. Reflections arriving within ~20–50 ms are early reflections; they can broaden the stereo image or smear transients depending on timing and level. After many reflections overlap, the diffuse reverberant tail decays. RT60 is the time for the sound level to fall by 60 dB after the source stops.',
          'සෘජු ශබ්දය මුලින්ම ශ්‍රාවකයා වෙත ළඟා වේ. ~20–50 ms තුළ එන පරාවර්තන මුල් පරාවර්තන වේ; ඒවා ස්ටීරියෝ පළල වැඩි කරන හෝ ට්‍රාන්සියන්ට් අපැහැදිලි කරන බව කාලය හා මට්ටම මත රඳා පවතී. බොහෝ පරාවර්තන එකිනෙක පෙරළීමෙන් පසු විසිරුණු පුනර්ධ්වනි වැලක් ක්ෂය වේ. RT60 යනු මූලාශ්‍රය නැවතීමෙන් පසු මට්ටම 60 dB අඩු වීමට ගතවන කාලයයි.',
          'நேரடி ஒலி முதலில் கேட்பவரை அடைகிறது. ~20–50 ms குள் வரும் எதிரொலிகள் ஆரம்ப எதிரொலிகள்; அவை ஸ்டீரியோ அகலத்தைத் தரலாம் அல்லது டிரான்சியன்ட்களை மங்கலாக்கலாம். RT60 என்பது ஒலி நிற்கும் பின் நிலை 60 dB குறைய எடுக்கும் நேரம்.')],
        bullets: [
          L('Absorption (foam, fibreglass, curtains) reduces reflected energy, mainly at mid/high frequencies.', 'අවශෝෂණය (ෆෝම්, ෆයිබර්ග්ලාස්, තිර) පරාවර්තිත ශක්තිය අඩු කරයි, ප්‍රධාන වශයෙන් මැද/ඉහළ සංඛ්‍යාතවල.', 'உறிஞ்சுதல் (நுரை, கண்ணாடி இழை, திரை) எதிரொலி ஆற்றலைக் குறைக்கிறது, முதன்மையாக நடு/உயர் அதிர்வெண்களில்.'),
          L('Diffusion (quadratic residue / skyline panels) scatters reflections without deadening the room.', 'විසිරුම (QRD / skyline පැනල්) කාමරය මළ නොකර පරාවර්තන විසිරුවා හරියි.', 'பரவல் (QRD / skyline பேனல்கள்) அறையைச் செயலிழக்காமல் எதிரொலிகளைச் சிதறடிக்கிறது.'),
          L('Bass trapping (thick porous or tuned membrane traps in corners) controls low-frequency modes.', 'බේස් ට්‍රැප් (කොන් වල ඝන සිදුරු සහිත හෝ ටියුන්ඩ් මෙම්බ්‍රේන්) අඩු-සංඛ්‍යාත මෝඩ් පාලනය කරයි.', 'பாஸ் ட்ரேப்ஸ் (மூலைகளில் தடிமனான அல்லது டியூன்ட் பொறிகள்) குறைந்த அதிர்வெண் மோடுகளைக் கட்டுப்படுத்துகின்றன.'),
        ],
      },
      { key: 'technical', heading: L('Technical explanation', 'තාක්ෂණික පැහැදිලි කිරීම', 'தொழில்நுட்ப விளக்கம்'),
        paragraphs: [L('In a rectangular room, axial modes occur between parallel walls at f = (c / 2) · √((p/L)² + (q/W)² + (r/H)²), where p, q, r are integers and at least one is non-zero. Below the Schroeder frequency (typically 100–300 Hz in small rooms), the sound field is dominated by discrete resonances; above it, statistical diffuse-field behaviour applies. That is why small rooms need bass trapping more than extra thin foam.',
          'සෘජුකෝණාස්‍රාකාර කාමරයක අක්ෂීය මෝඩ් සමාන්තර බිත්ති අතර f = (c / 2) · √((p/L)² + (q/W)² + (r/H)²) වලින් සිදු වේ. ෂ්‍රෝඩර් සංඛ්‍යාතයට පහළින් (කුඩා කාමරවල සාමාන්‍යයෙන් 100–300 Hz) ශබ්ද ක්ෂේත්‍රය වෙනම අනුනාදවලින් ආධිපත්‍යය දරයි; ඒ නිසා සිහින් ෆෝම් වලට වඩා බේස් ට්‍රැප් වැදගත් වේ.',
          'செவ்வக அறையில் அச்சு மோடுகள் f = (c / 2) · √((p/L)² + (q/W)² + (r/H)²) எனத் தோன்றுகின்றன. ஷ்ரோடர் அதிர்வெண்ணுக்குக் கீழே (சிறு அறைகளில் 100–300 Hz) தனித்த அனுணாதங்கள் ஆதிக்கம் செலுத்துகின்றன; எனவே மெல்லிய நுரையைவிட பாஸ் ட்ரேப்ஸ் முக்கியம்.')] },
    ],
    formulas: [
      { label: 'Room modal frequencies', expression: 'f = (c / 2) · √((p/L)² + (q/W)² + (r/H)²)', note: 'L, W, H in metres; c ≈ 343 m/s' },
      { label: 'Sabine reverberation time', expression: 'RT60 ≈ 0.161 · V / A', note: 'V = volume (m³), A = total absorption (sabins)' },
      { label: 'Critical distance', expression: 'Dc ≈ 0.057 · √(V / RT60)', note: 'Where direct and reverberant energy are equal' },
    ],
    diagrams: [{ id: 'room', caption: L('Direct sound, early reflections and speaker/listener geometry.', 'සෘජු ශබ්දය, මුල් පරාවර්තන සහ ස්පීකර්/ශ්‍රාවක ස්ථානගත කිරීම.', 'நேரடி ஒலி, ஆரம்ப எதிரொலி மற்றும் ஸ்பீக்கர்/கேட்பவர் அமைப்பு.'), kind: 'room' }],
    studioExample: L('A 4.0 × 3.2 × 2.6 m bedroom studio has its first axial length mode at 343 / (2 × 4.0) ≈ 42.9 Hz and width mode at ≈ 53.6 Hz. Placing the listening position at ~38% of the room length rather than dead centre avoids the strongest null at the midpoint.', '4.0 × 3.2 × 2.6 m නිදන කාමර ස්ටූඩියෝවක පළමු දිග අක්ෂීය මෝඩ් එක 343/(2×4.0) ≈ 42.9 Hz සහ පළල ≈ 53.6 Hz වේ. ශ්‍රාවක ස්ථානය මැදට වඩා කාමර දිගෙන් ~38% ක තැනක තැබීමෙන් මැද ඇති ප්‍රබල null එක වළක්වා ගත හැකිය.', '4.0 × 3.2 × 2.6 m அறையில் முதல் நீள அச்சு மோட் 343/(2×4.0) ≈ 42.9 Hz, அகலம் ≈ 53.6 Hz. கேட்கும் இடத்தை நடுவுக்குப் பதிலாக அறை நீளத்தில் ~38% இல் வைப்பதால் நடுவிலுள்ள வலுவான null தவிர்க்கப்படுகிறது.'),
    audioDemos: [{ id: 'room-noise', title: L('Filtered pink noise · room test', 'රෝස පැහැ ශබ්දය · කාමර පරීක්ෂණය', 'இளஞ்சிவப்பு இரைச்சல் · அறை சோதனை'), description: 'Listen for resonances while moving around', kind: 'noise', durationMs: 2400 }],
    commonMistakes: [L('Covering every wall with thin 2 cm foam, which kills highs while leaving bass modes untouched.', 'සෑම බිත්තියක්ම 2 cm සිහින් ෆෝම් වලින් වැසීම — ඉහළ සංඛ්‍යාත මළ කරන අතර බේස් මෝඩ් ඉතිරි වේ.', 'அனைத்துச் சுவர்களையும் 2 cm நுரையால் மூடுவது — உயர் ஒலிகளைக் கொல்லும், பாஸ் மோடுகள் அப்படியே இருக்கும்.')],
    experiment: L('Play the pink-noise demo in the Audio Lab and slowly move your head along the room. Note where low-mid peaks build up; those are modal pressure maxima.', 'Audio Lab හි රෝස ශබ්දය වාදනය කර හිස කාමරය දිගේ සෙමින් ගෙන යන්න. අඩු-මැද සංඛ්‍යාත උපරිම වන ස්ථාන සටහන් කරන්න; ඒවා මෝඩ් පීඩන උපරිම වේ.', 'Audio Lab இல் இளஞ்சிவப்பு இரைச்சலை இயக்கி தலையை அறையில் மெதுவாக நகர்த்தவும். குறைந்த-நடு அதிர்வெண் உச்சமடையும் இடங்களைக் குறித்துக்கொள்ளவும்; அவை மோட் அழுத்த உச்சங்கள்.'),
    summary: [L('Room acoustics shape what you hear before the mix reaches your ears.', 'කාමර ධ්වනි විද්‍යාව මික්ස් කන් එකට ළඟා වීමට පෙර එය හැඩ කරයි.', 'அறை ஒலியியல் மிக்ச் செவிக்குச் செல்வதற்கு முன் அதை வடிவமைக்கிறது.'), L('Treat bass modes first, then early reflections, then diffuse the rest.', 'මුලින් බේස් මෝඩ්, පසුව මුල් පරාවර්තන, අවසානයේ ඉතිරිය විසිරුවා හරින්න.', 'முதல் பாஸ் மோடுகள், பின் ஆரம்ப எதிரொலிகள், இறுதியாக மீதத்தைச் சிதறடிக்கவும்.')],
    exercises: [L('Compute the first three axial modes of a room measuring 5 × 4 × 2.8 m.', '5 × 4 × 2.8 m කාමරයක පළමු අක්ෂීය මෝඩ් තුන ගණනය කරන්න.', '5 × 4 × 2.8 m அறையின் முதல் மூன்று அச்சு மோடுகளைக் கணக்கிடுங்கள்.'), L('Explain why corner bass traps are more effective than wall-centre panels at low frequencies.', 'අඩු සංඛ්‍යාතවලදී කොන් බේස් ට්‍රැප් බිත්ති මැද පැනල් වලට වඩා ඵලදායී ඇයිද පැහැදිලි කරන්න.', 'குறைந்த அதிர்வெண்களில் மூலை பாஸ் ட்ரேப்ஸ் சுவர் நடுப்பகுதிப் பேனல்களைவிட சிறப்பாகச் செயல்படுவதற்கான காரணத்தை விளக்கவும்.')],
    quiz: [
      { id: 'q1', prompt: L('What does RT60 measure?', 'RT60 මනින්නේ කුමක්ද?', 'RT60 என்பது எதை அளக்கிறது?'),
        options: [L('Sample rate in kHz', 'kHz වල sample rate', 'kHz இல் மாதிரி விகிதம்'), L('Time for level to decay by 60 dB', 'මට්ටම 60 dB අඩු වීමට ගතවන කාලය', 'நிலை 60 dB குறைய எடுக்கும் நேரம்'), L('60 Hz room mode', '60 Hz කාමර මෝඩ්', '60 Hz அறை மோட்'), L('Latency of 60 ms', '60 ms ප්‍රමාදය', '60 ms தாமதம்')], correct: 1, explanation: L('Reverberation time RT60 is the 60 dB decay time.', 'RT60 යනු 60 dB ක්ෂය වීමේ කාලයයි.', 'RT60 = 60 dB சிதைவு நேரம்.') },
      { id: 'q2', prompt: L('Which treatment is best for low-frequency room modes in a small studio?', 'කුඩා ස්ටූඩියෝවක අඩු-සංඛ්‍යාත මෝඩ් සඳහා හොඳම ප්‍රතිකාරය කුමක්ද?', 'சிறு ஸ்டூடியோவில் குறைந்த அதிர்வெண் மோடுகளுக்குச் சிறந்த சிகிச்சை எது?'),
        options: [L('Thin 2 cm acoustic foam', '2 cm සිහින් ෆෝම්', '2 cm மெல்லிய நுரை'), L('Bass traps in corners', 'කොන් වල බේස් ට්‍රැප්', 'மூலைகளில் பாஸ் ட்ரேப்ஸ்'), L('More monitor volume', 'මොනිටර් ඝෝෂාව වැඩි කිරීම', 'மானிட்டர் ஒலியளவை அதிகரித்தல்'), L('Higher sample rate', 'වැඩි sample rate', 'அதிக மாதிரி விகிதம்')], correct: 1, explanation: L('Long bass wavelengths require thick porous or tuned traps placed at pressure maxima (corners).', 'දිගු බේස් තරංග සඳහා පීඩන උපරිම (කොන්) වල ඝන හෝ ටියුන්ඩ් ට්‍රැප් අවශ්‍ය වේ.', 'நீண்ட பாஸ் அலைகளுக்கு அழுத்த உச்சங்களில் (மூலைகளில்) தடிமனான/டியூன்ட் ட்ரேப்ஸ் தேவை.') },
    ],
    references: ['Everest, F. A. — The Master Handbook of Acoustics', 'Beranek, L. L. — Acoustics'],
    glossary: [{ term: 'Decibel', si: 'ඩෙසිබල් (dB)', ta: 'டெசிபெல் (dB)', definition: 'Logarithmic level unit.' }, { term: 'Phase', si: 'අවධිය (Phase)', ta: 'கட்டம் (Phase)', definition: 'Position within a cycle, in degrees or radians.' }],
  },
];

export default PART1;
