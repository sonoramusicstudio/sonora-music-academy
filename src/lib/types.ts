export type Locale = 'en' | 'si' | 'ta';
export type ReadingTheme = 'midnight' | 'paper' | 'sepia';
export type Difficulty = 'foundation' | 'intermediate' | 'advanced';

export interface LocalizedText {
  en: string;
  si: string;
  ta: string;
}

export interface GlossaryEntry {
  term: string;
  si: string;
  ta: string;
  definition: string;
}

export interface QuizItem {
  id: string;
  prompt: LocalizedText;
  options: LocalizedText[];
  correct: number;
  explanation: LocalizedText;
}

export interface AudioDemo {
  id: string;
  title: LocalizedText;
  description: string;
  kind: 'tone' | 'eq' | 'compression' | 'rhythm' | 'chord' | 'noise';
  frequency?: number;
  durationMs?: number;
}

export interface DiagramSpec {
  id: string;
  caption: LocalizedText;
  kind: 'wave' | 'spectrum' | 'signal-chain' | 'adsr' | 'piano' | 'room';
}

export interface Formula {
  label: string;
  expression: string;
  note: string;
}

export interface ChapterSection {
  key: string;
  heading: LocalizedText;
  paragraphs: LocalizedText[];
  bullets?: LocalizedText[];
  callout?: LocalizedText;
}

export interface Chapter {
  slug: string;
  number: number;
  moduleCode: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  difficulty: Difficulty;
  minutes: number;
  objectives: LocalizedText[];
  sections: ChapterSection[];
  formulas: Formula[];
  diagrams: DiagramSpec[];
  studioExample: LocalizedText;
  audioDemos: AudioDemo[];
  commonMistakes: LocalizedText[];
  experiment: LocalizedText;
  summary: LocalizedText[];
  exercises: LocalizedText[];
  quiz: QuizItem[];
  references: string[];
  glossary: GlossaryEntry[];
}

export interface CurriculumModule {
  code: string;
  title: LocalizedText;
  summary: LocalizedText;
  topics: string[];
  level: number;
}

export interface DawPath {
  id: string;
  name: string;
  version: string;
  versionNote: LocalizedText;
  description: LocalizedText;
  lessons: { title: string; versionSpecific: boolean; notes: string }[];
}

export interface ProgressRecord {
  chapterSlug: string;
  percent: number;
  completedSections: string[];
  lastSection: string;
  status: 'in_progress' | 'completed';
  updatedAt: string;
}

export interface BookmarkRecord {
  id: string;
  chapterSlug: string;
  sectionKey: string;
  label: string;
  createdAt: string;
}

export interface NoteRecord {
  id: string;
  chapterSlug: string;
  sectionKey: string;
  content: string;
  highlight?: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuizScoreRecord {
  chapterSlug: string;
  score: number;
  total: number;
  date: string;
}
