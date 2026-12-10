export type BranchId = 'adab' | 'nusus' | 'qiraa' | 'balagha' | 'nahw';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Bloom = 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';

export interface Branch {
  id: BranchId;
  title: string;
  short: string;
  description: string;
  emoji: string;
}

export interface Rule {
  title: string;
  body: string;
}

export interface Example {
  text: string;
  steps: string[];
  note?: string;
}

export interface MindMapNode {
  label: string;
  note?: string;
  children?: MindMapNode[];
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface Lesson {
  id: string;
  branch: BranchId;
  order: number;
  title: string;
  goal: string;
  minutes: number;
  difficulty: Difficulty;
  outcomes: string[];
  explanation: {
    intro: string;
    rules: Rule[];
    examples: Example[];
    warnings: string[];
    commonMistake: string;
    summary: string[];
  };
  text?: string;
  textNote?: string;
  quickQuestionId: string;
  flashcards: Flashcard[];
  mindMap: MindMapNode;
  nextLessonId?: string;
  needsTeacherReview?: boolean;
}

export interface Question {
  id: string;
  branch: BranchId;
  lessonId: string;
  difficulty: Difficulty;
  bloomLevel: Bloom;
  questionText: string;
  passage?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  wrongOptionsAnalysis: string[];
  examTip: string;
  skillTag: string;
}

export interface Note {
  id: string;
  lessonId: string;
  branch: BranchId;
  text: string;
  at: string;
}

export interface Attempt {
  chosen: number;
  correct: boolean;
  at: string;
}

export interface ExamAnswer {
  qid: string;
  chosen: number;
  correct: boolean;
}

export interface ExamResult {
  id: string;
  at: string;
  total: number;
  correct: number;
  durationSec: number;
  byBranch: Record<string, { c: number; t: number }>;
  byBloom: Record<string, { c: number; t: number }>;
  bySkill: Record<string, { c: number; t: number }>;
  answers: ExamAnswer[];
}

export interface LessonState {
  status: 'new' | 'started' | 'done';
  lastTab: string;
  at: string;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  rate: number;
}

export interface ProgressState {
  version: 1;
  lessons: Record<string, LessonState>;
  lastLessonId?: string;
  points: number;
  badges: string[];
  notes: Note[];
  attempts: Record<string, Attempt>;
  exams: ExamResult[];
  settings: Settings;
}
