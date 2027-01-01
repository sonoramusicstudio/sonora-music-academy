'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Language, LocalState, Theme } from './types';
import type { User } from '@supabase/supabase-js';
import {
  addHighlight, addNote, defaultState, enqueueSync, exportState, loadState,
  recordQuizScore, removeNote, saveState, setProgress, toggleBookmark, toggleOfflineDownload,
} from './storage';
import { getCurrentUser, pullProgress, upsertProgress } from './supabase';

interface SonoraContextValue {
  state: LocalState;
  user: User | null;
  online: boolean;
  ready: boolean;
  setLanguage: (l: Language) => void;
  setTheme: (t: Theme) => void;
  setFontSize: (n: number) => void;
  updateProgress: (chapterSlug: string, percent: number) => void;
  toggleBookmark: (chapterSlug: string, sectionId: string) => void;
  addNote: (chapterSlug: string, sectionId: string, content: string) => void;
  deleteNote: (id: string) => void;
  highlightSection: (chapterSlug: string, sectionId: string) => void;
  toggleDownload: (chapterSlug: string) => void;
  recordQuiz: (chapterSlug: string, score: number) => void;
  refreshUser: () => Promise<void>;
  exportBackup: () => string;
}

const SonoraContext = createContext<SonoraContextValue | null>(null);

export function SonoraProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LocalState>(defaultState());
  const [user, setUser] = useState<User | null>(null);
  const [online, setOnline] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadState());
    setOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    setReady(true);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const refreshUser = useCallback(async () => {
    const u = await getCurrentUser();
    setUser(u);
    if (u) {
      const cloud = await pullProgress();
      if (cloud) {
        setState((prev) => {
          const progress = { ...prev.progress };
          for (const [slug, rec] of Object.entries(cloud)) {
            const local = progress[slug];
            // Conflict rule: newer local progress wins; otherwise take cloud.
            if (!local || new Date(rec.updatedAt || 0).getTime() >= new Date(local.updatedAt).getTime()) {
              progress[slug] = { ...rec, updatedAt: new Date().toISOString() };
            }
          }
          return { ...prev, progress };
        });
      }
    }
  }, []);

  useEffect(() => { void refreshUser(); }, [refreshUser]);

  const commit = useCallback((updater: (s: LocalState) => LocalState) => {
    setState((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const updateProgress = useCallback((slug: string, percent: number) => {
    commit((s) => enqueueSync(setProgress(s, slug, percent), 'progress', { slug, percent }));
    void upsertProgress(slug, percent, percent >= 100);
  }, [commit]);

  const value = useMemo<SonoraContextValue>(() => ({
    state, user, online, ready,
    setLanguage: (language) => commit((s) => ({ ...s, language })),
    setTheme: (theme) => commit((s) => ({ ...s, theme })),
    setFontSize: (fontSize) => commit((s) => ({ ...s, fontSize })),
    updateProgress,
    toggleBookmark: (slug, sectionId) => commit((s) => toggleBookmark(s, slug, sectionId)),
    addNote: (slug, sectionId, content) => commit((s) => addNote(s, slug, sectionId, content)),
    deleteNote: (id) => commit((s) => removeNote(s, id)),
    highlightSection: (slug, sectionId) => commit((s) => addHighlight(s, slug, sectionId)),
    toggleDownload: (slug) => commit((s) => toggleOfflineDownload(s, slug)),
    recordQuiz: (slug, score) => commit((s) => recordQuizScore(s, slug, score)),
    refreshUser,
    exportBackup: () => exportState(state),
  }), [state, user, online, ready, commit, updateProgress, refreshUser]);

  return <SonoraContext.Provider value={value}>{children}</SonoraContext.Provider>;
}

export function useSonora(): SonoraContextValue {
  const ctx = useContext(SonoraContext);
  if (!ctx) throw new Error('useSonora must be used inside SonoraProvider');
  return ctx;
}
