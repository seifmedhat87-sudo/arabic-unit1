'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { BranchId, Question } from '@/content/types';
import { branches, questions, lessonsOf, questionsOfLesson, lessonById } from '@/content';
import { useProgress } from '@/lib/store';
import { shuffle, pct } from '@/lib/scoring';
import { Btn, Card, Chip, Bar, Empty } from '@/components/UI';
import { QuestionView } from '@/components/QuestionView';

const selectStyle = { borderColor: 'var(--line)', background: 'var(--card)', color: 'var(--ink)' };

export default function PracticePage() {
  const { state, answer } = useProgress();
  const [branch, setBranch] = useState('all');
  const [lessonId, setLessonId] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [count, setCount] = useState(10);
  const [onlyNew, setOnlyNew] = useState(false);
  const [session, setSession] = useState<Question[] | null>(null);
  const [i, setI] = useState(0);
  const [stats, setStats] = useState({ c: 0, t: 0 });

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const b = sp.get('branch');
    const l = sp.get('lesson');
    if (b && branches.some((x) => x.id === b)) setBranch(b);
    if (l && lessonById.has(l)) {
      setLessonId(l);
      const les = lessonById.get(l);
      if (les) setBranch(les.branch);
    }
  }, []);

  const pool = useMemo(() => {
    let list = questions;
    if (lessonId !== 'all') list = list.filter((q) => q.lessonId === lessonId);
    else if (branch !== 'all') list = list.filter((q) => q.branch === branch);
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty);
    if (onlyNew) list = list.filter((q) => !state.attempts[q.id]);
    return list;
  }, [branch, lessonId, difficulty, onlyNew, state.attempts]);

  const start = () => {
    setSession(shuffle(pool).slice(0, Math.min(count, pool.length)));
    setI(0);
    setStats({ c: 0, t: 0 });
  };

  if (session && session.length) {
    if (i >= session.length) {
      const p = pct(stats.c, stats.t);
      return (
        <div className="space-y-4">
          <Card>
            <h1 className="text-xl font-extrabold">انتهت جلسة التدريب</h1>
            <p className="mt-2 text-[15px]">
              أجبت {stats.t} سؤالاً، وأصبت في {stats.c} ({p}%).
            </p>
            <div className="mt-3">
              <Bar value={p} tone={p >= 70 ? 'ok' : 'warn'} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn onClick={start}>جلسة جديدة بنفس الفلاتر</Btn>
              <Btn tone="soft" onClick={() => setSession(null)}>تغيير الفلاتر</Btn>
              <Btn tone="ghost" href="/results">نتائجي</Btn>
            </div>
          </Card>
        </div>
      );
    }
    const q = session[i];
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[13px]" style={{ color: 'var(--ink-2)' }}>
          <span>جلسة تدريب · {stats.t} إجابة · صحيح {stats.c}</span>
          <button type="button" className="underline" onClick={() => setSession(null)}>إنهاء الجلسة</button>
        </div>
        <Bar value={pct(i, session.length)} />
        <QuestionView
          key={q.id}
          question={q}
          index={i}
          total={session.length}
          rate={state.settings.rate}
          saved={state.attempts[q.id]?.chosen}
          onAnswered={(chosen, correct) => {
            answer(q.id, chosen, correct);
            setStats((s) => ({ c: s.c + (correct ? 1 : 0), t: s.t + 1 }));
          }}
          onNext={() => setI(i + 1)}
          nextLabel={i === session.length - 1 ? 'إنهاء الجلسة' : 'السؤال التالي'}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold sm:text-2xl">تدريب حر</h1>
      <p className="text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
        اختر المسار أو الدرس ومستوى الصعوبة، وسيبني التطبيق جلسة من الأسئلة بتصحيح فوري وشرح لكل اختيار.
      </p>

      <Card>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[13px] font-bold">المسار</span>
            <select
              value={branch}
              onChange={(e) => { setBranch(e.target.value); setLessonId('all'); }}
              className="mt-1 w-full rounded-xl border p-2.5 text-[14px]"
              style={selectStyle}
            >
              <option value="all">كل المسارات</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.title}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[13px] font-bold">الدرس</span>
            <select
              value={lessonId}
              onChange={(e) => {
                setLessonId(e.target.value);
                const les = lessonById.get(e.target.value);
                if (les) setBranch(les.branch);
              }}
              className="mt-1 w-full rounded-xl border p-2.5 text-[14px]"
              style={selectStyle}
            >
              <option value="all">كل دروس المسار</option>
              {(branch === 'all' ? [] : lessonsOf(branch as BranchId)).map((l) => (
                <option key={l.id} value={l.id}>{l.title}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[13px] font-bold">الصعوبة</span>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="mt-1 w-full rounded-xl border p-2.5 text-[14px]" style={selectStyle}>
              <option value="all">كل المستويات</option>
              <option value="easy">سهل</option>
              <option value="medium">متوسط</option>
              <option value="hard">صعب</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[13px] font-bold">عدد الأسئلة</span>
            <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="mt-1 w-full rounded-xl border p-2.5 text-[14px]" style={selectStyle}>
              {[5, 10, 15, 20, 30, 40].map((n) => (
                <option key={n} value={n}>{n} سؤال</option>
              ))}
            </select>
          </label>
        </div>

        <label className="mt-3 flex items-center gap-2 text-[14px]">
          <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} />
          أسئلة لم أجب عنها فقط
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Btn onClick={start} disabled={pool.length === 0}>
            ابدأ التدريب ({Math.min(count, pool.length)} من {pool.length})
          </Btn>
          <Chip tone={pool.length ? 'brand' : 'bad'}>متاح في الفلاتر: {pool.length} سؤال</Chip>
        </div>
      </Card>

      {lessonId !== 'all' && questionsOfLesson(lessonId).length ? (
        <Card>
          <p className="text-[14px] font-bold">أسئلة هذا الدرس وحالتها</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {questionsOfLesson(lessonId).map((q) => {
              const a = state.attempts[q.id];
              return (
                <Chip key={q.id} tone={a ? (a.correct ? 'ok' : 'bad') : 'default'}>
                  {q.skillTag}
                </Chip>
              );
            })}
          </div>
        </Card>
      ) : null}

      {pool.length === 0 ? <Empty title="لا أسئلة بهذه الفلاتر" sub="جرّب مساراً آخر أو ألغِ خيار «لم أجب عنها فقط»." /> : null}

      <p className="text-[12px]" style={{ color: 'var(--ink-2)' }}>
        للاختبار المحدد بوقت{' '}
        <Link href="/exam" className="underline">اضغط هنا</Link>.
      </p>
    </div>
  );
}
