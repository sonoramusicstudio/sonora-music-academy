export type Language = 'en' | 'si' | 'ta';
export type Theme = 'studio' | 'sepia' | 'high-contrast';

export interface Section {
  id: string;
  heading: string;
  paragraphs: string[];
  diagram?: { caption: string; type: 'wave' | 'spectrum' | 'signal-chain' | 'keyboard' | 'envelope' };
}

export interface Formula {
  label: string;
  expression: string;
  note?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Chapter {
  slug: string;
  moduleLevel: number;
  chapterNumber: number;
  title: Record<Language, string>;
  readingMinutes: number;
  glossary: Record<string, { si: string; ta: string }>;
  objectives: string[];
  introduction: string;
  sections: Section[];
  formulas: Formula[];
  studioExamples: string[];
  audioDemonstrations: { title: string; description: string; frequencyHz?: number; waveform?: OscillatorType }[];
  practicalExperiments: string[];
  commonMistakes: string[];
  summary: string;
  exercises: string[];
  quiz: QuizQuestion[];
  references: string[];
}

export interface ModuleInfo {
  level: number;
  slug: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  topics: string[];
  lessonCount: number;
  dawPath?: boolean;
}

export interface ProgressRecord {
  percent: number;
  completed: boolean;
  updatedAt: string;
}

export interface UserNote {
  id: string;
  chapterSlug: string;
  sectionId: string;
  content: string;
  color: 'amber' | 'mint' | 'coral';
  createdAt: string;
}

export interface Bookmark {
  chapterSlug: string;
  sectionId: string;
  createdAt: string;
}

export interface LocalState {
  version: number;
  language: Language;
  theme: Theme;
  fontSize: number;
  progress: Record<string, ProgressRecord>;
  bookmarks: Bookmark[];
  notes: UserNote[];
  highlights: Record<string, string[]>;
  offlineDownloads: string[];
  quizScores: Record<string, number>;
  pendingSync: { entity: string; payload: unknown; at: string }[];
}
