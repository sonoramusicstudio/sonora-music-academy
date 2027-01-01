'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Locale, ReadingTheme } from './types';
import {
  addNote as sAddNote, addTutorMessage as sAddTutor, clearTutorHistory as sClearTutor,
  defaultState, loadState, markChapterProgress,
  recordQuizScore as sRecordQuiz, removeNote as sRemoveNote, saveState,
  toggleBookmark as sToggleBookmark, toggleOfflineChapter as sToggleOffline,
  type SonoraState,
} from './storage';
import { getCurrentUser, getUserRole, pullProgressFromCloud, pushProgressToCloud, supabase } from './supabase';

interface SonoraContextValue {
  state: SonoraState;
  ready: boolean;
  online: boolean;
  userEmail: string | null;
  role: 'student' | 'instructor' | 'admin';
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ReadingTheme) => void;
  setFontScale: (scale: number) => void;
  setPracticeGoal: (minutes: number) => void;
  visitChapter: (slug: string) => void;
  completeSection: (slug: string, sectionKey: string, allSections: string[]) => void;
  toggleBookmark: (slug: string, sectionKey: string, label?: string) => void;
  addNote: (slug: string, sectionKey: string, content: string, highlight?: string) => void;
  removeNote: (id: string) => void;
  recordQuizScore: (slug: string, score: number, total: number) => void;
  toggleOffline: (slug: string) => void;
  addTutorMessage: (message: { id: string; role: 'user' | 'assistant'; content: string; citations: string[] }) => void;
  clearTutor: () => void;
  refreshAuth: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const SonoraContext = createContext<SonoraContextValue | null>(null);

export function SonoraProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SonoraState>(defaultState());
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [role, setRole] = useState<'student' | 'instructor' | 'admin'>('student');

  const update = useCallback((fn: (prev: SonoraState) => SonoraState) => {
    setState((prev) => {
      const next = fn(prev);
      saveState(next);
      return next;
    });
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      setUserEmail(user?.email ?? null);
      setRole(user ? await getUserRole(user.id) : 'student');
    } catch {
      setUserEmail(null);
      setRole('student');
    }
  }, []);

  const syncNow = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      if (!user || !supabase) return;
      const cloud = await pullProgressFromCloud(user.id);
      setState((prev) => {
        const merged = { ...prev.progress };
        for (const row of cloud) {
          const local = merged[row.slug];
          const localTime = local ? Date.parse(local.updatedAt) : 0;
          // Conflict policy: newer record wins; ties prefer cloud.
          if (!local || localTime === 0) {
            merged[row.slug] = { chapterSlug: row.slug, percent: row.percent, completedSections: row.completedSections, lastSection: row.lastSection, status: row.status, updatedAt: new Date().toISOString() };
          }
        }
        const next = { ...prev, progress: merged };
        saveState(next);
        return next;
      });
      // Push local-only or newer local changes
      for (const [slug, rec] of Object.entries(state.progress)) {
        if (!cloud.some((c) => c.slug === slug)) {
          await pushProgressToCloud(user.id, slug, rec);
        }
      }
    } catch { /* offline or auth expired */ }
  }, [state.progress]);

  useEffect(() => {
    setState(loadState());
    setReady(true);
    setOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    const onOnline = () => { setOnline(true); void syncNow(); };
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    void refreshAuth();
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    const user = getCurrentUser();
    void user.then((u) => {
      if (u) {
        const latest = state.progress[Object.keys(state.progress).pop() ?? ''];
        if (latest) void pushProgressToCloud(u.id, latest.chapterSlug, latest);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.progress, ready]);

  const value: SonoraContextValue = {
    state, ready, online, userEmail, role,
    setLocale: (locale) => update((s) => ({ ...s, locale })),
    setTheme: (theme) => update((s) => ({ ...s, theme })),
    setFontScale: (fontScale) => update((s) => ({ ...s, fontScale })),
    setPracticeGoal: (practiceGoalMinutes) => update((s) => ({ ...s, practiceGoalMinutes })),
    visitChapter: (slug) => update((s) => ({ ...s, lastVisited: [slug, ...s.lastVisited.filter((x) => x !== slug)].slice(0, 8) })),
    completeSection: (slug, sectionKey, allSections) => update((s) => markChapterProgress(s, slug, sectionKey, allSections)),
    toggleBookmark: (slug, sectionKey, label) => update((s) => sToggleBookmark(s, slug, sectionKey, label)),
    addNote: (slug, sectionKey, content, highlight) => update((s) => sAddNote(s, slug, sectionKey, content, highlight)),
    removeNote: (id) => update((s) => sRemoveNote(s, id)),
    recordQuizScore: (slug, score, total) => update((s) => sRecordQuiz(s, slug, score, total)),
    toggleOffline: (slug) => update((s) => sToggleOffline(s, slug)),
    addTutorMessage: (message) => update((s) => sAddTutor(s, message)),
    clearTutor: () => update((s) => sClearTutor(s)),
    refreshAuth, syncNow,
  };

  return <SonoraContext.Provider value={value}>{children}</SonoraContext.Provider>;
}

export function useSonora(): SonoraContextValue {
  const ctx = useContext(SonoraContext);
  if (!ctx) throw new Error('useSonora must be used inside SonoraProvider');
  return ctx;
}
