'use client';

import Link from 'next/link';
import { branches, lessonsOf, questionsOfLesson } from '@/content';
import { useProgress } from '@/lib/store';
import { Card, Chip, Bar, Btn, Empty } from './UI';
import { pct, difficultyLabels } from '@/lib/scoring';

export function TrackView({ branchId }: { branchId: string }) {
  const { state } = useProgress();
  const branch = branches.find((b) => b.id === branchId);
  if (!branch) {
    return (
      <div className="space-y-4">
        <Empty title="هذا المسار غير موجود" sub="ارجع إلى الصفحة الرئيسية واختر مساراً من الخمسة." />
        <Btn href="/">الرئيسية</Btn>
      </div>
    );
  }
  const ls = lessonsOf(branch.id);
  const done = ls.filter((l) => state.lessons[l.id]?.status === 'done').length;

  return (
    <div className="space-y-4">
      <Link href="/" className="text-[13px] font-semibold" style={{ color: 'var(--ink-2)' }}>
        ← الرئيسية
      </Link>
      <Card>
        <div className="flex items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-2xl dark:bg-brand-950">{branch.emoji}</span>
          <div>
            <h1 className="text-xl font-extrabold sm:text-2xl">{branch.title}</h1>
            <p className="mt-1 text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
              {branch.description}
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1">
            <Bar value={pct(done, ls.length)} tone={done === ls.length ? 'ok' : 'brand'} />
          </div>
          <span className="text-[13px] font-bold">
            {done}/{ls.length}
          </span>
        </div>
      </Card>

      <div className="grid gap-3">
        {ls.map((l, i) => {
          const st = state.lessons[l.id]?.status ?? 'new';
          return (
            <Link key={l.id} href={`/lesson/${l.id}`} className="block">
              <div className="rounded-2xl border p-4 transition hover:border-brand-400" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <div className="flex items-start gap-3">
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] font-extrabold ${
                      st === 'done' ? 'bg-ok-500 text-white' : st === 'started' ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {st === 'done' ? '✓' : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-extrabold leading-7">{l.title}</p>
                    <p className="mt-1 text-[13px] leading-6" style={{ color: 'var(--ink-2)' }}>
                      {l.goal}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Chip>{l.minutes} دقيقة</Chip>
                      <Chip>{difficultyLabels[l.difficulty] ?? l.difficulty}</Chip>
                      <Chip>{questionsOfLesson(l.id).length} سؤال</Chip>
                      {st === 'done' ? <Chip tone="ok">مكتمل</Chip> : st === 'started' ? <Chip tone="warn">بدأته</Chip> : null}
                      {l.needsTeacherReview ? <Chip tone="warn">راجع النص مع معلّمك</Chip> : null}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <Btn href={`/practice?branch=${branch.id}`} tone="soft">
          تدريب على هذا المسار
        </Btn>
        <Btn href="/exam" tone="ghost">
          اختبار شامل
        </Btn>
      </div>
    </div>
  );
}
