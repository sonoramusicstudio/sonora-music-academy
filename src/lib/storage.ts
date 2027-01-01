import type { BookmarkRecord, NoteRecord, ProgressRecord, QuizScoreRecord, ReadingTheme } from './types';
import type { Locale } from './types';

const STORAGE_KEY = 'sonora.state.v1';

export interface SonoraState {
  locale: Locale;
  theme: ReadingTheme;
  fontScale: number;
  practiceGoalMinutes: number;
  progress: Record<string, ProgressRecord>;
  bookmarks: BookmarkRecord[];
  notes: NoteRecord[];
  quizScores: QuizScoreRecord[];
  offlineChapters: string[];
  tutorHistory: { id: string; role: 'user' | 'assistant'; content: string; citations: string[]; at: string }[];
  lastVisited: string[];
}

export function defaultState(): SonoraState {
  return {
    locale: 'en', theme: 'midnight', fontScale: 100, practiceGoalMinutes: 15,
    progress: {}, bookmarks: [], notes: [], quizScores: [], offlineChapters: [],
    tutorHistory: [], lastVisited: [],
  };
}

export function loadState(): SonoraState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<SonoraState>;
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

export function saveState(state: SonoraState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* quota or private mode */ }
}

export function clearState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function markChapterProgress(
  state: SonoraState,
  chapterSlug: string,
  sectionKey: string,
  sections: string[],
): SonoraState {
  const completedSections = Array.from(new Set([
    ...(state.progress[chapterSlug]?.completedSections ?? []),
    sectionKey,
  ]));
  const percent = Math.round((completedSections.length / Math.max(1, sections.length)) * 100);
  const record: ProgressRecord = {
    chapterSlug,
    percent,
    completedSections,
    lastSection: sectionKey,
    status: percent >= 100 ? 'completed' : 'in_progress',
    updatedAt: new Date().toISOString(),
  };
  return { ...state, progress: { ...state.progress, [chapterSlug]: record } };
}

export function toggleBookmark(state: SonoraState, chapterSlug: string, sectionKey: string, label = ''): SonoraState {
  const exists = state.bookmarks.some((b) => b.chapterSlug === chapterSlug && b.sectionKey === sectionKey);
  const bookmarks = exists
    ? state.bookmarks.filter((b) => !(b.chapterSlug === chapterSlug && b.sectionKey === sectionKey))
    : [...state.bookmarks, {
        id: `${chapterSlug}:${sectionKey}:${Date.now()}`, chapterSlug, sectionKey, label,
        createdAt: new Date().toISOString(),
      }];
  return { ...state, bookmarks };
}

export function addNote(state: SonoraState, chapterSlug: string, sectionKey: string, content: string, highlight = ''): SonoraState {
  if (!content.trim()) return state;
  const now = new Date().toISOString();
  return {
    ...state,
    notes: [...state.notes, {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      chapterSlug, sectionKey, content: content.trim(), highlight, color: 'brass',
      createdAt: now, updatedAt: now,
    }],
  };
}

export function removeNote(state: SonoraState, id: string): SonoraState {
  return { ...state, notes: state.notes.filter((n) => n.id !== id) };
}

export function recordQuizScore(state: SonoraState, chapterSlug: string, score: number, total: number): SonoraState {
  return {
    ...state,
    quizScores: [...state.quizScores, { chapterSlug, score, total, date: new Date().toISOString() }],
  };
}

export function toggleOfflineChapter(state: SonoraState, slug: string): SonoraState {
  const exists = state.offlineChapters.includes(slug);
  return {
    ...state,
    offlineChapters: exists ? state.offlineChapters.filter((s) => s !== slug) : [...state.offlineChapters, slug],
  };
}

export function overallProgress(state: SonoraState, totalChapters: number): number {
  if (!totalChapters) return 0;
  const sum = Object.values(state.progress).reduce((acc, p) => acc + p.percent, 0);
  return Math.min(100, Math.round(sum / totalChapters));
}

export function addTutorMessage(state: SonoraState, message: Omit<SonoraState['tutorHistory'][number], 'at'>): SonoraState {
  const entry = { ...message, at: new Date().toISOString() };
  return { ...state, tutorHistory: [...state.tutorHistory.slice(-40), entry] };
}

export function clearTutorHistory(state: SonoraState): SonoraState {
  return { ...state, tutorHistory: [] };
}

export function exportStateJson(state: SonoraState): string {
  return JSON.stringify({ app: 'SONORA', version: 1, exportedAt: new Date().toISOString(), state }, null, 2);
}
