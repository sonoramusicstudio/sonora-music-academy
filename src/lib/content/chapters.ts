import type { Chapter } from '../types';

/**
 * Original SONORA textbook chapters (CC BY 4.0).
 * Every chapter follows the 15-part standard. Sinhala/Tamil glossaries preserve
 * English technical terminology alongside localized explanations.
 */

export const CHAPTERS: Chapter[] = [
  {
    slug: 'pitch-frequency-octaves',
    moduleLevel: 1,
    chapterNumber: 1,
    title: {
      en: 'Pitch, Frequency and the Octave',
      si: 'ස්වරූපය (Pitch), සංඛ්‍යාතය (Frequency) සහ ඔක්ටේවය (Octave)',
      ta: 'சுருதி (Pitch), அதிர்வெண் (Frequency) மற்றும் ஆக்டேவ் (Octave)',
    },
    readingMinutes: 18,
    glossary: {
      'Pitch': { si: 'ස්වරූපය — ශබ්දය ඉහළට හෝ පහළට ඇසීමේ ගුණාංගය', ta: 'சுருதி — ஒலி உயர்ந்ததாகவோ தாழ்ந்ததாகவோ கேட்பதன் பண்பு' },
      'Frequency': { si: 'සංඛ්‍යාතය — තත්පරයකට සිදුවන චක්‍ර ගණන (Hz)', ta: 'அதிர்வெண் — ஒரு வினாடியில் நிகழும் சுழற்சிகளின் எண்ணிக்கை (Hz)' },
      'Octave': { si: 'ඔක්ටේවය — සංඛ්‍යාතය දෙගුණ වූ විට ඇසෙන එකම ස්වර පන්තිය', ta: 'ஆக்டேவ் — அதிர்வெண் இரட்டிப்படும்போது கேட்கும் ஒரே சுருதி வகுப்பு' },
      'Fundamental': { si: 'මූලික සංඛ්‍යාතය — තරංගයේ අඩුම සංඛ්‍යාත අංගය', ta: 'அடிப்படை அதிர்வெண் — அலையின் மிகக் குறைந்த அதிர்வெண் கூறு' },
      'MIDI note number': { si: 'MIDI සටහන් අංකය — 0–127 අතර ස්වර ස්ථාන දැක්වීමේ අංකය', ta: 'MIDI குறிப்பு எண் — 0–127 வரையிலான சுருதி நிலை எண்' },
    },
    objectives: [
      'Explain pitch as the perceptual correlate of fundamental frequency.',
      'Calculate the frequency of any note using the A4 = 440 Hz reference.',
      'Describe why doubling frequency produces the perception of an octave.',
      'Convert between note names, MIDI numbers and frequencies.',
    ],
    introduction:
      'Every musical decision — from tuning a guitar to aligning a vocal in a mix — begins with pitch. Pitch is not the same thing as frequency, but it is anchored to it. This chapter builds the mathematical bridge between what a musician hears and what an audio engineer measures.',
    sections: [
      {
        id: 'pitch-vs-frequency',
        heading: '1. Pitch versus Frequency',
        paragraphs: [
          'Frequency is a physical quantity: the number of complete pressure oscillations per second at a point in the air, measured in hertz (Hz). Pitch is a psychological percept: the highness or lowness of a sound as experienced by a listener.',
          'For a pure sine wave, pitch tracks frequency closely. For complex musical tones such as a piano string or a human voice, the ear generally identifies pitch with the fundamental (f₀), even when upper harmonics are stronger in amplitude. This is called the missing fundamental phenomenon: you can still hear the pitch of 100 Hz even if the 100 Hz component is removed and only 200, 300 and 400 Hz remain.',
          'Human hearing spans roughly 20 Hz to 20,000 Hz, but musical pitch perception is most precise between about 100 Hz and 4 kHz. Below 30 Hz we tend to feel vibration rather than discrete notes; above 10 kHz, pitch discrimination declines sharply.',
        ],
        diagram: { caption: 'Sine wave: one cycle per 1/f seconds. Doubling f halves the period.', type: 'wave' },
      },
      {
        id: 'equal-temperament',
        heading: '2. Twelve-Tone Equal Temperament',
        paragraphs: [
          'Modern Western instruments divide the octave into 12 equal semitones. "Equal" means the ratio between adjacent semitones is constant, not the difference in hertz. Because an octave is a 2:1 frequency ratio, each semitone multiplies frequency by the twelfth root of two (≈ 1.059463).',
          'After 12 such steps the frequency has doubled exactly: (2^(1/12))¹² = 2. This system lets a keyboard play in every key with the same relative tuning, at the cost of pure integer ratios. A perfectly tuned major third is 5:4 = 1.2500, while the equal-tempered major third is 2^(4/12) ≈ 1.2599 — about 13.7 cents sharp.',
          'A cent is 1/100 of a semitone. Engineers encounter cents when comparing analog oscillators, tuning drift and chorus effects.',
        ],
        diagram: { caption: 'Keyboard octave: 12 semitone steps from C4 to C5, each × 2^(1/12).', type: 'keyboard' },
      },
      {
        id: 'octave-equivalence',
        heading: '3. Octave Equivalence and MIDI',
        paragraphs: [
          'Doubling a frequency produces a tone perceived as the "same note" in a higher register. A4 = 440 Hz, A5 = 880 Hz and A3 = 220 Hz all belong to pitch class A. This is octave equivalence, and it is why note names repeat across registers.',
          'Scientific pitch notation assigns C4 to middle C. The MIDI standard numbers notes from 0 (C−1) to 127 (G9), with A4 = MIDI 69 = 440 Hz. MIDI note numbers are logarithms of frequency in base 2, which is why transposing a melody by 12 semitones simply adds 12 to every number.',
          'In the studio, octave confusion is a frequent source of mud: a bass guitar low E (E1 ≈ 41.2 Hz) and a synth bass playing E2 (82.4 Hz) occupy different octave bands and will compete for different parts of the spectrum.',
        ],
      },
    ],
    formulas: [
      { label: 'Frequency from MIDI note', expression: 'f = 440 × 2^((n − 69) / 12)', note: 'n = MIDI note number (A4 = 69)' },
      { label: 'MIDI note from frequency', expression: 'n = 69 + 12 × log₂(f / 440)' },
      { label: 'Equal-tempered semitone ratio', expression: 'r = 2^(1/12) ≈ 1.059463' },
      { label: 'Cents between two frequencies', expression: 'cents = 1200 × log₂(f₂ / f₁)' },
    ],
    studioExamples: [
      'Tuning a DAW pitch shifter by +1200 cents is exactly one octave: 220 Hz becomes 440 Hz.',
      'When layering a sub-bass at C1 (32.70 Hz) with a synth at C2 (65.41 Hz), the two are an octave apart; phase alignment at the fundamental matters because the upper note contains 65.41 Hz while the sub does not.',
      'A vocalist singing A4 at 440 Hz over a guitar chord containing A3 (220 Hz) reinforces the second harmonic of the guitar note — a natural unison-like reinforcement that often sounds fuller than doubling at the same octave.',
    ],
    audioDemonstrations: [
      { title: 'A3 → A4 → A5 octave ladder', description: 'Listen to 220 Hz, 440 Hz and 880 Hz; notice that the pitch class stays "A" while register rises.', frequencyHz: 440, waveform: 'sine' },
      { title: 'Missing fundamental', description: 'Compare a 200 Hz sine with harmonics at 400/600/800 Hz — the ear still reports 200 Hz as pitch.', frequencyHz: 200, waveform: 'triangle' },
    ],
    commonMistakes: [
      'Assuming equal semitones are equal hertz differences. From C4 to C#4 is about 15.5 Hz; from C5 to C#5 it is about 31.1 Hz.',
      'Confusing loudness with pitch. A quiet 440 Hz tone still has the pitch A4; amplitude does not set pitch.',
      'Labelling middle C as C5 (it is C4 = MIDI 60 in scientific pitch notation).',
    ],
    practicalExperiments: [
      'In the Music Theory Studio, press C4 and C5 together on the piano, then C4 and D5. Hear how the octave blends and the ninth creates tension.',
      'Use the Audio Lab signal generator at 440 Hz, then change to 442 Hz. Two beats per second appear when mixed with the first tone — the basis of tuning by beats.',
      'Calculate the frequency of E4 (MIDI 64) by hand, then verify it with the studio tuner: 440 × 2^((64−69)/12) ≈ 329.63 Hz.',
    ],
    summary:
      'Pitch is the ear’s percept of frequency. An octave corresponds to a 2:1 frequency ratio and 12 equal semitones in equal temperament, each with ratio 2^(1/12). The formula f = 440 × 2^((n−69)/12) connects MIDI note numbers to real frequencies and underpins tuning, transposition and spectral analysis throughout this academy.',
    exercises: [
      'Compute the frequencies of C4 (MIDI 60), G4 (67) and C5 (72). What is the ratio between C4 and C5?',
      'How many cents sharp is an equal-tempered major third (4 semitones) compared with a pure 5:4 third?',
      'A synth oscillator reads 110 Hz. Which note and MIDI number is this?',
      'If a sample is played one octave higher without time-stretching, what happens to its duration?',
    ],
    quiz: [
      { id: 'q1', prompt: 'What frequency ratio defines one octave?', options: ['1:1', '2:1', '3:2', '12:1'], correctIndex: 1, explanation: 'Doubling frequency (2:1) produces octave equivalence.' },
      { id: 'q2', prompt: 'Which MIDI note number corresponds to A4 = 440 Hz?', options: ['60', '64', '69', '72'], correctIndex: 2, explanation: 'A4 is MIDI 69, the reference point for the standard tuning formula.' },
      { id: 'q3', prompt: 'Approximately what is the frequency of one equal-tempered semitone above 440 Hz?', options: ['446.2 Hz', '453.3 Hz', '466.2 Hz', '880 Hz'], correctIndex: 2, explanation: '440 × 2^(1/12) ≈ 466.16 Hz, which is A#4/Bb4.' },
      { id: 'q4', prompt: 'What is the pitch of a sound whose fundamental is removed but whose 2nd, 3rd and 4th harmonics remain at 400, 600 and 800 Hz?', options: ['200 Hz (missing fundamental)', '400 Hz', '800 Hz', 'No pitch'], correctIndex: 0, explanation: 'The spacing of harmonics (100 Hz common divisor) lets the auditory system infer 200 Hz.' },
    ],
    references: ['ANSI/ASA S3.1-1999 (R2013), American National Standard for Musical Pitch.', 'Fletcher, H. & Munson, W. A. (1933). Loudness, its definition, measurement and calculation. JASA.', 'Moore, B. C. J. (2013). An Introduction to the Psychology of Hearing (6th ed.). Brill.'],
  },
  {
    slug: 'notation-rhythm-basics',
    moduleLevel: 1,
    chapterNumber: 2,
    title: { en: 'Musical Notation, Clefs and Basic Rhythm', si: 'සංගීත ලිපිය, Clef සහ මූලික රිද්මය', ta: 'இசை எழுத்து, Clef மற்றும் அடிப்படை தாளம்' },
    readingMinutes: 16,
    glossary: {
      'Staff': { si: 'රේඛා පහේ පද්ධතිය (Staff)', ta: 'ஐந்து கோடுகள் கொண்ட இசைத்தாள் (Staff)' },
      'Clefs': { si: 'ස්වර පිහිටුම් සලකුණු (Treble/Bass Clef)', ta: 'சுருதி நிலைக் குறியீடுகள் (Treble/Bass Clef)' },
      'Time signature': { si: 'කාල සලකුණ (Time signature)', ta: 'காலக் குறியீடு (Time signature)' },
      'Tempo / BPM': { si: 'වේගය / මිනිත්තුවකට ස්පන්දන (BPM)', ta: 'வேகம் / நிமிடத்திற்கு துடிப்பு (BPM)' },
      'Syncopation': { si: 'ස්පන්දනය මඟහැර යාම (Syncopation)', ta: 'தாளத்தின் எதிர்பார்ப்பை மீறுதல் (Syncopation)' },
    },
    objectives: [
      'Read pitch on treble and bass staves using ledger lines.',
      'Interpret note values, rests, dots and ties.',
      'Calculate note duration in seconds from BPM and time signature.',
      'Identify strong and weak beats in simple and compound meters.',
    ],
    introduction: 'Notation is the score’s interface between imagination and performance. In a DAW, MIDI clips and piano-roll grids are direct descendants of the five-line staff. Understanding notation makes quantization, tempo maps and groove editing predictable rather than mysterious.',
    sections: [
      {
        id: 'staff-clefs',
        heading: '1. The Staff and Clefs',
        paragraphs: [
          'A staff has five lines and four spaces. A clef fixes which pitch class sits on a particular line. The treble (G) clef places G4 on the second line from the bottom; the bass (F) clef places F3 on the second line from the top. Middle C (C4) sits on a ledger line one line below the treble staff and one line above the bass staff.',
          'Ledger lines extend the staff in intervals of a third. Reading them fluently is a matter of pattern recognition: on the treble staff, the lines from bottom to top are E4–G4–B4–D5–F5 and the spaces are F4–A4–C5–E5.',
          'Percussion notation uses a neutral clef with each line and space assigned to a drum voice. Always check the drum map before editing MIDI.',
        ],
        diagram: { caption: 'Treble staff note sequence: E4 G4 B4 D5 F5 (lines), F4 A4 C5 E5 (spaces).', type: 'keyboard' },
      },
      {
        id: 'note-values',
        heading: '2. Note Values, Dots and Ties',
        paragraphs: [
          'Note durations form a binary subdivision of the whole note: whole = 2 half = 4 quarter = 8 eighth = 16 sixteenth notes. A dot adds half the value of the note (a dotted quarter = 1.5 quarters = 3 eighths). A tie joins two notes of the same pitch into one continuous duration, while a slur indicates phrasing across different pitches.',
          'In a DAW, quantization snaps MIDI note onsets to a grid defined by these subdivisions. Quantizing to 1/8 gives a straight feel; 1/16 with 60–70% strength preserves some human timing while tightening the pocket.',
        ],
      },
      {
        id: 'meter-tempo',
        heading: '3. Meter, Time Signature and Tempo',
        paragraphs: [
          'The time signature has two numbers. The top states how many beats fill a bar; the bottom states which note value equals one beat. In 4/4 there are four quarter-note beats per bar. In 6/8 there are six eighth-note pulses grouped as two compound beats of three eighths each.',
          'Simple meters (2/4, 3/4, 4/4) divide each beat into two; compound meters (6/8, 9/8, 12/8) divide each beat into three. Tempo is measured in beats per minute (BPM); at 120 BPM a quarter note lasts 0.5 seconds.',
          'Syncopation shifts accents onto off-beats or weak subdivisions. Funk, reggae and hip-hop rely heavily on placing snare or chord hits on the "&" of beat 2 or the sixteenth before beat 3.',
        ],
      },
    ],
    formulas: [
      { label: 'Quarter-note duration', expression: 't_quarter = 60 / BPM  (seconds)' },
      { label: 'Bar duration (simple meter)', expression: 't_bar = (60 / BPM) × top_number' },
      { label: 'Eighth note at 4/4', expression: 't_eighth = 30 / BPM  (seconds)' },
    ],
    studioExamples: [
      'A metronome at 96 BPM gives 0.625 s per quarter note. A one-bar 4/4 loop lasts 2.5 s — useful for setting synced delay times.',
      'When a drummer plays 16th-note hi-hats at 90 BPM, each hit is 0.1667 s apart. A gate release shorter than this will chop the hats unnaturally.',
      'Converting a 3/4 passage to 6/8 keeps the same total duration per bar if the quarter pulse becomes a dotted quarter, but changes the felt accent structure.',
    ],
    audioDemonstrations: [
      { title: 'Quarter pulse at 120 BPM', description: 'Four equally spaced metronome clicks = 2 seconds per bar.' },
      { title: 'Off-beat accent (syncopation)', description: 'Accents on the "&" of beats 2 and 4 against a steady quarter pulse.' },
    ],
    commonMistakes: [
      'Reading the bottom number of a time signature as the number of beats instead of the beat unit.',
      'Quantizing everything to 1/16 and destroying the swing that gives a groove its feel.',
      'Confusing a tie (same pitch, summed duration) with a slur (different pitches, phrasing).',
    ],
    practicalExperiments: [
      'Set the Theory Studio metronome to 80, 100 and 140 BPM and clap on beats 2 and 4.',
      'Program an 8-step pattern with accents on steps 2, 5 and 7 to hear a basic syncopated groove.',
      'Export a short note sequence as MIDI and open it in any DAW piano roll.',
    ],
    summary: 'Staff notation encodes pitch and time. Clefs anchor pitch to lines, note values and dots encode relative duration, and the time signature plus BPM convert symbols into exact seconds. These fundamentals make DAW grid editing, quantization and delay syncing logical and repeatable.',
    exercises: [
      'At 100 BPM, how long is a dotted quarter note in milliseconds?',
      'How many eighth notes fit in one bar of 6/8? How many quarter-note beats does that bar equal?',
      'Name the five lines of the treble staff from bottom to top.',
    ],
    quiz: [
      { id: 'q1', prompt: 'At 120 BPM, how long is one quarter note?', options: ['0.25 s', '0.5 s', '1.0 s', '2.0 s'], correctIndex: 1, explanation: '60 / 120 = 0.5 seconds per quarter note.' },
      { id: 'q2', prompt: 'In 6/8 time, what does the bottom number 8 indicate?', options: ['Quarter note', 'Half note', 'Eighth note', 'Sixteenth note'], correctIndex: 2, explanation: 'The bottom 8 means an eighth note is the metrical unit.' },
      { id: 'q3', prompt: 'Which note value equals three eighth notes?', options: ['Dotted quarter', 'Dotted half', 'Triplet quarter', 'Half note'], correctIndex: 0, explanation: 'A quarter = 2 eighths; adding a dot adds 1 eighth, giving 3 eighths.' },
    ],
    references: ['Gardner, J. (2013). Music Notation: A Manual of Modern Practice (2nd ed.). Hal Leonard.', 'Taber, G. (2014). Music Theory for Computer Musicians. Cengage.'],
  },
  {
    slug: 'scales-modes-harmony',
    moduleLevel: 2,
    chapterNumber: 1,
    title: { en: 'Scales, Modes and Diatonic Harmony', si: 'Scales, Modes සහ Diatonic සුසංයෝගය', ta: 'Scales, Modes மற்றும் Diatonic நாதம்' },
    readingMinutes: 22,
    glossary: {
      'Scale': { si: 'පිළිවෙළට සකස් කළ ස්වර මාලාව', ta: 'ஒழுங்காக அமைக்கப்பட்ட சுருதி வரிசை' },
      'Mode': { si: 'එකම සටහන් කට්ටලයේ වෙනස් ආරම්භක ස්වරයක්', ta: 'ஒரே குறிப்புத் தொகுப்பின் வேறு தொடக்க சுருதி' },
      'Triad': { si: 'තුන් ස්වරයක සුසංයෝගය (Root, 3rd, 5th)', ta: 'மூன்று சுருதிகள் கொண்ட நாதம் (Root, 3rd, 5th)' },
      'Diatonic': { si: 'දී ඇති Scale එකට අයත් සටහන් පමණක් භාවිත කිරීම', ta: 'கொடுக்கப்பட்ட Scale-க்குள் உள்ள குறிப்புகளை மட்டும் பயன்படுத்துதல்' },
      'Voice leading': { si: 'ස්වර කොටස් අතර සුමට චලනය', ta: 'குரல் பகுதிகளுக்கிடையேயான மென்மையான இயக்கம்' },
    },
    objectives: [
      'Construct major and three forms of minor scales using whole/half-step patterns.',
      'Derive the seven church modes from the major scale.',
      'Build diatonic triads and identify their quality and Roman-numeral function.',
      'Apply basic voice-leading rules to avoid parallel perfect fifths and octaves.',
    ],
    introduction: 'A scale is a map of the pitch resources available to a piece of music; harmony is what happens when those notes sound together. Whether you write a film cue, design a synth arpeggiator or analyze a jazz standard, scale-degree thinking turns guesswork into a repeatable craft.',
    sections: [
      {
        id: 'scale-intervals',
        heading: '1. Interval Formulas for Scales',
        paragraphs: [
          'The major scale follows the interval pattern W–W–H–W–W–W–H, i.e. semitone offsets 0, 2, 4, 5, 7, 9, 11. Every other common scale can be understood as an alteration of this template.',
          'Natural minor is 0, 2, 3, 5, 7, 8, 10. Harmonic minor raises the 7th degree by one semitone (0, 2, 3, 5, 7, 8, 11) to create a leading tone that resolves strongly to the tonic; this produces the characteristic augmented second between the 6th and 7th degrees. Melodic minor raises the 6th and 7th while ascending and typically reverts to natural minor when descending.',
          'Pentatonic scales omit degrees 4 and 7, which is why almost any combination of pentatonic notes sounds consonant — a favourite for improvisation, hooks and beginner composition.',
        ],
        diagram: { caption: 'Major scale semitone steps: 2-2-1-2-2-2-1 across one octave.', type: 'keyboard' },
      },
      {
        id: 'modes',
        heading: '2. The Seven Modes',
        paragraphs: [
          'Starting the C major scale on each of its seven degrees produces Ionian (C), Dorian (D), Phrygian (E), Lydian (F), Mixolydian (G), Aeolian (A) and Locrian (B). Because they share the same pitch collection, their identities come from where the tonic sits relative to the half steps.',
          'Dorian is a minor mode with a major 6th — brightness with a minor third — common in funk and jazz. Lydian has a raised 4th (#4) and sounds floating and cinematic. Mixolydian has a lowered 7th (b7), giving a dominant, bluesy character. Locrian’s diminished fifth makes its tonic unstable.',
        ],
      },
      {
        id: 'diatonic-chords',
        heading: '3. Diatonic Triads and Harmonic Function',
        paragraphs: [
          'Stack every other note of a major scale to build seven triads. In C major these are: C (I), Dm (ii), Em (iii), F (IV), G (V), Am (vi) and Bdim (vii°). Uppercase Roman numerals denote major, lowercase denote minor, and the degree symbol denotes diminished.',
          'Functional harmony groups these into tonic (I, vi, iii — stability), dominant (V, vii° — tension pointing home) and predominant (IV, ii — preparing the dominant). The progression ii–V–I (Dm7–G7–Cmaj7) is the backbone of jazz because it moves through the three functions with smooth voice leading.',
          'In minor keys, the V chord is usually made major by raising the 7th scale degree (G major in A minor), creating the leading tone B natural that resolves up a semitone to A.',
        ],
      },
    ],
    formulas: [
      { label: 'Major scale offsets', expression: '[0, 2, 4, 5, 7, 9, 11]' },
      { label: 'Triad construction', expression: 'Root + third (3 or 4 st) + fifth (7 st)' },
      { label: 'Diatonic triad qualities in major', expression: 'I – ii – iii – IV – V – vi – vii°' },
    ],
    studioExamples: [
      'A film composer scoring a hopeful scene chooses Lydian (#4) over Ionian to give a melody an open quality without changing the underlying chord collection.',
      'In a pop mix, the I–V–vi–IV loop (C–G–Am–F) works because the bass moves in fifths and fourths, giving each chord a clear root even when guitars are distorted.',
      'When a vocalist doubles a major third 4 semitones above the root, checking the tuning in cents matters: an equal-tempered third beats slightly against a pure 5:4 third.',
    ],
    audioDemonstrations: [
      { title: 'C major vs A natural minor', description: 'Same notes, different tonic — hear how the centre of gravity shifts.' },
      { title: 'Dorian vs Aeolian', description: 'Compare the bright major 6th of D Dorian with the minor 6th of D Aeolian.' },
    ],
    commonMistakes: [
      'Treating modes as scales to memorize rather than tonic-centred pitch collections.',
      'Writing parallel octaves or fifths between outer voices while trying to sound "fuller".',
      'Using the natural minor v chord when a strong cadence needs the raised-7th major V.',
    ],
    practicalExperiments: [
      'In the Chord Explorer, build Cmaj7, Dm7, G7 and Am7 and listen to how shared tones create smooth voice leading.',
      'Play the C major scale starting on D on the piano, then resolve to D minor vs D Dorian to hear the 6th-degree difference.',
      'Take a 4-chord progression you like and label each chord with its Roman numeral and function.',
    ],
    summary: 'Scales provide pitch sets; modes reinterpret the same set around a new tonic; diatonic triads assign harmonic roles. Mastering the W-W-H-W-W-W-H template, the seven Roman-numeral functions and basic voice leading gives you a reliable framework for analysis, composition and arrangement.',
    exercises: [
      'Write the notes of D harmonic minor and mark the augmented second.',
      'List the seven diatonic triads of G major with their qualities.',
      'What is the difference between G Mixolydian and G Ionian? Name the altered degree.',
    ],
    quiz: [
      { id: 'q1', prompt: 'Which mode has a raised 4th (#4) compared with the major scale?', options: ['Dorian', 'Phrygian', 'Lydian', 'Mixolydian'], correctIndex: 2, explanation: 'Lydian = 1 2 3 #4 5 6 7.' },
      { id: 'q2', prompt: 'In C major, what quality is the triad B–D–F?', options: ['Major', 'Minor', 'Diminished', 'Augmented'], correctIndex: 2, explanation: 'Two minor thirds stacked give a diminished triad (vii°).' },
      { id: 'q3', prompt: 'Why is the 7th degree raised in harmonic minor?', options: ['To create a leading tone resolving to the tonic', 'To make the scale pentatonic', 'To remove the augmented second', 'To lower the 5th'], correctIndex: 0, explanation: 'Raising the 7th creates a semitone leading tone and a major V chord.' },
    ],
    references: ['Kostka, P. & Payne, D. (2018). Tonal Harmony (8th ed.). McGraw-Hill.', 'Schoenberg, A. (1969). Theory of Harmony.'],
  },
  {
    slug: 'sound-waves-decibels',
    moduleLevel: 4,
    chapterNumber: 1,
    title: { en: 'Sound Waves, Amplitude and the Decibel Scale', si: 'ශබ්ද තරංග, විස්තාරය සහ ඩෙසිබල් පරිමාණය', ta: 'ஒலி அலைகள், வீச்சு மற்றும் டெசிபெல் அளவுகோல்' },
    readingMinutes: 20,
    glossary: {
      'Amplitude': { si: 'විස්තාරය — තරංගයේ උපරිම විස්ථාපනය', ta: 'வீச்சு — அலையின் அதிகபட்ச இடப்பெயர்வு' },
      'Wavelength': { si: 'තරංග දිග (λ) — එක් චක්‍රයක් ගමන් කරන දුර', ta: 'அலைநீளம் (λ) — ஒரு சுழற்சி கடக்கும் தூரம்' },
      'Phase': { si: 'අවධිය (Phase) — චක්‍රයක් තුළ සාපේක්ෂ ස්ථානය', ta: 'நிலை (Phase) — ஒரு சுழற்சியிலான ஒப்பீட்டு நிலை' },
      'Harmonics': { si: 'අනුනාද (Harmonics) — මූලික සංඛ්‍යාතයේ පූර්ණ ගුණිත සංඛ්‍යාත', ta: 'ஒலிமடங்கள் (Harmonics) — அடிப்படை அதிர்வெண்ணின் முழு மடங்குகள்' },
      'Decibel (dB)': { si: 'ඩෙසිබල් — අනුපාතයක ල඘ුගණිතමය ප්‍රකාශනය', ta: 'டெசிபெல் — விகிதத்தின் மடக்கை வெளிப்பாடு' },
    },
    objectives: [
      'Relate frequency, wavelength and the speed of sound.',
      'Explain constructive and destructive interference and comb filtering.',
      'Convert between linear amplitude, RMS and decibels.',
      'Predict the level change when combining coherent and incoherent signals.',
    ],
    introduction: 'Sound is a pressure wave travelling through a medium. Microphones convert pressure variation into voltage; converters turn that voltage into numbers. Between those endpoints, every level decision you make is governed by logarithmic arithmetic.',
    sections: [
      {
        id: 'wave-anatomy',
        heading: '1. Frequency, Wavelength and Speed',
        paragraphs: [
          'A periodic wave repeats every period T = 1/f seconds. In air at 20 °C, sound travels at approximately c = 343 m/s, so wavelength λ = c / f. At 343 Hz the wavelength is 1 metre; at 34.3 Hz it is 10 metres; at 3.43 kHz it is 10 centimetres.',
          'Wavelength matters in the studio: a 1 kHz tone has a wavelength of ~34 cm, so moving a microphone by 17 cm (half a wavelength) can flip its phase relative to another mic and cause cancellation. Low frequencies have long wavelengths and are much harder to treat with thin absorption panels.',
          'Phase is measured in degrees around a 360° cycle. Two identical sine waves 180° out of phase sum to silence; in phase they double in amplitude (+6.02 dB).',
        ],
        diagram: { caption: 'Two sine waves at 0° and 180° phase difference: constructive vs destructive summation.', type: 'wave' },
      },
      {
        id: 'harmonics-timbre',
        heading: '2. Harmonics and Timbre',
        paragraphs: [
          'A pure sine wave has only its fundamental frequency and sounds hollow. Musical instruments produce a harmonic series at integer multiples f₀, 2f₀, 3f₀, 4f₀… The relative amplitudes of these partials — plus attack transients and noise — create timbre.',
          'Equalization works largely by reshaping harmonic balance. Boosting 2–4 kHz adds presence and intelligibility to a vocal; boosting 60–120 Hz adds weight but can mask other low-end instruments.',
        ],
        diagram: { caption: 'Harmonic spectrum of a sawtooth-like tone: amplitude falls as 1/n.', type: 'spectrum' },
      },
      {
        id: 'decibels',
        heading: '3. Amplitude, Power and Decibels',
        paragraphs: [
          'The decibel expresses a ratio on a logarithmic scale. For amplitude-like quantities, dB = 20 log₁₀(A₂/A₁). For power, dB = 10 log₁₀(P₂/P₁). Doubling amplitude gives +6.02 dB; doubling power gives +3.01 dB.',
          'In digital audio, 0 dBFS is the largest magnitude a fixed-point converter can represent. A sine wave peaking at 0 dBFS has an RMS level of −3.01 dBFS because RMS = peak / √2.',
          'RMS correlates better with perceived loudness than peak level. Two uncorrelated sources of equal level (for example, two different instruments at −18 dBFS RMS) sum to about +3 dB, not +6 dB.',
        ],
      },
    ],
    formulas: [
      { label: 'Wavelength', expression: 'λ = c / f', note: 'c ≈ 343 m/s in air at 20 °C' },
      { label: 'Amplitude ratio in decibels', expression: 'L_dB = 20 × log₁₀(A₂ / A₁)' },
      { label: 'Power ratio in decibels', expression: 'L_dB = 10 × log₁₀(P₂ / P₁)' },
      { label: 'RMS of a sine wave', expression: 'RMS = Peak / √2 ≈ 0.707 × Peak' },
      { label: 'Combining N equal incoherent signals', expression: 'ΔL = 10 × log₁₀(N)  dB' },
    ],
    studioExamples: [
      'Two microphones placed 1.5 m and 1.67 m from the same drum differ by ~17 cm at 1 kHz, producing comb filtering when summed — the 3:1 distance rule avoids this.',
      'A vocal recorded with peaks at −6 dBFS typically sits around −18 to −22 dBFS RMS; compression reduces its dynamic range so it can be raised louder without clipping.',
      'Doubling a guitar track at identical level and timing adds +6 dB in mono; phase and correlation determine whether that summation is constructive.',
    ],
    audioDemonstrations: [
      { title: '440 Hz sine vs triangle', description: 'Same fundamental, different harmonic content — hear the change in timbre.', frequencyHz: 440, waveform: 'triangle' },
      { title: 'Comb filter demonstration', description: 'A delayed copy summed with the original cancels at frequencies where delay = half wavelength.' },
    ],
    commonMistakes: [
      'Assuming −6 dB means "half as loud" — loudness perception is not linear with amplitude.',
      'Adding dB values directly as if they were linear quantities.',
      'Ignoring phase when stacking multiple microphones on one source.',
    ],
    practicalExperiments: [
      'In the Audio Lab Analyzer, feed a 1 kHz sine and observe peak ≈ 0 dBFS and RMS ≈ −3 dBFS.',
      'Use the EQ Lab with a narrow peaking boost (+12 dB, Q = 8) at 1 kHz and sweep it across a harmonic-rich tone.',
      'Generate 440 Hz and 442 Hz together: the 2 Hz beats are direct evidence of interference.',
    ],
    summary: 'Sound waves are characterized by frequency, wavelength, amplitude and phase. Harmonic content defines timbre; decibels compress huge amplitude ratios into manageable numbers. Mastering λ = c/f, 20 log₁₀ ratios, and the difference between peak and RMS prepares you for every metering and EQ decision that follows.',
    exercises: [
      'What is the wavelength of a 100 Hz bass tone in air at 20 °C?',
      'Convert an amplitude ratio of 4:1 to dB. Convert −12 dB to a linear amplitude ratio.',
      'A sine wave peaks at 0.5 (linear). What is its RMS value and RMS in dBFS?',
    ],
    quiz: [
      { id: 'q1', prompt: 'Doubling the amplitude of a signal changes its level by approximately:', options: ['+3 dB', '+6 dB', '+10 dB', '+12 dB'], correctIndex: 1, explanation: '20 log₁₀(2) ≈ 6.02 dB.' },
      { id: 'q2', prompt: 'A full-scale (0 dBFS) sine wave has an RMS level of about:', options: ['0 dBFS', '−1 dBFS', '−3 dBFS', '−6 dBFS'], correctIndex: 2, explanation: 'RMS = 1/√2 ≈ 0.707 → 20 log₁₀(0.707) ≈ −3.01 dBFS.' },
      { id: 'q3', prompt: 'What is the wavelength of a 343 Hz tone in air (c = 343 m/s)?', options: ['0.1 m', '1 m', '10 m', '343 m'], correctIndex: 1, explanation: 'λ = 343 / 343 = 1 m.' },
    ],
    references: ['Beranek, L. L. & Mellow, T. J. (2012). Acoustics: Sound Fields and Transducers. Academic Press.', 'Rumsey, F. & McCormick, T. (2009). Sound and Recording (6th ed.). Focal Press.'],
  },
  {
    slug: 'sampling-nyquist-bit-depth',
    moduleLevel: 5,
    chapterNumber: 1,
    title: { en: 'Sampling, the Nyquist–Shannon Theorem and Quantization', si: 'Sampling, Nyquist–Shannon ප්‍රමේයය සහ Quantization', ta: 'Sampling, Nyquist–Shannon தேற்றம் மற்றும் Quantization' },
    readingMinutes: 21,
    glossary: {
      'Sampling rate': { si: 'නියැදීම් අනුපාතය — තත්පරයකට ගන්නා සාම්පල් ගණන', ta: 'மாதிரி வீதம் — ஒரு வினாடிக்கு எடுக்கப்படும் மாதிரிகள்' },
      'Nyquist frequency': { si: 'Nyquist සංඛ්‍යාතය — Sampling rate එකෙන් භාගය', ta: 'Nyquist அதிர்வெண் — மாதிரி வீதத்தின் பாதி' },
      'Aliasing': { si: 'Aliasing — ඉහළ සංඛ්‍යාත වැරදි අඩු සංඛ්‍යාත ලෙස පෙනීම', ta: 'Aliasing — அதிக அதிர்வெண் தவறான குறைந்த அதிர்வெண்ணாகத் தோன்றுதல்' },
      'Bit depth': { si: 'Bit ගැඹුරුව — එක් සාම්පලයක අගය සටහන් කරන බිට් ගණන', ta: 'Bit ஆழம் — ஒரு மாதிரியின் மதிப்பைச் சேமிக்கும் பிட்கள்' },
      'Dither': { si: 'Dither — Quantization වැරැද්ද සුමට කිරීමට එක් කරන සුළු ශබ්දය', ta: 'Dither — Quantization பிழையை மென்மையாக்கச் சேர்க்கும் மிகச் சிறு இரைச்சல்' },
    },
    objectives: [
      'State the Nyquist–Shannon sampling theorem and its practical implications.',
      'Calculate the Nyquist frequency for common sample rates.',
      'Quantify quantization step size and dynamic range from bit depth.',
      'Explain aliasing, anti-aliasing filters, dither and floating-point audio.',
    ],
    introduction: 'Every audio plugin and converter rests on two operations: sampling in time and quantization in amplitude. Get them wrong and you get aliasing, distortion and noise. Get them right and digital audio becomes astonishingly transparent.',
    sections: [
      {
        id: 'sampling',
        heading: '1. Sampling in Time',
        paragraphs: [
          'Sampling measures the instantaneous amplitude of a continuous waveform at regular intervals, fs times per second. The Nyquist–Shannon theorem states that a band-limited signal containing no frequencies above fs/2 can be reconstructed exactly from those samples. fs/2 is the Nyquist frequency.',
          'At 48 kHz the Nyquist limit is 24 kHz, comfortably beyond human hearing. But if a frequency above 24 kHz enters the sampler — an ultrasonic oscillator, a fast transient or nonlinear distortion inside a plugin — it folds back into the audible band. A 25 kHz sine sampled at 48 kHz appears as a 23 kHz alias (|25 − 48| = 23 kHz).',
          'This is why interfaces and sample-rate converters use anti-aliasing low-pass filters before sampling, and why high-quality nonlinear plugins oversample internally: running at 2× or 4× pushes distortion products above the audible range before decimation.',
        ],
        diagram: { caption: 'Discrete samples (dots) reconstructing a band-limited sine wave.', type: 'wave' },
      },
      {
        id: 'quantization',
        heading: '2. Quantization in Amplitude',
        paragraphs: [
          'Each sample must be rounded to one of a finite number of levels. For an N-bit signed integer format there are 2ᴺ levels (16-bit = 65,536). The quantization step is q = 2 / 2ᴺ in normalized −1…+1 full scale.',
          'Rounding error behaves like a noise floor at roughly −6.02N − 1.76 dBFS for a full-scale sine wave. Thus 16-bit offers about 98 dB of dynamic range, 24-bit about 146 dB. More bits do not make a correctly recorded signal "sound better" — they lower the noise floor and give far more headroom for gain changes during mixing.',
          'Dither is low-level random noise added before reducing bit depth (for example, exporting a 24-bit mix to 16-bit CD). It trades a small constant noise floor for signal-correlated distortion and granularity in quiet fades. TPDF dither at ±1 LSB is a standard choice.',
        ],
      },
      {
        id: 'floating-point',
        heading: '3. Fixed Point versus Floating Point',
        paragraphs: [
          'In 24-bit fixed point, 0 dBFS is a hard ceiling: values above it wrap around (digital clipping). DAWs therefore process audio internally in 32-bit floating point, where the exponent allows values well above 0 dBFS without wrapping.',
          'Floating point prevents internal clipping during plugin processing, but the final converter to speakers or a fixed-point export still clips above 0 dBFS. A limiter or gain trim is still required before the last conversion.',
          'Buffer size sets latency: at 48 kHz, a 256-sample buffer is 5.33 ms each way plus driver overhead. Smaller buffers reduce monitoring latency but increase CPU load and risk dropouts.',
        ],
      },
    ],
    formulas: [
      { label: 'Nyquist frequency', expression: 'f_N = f_s / 2' },
      { label: 'Alias frequency', expression: 'f_alias = |f_in − k × f_s|,  chosen in [0, f_s/2]' },
      { label: 'Quantization levels', expression: 'L = 2^N' },
      { label: 'Quantization step (normalized ±1)', expression: 'q = 2 / 2^N' },
      { label: 'Ideal SNR / dynamic range', expression: 'DR ≈ 6.02 N + 1.76  dB' },
      { label: 'Buffer latency', expression: 't_buffer = buffer_size / f_s  (seconds)' },
    ],
    studioExamples: [
      'A 96 kHz session pushes the Nyquist limit to 48 kHz, allowing gentler anti-aliasing filters and giving distortion plugins more headroom before foldback — at twice the storage and CPU cost.',
      'Recording at 24-bit with peaks around −12 dBFS gives ample safety against unexpected transients while keeping the noise floor around −134 dBFS relative to full scale.',
      'When exporting a quiet acoustic piece to 16-bit without dither, the reverb tail may step audibly into discrete levels; adding TPDF dither makes the decay smooth.',
    ],
    audioDemonstrations: [
      { title: 'Aliasing sweep', description: 'A tone sweeping above fs/2 reappears descending from the Nyquist frequency.' },
      { title: 'Bit-crush comparison', description: 'Compare 16-bit, 8-bit and 4-bit quantization on a decaying sine to hear quantization noise.' },
    ],
    commonMistakes: [
      'Believing 96 kHz automatically improves sound quality for a mix played back at 44.1/48 kHz.',
      'Recording at 16-bit with very low gain to "avoid clipping", pushing the signal close to the quantization noise floor.',
      'Assuming 32-bit float exports need no peak management — the downstream DAC still clips above 0 dBFS.',
    ],
    practicalExperiments: [
      'Predict where a 26.5 kHz tone aliases at 44.1 kHz: 44.1 − 26.5 = 17.6 kHz.',
      'Compare a 24-bit and 8-bit representation of a −40 dBFS fade in your DAW.',
      'Calculate the round-trip monitoring latency of a 128-sample buffer at 48 kHz: 2.67 ms one way.',
    ],
    summary: 'Digital audio discretizes time at fs and amplitude at 2ᴺ levels. Frequencies above fs/2 alias, so anti-aliasing filters and oversampling are essential; bit depth governs dynamic range and headroom, while dither manages the transition to lower word lengths. Floating-point DAW engines protect internal headroom but do not remove the final 0 dBFS ceiling.',
    exercises: [
      'At 44.1 kHz, what is the Nyquist frequency? Where does a 24 kHz tone alias?',
      'Calculate the dynamic range of 20-bit fixed-point audio.',
      'What is the latency of a 512-sample buffer at 96 kHz?',
    ],
    quiz: [
      { id: 'q1', prompt: 'What is the Nyquist frequency of a 48 kHz audio system?', options: ['12 kHz', '24 kHz', '48 kHz', '96 kHz'], correctIndex: 1, explanation: 'Nyquist = fs / 2 = 24 kHz.' },
      { id: 'q2', prompt: 'Approximately what dynamic range does 16-bit fixed-point audio provide?', options: ['48 dB', '72 dB', '98 dB', '146 dB'], correctIndex: 2, explanation: '6.02 × 16 + 1.76 ≈ 98.1 dB.' },
      { id: 'q3', prompt: 'A 26 kHz sine is sampled at 44.1 kHz without anti-aliasing. Where does the alias appear?', options: ['26 kHz', '22.05 kHz', '18.1 kHz', '1.95 kHz'], correctIndex: 2, explanation: '|44.1 − 26| = 18.1 kHz, inside the audible band below Nyquist.' },
      { id: 'q4', prompt: 'What is the primary purpose of dither when converting 24-bit to 16-bit?', options: ['Increase maximum loudness', 'Replace correlated quantization distortion with low-level noise', 'Remove aliasing', 'Reduce file size'], correctIndex: 1, explanation: 'Dither decorrelates quantization error, making quiet fades smoother.' },
    ],
    references: ['Nyquist, H. (1928). Certain topics in telegraph transmission theory. AIEE Transactions.', 'Shannon, C. E. (1949). Communication in the presence of noise. Proceedings of the IRE.', 'Pohlmann, K. C. (2010). Principles of Digital Audio (6th ed.). McGraw-Hill.'],
  },
  {
    slug: 'eq-fundamentals',
    moduleLevel: 9,
    chapterNumber: 1,
    title: { en: 'Equalization and Parametric Filters', si: 'Equalization (EQ) සහ Parametric ෆිල්ටර්', ta: 'Equalization (EQ) மற்றும் Parametric வடிகட்டிகள்' },
    readingMinutes: 24,
    glossary: {
      'EQ / Equalizer': { si: 'සමීකරණය — සංඛ්‍යාත පරාසවල ලාභය සකස් කිරීම', ta: 'சமநிலைப்படுத்தி — அதிர்வெண் பகுதிகளின் ஆதாயத்தைச் சரிசெய்தல்' },
      'Q / Bandwidth': { si: 'Q සාධකය — ෆිල්ටරයේ පටි පළල / තියුණු බව', ta: 'Q காரணி — வடிகட்டியின் அலைவரிசை அகலம் / கூர்மை' },
      'High-pass filter': { si: 'ඉහළ-සමත් ෆිල්ටරය — අඩු සංඛ්‍යාත කපා හරියි', ta: 'உயர்-கடந்து வடிகட்டி — குறைந்த அதிர்வெண்களைத் துண்டிக்கிறது' },
      'Shelving filter': { si: 'රාක් ෆිල්ටරය — නියමිත සංඛ්‍යාතයට ඉහළ/පහළ සියල්ල එකසේ වෙනස් කරයි', ta: 'Shelf வடிகட்டி — ஒரு அதிர்வெண்ணுக்கு மேலே/கீழே அனைத்தையும் சமமாக மாற்றுகிறது' },
      'Phase shift': { si: 'අවධි විතැන්වීම — ෆිල්ටරය නිසා ඇතිවන කාල මාරුව', ta: 'நிலை மாற்றம் — வடிகட்டி காரணமாக ஏற்படும் நேர மாற்றம்' },
    },
    objectives: [
      'Describe the parameters of a parametric EQ band: frequency, gain, Q and filter type.',
      'Choose appropriate filter types for cleaning low end, shaping tone and controlling resonance.',
      'Explain how Q relates to bandwidth in octaves.',
      'Apply subtractive EQ before additive EQ in a mixing workflow.',
    ],
    introduction: 'Equalization is the most used — and most abused — tool in mixing. It is not a volume knob for "brightness"; it is a frequency-selective gain tool that reshapes a sound’s harmonic balance. The Audio Lab lets you see the exact magnitude response of every adjustment you make.',
    sections: [
      {
        id: 'filter-types',
        heading: '1. The Five Essential Filter Types',
        paragraphs: [
          'A parametric EQ band is defined by centre frequency (Hz), gain (dB), Q (resonance / bandwidth) and type. Peaking filters boost or cut a bell-shaped region around their centre frequency. Low-pass filters attenuate above a cutoff; high-pass filters attenuate below a cutoff — both are essential for cleaning rumble, plosives and low-end clutter.',
          'Low-shelf and high-shelf filters apply a constant boost or cut to everything below or above a chosen frequency. A high shelf at 8 kHz (+3 dB) adds air to a vocal; a low shelf at 120 Hz (−3 dB) removes boxiness from a guitar without removing its fundamental entirely.',
          'Every minimum-phase EQ introduces frequency-dependent phase shift. At steep slopes or narrow high-Q settings this can audibly change transient shape, which is why subtle broad strokes usually sound more musical than surgical over-processing.',
        ],
        diagram: { caption: 'Typical vocal EQ chain: high-pass at 80 Hz, cut 300 Hz, presence boost 3 kHz, air shelf 10 kHz.', type: 'signal-chain' },
      },
      {
        id: 'q-bandwidth',
        heading: '2. Q and Bandwidth',
        paragraphs: [
          'Q is the ratio of centre frequency to bandwidth measured at −3 dB from the peak: Q = f₀ / Δf. High Q means a narrow, resonant bell; low Q means a wide, gentle curve. As a rule, Q ≈ 1.4 gives roughly one octave of bandwidth, Q ≈ 0.7 about two octaves, and Q > 6 is surgical.',
          'A wide Q (0.5–1.0) with ±2–3 dB is ideal for tonal balancing. A narrow Q (4–10) with −3 to −8 dB removes a specific resonance, feedback frequency or harsh overtone without disturbing neighbouring harmonics.',
          'Boosting a narrow band by +15 dB can ring and mask other instruments; high-pass filtering a kick too high removes its weight. Always bypass-compare at matched loudness.',
        ],
      },
      {
        id: 'subtractive-first',
        heading: '3. Subtractive before Additive',
        paragraphs: [
          'A reliable workflow: (1) remove what does not belong (high-pass non-bass sources at 60–120 Hz); (2) cut problem resonances (mud around 200–400 Hz, harshness around 2.5–4 kHz) with a sweep and moderate Q; (3) only then add gentle broad boosts where the instrument needs to speak.',
          'Subtractive cuts reduce masking and often make a track sound clearer without increasing level. Because every boost consumes headroom, fixing a problem by cutting competing elements is usually cleaner than boosting the element you want to hear.',
        ],
      },
    ],
    formulas: [
      { label: 'Quality factor', expression: 'Q = f₀ / Δf₋₃dB' },
      { label: 'Approximate bandwidth in octaves', expression: 'BW_oct ≈ 1 / Q  (for Q ≲ 2)' },
      { label: 'High-pass slope (order n)', expression: 'Attenuation = n × 6 dB / octave' },
      { label: 'Gain from dB', expression: 'G = 10^(dB / 20)' },
    ],
    studioExamples: [
      'A close-miked vocal often builds up proximity effect below 150 Hz; a high-pass at 80–100 Hz (12–18 dB/oct) clears rumble and plosives while keeping chest warmth.',
      'A resonant acoustic guitar body mode near 240 Hz can be tamed with a −4 dB cut at Q = 5 without dulling the strings.',
      'Carving a narrow 2.5–3.5 kHz pocket from a synth pad lets the lead vocal sit in front without raising the vocal’s level — EQ as arrangement.',
    ],
    audioDemonstrations: [
      { title: 'Vocal high-pass sweep', description: 'Sweep the HPF cutoff from 40 Hz to 250 Hz and hear thinness versus clarity.' },
      { title: 'Narrow vs wide bell', description: 'Compare Q = 0.7 and Q = 8 at 1 kHz with +6 dB gain.' },
    ],
    commonMistakes: [
      'Boosting instead of cutting, causing headroom loss and masking.',
      'Sweeping a narrow band at very high gain until every source sounds unnatural.',
      'Applying identical EQ to every track without listening to the instrument’s harmonic profile.',
      'Forgetting to A/B compare at equal loudness; a +3 dB boost always sounds "better" because it is louder.',
    ],
    practicalExperiments: [
      'In the EQ Lab, set a peaking band to 1 kHz with +6 dB and compare Q = 0.7, Q = 2 and Q = 8 on the live spectrum.',
      'Select the high-pass band and move the cutoff from 20 Hz to 300 Hz while listening to a bass-rich waveform.',
      'Try a −4 dB cut at 300 Hz and observe how spectral balance changes without raising overall gain.',
    ],
    summary: 'Parametric EQ shapes tone through frequency, gain, Q and filter type. High-pass and low-pass filters control spectral boundaries; shelves tilt broad regions; peaking bands address specific harmonics or resonances. Subtractive cleanup first, gentle additive shaping second, and always level-match your comparisons.',
    exercises: [
      'A peaking filter has f₀ = 500 Hz and Δf₋₃dB = 250 Hz. What is its Q?',
      'Design a three-band EQ starting point for a lead vocal and justify each band.',
      'Explain why boosting +12 dB at 3 kHz with Q = 10 can sound resonant.',
    ],
    quiz: [
      { id: 'q1', prompt: 'Increasing Q on a peaking EQ band makes the filter:', options: ['Wider and gentler', 'Narrower and more resonant', 'Louder at all frequencies', 'Convert to a high-pass'], correctIndex: 1, explanation: 'Q = f₀/Δf, so higher Q means smaller bandwidth and a sharper curve.' },
      { id: 'q2', prompt: 'Which filter best removes subsonic rumble from a vocal track?', options: ['Low-shelf boost', 'High-pass filter', 'Low-pass filter', 'Peaking boost'], correctIndex: 1, explanation: 'A high-pass cuts frequencies below its cutoff.' },
      { id: 'q3', prompt: 'A 4th-order high-pass filter has a slope of approximately:', options: ['6 dB/octave', '12 dB/octave', '18 dB/octave', '24 dB/octave'], correctIndex: 3, explanation: 'Each order contributes 6 dB/octave; 4 × 6 = 24 dB/octave.' },
    ],
    references: ['RBJ Audio EQ Cookbook (Robert Bristow-Johnson).', 'Massberg, M. (2004). Digital Equalizer Algorithms — a Tutorial. JAES.', 'Senior, M. (2009). Mixing Secrets for the Small Studio. Sound On Sound.'],
  },
  {
    slug: 'compression-dynamics',
    moduleLevel: 9,
    chapterNumber: 2,
    title: { en: 'Compression and Dynamics Control', si: 'Compression සහ Dynamics පාලනය', ta: 'Compression மற்றும் Dynamics கட்டுப்பாடு' },
    readingMinutes: 23,
    glossary: {
      'Threshold': { si: 'සීමාව — Compressor එක ක්‍රියාත්මක වන මට්ටම', ta: 'வரம்பு — Compressor செயல்படத் தொடங்கும் நிலை' },
      'Ratio': { si: 'අනුපාතය — සීමාව ඉක්මවූ පසු අඩු කිරීමේ අනුපාතය', ta: 'விகிதம் — வரம்பைத் தாண்டிய பின் அடக்கும் விகிதம்' },
      'Attack': { si: 'ආරම්භ කාලය — අඩු කිරීම ආරම්භ වීමට ගතවන කාලය', ta: 'தொடக்க நேரம் — அடக்கல் தொடங்க ஆகும் நேரம்' },
      'Release': { si: 'අවසන් කාලය — සාමාන්‍ය මට්ටමට නැවත පැමිණීමේ කාලය', ta: 'விடுவிப்பு நேரம் — இயல்பு நிலைக்குத் திரும்ப ஆகும் நேரம்' },
      'Makeup gain': { si: 'වන්දි ලාභය — අඩු කළ මට්ටම නැවත ඉහළ නැංවීම', ta: 'ஈடு ஆதாயம் — குறைக்கப்பட்ட மட்டத்தை மீண்டும் உயர்த்துதல்' },
    },
    objectives: [
      'Explain threshold, ratio, attack, release, knee and makeup gain.',
      'Compute static gain reduction from input level and ratio.',
      'Choose attack/release times that preserve or intentionally shape transients.',
      'Distinguish compression from limiting, expansion and gating.',
    ],
    introduction: 'Compression reduces the dynamic range of a signal: it turns down loud parts relative to quiet ones. Used with restraint it glues a performance together and lets quiet detail survive in a dense mix. Used aggressively it flattens life out of a recording.',
    sections: [
      {
        id: 'static-curve',
        heading: '1. Threshold, Ratio and Knee',
        paragraphs: [
          'Below the threshold (dB), a compressor does nothing. Above it, gain reduction follows the ratio: at 4:1, every 4 dB above threshold is reduced to 1 dB of output change. Static gain reduction is GR = (input − threshold) × (1 − 1/ratio), in dB.',
          'A hard knee switches abruptly at the threshold. A soft knee spreads the transition over ±knee/2 dB around the threshold using a quadratic curve, producing a gentler onset. A ratio of 10:1 or higher is usually called limiting, especially with a fast attack and fixed ceiling.',
          'Makeup gain raises the compressed signal back to a useful level. Because peaks were reduced, you can raise the average level before hitting 0 dBFS — that increase in average level is why compression makes a track sound louder.',
        ],
        diagram: { caption: 'Compressor transfer curve: 1:1 below threshold, 4:1 above it.', type: 'signal-chain' },
      },
      {
        id: 'time-constants',
        heading: '2. Attack and Release',
        paragraphs: [
          'Attack is how long the compressor takes to reach target gain reduction after the input crosses threshold. A slow attack (20–50 ms) lets the initial transient through, keeping punch on drums and pluck on guitars. A fast attack (1–5 ms) catches transients and smooths them.',
          'Release is how long gain takes to recover after the signal falls below threshold. Too short a release causes pumping and can produce distortion on low frequencies. Too long a release leaves gain reduced into the next quiet phrase, flattening dynamics.',
          'Feed-forward compressors analyse the input before the gain stage; feedback compressors analyse the output. Most modern plug-ins use feed-forward detection with optional program-dependent timing.',
        ],
      },
      {
        id: 'other-dynamics',
        heading: '3. Expanders, Gates and Parallel Compression',
        paragraphs: [
          'An expander does the opposite of a compressor: signals below a threshold are attenuated, reducing noise floor or room bleed. A gate is an extreme expander with high ratio, fully muting below threshold — effective on close-miked drums but risky on reverberant instruments.',
          'Parallel (New York) compression blends a heavily compressed copy (8:1, fast attack, 20–50% wet) under the original, raising sustain and density without crushing transient punch.',
        ],
      },
    ],
    formulas: [
      { label: 'Static gain reduction', expression: 'GR_dB = (L_in − L_th) × (1 − 1/R), for L_in > L_th' },
      { label: 'Compressed output level', expression: 'L_out = L_in + GR_dB + makeup' },
      { label: 'Dynamic range reduction', expression: 'ΔDR = (L_peak − L_th) × (1 − 1/R)' },
    ],
    studioExamples: [
      'A vocal with peaks at −4 dB and quiet phrases at −28 dB has 24 dB of dynamic range. At 3:1 with threshold −18 dB, the peak drops by (−4 + 18) × (1 − 1/3) ≈ −9.3 dB, allowing roughly +7 dB of makeup gain.',
      'On a kick drum, a 10–20 ms attack preserves click and body while catching the tail; 2:1–4:1 controls inconsistency without sounding squashed.',
      'A 2:1 mix-bus compressor with 1–2 dB of gain reduction ("glue") subtly ties together transient movement.',
    ],
    audioDemonstrations: [
      { title: '4:1 compression at −18 dB threshold', description: 'Observe gain reduction as input level rises above threshold.' },
      { title: 'Slow vs fast attack', description: 'Compare transient preservation on a percussive signal.' },
    ],
    commonMistakes: [
      'Setting threshold so high that gain reduction never exceeds 1 dB.',
      'Using an extremely fast release on low-frequency material, causing distortion and flutter.',
      'Forgetting to bypass-compare at equal perceived loudness.',
      'Compressing individual tracks so heavily that the mix bus has no dynamics left.',
    ],
    practicalExperiments: [
      'In the Compressor Lab, set threshold = −24 dB, ratio = 4:1, knee = 6 dB and sweep input from −36 to 0 dB; verify the gain-reduction readout against the formula.',
      'Set attack = 1 ms vs 30 ms on a percussive tone and compare the transient.',
      'Try a limiter ceiling of −1 dBTP as the final stage after compression.',
    ],
    summary: 'Compression maps input level above threshold to a reduced slope set by the ratio, with attack and release governing how gain moves in time. Soft knees smooth the onset, makeup gain restores level, and expanders/gates handle the opposite dynamic range. Judge settings by gain reduction (typically 2–6 dB on instruments) and level-matched listening.',
    exercises: [
      'With threshold = −20 dB and ratio = 4:1, what is gain reduction for an input at −8 dB?',
      'Why can a release that is too fast cause distortion on a bass guitar?',
      'Compare 2:1 and 10:1 at the same threshold for a 10 dB input increase above threshold.',
    ],
    quiz: [
      { id: 'q1', prompt: 'Threshold = −20 dB, ratio = 4:1, input = −12 dB. What is gain reduction?', options: ['−2 dB', '−4 dB', '−6 dB', '−8 dB'], correctIndex: 2, explanation: '8 dB above threshold × (1 − 1/4) = −6 dB.' },
      { id: 'q2', prompt: 'A slow attack (e.g. 30 ms) on a compressor tends to:', options: ['Crush the initial transient', 'Let the initial transient through', 'Remove all low frequencies', 'Increase noise floor'], correctIndex: 1, explanation: 'Gain reduction has not engaged yet when the transient arrives.' },
      { id: 'q3', prompt: 'What does a soft knee do?', options: ['Limits the output ceiling', 'Gradually introduces compression around the threshold', 'Adds harmonic saturation', 'Delays the output audio'], correctIndex: 1, explanation: 'A soft knee ramps the ratio smoothly around the threshold.' },
    ],
    references: ['Hung, A. (2013). Mixing Audio: Concepts, Practices and Tools (3rd ed.). Focal Press.', 'Sound On Sound — Compressor tutorials (series).'],
  },
  {
    slug: 'lufs-true-peak-mastering',
    moduleLevel: 10,
    chapterNumber: 1,
    title: { en: 'Loudness, LUFS, True Peak and Mastering Delivery', si: 'Loudness, LUFS, True Peak සහ Mastering බෙදාහැරීම', ta: 'Loudness, LUFS, True Peak மற்றும் மாஸ்டரிங் விநியோகம்' },
    readingMinutes: 19,
    glossary: {
      'LUFS': { si: 'LUFS — K-weighted මිනුමකින් ලබාගත් ලවුඩ්නස් ඒකකය', ta: 'LUFS — K-weighted அளவீட்டில் கிடைக்கும் ஒலி உணர்வு அலகு' },
      'Integrated loudness': { si: 'සම්පූර්ණ ධාවනයේ ඒකාබද්ධ ලවුඩ්නස්', ta: 'முழுப் பாடலின் ஒருங்கிணைந்த ஒலி அளவு' },
      'True peak': { si: 'True peak — සාම්පල් අතර ඇතිවිය හැකි උපරිම අගය', ta: 'True peak — மாதிரிகளுக்கிடையே உருவாகக்கூடிய உண்மையான உச்சம்' },
      'Limiter': { si: 'Limiter — නියමිත උපරිම මට්ටම නොඉක්මවා සීමා කරන උපකරණය', ta: 'Limiter — குறிப்பிட்ட உச்ச வரம்பை மீறாமல் தடுக்கும் சாதனம்' },
      'Dither': { si: 'Dither — අවසන් bit-depth අඩු කිරීමේදී එක් කරන ශබ්දය', ta: 'Dither — இறுதி bit-depth குறைப்பில் சேர்க்கும் இரைச்சல்' },
    },
    objectives: [
      'Distinguish sample peak, true peak, RMS and LUFS.',
      'Explain integrated, short-term and momentary loudness measurements.',
      'Interpret common streaming platform loudness targets responsibly.',
      'Prepare a stereo master with headroom, dithering and correct delivery specs.',
    ],
    introduction: 'Mastering is the final quality-control stage before distribution. Its goal is not simply "make it loud" but translate a mix faithfully across headphones, cars, phones and club systems while meeting delivery specifications.',
    sections: [
      {
        id: 'loudness-metrics',
        heading: '1. Peak, RMS and LUFS',
        paragraphs: [
          'Sample peak is the largest absolute sample value in a file. True peak estimates the maximum level of the continuous waveform between samples, typically with 4× oversampling; inter-sample peaks can exceed 0 dBFS even when no individual sample does, causing distortion in a DAC.',
          'RMS is the root-mean-square level, a decent proxy for energy but insensitive to human frequency sensitivity. LUFS (Loudness Units relative to Full Scale), defined in ITU-R BS.1770, applies K-weighting — a high-shelf boost and a high-pass filter modelling human hearing — and gates out quiet passages.',
          'Three time windows are reported: momentary (400 ms), short-term (3 s) and integrated (entire programme with gating). Integrated LUFS is the number streaming services use for normalization.',
        ],
        diagram: { caption: 'Mastering chain: mix → tonal balance → dynamics → true-peak limiter → dither → export.', type: 'signal-chain' },
      },
      {
        id: 'targets',
        heading: '2. Loudness Targets and the Loudness War',
        paragraphs: [
          'Common streaming normalization targets sit around −14 LUFS and −16 to −18 LUFS for broadcast in various regions. Because platforms normalize playback, pushing a master to −6 LUFS usually gains nothing in playback volume and costs dynamic range, transient impact and headroom.',
          'Dynamic range is often approximated by LRA (loudness range). A dense dance master might have LRA 3–5 LU; an acoustic track might have LRA 10–16 LU. The right target depends on genre.',
          'A practical ceiling is −1.0 dBTP for lossy streaming delivery, leaving a safety margin for codec overshoot.',
        ],
      },
      {
        id: 'delivery',
        heading: '3. Preparation and Delivery Checklist',
        paragraphs: [
          'Send 24-bit WAV files at the session sample rate with no clipping, at least 0.3 dB of peak headroom, and proper metadata (artist, title, ISRC).',
          'Apply TPDF dither only at the final reduction to 16-bit. Keep 24-bit masters undithered.',
          'Check mono compatibility (phase correlation ≥ 0 on the Analysis Lab) and listen on at least two playback systems before sign-off.',
        ],
      },
    ],
    formulas: [
      { label: 'Crest factor', expression: 'CF = Peak_dBFS − RMS_dBFS' },
      { label: 'Approximate headroom after limiting', expression: 'Headroom = Ceiling_dBTP − Integrated_LUFS' },
      { label: 'True-peak oversampling', expression: '4× or 8× band-limited interpolation before peak detection' },
    ],
    studioExamples: [
      'A master measuring −14.0 LUFS integrated with −1.0 dBTP true peak has 13 dB of peak-to-loudness headroom.',
      'If a streaming service normalizes a −7 LUFS master down by 7 dB, it sounds identical in loudness to a −14 LUFS master but with less dynamic range and more limiter distortion.',
      'A 16-bit CD export from a 24-bit master should be dithered once at export.',
    ],
    audioDemonstrations: [
      { title: 'Peak vs RMS comparison', description: 'A short transient has high peak but low RMS; sustained tones show the reverse.' },
    ],
    commonMistakes: [
      'Chasing a loudness number at the expense of clipping and transient damage.',
      'Assuming 0 dB sample peak guarantees no true-peak clipping.',
      'Mastering from an MP3 instead of the lossless mix.',
      'Forgetting to check mono fold-down on wide stereo productions.',
    ],
    practicalExperiments: [
      'Use the Analysis Lab to measure a generated sine and a percussive signal: compare peak, RMS, approximate LUFS and true peak.',
      'Set a limiter ceiling to −1 dB and drive the input harder; observe gain reduction while output stays capped.',
      'Compare phase correlation of a centered mono signal (+1.0) with an out-of-phase pair (−1.0).',
    ],
    summary: 'Modern mastering balances tonal and dynamic integrity against measurable standards. LUFS describes perceived loudness; true peak accounts for inter-sample peaks; a ceiling around −1 dBTP and a genre-appropriate integrated loudness (often near −14 LUFS for streaming) preserve headroom and translation. SONORA’s Analysis Lab provides educational approximations — validate final masters with calibrated metering.',
    exercises: [
      'A track has peak −1 dBFS and RMS −14 dBFS. What is its crest factor?',
      'Why can a file with all samples ≤ 0 dBFS still clip in a DAC?',
      'Compare the trade-offs of mastering to −8 LUFS vs −14 LUFS for streaming.',
    ],
    quiz: [
      { id: 'q1', prompt: 'What does K-weighting in LUFS measurement approximate?', options: ['Room reverberation time', 'Human frequency sensitivity', 'Analog tape saturation', 'Sample rate conversion'], correctIndex: 1, explanation: 'K-weighting applies high-pass and high-shelf filters modelling human hearing.' },
      { id: 'q2', prompt: 'Why is a true-peak ceiling of about −1 dBTP recommended for streaming?', options: ['It makes the master louder', 'It leaves margin for inter-sample peaks and codec overshoot', 'It removes all compression', 'It is required by MIDI'], correctIndex: 1, explanation: 'Inter-sample peaks and lossy encoding can add level above the nominal ceiling.' },
      { id: 'q3', prompt: 'A signal has peak −2 dBFS and RMS −16 dBFS. Its crest factor is:', options: ['2 dB', '14 dB', '16 dB', '18 dB'], correctIndex: 1, explanation: 'Crest factor = peak − RMS = −2 − (−16) = 14 dB.' },
    ],
    references: ['ITU-R BS.1770-5 (2023).', 'EBU R 128 / Tech 3341.', 'Katz, B. (2017). Mastering Audio: The Art and the Science (3rd ed.). Focal Press.'],
  },
];

export function getChapter(slug: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.slug === slug);
}

export function searchChapters(query: string, lang: 'en' | 'si' | 'ta'): Chapter[] {
  const q = query.trim().toLowerCase();
  if (!q) return CHAPTERS;
  return CHAPTERS.filter((c) =>
    [c.title[lang], c.introduction, c.summary, ...c.objectives, ...c.sections.map((s) => s.heading)]
      .join(' ')
      .toLowerCase()
      .includes(q),
  );
}
