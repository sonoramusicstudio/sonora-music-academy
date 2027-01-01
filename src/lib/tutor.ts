import { CHAPTERS } from './content/chapters';
import type { Chapter, Language } from './types';

export interface TutorCitation { slug: string; title: string; section?: string }
export interface GroundedTutorResult { answer: string; citations: TutorCitation[]; source: 'local-grounded' | 'edge-function' }

const STOP_WORDS = new Set(['the', 'a', 'an', 'and', 'or', 'to', 'of', 'in', 'on', 'for', 'with', 'how', 'what', 'why', 'is', 'are', 'do', 'does', 'can', 'i', 'my', 'me']);

export function retrieveGroundedChapters(query: string, limit = 3): Chapter[] {
  const terms = query.toLowerCase().split(/[^a-z0-9#]+/).filter((term) => term.length > 1 && !STOP_WORDS.has(term));
  if (!terms.length) return CHAPTERS.slice(0, limit);
  return CHAPTERS.map((chapter) => {
    const haystack = [chapter.title.en, chapter.introduction, chapter.summary, ...chapter.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`), ...chapter.objectives].join(' ').toLowerCase();
    const title = chapter.title.en.toLowerCase();
    const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0) + (title.includes(term) ? 5 : 0), 0);
    return { chapter, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((item) => item.chapter);
}

/** Deterministic, citation-first fallback when no external AI provider is configured. */
export function groundedTutorAnswer(query: string, lang: Language = 'en'): GroundedTutorResult {
  const matches = retrieveGroundedChapters(query);
  if (!matches.length) {
    return { source: 'local-grounded', citations: [], answer: lang === 'en'
      ? 'I could not find a matching SONORA chapter for that question. Try a topic such as pitch, scales, sampling, EQ, compression, LUFS or true peak. I will only cite material that is present in the approved textbook.'
      : 'SONORA පාඨ පොතින් ගැලපෙන පරිච්ඡේදයක් සොයාගත නොහැකි විය. Pitch, scales, sampling, EQ, compression, LUFS හෝ true peak වැනි මාතෘකාවක් උත්සාහ කරන්න.' };
  }
  const first = matches[0];
  const citations = matches.map((chapter) => ({ slug: chapter.slug, title: chapter.title[lang] ?? chapter.title.en }));
  const answer = lang === 'en'
    ? `Based on the approved SONORA textbook, start with “${first.title.en}”. ${first.summary} ${matches.length > 1 ? `Related reading: ${matches.slice(1).map((c) => c.title.en).join('; ')}.` : ''} Use the chapter’s practical experiment to test the idea in the studio or lab.`
    : `SONORA අනුමත පාඨ පොත අනුව “${first.title[lang] ?? first.title.en}” වෙතින් ආරම්භ කරන්න. ${first.summary} Related reading: ${matches.slice(1).map((c) => c.title[lang] ?? c.title.en).join('; ')}. Related reading: ${matches.slice(1).map((c) => c.title.en).join('; ')}.`;
  return { source: 'local-grounded', citations, answer };
}
