import type { ProgressState } from '@/content/types';

const KEY = 'ar1:state:v1';

export const emptyState: ProgressState = {
  version: 1,
  lessons: {},
  points: 0,
  badges: [],
  notes: [],
  attempts: {},
  exams: [],
  settings: { theme: 'system', rate: 1 },
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function normalize(raw: unknown): ProgressState {
  if (!isRecord(raw) || raw.version !== 1) return { ...emptyState };
  const s = raw as unknown as ProgressState;
  return {
    version: 1,
    lessons: isRecord(s.lessons) ? s.lessons : {},
    lastLessonId: typeof s.lastLessonId === 'string' ? s.lastLessonId : undefined,
    points: typeof s.points === 'number' && Number.isFinite(s.points) ? s.points : 0,
    badges: Array.isArray(s.badges) ? s.badges.filter((b) => typeof b === 'string') : [],
    notes: Array.isArray(s.notes) ? s.notes.filter((n) => isRecord(n) && typeof n.text === 'string') : [],
    attempts: isRecord(s.attempts) ? s.attempts : {},
    exams: Array.isArray(s.exams) ? s.exams : [],
    settings: {
      theme: s.settings && ['light', 'dark', 'system'].includes(s.settings.theme) ? s.settings.theme : 'system',
      rate: s.settings && typeof s.settings.rate === 'number' ? s.settings.rate : 1,
    },
  };
}

export function loadState(): ProgressState {
  if (typeof window === 'undefined') return { ...emptyState };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...emptyState };
    return normalize(JSON.parse(raw));
  } catch {
    return { ...emptyState };
  }
}

export function saveState(state: ProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* التخزين ممتلئ أو محجوب: نتجاهل بهدوء ولا نكسر التطبيق */
  }
}

export function exportState(state: ProgressState): string {
  return JSON.stringify(state, null, 2);
}

export function clearState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
