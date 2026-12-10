'use client';

import Link from 'next/link';
import { useProgress, badgeList } from '@/lib/store';
import { branches, lessons, lessonsOf, questionsOfBranch, totalQuestions } from '@/content';
import { Btn, Card, Chip, Bar, Stat, SectionTitle } from '@/components/UI';
import { pct } from '@/lib/scoring';

export default function HomePage() {
  const { state, resetAll } = useProgress();
  const done = lessons.filter((l) => state.lessons[l.id]?.status === 'done').length;
  const started = lessons.filter((l) => state.lessons[l.id]?.status && state.lessons[l.id]?.status !== 'new').length;
  const answered = Object.keys(state.attempts).length;
  const correct = Object.values(state.attempts).filter((a) => a.correct).length;
  const last = state.lastLessonId ? lessons.find((l) => l.id === state.lastLessonId) : undefined;
  const overall = pct(done, lessons.length);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border p-5 sm:p-7" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
        <Chip tone="brand">الصف الأول الثانوي · الفصل الدراسي الأول</Chip>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">
          الوحدة الأولى: خمسة مسارات، شرح مبسّط، وتدريب يشبه أسئلة الامتحان
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-8" style={{ color: 'var(--ink-2)' }}>
          النطاق والقطع المقررة من الكتاب الوزاري، والشرح وصياغة الأسئلة من إعداد المنصة. كل درس فيه شرح، وأمثلة، وأسئلة
          بتصحيح فوري، وبطاقات مراجعة، وخريطة ذهنية، وملاحظاتك الخاصة.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {last ? (
            <Btn href={`/lesson/${last.id}`} size="lg">
              كمّل من حيث توقفت: {last.title}
            </Btn>
          ) : (
            <Btn href="/lesson/adab-1" size="lg">
              ابدأ من أول درس
            </Btn>
          )}
          <Btn href="/exam" tone="soft" size="lg">
            اختبار محدد الوقت
          </Btn>
          <Btn href="/tutor" tone="ghost" size="lg">
            اسأل المعلّم
          </Btn>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="دروس الوحدة" value={lessons.length} />
        <Stat label="سؤال تدريبي" value={totalQuestions} />
        <Stat label="دروس أنهيتها" value={`${done}/${lessons.length}`} />
        <Stat label="إجابات صحيحة" value={correct} hint={answered ? `من ${answered} محاولة` : 'لم تجب بعد'} />
      </div>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[15px] font-extrabold">تقدّمك في الوحدة</p>
            <p className="text-[13px]" style={{ color: 'var(--ink-2)' }}>
              {overall}% مكتمل · {started} درس بدأته
            </p>
          </div>
          <span className="text-2xl font-extrabold text-brand-700 dark:text-brand-300">{overall}%</span>
        </div>
        <div className="mt-3">
          <Bar value={overall} />
        </div>
      </Card>

      <SectionTitle sub="اختر المسار الذي تريد دراسته، وستجد داخله الدروس بالترتيب.">المسارات</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        {branches.map((b) => {
          const ls = lessonsOf(b.id);
          const d = ls.filter((l) => state.lessons[l.id]?.status === 'done').length;
          return (
            <Link key={b.id} href={`/track/${b.id}`} className="block">
              <div className="h-full rounded-2xl border p-4 transition hover:border-brand-400 hover:shadow-sm" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-xl dark:bg-brand-950">{b.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-extrabold">{b.title}</p>
                    <p className="mt-1 text-[13px] leading-6" style={{ color: 'var(--ink-2)' }}>
                      {b.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: 'var(--ink-2)' }}>
                      <Chip>{ls.length} دروس</Chip>
                      <Chip>{questionsOfBranch(b.id).length} سؤال</Chip>
                      <Chip tone={d === ls.length ? 'ok' : 'default'}>{d === ls.length ? 'مكتمل' : `${d}/${ls.length}`}</Chip>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <Bar value={pct(d, ls.length)} tone={d === ls.length ? 'ok' : 'brand'} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <SectionTitle sub="تظهر الشارة عند تحقيق شرطها، وتُحفظ مع تقدمك على هذا الجهاز.">الشارات</SectionTitle>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {badgeList.map((b) => {
          const owned = state.badges.includes(b.id);
          return (
            <div
              key={b.id}
              className={`rounded-2xl border p-3 ${owned ? '' : 'opacity-55'}`}
              style={{ background: 'var(--card)', borderColor: owned ? '#6366f1' : 'var(--line)' }}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{b.emoji}</span>
                <p className="text-[14px] font-bold">{b.title}</p>
                {owned ? <span className="ms-auto text-[11px] font-bold text-ok-600">مُحققة</span> : null}
              </div>
              <p className="mt-1 text-[12px] leading-5" style={{ color: 'var(--ink-2)' }}>
                {b.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <Btn href="/practice" tone="soft">
          تدريب حر بالفلاتر
        </Btn>
        <Btn href="/cards" tone="ghost">
          مراجعة البطاقات
        </Btn>
        <Btn href="/notes" tone="ghost">
          ملاحظاتي
        </Btn>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('سيتم حذف تقدمك وملاحظاتك ونتائج اختباراتك من هذا الجهاز. هل تريد المتابعة؟')) resetAll();
          }}
          className="ms-auto text-[12px] underline"
          style={{ color: 'var(--ink-2)' }}
        >
          إعادة ضبط التقدم
        </button>
      </div>
    </div>
  );
}
