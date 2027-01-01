import type { Chapter, Locale, LocalizedText } from './types';
import { CHAPTERS } from './content/chapters';
import { t } from './i18n';

export interface Citation {
  chapterSlug: string;
  chapterTitle: string;
  sectionKey: string;
  excerpt: string;
  relevance: number;
}

export interface TutorAnswer {
  content: string;
  citations: Citation[];
  grounded: boolean;
  mode: 'local-grounded' | 'remote-provider';
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'what', 'how', 'why', 'when', 'do', 'does',
  'can', 'explain', 'tell', 'me', 'about', 'of', 'to', 'in', 'for', 'and', 'or', 'with',
  'please', 'ගැන', 'කියන්න', 'පැහැදිලි', 'කරන්න', 'මොකක්ද', 'என்ன', 'விளக்கவும்', 'பற்றி',
]);

export function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

const DOMAIN_HINTS: { keys: string[]; slug: string }[] = [
  { keys: ['eq', 'equaliz', 'filter', 'q', 'shelf', 'highpass', 'lowpass', 'සමීකරණ', 'ஈக்வலைசேஷன்'], slug: 'eq-fundamentals' },
  { keys: ['compress', 'threshold', 'ratio', 'attack', 'release', 'knee', 'සම්පීඩන', 'அமுக்க'], slug: 'compression-dynamics' },
  { keys: ['lufs', 'master', 'true peak', 'limiter', 'dither', 'streaming', 'මාස්ටරිං', 'மாஸ்டரிங்'], slug: 'lufs-true-peak-mastering' },
  { keys: ['sampl', 'nyquist', 'aliasing', 'bit depth', 'quantiz', 'නියැදීම', 'மாதிரி'], slug: 'sampling-and-quantization' },
  { keys: ['room', 'acoustic', 'mode', 'rt60', 'bass trap', 'ධ්වනි', 'அறை'], slug: 'acoustics-and-room-modes' },
  { keys: ['scale', 'mode', 'minor', 'major', 'dorian', 'ස්වර පෙළ', 'ஸ்வரப்படி'], slug: 'scales-and-modes' },
  { keys: ['chord', 'triad', 'harmony', 'seventh', 'voice leading', 'ස්වර සමූහ', 'நாதக்கட்டு'], slug: 'triads-and-harmony' },
  { keys: ['synth', 'oscillator', 'adsr', 'lfo', 'waveform', 'සින්ත', 'சின்த்'], slug: 'synthesizers-and-sound-design' },
  { keys: ['pitch', 'frequency', 'wave', 'decibel', 'harmonic', 'timbre', 'සංඛ්‍යාත', 'அதிர்வெண்'], slug: 'sound-and-musical-sound' },
  { keys: ['note', 'octave', 'interval', 'midi', 'සටහන්', 'අන්තරාල', 'இடைவெளி'], slug: 'notes-intervals-octaves' },
];

/** ASCII hint keys match as whole words so short keys like 'q' don't match 'nyquist';
    non-ASCII keys (Sinhala/Tamil) match as substrings. */
function hintMatches(key: string, qLower: string): boolean {
  if (/^[a-z0-9]+$/i.test(key)) {
    return new RegExp(`(^|[^a-z0-9])${key}([^a-z0-9]|$)`, 'i').test(qLower);
  }
  return qLower.includes(key);
}

/** Retrieval over approved SONORA chapters. Citations point to real local sections. */
export function retrieveCitations(question: string, chapters: Chapter[] = CHAPTERS): Citation[] {
  const tokens = tokenize(question);
  const qLower = question.toLowerCase();
  const scored: Citation[] = [];

  for (const chapter of chapters) {
    const hint = DOMAIN_HINTS.find((h) => h.keys.some((k) => hintMatches(k, qLower)));
    const hintBoost = hint?.slug === chapter.slug ? 8 : 0;
    for (const section of chapter.sections) {
      let score = hintBoost;
      const text = [
        ...Object.values(chapter.title), ...Object.values(section.heading),
        ...section.paragraphs.flatMap((p) => Object.values(p)),
        ...(section.bullets ?? []).flatMap((b) => Object.values(b)),
      ].join(' ').toLowerCase();
      for (const tok of tokens) {
        if (text.includes(tok)) score += 1;
      }
      // Prefer explanatory sections
      if (score > 0 && ['core', 'technical', 'introduction'].includes(section.key)) score += 0.5;
      if (score > 0) {
        scored.push({
          chapterSlug: chapter.slug,
          chapterTitle: chapter.title.en,
          sectionKey: section.key,
          excerpt: section.paragraphs[0]?.en ?? '',
          relevance: score,
        });
      }
    }
  }
  return scored.sort((a, b) => b.relevance - a.relevance).slice(0, 3);
}

const INTRO: Record<Locale, LocalizedText> = {
  en: { en: 'Based on SONORA textbook material:', si: '', ta: '' },
  si: { en: '', si: 'SONORA පාඨපොත් වල අනුව:', ta: '' },
  ta: { en: '', si: '', ta: 'SONORA பாடப்புத்தகங்களின்படி:' },
};

export function generateGroundedAnswer(question: string, locale: Locale = 'en', chapters: Chapter[] = CHAPTERS): TutorAnswer {
  const citations = retrieveCitations(question, chapters);
  if (!citations.length) {
    const empty: Record<Locale, string> = {
      en: 'I could not find a matching section in the approved SONORA textbooks. Please ask about a topic in the 12-module curriculum — for example EQ, compression, sampling, scales, chords, acoustics or loudness — or open the Textbook Library to browse.',
      si: 'අනුමත SONORA පාඨපොත්වල ඊට ගැළපෙන කොටසක් හමු නොවුණා. සමීකරණය (EQ), සම්පීඩනය (Compression), නියැදීම (Sampling), ස්වර පෙළ, ස්වරසමූහ, ධ්වනි විද්‍යාව හෝ LUFS වැනි මාතෘකාවක් අසන්න.',
      ta: 'அங்கீகரிக்கப்பட்ட SONORA பாடப்புத்தகங்களில் பொருத்தமான பகுதி கிடைக்கவில்லை. EQ, அமுக்கம், மாதிரியெடுத்தல், ஸ்வரப்படி, நாதக்கட்டு, ஒலியியல் அல்லது LUFS போன்ற தலைப்பில் கேளுங்கள்.',
    };
    return { content: empty[locale], citations: [], grounded: false, mode: 'local-grounded' };
  }

  const lead = t(INTRO[locale], locale);
  const lines: string[] = [];
  if (lead) lines.push(lead);

  citations.forEach((c, i) => {
    const section = chapters.find((ch) => ch.slug === c.chapterSlug)
      ?.sections.find((s) => s.key === c.sectionKey);
    const para = section?.paragraphs[0];
    const localized = para ? t(para, locale) : c.excerpt;
    const note = locale !== 'en'
      ? (para?.[locale] ? '' : ' [English source — Sinhala/Tamil editorial review pending]')
      : '';
    lines.push(`[${i + 1}] ${c.chapterTitle} → ${section?.heading.en ?? c.sectionKey}\n${localized}${note}`);
  });

  const guidance: Record<Locale, string> = {
    en: 'Practice: open the cited chapter in the Textbook Library and try its Audio Lab experiment. Suggestions are educational guidance; verify final commercial delivery with calibrated metering.',
    si: 'පුහුණුව: ඉහත පරිච්ඡේද පාඨපොත් පුස්තකාලයෙන් විවෘත කර Audio Lab පරීක්ෂණය අත්හදා බලන්න. මෙය අධ්‍යයන මඟපෙන්වීමකි; වාණිජ බෙදාහැරීමේදී ක්‍රමාංකිත මිනුම් භාවිත කරන්න.',
    ta: 'பயிற்சி: மேலே சுட்டிக்காட்டப்பட்ட அத்தியாயங்களை நூலகத்தில் திறந்து Audio Lab பரிசோதனையை முயற்சிக்கவும். இது கல்வி வழிகாட்டுதல்; வணிக விநியோகத்திற்குக் கேலிப்ரேட்டட் அளவீட்டைப் பயன்படுத்தவும்.',
  };
  lines.push('', guidance[locale]);

  return { content: lines.join('\n\n'), citations, grounded: true, mode: 'local-grounded' };
}
