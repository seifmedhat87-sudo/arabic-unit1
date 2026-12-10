'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BranchId, ExamResult, Question } from '@/content/types';
import { branches, questions, questionById } from '@/content';
import { useProgress } from '@/lib/store';
import { buildResult, shuffle, pct, formatTime, bloomLabels, weakest } from '@/lib/scoring';
import { Btn, Card, Chip, Bar, Stat } from '@/components/UI';

type Phase = 'config' | 'run' | 'done';

export default function ExamPage() {
  const { state, saveExam } = useProgress();
  const [phase, setPhase] = useState<Phase>('config');
  const [size, setSize] = useState(20);
  const [scope, setScope] = useState('all');
  const [list, setList] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [startedAt, setStartedAt] = useState(0);

  const begin = () => {
    const pool = scope === 'all' ? questions : questions.filter((q) => q.branch === scope);
    const picked = shuffle(pool).slice(0, Math.min(size, pool.length));
    setList(picked);
    setAnswers({});
    setCur(0);
    setLeft(picked.length * 60);
    setStartedAt(Date.now());
    setResult(null);
    setPhase('run');
  };

  const submit = useCallback(() => {
    const arr = list.map((q) => {
      const chosen = answers[q.id] ?? -1;
      return { qid: q.id, chosen, correct: chosen === q.correctAnswer };
    });
    const r = buildResult(arr, questionById, Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
    setResult(r);
    saveExam(r);
    setPhase('done');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, list, startedAt]);

  useEffect(() => {
    if (phase !== 'run') return;
    const t = window.setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          window.clearInterval(t);
          submit();
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, submit]);

  const answeredCount = useMemo(() => list.filter((q) => answers[q.id] !== undefined).length, [answers, list]);

  if (phase === 'config') {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-extrabold sm:text-2xl">اختبار محدد بوقت</h1>
        <p className="text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
          اختبار شامل بنفس نمط أسئلة الكتاب: أربعة اختيارات، إجابة واحدة صحيحة. الوقت دقيقة لكل سؤال، وتظهر النتيجة بتفصيل
          المسارات والمهارات بعد التسليم.
        </p>
        <Card>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[13px] font-bold">عدد الأسئلة</span>
              <select
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border p-2.5 text-[14px]"
                style={{ borderColor: 'var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
              >
                <option value={20}>20 سؤال · 20 دقيقة</option>
                <option value={30}>30 سؤال · 30 دقيقة</option>
                <option value={40}>40 سؤال · 40 دقيقة</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[13px] font-bold">نطاق الأسئلة</span>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="mt-1 w-full rounded-xl border p-2.5 text-[14px]"
                style={{ borderColor: 'var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
              >
                <option value="all">شامل كل المسارات</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.title} فقط</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Btn onClick={begin} size="lg">ابدأ الاختبار</Btn>
            <Chip tone="brand">الأسئلة تُختار عشوائياً من بنك الأسئلة</Chip>
          </div>
        </Card>
        {state.exams.length ? (
          <Card>
            <p className="text-[14px] font-bold">آخر اختبار</p>
            <p className="mt-1 text-[13px]" style={{ color: 'var(--ink-2)' }}>
              {new Date(state.exams[0].at).toLocaleString('ar-EG')} · {state.exams[0].correct}/{state.exams[0].total} ·{' '}
              {pct(state.exams[0].correct, state.exams[0].total)}%
            </p>
            <div className="mt-2">
              <Btn href="/results" tone="soft" size="sm">كل النتائج</Btn>
            </div>
          </Card>
        ) : null}
      </div>
    );
  }

  if (phase === 'run') {
    const q = list[cur];
    const urgent = left <= 60;
    return (
      <div className="space-y-3">
        <div
          className="sticky top-14 z-20 flex flex-wrap items-center gap-2 rounded-xl border p-2.5 text-[13px] font-bold"
          style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
        >
          <span className={urgent ? 'text-bad-600' : ''}>⏱️ {formatTime(left)}</span>
          <span style={{ color: 'var(--ink-2)' }}>
            أجبت {answeredCount} من {list.length}
          </span>
          <span className="ms-auto flex gap-2">
            <Btn size="sm" tone="ghost" onClick={() => { if (window.confirm('هل تريد تسليم الاختبار الآن؟')) submit(); }}>
              تسليم
            </Btn>
          </span>
        </div>

        <Bar value={pct(answeredCount, list.length)} />

        <div className="rounded-2xl border p-4 sm:p-5" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <div className="mb-2 flex flex-wrap gap-2">
            <Chip tone="brand">سؤال {cur + 1} من {list.length}</Chip>
            <Chip>{branches.find((b) => b.id === q.branch)?.short}</Chip>
          </div>
          {q.passage ? (
            <div className="mb-3 rounded-xl border-r-4 border-brand-500 bg-brand-50 p-3 text-[14px] leading-8 dark:bg-brand-950/50">{q.passage}</div>
          ) : null}
          <h2 className="text-[17px] font-bold leading-8">{q.questionText}</h2>
          <div className="mt-3 grid gap-2">
            {q.options.map((opt, i) => {
              const chosen = answers[q.id] === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                  className={`flex w-full items-start gap-2 rounded-xl border px-3 py-2.5 text-right text-[15px] transition ${
                    chosen ? 'border-brand-600 bg-brand-50 dark:bg-brand-950/60' : ''
                  }`}
                  style={{ borderColor: chosen ? undefined : 'var(--line)' }}
                >
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px] font-bold" style={{ borderColor: 'var(--line)' }}>
                    {i + 1}
                  </span>
                  <span className="leading-7">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Btn tone="soft" size="sm" onClick={() => setCur(Math.max(0, cur - 1))} disabled={cur === 0}>السابق</Btn>
          <Btn tone="soft" size="sm" onClick={() => setCur(Math.min(list.length - 1, cur + 1))} disabled={cur === list.length - 1}>التالي</Btn>
          <span className="ms-auto flex flex-wrap gap-1">
            {list.map((qq, i) => (
              <button
                key={qq.id}
                type="button"
                onClick={() => setCur(i)}
                className={`h-7 w-7 rounded-lg text-[12px] font-bold ${
                  i === cur ? 'bg-brand-600 text-white' : answers[qq.id] !== undefined ? 'bg-ok-100 text-ok-600 dark:bg-emerald-950 dark:text-emerald-300' : 'border'
                }`}
                style={i === cur || answers[qq.id] !== undefined ? undefined : { borderColor: 'var(--line)' }}
                aria-label={`سؤال ${i + 1}`}
              >
                {i + 1}
              </button>
            ))}
          </span>
        </div>
      </div>
    );
  }

  const r = result;
  if (!r) return null;
  const p = pct(r.correct, r.total);
  const weak = weakest(Object.entries(r.bySkill).map(([skill, v]) => ({ skill, c: v.c, t: v.t, p: pct(v.c, v.t) })), 4);

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-extrabold">نتيجة الاختبار</h1>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="الدرجة" value={`${r.correct}/${r.total}`} />
          <Stat label="النسبة" value={`${p}%`} />
          <Stat label="الوقت" value={formatTime(r.durationSec)} />
          <Stat label="التقدير" value={p >= 85 ? 'ممتاز' : p >= 70 ? 'جيد جداً' : p >= 50 ? 'جيد' : 'يحتاج مراجعة'} />
        </div>
        <div className="mt-3">
          <Bar value={p} tone={p >= 70 ? 'ok' : p >= 50 ? 'warn' : 'bad'} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn onClick={() => setPhase('config')}>اختبار جديد</Btn>
          <Btn href="/results" tone="soft">نتائجي المحفوظة</Btn>
          <Btn href="/practice" tone="ghost">تدريب على الضعيف</Btn>
        </div>
      </Card>

      <Card>
        <p className="text-[15px] font-extrabold">التفصيل حسب المسار</p>
        <div className="mt-3 space-y-2">
          {Object.entries(r.byBranch).map(([b, v]) => (
            <div key={b}>
              <div className="flex items-center justify-between text-[13px] font-semibold">
                <span>{branches.find((x) => x.id === b)?.title ?? b}</span>
                <span>{v.c}/{v.t} · {pct(v.c, v.t)}%</span>
              </div>
              <div className="mt-1">
                <Bar value={pct(v.c, v.t)} tone={pct(v.c, v.t) >= 70 ? 'ok' : 'warn'} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <p className="text-[15px] font-extrabold">أهم المهارات للمراجعة</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {weak.map((w) => (
            <Chip key={w.skill} tone={w.p >= 70 ? 'ok' : 'warn'}>
              {w.skill} · {w.p}% ({w.c}/{w.t})
            </Chip>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-7" style={{ color: 'var(--ink-2)' }}>
          راجع الدروس المرتبطة بهذه المهارات، ثم أعد التدريب عليها من صفحة التدريب بفلتر المسار.
        </p>
      </Card>

      <Card>
        <p className="text-[15px] font-extrabold">مراجعة الأسئلة</p>
        <div className="mt-3 space-y-2">
          {r.answers.map((a, idx) => {
            const q = questionById.get(a.qid);
            if (!q) return null;
            return (
              <details key={a.qid} className="rounded-xl border p-3" style={{ borderColor: 'var(--line)' }}>
                <summary className="cursor-pointer text-[14px] font-semibold">
                  <span className={a.correct ? 'text-ok-600' : 'text-bad-600'}>{a.correct ? '✓' : '✕'}</span> {idx + 1}. {q.questionText}
                </summary>
                <div className="mt-2 space-y-1 text-[13px] leading-7">
                  <p>الصحيحة: <strong>{q.options[q.correctAnswer]}</strong></p>
                  {a.chosen >= 0 && a.chosen !== q.correctAnswer ? <p>اختيارك: {q.options[a.chosen]}</p> : null}
                  {a.chosen < 0 ? <p>لم تُجب عن هذا السؤال.</p> : null}
                  <p style={{ color: 'var(--ink-2)' }}>{q.explanation}</p>
                  <p style={{ color: 'var(--ink-2)' }}>{bloomLabels[q.bloomLevel]} · {q.skillTag}</p>
                </div>
              </details>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
