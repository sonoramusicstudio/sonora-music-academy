import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  addNote, addTutorMessage, clearState, defaultState, exportStateJson,
  loadState, markChapterProgress, overallProgress, recordQuizScore,
  removeNote, saveState, toggleBookmark, toggleOfflineChapter,
} from '@/lib/storage';

// Node has no localStorage — install a minimal in-memory implementation.
beforeAll(() => {
  const store = new Map<string, string>();
  const ls = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => store.clear(),
  };
  Object.defineProperty(globalThis, 'window', { value: { localStorage: ls }, configurable: true });
});

const ALL_SECTIONS = ['introduction', 'core', 'technical', 'summary'];

describe('storage — state lifecycle', () => {
  beforeEach(() => clearState());

  it('starts from a clean default state', () => {
    const state = defaultState();
    expect(state.locale).toBe('en');
    expect(state.progress).toEqual({});
    expect(state.notes).toEqual([]);
    expect(state.offlineChapters).toEqual([]);
    expect(state.quizScores).toEqual([]);
  });

  it('persists and reloads state', () => {
    const state = defaultState();
    state.locale = 'si';
    saveState(state);
    expect(loadState().locale).toBe('si');
  });

  it('clearState resets to defaults', () => {
    saveState({ ...defaultState(), locale: 'ta' });
    clearState();
    expect(loadState().locale).toBe('en');
  });
});

describe('storage — progress tracking', () => {
  beforeEach(() => clearState());

  it('marks sections and computes percent as sections completed / total', () => {
    let state = defaultState();
    state = markChapterProgress(state, 'ch-1', 'introduction', ALL_SECTIONS);
    expect(state.progress['ch-1'].percent).toBe(25);
    expect(state.progress['ch-1'].status).toBe('in_progress');
    state = markChapterProgress(state, 'ch-1', 'core', ALL_SECTIONS);
    state = markChapterProgress(state, 'ch-1', 'technical', ALL_SECTIONS);
    expect(state.progress['ch-1'].percent).toBe(75);
    state = markChapterProgress(state, 'ch-1', 'summary', ALL_SECTIONS);
    expect(state.progress['ch-1'].percent).toBe(100);
    expect(state.progress['ch-1'].status).toBe('completed');
  });

  it('does not double count repeated sections', () => {
    let state = defaultState();
    state = markChapterProgress(state, 'ch-1', 'core', ALL_SECTIONS);
    state = markChapterProgress(state, 'ch-1', 'core', ALL_SECTIONS);
    expect(state.progress['ch-1'].completedSections).toEqual(['core']);
    expect(state.progress['ch-1'].percent).toBe(25);
  });

  it('overallProgress aggregates across chapters', () => {
    let state = defaultState();
    state = markChapterProgress(state, 'a', 'core', ALL_SECTIONS);
    state = markChapterProgress(state, 'b', 'introduction', ALL_SECTIONS);
    state = markChapterProgress(state, 'b', 'core', ALL_SECTIONS);
    // a: 25%, b: 50%, total chapters 2 → (25+50)/2 = 37.5, rounded to 38
    expect(overallProgress(state, 2)).toBe(38);
  });

  it('records quiz scores per chapter', () => {
    let state = defaultState();
    state = recordQuizScore(state, 'ch-1', 3, 5);
    expect(state.quizScores).toHaveLength(1);
    expect(state.quizScores[0]).toMatchObject({ chapterSlug: 'ch-1', score: 3, total: 5 });
  });
});

describe('storage — bookmarks, notes, offline', () => {
  beforeEach(() => clearState());

  it('toggles bookmarks', () => {
    let state = defaultState();
    state = toggleBookmark(state, 'ch-1', 'core', 'Core concepts');
    expect(state.bookmarks).toHaveLength(1);
    state = toggleBookmark(state, 'ch-1', 'core');
    expect(state.bookmarks).toHaveLength(0);
  });

  it('adds and removes notes', () => {
    let state = defaultState();
    state = addNote(state, 'ch-1', 'core', 'Remember the rule of thumb');
    expect(state.notes).toHaveLength(1);
    const id = state.notes[0].id;
    state = removeNote(state, id);
    expect(state.notes).toHaveLength(0);
  });

  it('toggles offline chapter caching', () => {
    let state = defaultState();
    state = toggleOfflineChapter(state, 'ch-1');
    expect(state.offlineChapters).toContain('ch-1');
    state = toggleOfflineChapter(state, 'ch-1');
    expect(state.offlineChapters).not.toContain('ch-1');
  });
});

describe('storage — tutor history & export', () => {
  beforeEach(() => clearState());

  it('appends tutor messages with timestamps', () => {
    let state = defaultState();
    state = addTutorMessage(state, { id: 'u1', role: 'user', content: 'What is EQ?', citations: [] });
    state = addTutorMessage(state, { id: 'a1', role: 'assistant', content: 'Answer…', citations: ['eq-fundamentals#core'] });
    expect(state.tutorHistory).toHaveLength(2);
    expect(state.tutorHistory[0].at).toBeTruthy();
    expect(state.tutorHistory[1].citations).toEqual(['eq-fundamentals#core']);
  });

  it('exports state as parseable JSON', () => {
    let state = defaultState();
    state = toggleBookmark(state, 'ch-1', 'core');
    const json = exportStateJson(state);
    const parsed = JSON.parse(json);
    expect(parsed.app).toBe('SONORA');
    expect(parsed.state.bookmarks).toHaveLength(1);
    expect(parsed.state.locale).toBe('en');
  });
});
