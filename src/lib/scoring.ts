import type { Bloom, BranchId, ExamResult, Question } from '@/content/types';

export function pct(c: number, t: number): number {
  if (t <= 0) return 0;
  return Math.round((c / t) * 100);
}

export function tally<T extends string>(items: T[]): Record<string, { c: number; t: number }> {
  const out: Record<string, { c: number; t: number }> = {};
  for (const k of items) {
    if (!out[k]) out[k] = { c: 0, t: 0 };
    out[k].t += 1;
  }
  return out;
}

export interface SkillScore {
  skill: string;
  c: number;
  t: number;
  p: number;
}

export function skillScores(answers: { qid: string; correct: boolean }[], byId: Map<string, Question>): SkillScore[] {
  const map = new Map<string, { c: number; t: number }>();
  for (const a of answers) {
    const q = byId.get(a.qid);
    if (!q) continue;
    const cur = map.get(q.skillTag) ?? { c: 0, t: 0 };
    cur.t += 1;
    if (a.correct) cur.c += 1;
    map.set(q.skillTag, cur);
  }
  return Array.from(map.entries())
    .map(([skill, v]) => ({ skill, c: v.c, t: v.t, p: pct(v.c, v.t) }))
    .sort((a, b) => b.t - a.t);
}

export function strongest(scores: SkillScore[], n = 3): SkillScore[] {
  return [...scores].sort((a, b) => b.p - a.p || b.t - a.t).slice(0, n);
}

export function weakest(scores: SkillScore[], n = 3): SkillScore[] {
  return [...scores].sort((a, b) => a.p - b.p || b.t - a.t).slice(0, n);
}

export function buildResult(
  answers: { qid: string; chosen: number; correct: boolean }[],
  byId: Map<string, Question>,
  durationSec: number
): ExamResult {
  const byBranch: Record<string, { c: number; t: number }> = {};
  const byBloom: Record<string, { c: number; t: number }> = {};
  const bySkill: Record<string, { c: number; t: number }> = {};
  let correct = 0;
  for (const a of answers) {
    const q = byId.get(a.qid);
    if (!q) continue;
    if (a.correct) correct += 1;
    for (const [bucket, key] of [
      [byBranch, q.branch as BranchId] as const,
      [byBloom, q.bloomLevel as Bloom] as const,
      [bySkill, q.skillTag] as const,
    ]) {
      if (!bucket[key]) bucket[key] = { c: 0, t: 0 };
      bucket[key].t += 1;
      if (a.correct) bucket[key].c += 1;
    }
  }
  return {
    id: `ex-${Date.now()}`,
    at: new Date().toISOString(),
    total: answers.length,
    correct,
    durationSec,
    byBranch,
    byBloom,
    bySkill,
    answers,
  };
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const bloomLabels: Record<Bloom, string> = {
  remember: 'تذكّر',
  understand: 'فهم',
  apply: 'تطبيق',
  analyze: 'تحليل',
  evaluate: 'تقويم',
  create: 'إبداع',
};

export const difficultyLabels: Record<string, string> = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
};

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
