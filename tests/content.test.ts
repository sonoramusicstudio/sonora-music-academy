import { describe, expect, it } from 'vitest';
import {
  CHAPTERS, chapterTitle, formatLocalized, getChapter, getChapterByNumber,
  pickQuizByLocale, scoreQuiz, searchChapters,
} from '@/lib/content/chapters';
import { CURRICULUM, DAW_PATHS } from '@/lib/content/curriculum';
import { LOCALES, t } from '@/lib/i18n';
import type { Chapter } from '@/lib/types';

const REQUIRED_SECTION_KEYS = ['introduction', 'core', 'technical'];

describe('curriculum', () => {
  it('defines exactly 12 modules', () => {
    expect(CURRICULUM).toHaveLength(12);
    const codes = CURRICULUM.map((m) => m.code);
    expect(codes).toEqual(Array.from({ length: 12 }, (_, i) => `M${String(i + 1).padStart(2, '0')}`));
  });

  it('defines three DAW paths with Cubase 5 version awareness', () => {
    expect(DAW_PATHS).toHaveLength(3);
    const cubase = DAW_PATHS.find((d) => d.id === 'cubase5');
    expect(cubase?.version).toContain('5');
    expect(cubase?.lessons.every((l) => l.versionSpecific)).toBe(true);
  });

  it('module titles and summaries are localized in all three languages', () => {
    for (const m of CURRICULUM) {
      for (const loc of LOCALES) {
        expect(m.title[loc.code]).toBeTruthy();
        expect(m.summary[loc.code]).toBeTruthy();
      }
    }
  });
});

describe('chapters — textbook standard', () => {
  it('has 10 authored chapters', () => {
    expect(CHAPTERS.length).toBeGreaterThanOrEqual(10);
  });

  it('chapters are sorted by number and uniquely slugged', () => {
    for (let i = 1; i < CHAPTERS.length; i++) {
      expect(CHAPTERS[i].number).toBeGreaterThan(CHAPTERS[i - 1].number);
    }
    const slugs = CHAPTERS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every chapter satisfies the 15-part textbook structure', () => {
    for (const ch of CHAPTERS) {
      expect(ch.objectives.length).toBeGreaterThanOrEqual(3);
      expect(ch.sections.length).toBeGreaterThanOrEqual(3);
      expect(ch.formulas.length).toBeGreaterThanOrEqual(1);
      expect(ch.diagrams.length).toBeGreaterThanOrEqual(1);
      expect(ch.studioExample.en.length).toBeGreaterThan(20);
      expect(ch.audioDemos.length).toBeGreaterThanOrEqual(1);
      expect(ch.commonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(ch.experiment.en.length).toBeGreaterThan(20);
      expect(ch.summary.length).toBeGreaterThanOrEqual(2);
      expect(ch.exercises.length).toBeGreaterThanOrEqual(2);
      expect(ch.quiz.length).toBeGreaterThanOrEqual(2);
      expect(ch.references.length).toBeGreaterThanOrEqual(1);
      expect(ch.glossary.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('core sections carry the standard keys', () => {
    for (const ch of CHAPTERS) {
      const keys = ch.sections.map((s) => s.key);
      for (const required of REQUIRED_SECTION_KEYS) {
        expect(keys).toContain(required);
      }
    }
  });

  it('quiz items are well-formed with a unique correct index', () => {
    for (const ch of CHAPTERS) {
      for (const q of ch.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(q.options.length);
        expect(q.explanation.en.length).toBeGreaterThan(10);
      }
    }
  });

  it('all localized strings are present in every language', () => {
    for (const ch of CHAPTERS) {
      for (const loc of LOCALES) {
        expect(ch.title[loc.code]).toBeTruthy();
        expect(ch.subtitle[loc.code]).toBeTruthy();
        expect(ch.studioExample[loc.code]).toBeTruthy();
        expect(ch.experiment[loc.code]).toBeTruthy();
        expect(ch.summary.length).toBeGreaterThan(0);
        expect(ch.summary.every((sum) => sum[loc.code])).toBe(true);
      }
    }
  });

  it('glossary entries carry Sinhala and Tamil translations', () => {
    for (const ch of CHAPTERS) {
      for (const g of ch.glossary) {
        expect(g.si.length).toBeGreaterThan(0);
        expect(g.ta.length).toBeGreaterThan(0);
        expect(g.definition.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('chapter helpers', () => {
  it('looks up chapters by slug and number', () => {
    const first = CHAPTERS[0];
    expect(getChapter(first.slug)?.slug).toBe(first.slug);
    expect(getChapterByNumber(first.number)?.number).toBe(first.number);
    expect(getChapter('does-not-exist')).toBeUndefined();
  });

  it('searches chapters by keyword', () => {
    const eq = searchChapters('equalization');
    expect(eq.length).toBeGreaterThan(0);
    expect(eq.some((c) => c.slug.includes('eq'))).toBe(true);
    const none = searchChapters('zzz-nothing-matches-this');
    expect(none).toEqual([]);
  });

  it('scores quizzes correctly', () => {
    const ch = CHAPTERS[0];
    const answers = ch.quiz.map((q) => q.correct);
    const result = scoreQuiz(ch, answers);
    expect(result.score).toBe(result.total);
    expect(result.correct).toHaveLength(ch.quiz.length);
  });

  it('picks quizzes per locale and renders localized titles', () => {
    const ch = CHAPTERS[0];
    for (const loc of LOCALES) {
      expect(pickQuizByLocale(ch, loc.code).length).toBe(ch.quiz.length);
      expect(chapterTitle(ch, loc.code).length).toBeGreaterThan(0);
    }
  });

  it('formatLocalized falls back to English', () => {
    expect(formatLocalized({ en: 'Hello', si: 'හලෝ', ta: 'வணக்கம்' }, 'si')).toBe('හලෝ');
    expect(formatLocalized({ en: 'Hello' }, 'ta')).toBe('Hello');
  });

  it('t() falls back to English when a translation is missing', () => {
    expect(t({ en: 'Fallback' }, 'si')).toBe('Fallback');
  });
});

describe('chapter module coverage', () => {
  it('every chapter maps to a defined curriculum module', () => {
    const codes = new Set(CURRICULUM.map((m) => m.code));
    for (const ch of CHAPTERS) {
      expect(codes.has(ch.moduleCode)).toBe(true);
    }
  });
});
