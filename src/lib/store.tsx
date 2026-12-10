'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ExamResult, ProgressState } from '@/content/types';
import { emptyState, loadState, saveState } from './storage';

export interface BadgeDef {
  id: string;
  title: string;
  desc: string;
  emoji: string;
}

export const badgeList: BadgeDef[] = [
  { id: 'first-lesson', title: 'أول خطوة', desc: 'فتحت أول درس وبدأت القراءة.', emoji: '🚩' },
  { id: 'five-lessons', title: 'خمسة دروس', desc: 'أنهيت خمسة دروس من الوحدة.', emoji: '📚' },
  { id: 'branch-done', title: 'مسار كامل', desc: 'أنهيت كل دروس مسار واحد.', emoji: '🏅' },
  { id: 'answers-20', title: 'عشرون إجابة', desc: 'أجبت عشرين سؤالاً إجابة صحيحة.', emoji: '🎯' },
  { id: 'first-exam', title: 'أول اختبار', desc: 'أتممت أول اختبار محدد الوقت.', emoji: '⏱️' },
  { id: 'exam-80', title: 'متفوق', desc: 'حصلت على 80% أو أكثر في اختبار.', emoji: '🌟' },
];

interface Ctx {
  state: ProgressState;
  ready: boolean;
  setTheme: (t: ProgressState['settings']['theme']) => void;
  setRate: (r: number) => void;
  startLesson: (id: string) => void;
  completeLesson: (id: string) => void;
  setLastTab: (id: string, tab: string) => void;
  answer: (qid: string, chosen: number, correct: boolean) => void;
  addNote: (lessonId: string, branch: string, text: string) => void;
  removeNote: (id: string) => void;
  saveExam: (r: ExamResult) => void;
  resetAll: () => void;
}

const ProgressCtx = createContext<Ctx | null>(null);

function correctCount(state: ProgressState): number {
  return Object.values(state.attempts).filter((a) => a && a.correct).length;
}

function withBadges(s: ProgressState): ProgressState {
  const earned = new Set(s.badges);
  const doneLessons = Object.values(s.lessons).filter((l) => l.status === 'done').length;
  const started = Object.values(s.lessons).filter((l) => l.status !== 'new').length;
  if (started >= 1) earned.add('first-lesson');
  if (doneLessons >= 5) earned.add('five-lessons');
  if (correctCount(s) >= 20) earned.add('answers-20');
  if (s.exams.length >= 1) earned.add('first-exam');
  if (s.exams.some((e) => e.total > 0 && e.correct / e.total >= 0.8)) earned.add('exam-80');
  return { ...s, badges: Array.from(earned) };
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProgressState>(emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveState(state);
  }, [state, ready]);

  const update = useCallback((fn: (s: ProgressState) => ProgressState) => {
    setState((prev) => withBadges(fn(prev)));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      state,
      ready,
      setTheme: (theme) =>
        update((s) => ({ ...s, settings: { ...s.settings, theme } })),
      setRate: (rate) => update((s) => ({ ...s, settings: { ...s.settings, rate } })),
      startLesson: (id) =>
        update((s) => {
          const cur = s.lessons[id];
          return {
            ...s,
            lastLessonId: id,
            lessons: {
              ...s.lessons,
              [id]: { status: cur && cur.status === 'done' ? 'done' : 'started', lastTab: cur?.lastTab ?? 'explain', at: new Date().toISOString() },
            },
          };
        }),
      completeLesson: (id) =>
        update((s) => {
          const cur = s.lessons[id];
          const already = cur?.status === 'done';
          return {
            ...s,
            lastLessonId: id,
            points: already ? s.points : s.points + 5,
            lessons: {
              ...s.lessons,
              [id]: { status: 'done', lastTab: cur?.lastTab ?? 'explain', at: new Date().toISOString() },
            },
          };
        }),
      setLastTab: (id, tab) =>
        update((s) => ({
          ...s,
          lessons: {
            ...s.lessons,
            [id]: {
              status: s.lessons[id]?.status ?? 'started',
              lastTab: tab,
              at: s.lessons[id]?.at ?? new Date().toISOString(),
            },
          },
        })),
      answer: (qid, chosen, correct) =>
        update((s) => {
          const prev = s.attempts[qid];
          const gain = correct && !prev?.correct ? 2 : 0;
          return {
            ...s,
            points: s.points + gain,
            attempts: { ...s.attempts, [qid]: { chosen, correct, at: new Date().toISOString() } },
          };
        }),
      addNote: (lessonId, branch, text) =>
        update((s) => ({
          ...s,
          notes: [
            {
              id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              lessonId,
              branch: branch as ProgressState['notes'][number]['branch'],
              text,
              at: new Date().toISOString(),
            },
            ...s.notes,
          ],
        })),
      removeNote: (id) => update((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) })),
      saveExam: (r) => update((s) => ({ ...s, exams: [r, ...s.exams].slice(0, 20), points: s.points + r.correct })),
      resetAll: () => setState({ ...emptyState, settings: state.settings }),
    }),
    [state, ready, update]
  );

  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressCtx);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}

export function earnedBadges(state: ProgressState): BadgeDef[] {
  return badgeList.filter((b) => state.badges.includes(b.id));
}
