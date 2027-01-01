import type { Chapter, QuizItem, LocalizedText } from '../types';
import { PART1, L } from './chapters-part1';
import { PART2 } from './chapters-part2';

export const CHAPTERS: Chapter[] = [...PART1, ...PART2].sort((a, b) => a.number - b.number);

export function getChapter(slug: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.slug === slug);
}

export function getChapterByNumber(number: number): Chapter | undefined {
  return CHAPTERS.find((c) => c.number === number);
}

export function searchChapters(query: string, chapters: Chapter[] = CHAPTERS): Chapter[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return chapters.filter((c) => {
    const haystack = [
      ...Object.values(c.title), ...Object.values(c.subtitle),
      ...c.sections.flatMap((s) => Object.values(s.heading)),
      ...c.sections.flatMap((s) => s.paragraphs.flatMap((p) => Object.values(p))),
      c.moduleCode, ...c.glossary.map((g) => g.term),
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

export function scoreQuiz(chapter: Chapter, answers: number[]): { score: number; total: number; correct: QuizItem[] } {
  const total = chapter.quiz.length;
  const correct = chapter.quiz.filter((q, i) => answers[i] === q.correct);
  return { score: correct.length, total, correct };
}

export function pickQuizByLocale(chapter: Chapter, locale: 'en' | 'si' | 'ta'): QuizItem[] {
  // Question prompts and options are authored in all three languages.
  return chapter.quiz;
}

export function chapterTitle(chapter: Chapter, locale: 'en' | 'si' | 'ta'): string {
  return chapter.title[locale] || chapter.title.en;
}

export function formatLocalized(value: LocalizedText | undefined, locale: 'en' | 'si' | 'ta'): string {
  return value?.[locale] || value?.en || '';
}

export { L };
