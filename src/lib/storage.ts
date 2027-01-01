import type { Bookmark, Language, LocalState, ProgressRecord, Theme, UserNote } from './types';

export const STORAGE_KEY = 'sonora.state.v1';
export const STATE_VERSION = 1;

export function defaultState(): LocalState {
  return {
    version: STATE_VERSION,
    language: 'en',
    theme: 'studio',
    fontSize: 16,
    progress: {},
    bookmarks: [],
    notes: [],
    highlights: {},
    offlineDownloads: [],
    quizScores: {},
    pendingSync: [],
  };
}

export function loadState(storage?: Storage): LocalState {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return defaultState();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<LocalState>;
    return {
      ...defaultState(),
      ...parsed,
      version: STATE_VERSION,
      language: isLanguage(parsed.language) ? parsed.language : 'en',
      theme: isTheme(parsed.theme) ? parsed.theme : 'studio',
      fontSize: typeof parsed.fontSize === 'number' ? Math.min(24, Math.max(13, parsed.fontSize)) : 16,
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      highlights: parsed.highlights && typeof parsed.highlights === 'object' ? parsed.highlights : {},
      offlineDownloads: Array.isArray(parsed.offlineDownloads) ? parsed.offlineDownloads : [],
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
      pendingSync: Array.isArray(parsed.pendingSync) ? parsed.pendingSync : [],
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state: LocalState, storage?: Storage): void {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing / quota exceeded — keep in-memory state.
  }
}

export function isLanguage(v: unknown): v is Language {
  return v === 'en' || v === 'si' || v === 'ta';
}
export function isTheme(v: unknown): v is Theme {
  return v === 'studio' || v === 'sepia' || v === 'high-contrast';
}

export function setProgress(state: LocalState, chapterSlug: string, percent: number): LocalState {
  const pct = Math.min(100, Math.max(0, Math.round(percent)));
  const record: ProgressRecord = {
    percent: pct,
    completed: pct >= 100 || Boolean(state.progress[chapterSlug]?.completed),
    updatedAt: new Date().toISOString(),
  };
  return { ...state, progress: { ...state.progress, [chapterSlug]: record } };
}

export function toggleBookmark(state: LocalState, chapterSlug: string, sectionId: string): LocalState {
  const exists = state.bookmarks.some((b) => b.chapterSlug === chapterSlug && b.sectionId === sectionId);
  const bookmarks: Bookmark[] = exists
    ? state.bookmarks.filter((b) => !(b.chapterSlug === chapterSlug && b.sectionId === sectionId))
    : [...state.bookmarks, { chapterSlug, sectionId, createdAt: new Date().toISOString() }];
  return { ...state, bookmarks };
}

export function addNote(state: LocalState, chapterSlug: string, sectionId: string, content: string, color: UserNote['color'] = 'amber'): LocalState {
  const trimmed = content.trim();
  if (!trimmed) return state;
  const note: UserNote = {
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    chapterSlug, sectionId, content: trimmed.slice(0, 10000), color,
    createdAt: new Date().toISOString(),
  };
  return { ...state, notes: [note, ...state.notes] };
}

export function removeNote(state: LocalState, noteId: string): LocalState {
  return { ...state, notes: state.notes.filter((n) => n.id !== noteId) };
}

export function addHighlight(state: LocalState, chapterSlug: string, sectionId: string): LocalState {
  const existing = state.highlights[sectionId] ?? [];
  const highlights = existing.includes(chapterSlug) ? existing : [...existing, chapterSlug];
  return { ...state, highlights: { ...state.highlights, [sectionId]: highlights } };
}

export function toggleOfflineDownload(state: LocalState, chapterSlug: string): LocalState {
  const has = state.offlineDownloads.includes(chapterSlug);
  return {
    ...state,
    offlineDownloads: has
      ? state.offlineDownloads.filter((s) => s !== chapterSlug)
      : [...state.offlineDownloads, chapterSlug],
  };
}

export function recordQuizScore(state: LocalState, chapterSlug: string, score: number): LocalState {
  return { ...state, quizScores: { ...state.quizScores, [chapterSlug]: Math.max(state.quizScores[chapterSlug] ?? 0, score) } };
}

export function enqueueSync(state: LocalState, entity: string, payload: unknown): LocalState {
  return {
    ...state,
    pendingSync: [...state.pendingSync, { entity, payload, at: new Date().toISOString() }].slice(-200),
  };
}

export function exportState(state: LocalState): string {
  return JSON.stringify(state, null, 2);
}
