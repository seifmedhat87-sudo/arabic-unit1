'use client';

import { branches, lessons, questionById, questions } from '@/content';
import { useProgress, earnedBadges } from '@/lib/store';
import { pct, formatTime, weakest, strongest, skillScores } from '@/lib/scoring';
import { Btn, Card, Chip, Bar, Stat, Empty, SectionTitle } from '@/components/UI';

export default function ResultsPage() {
  const { state } = useProgress();
  const attempts = Object.entries(state.attempts).map(([qid, a]) => ({ qid, correct: a.correct }));
  const skills = skillScores(attempts, questionById);
  const done = lessons.filter((l) => state.lessons[l.id]?.status === 'done').length;
  const correct = attempts.filter((a) => a.correct).length;
  const badges = earnedBadges(state);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold sm:text-2xl">نتائجي</h1>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="نقاطي" value={state.points} />
        <Stat label="دروس مكتملة" value={`${done}/${lessons.length}`} />
        <Stat label="إجابات صحيحة" value={`${correct}/${attempts.length}`} />
        <Stat label="نسبة التدريب" value={`${pct(correct, attempts.length)}%`} />
      </div>

      <Card>
        <p className="text-[15px] font-extrabold">خريطة المهارات</p>
        {skills.length ? (
          <div className="mt-3 space-y-2">
            {skills.map((s) => (
              <div key={s.skill}>
                <div className="flex items-center justify-between text-[13px] font-semibold">
                  <span>{s.skill}</span>
                  <span>{s.c}/{s.t} · {s.p}%</span>
                </div>
                <div className="mt-1">
                  <Bar value={s.p} tone={s.p >= 70 ? 'ok' : s.p >= 50 ? 'warn' : 'bad'} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[14px]" style={{ color: 'var(--ink-2)' }}>
            لم تُجب عن أي سؤال بعد. ابدأ من <a className="underline" href="/practice">صفحة التدريب</a>.
          </p>
        )}
        {skills.length ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-ok-100 p-3 text-[13px] dark:bg-emerald-950/60">
              <strong>أقوى مهاراتك: </strong>
              {strongest(skills, 3).map((s) => s.skill).join('، ')}
            </div>
            <div className="rounded-xl bg-warn-100 p-3 text-[13px] dark:bg-orange-950/60">
              <strong>راجع أولاً: </strong>
              {weakest(skills, 3).map((s) => s.skill).join('، ')}
            </div>
          </div>
        ) : null}
      </Card>

      <SectionTitle sub="تُحفظ آخر عشرين نتيجة على هذا الجهاز.">نتائج الاختبارات</SectionTitle>
      {state.exams.length ? (
        <div className="space-y-2">
          {state.exams.map((e) => (
            <details key={e.id} className="rounded-2xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <summary className="cursor-pointer text-[14px] font-bold">
                {new Date(e.at).toLocaleString('ar-EG')} · {e.correct}/{e.total} · {pct(e.correct, e.total)}% · {formatTime(e.durationSec)}
              </summary>
              <div className="mt-3 space-y-2">
                {Object.entries(e.byBranch).map(([b, v]) => (
                  <div key={b}>
                    <div className="flex justify-between text-[12px] font-semibold">
                      <span>{branches.find((x) => x.id === b)?.title ?? b}</span>
                      <span>{v.c}/{v.t}</span>
                    </div>
                    <div className="mt-1">
                      <Bar value={pct(v.c, v.t)} tone={pct(v.c, v.t) >= 70 ? 'ok' : 'warn'} />
                    </div>
                  </div>
                ))}
                <div className="flex flex-wrap gap-1 pt-2">
                  {Object.entries(e.bySkill).map(([s, v]) => (
                    <Chip key={s} tone={pct(v.c, v.t) >= 70 ? 'ok' : 'warn'}>
                      {s} {v.c}/{v.t}
                    </Chip>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </div>
      ) : (
        <Empty title="لا اختبارات محفوظة" sub="ابدأ اختباراً محدداً بوقت من صفحة الاختبار." />
      )}

      <SectionTitle>الشارات التي حققتها</SectionTitle>
      <div className="flex flex-wrap gap-2">
        {badges.length ? badges.map((b) => <Chip key={b.id} tone="ok">{b.emoji} {b.title}</Chip>) : <Chip>لا شارات بعد</Chip>}
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        <Btn href="/practice" tone="soft">تدريب على الضعيف</Btn>
        <Btn href="/exam" tone="ghost">اختبار جديد</Btn>
        <Chip>{questions.length} سؤال في البنك</Chip>
      </div>
    </div>
  );
}
