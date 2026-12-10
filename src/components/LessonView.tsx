'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { getLesson, questionsOfLesson, nextLessonOf, branches } from '@/content';
import { useProgress } from '@/lib/store';
import { Btn, Card, Chip, Empty } from './UI';
import { QuestionView } from './QuestionView';
import { Flashcards } from './Flashcards';
import { MindMap } from './MindMap';
import { SpeakButton } from './SpeakButton';
import { pct, difficultyLabels } from '@/lib/scoring';

const TABS = [
  { id: 'explain', label: 'الشرح' },
  { id: 'text', label: 'النص' },
  { id: 'quiz', label: 'أسئلة' },
  { id: 'cards', label: 'بطاقات' },
  { id: 'map', label: 'الخريطة' },
  { id: 'notes', label: 'ملاحظات' },
];

export function LessonView({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId);
  const { state, startLesson, completeLesson, setLastTab, addNote, removeNote, answer } = useProgress();
  const [tab, setTab] = useState('explain');
  const [qi, setQi] = useState(0);
  const [draft, setDraft] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (!lesson || started.current) return;
    started.current = true;
    startLesson(lesson.id);
    const saved = state.lessons[lesson.id]?.lastTab;
    if (saved && TABS.some((t) => t.id === saved)) setTab(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id]);

  if (!lesson) {
    return (
      <div className="space-y-4">
        <Empty title="هذا الدرس غير موجود" sub="ارجع إلى الصفحة الرئيسية واختر مساراً." />
        <Btn href="/">الرئيسية</Btn>
      </div>
    );
  }

  const branch = branches.find((b) => b.id === lesson.branch);
  const qs = questionsOfLesson(lesson.id);
  const next = nextLessonOf(lesson);
  const st = state.lessons[lesson.id]?.status ?? 'new';
  const myNotes = state.notes.filter((n) => n.lessonId === lesson.id);
  const answeredHere = qs.filter((q) => state.attempts[q.id]).length;
  const correctHere = qs.filter((q) => state.attempts[q.id]?.correct).length;
  const rate = state.settings.rate;
  const tabs = TABS.filter((t) => t.id !== 'text' || lesson.text);

  return (
    <div className="space-y-4">
      <Link href={`/track/${lesson.branch}`} className="text-[13px] font-semibold" style={{ color: 'var(--ink-2)' }}>
        ← {branch?.title ?? 'المسار'}
      </Link>

      <div className="rounded-2xl border p-4 sm:p-5" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="brand">{branch?.title}</Chip>
          <Chip>الدرس {lesson.order}</Chip>
          <Chip>{lesson.minutes} دقيقة</Chip>
          <Chip>{difficultyLabels[lesson.difficulty] ?? lesson.difficulty}</Chip>
          {st === 'done' ? <Chip tone="ok">مكتمل</Chip> : null}
        </div>
        <h1 className="mt-3 text-xl font-extrabold leading-9 sm:text-2xl">{lesson.title}</h1>
        <p className="mt-2 text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
          {lesson.goal}
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border p-1" style={{ borderColor: 'var(--line)', scrollbarWidth: 'none' }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setLastTab(lesson.id, t.id);
            }}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-[14px] font-bold transition ${
              tab === t.id ? 'bg-brand-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'explain' ? (
        <div className="space-y-4">
          <Card>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[16px] font-extrabold">ماذا ستتعلم؟</h2>
              <SpeakButton text={`${lesson.title}. ${lesson.goal}. ${lesson.explanation.intro}`} rate={rate} />
            </div>
            <ul className="mt-2 list-disc space-y-1 pe-5 text-[14px] leading-7" style={{ color: 'var(--ink)' }}>
              {lesson.outcomes.map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
            <p className="mt-3 rounded-xl bg-brand-50 p-3 text-[14px] leading-8 dark:bg-brand-950/50">{lesson.explanation.intro}</p>
          </Card>

          <Card>
            <h2 className="text-[16px] font-extrabold">القواعد الأساسية</h2>
            <div className="mt-3 space-y-3">
              {lesson.explanation.rules.map((r, i) => (
                <div key={i} className="rounded-xl border p-3" style={{ borderColor: 'var(--line)' }}>
                  <p className="text-[14px] font-extrabold text-brand-700 dark:text-brand-300">
                    {i + 1}. {r.title}
                  </p>
                  <p className="mt-1 text-[14px] leading-8">{r.body}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-[16px] font-extrabold">أمثلة محلولة</h2>
            <div className="mt-3 space-y-3">
              {lesson.explanation.examples.map((ex, i) => (
                <div key={i} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
                  <p className="text-[15px] font-bold leading-8">{ex.text}</p>
                  <ol className="mt-2 list-decimal space-y-1 pe-5 text-[13px] leading-7" style={{ color: 'var(--ink-2)' }}>
                    {ex.steps.map((s, k) => (
                      <li key={k}>{s}</li>
                    ))}
                  </ol>
                  {ex.note ? <p className="mt-2 text-[13px] font-semibold">ملاحظة: {ex.note}</p> : null}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-[16px] font-extrabold">تحذيرات وأخطاء شائعة</h2>
            <ul className="mt-2 space-y-1.5 text-[14px] leading-7">
              {lesson.explanation.warnings.map((w, i) => (
                <li key={i} className="rounded-lg bg-warn-100 px-3 py-1.5 dark:bg-orange-950/60">
                  ⚠️ {w}
                </li>
              ))}
            </ul>
            <div className="mt-3 rounded-xl border border-dashed p-3 text-[14px] leading-7" style={{ borderColor: 'var(--line)' }}>
              <strong>الخطأ الشائع: </strong>
              {lesson.explanation.commonMistake}
            </div>
          </Card>

          <Card>
            <h2 className="text-[16px] font-extrabold">خلاصة سريعة</h2>
            <ul className="mt-2 space-y-1 text-[14px] leading-7">
              {lesson.explanation.summary.map((s, i) => (
                <li key={i}>✔️ {s}</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn onClick={() => { setTab('quiz'); setLastTab(lesson.id, 'quiz'); }}>اختبر نفسك الآن ({qs.length} سؤال)</Btn>
              {st !== 'done' ? <Btn tone="soft" onClick={() => completeLesson(lesson.id)}>أنهيت الدرس</Btn> : null}
            </div>
          </Card>
        </div>
      ) : null}

      {tab === 'text' && lesson.text ? (
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-extrabold">النص المقرر</h2>
            <SpeakButton text={lesson.text} rate={rate} label="اسمع النص" />
          </div>
          <pre
            dir="rtl"
            className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-[16px] leading-[2.4] dark:bg-slate-900"
            
          >
            {lesson.text}
          </pre>
          {lesson.textNote ? (
            <p className="mt-3 rounded-xl border border-dashed p-3 text-[13px] leading-7" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
              {lesson.textNote}
            </p>
          ) : null}
        </Card>
      ) : null}

      {tab === 'quiz' ? (
        qs.length ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[13px]" style={{ color: 'var(--ink-2)' }}>
              <span>
                أجبت {answeredHere} من {qs.length} · صحيح {correctHere}
              </span>
              <span>{pct(correctHere, answeredHere)}% في هذا الدرس</span>
            </div>
            <QuestionView
              key={qs[qi].id}
              question={qs[qi]}
              index={qi}
              total={qs.length}
              rate={rate}
              saved={state.attempts[qs[qi].id]?.chosen}
              onAnswered={(chosen, correct) => answer(qs[qi].id, chosen, correct)}
              onNext={
                qi < qs.length - 1
                  ? () => setQi(qi + 1)
                  : () => {
                      completeLesson(lesson.id);
                      setTab('cards');
                    }
              }
              nextLabel={qi < qs.length - 1 ? 'السؤال التالي' : 'أنهيت أسئلة الدرس: إلى البطاقات'}
            />
            <div className="flex flex-wrap gap-2">
              <Btn tone="ghost" size="sm" onClick={() => setQi(Math.max(0, qi - 1))} disabled={qi === 0}>
                السابق
              </Btn>
              <Btn tone="ghost" size="sm" onClick={() => setQi(Math.min(qs.length - 1, qi + 1))} disabled={qi === qs.length - 1}>
                التالي
              </Btn>
              {st !== 'done' ? <Btn tone="soft" size="sm" onClick={() => completeLesson(lesson.id)}>أنهيت الدرس</Btn> : null}
            </div>
          </div>
        ) : (
          <Empty title="لا توجد أسئلة لهذا الدرس بعد" />
        )
      ) : null}

      {tab === 'cards' ? (
        <Card>
          <Flashcards cards={lesson.flashcards} title={`بطاقات درس ${lesson.title}`} />
        </Card>
      ) : null}

      {tab === 'map' ? (
        <Card>
          <h2 className="mb-3 text-[16px] font-extrabold">خريطة الدرس</h2>
          <MindMap root={lesson.mindMap} />
        </Card>
      ) : null}

      {tab === 'notes' ? (
        <Card>
          <h2 className="text-[16px] font-extrabold">ملاحظاتي على هذا الدرس</h2>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            placeholder="اكتب ملاحظتك هنا: قاعدة لم أفهمها، مثال أريد تذكره، سؤال أسأله للمعلّم..."
            className="mt-3 w-full rounded-xl border p-3 text-[14px] leading-7"
            style={{ borderColor: 'var(--line)', background: 'transparent', color: 'var(--ink)' }}
          />
          <div className="mt-2 flex gap-2">
            <Btn
              onClick={() => {
                if (!draft.trim()) return;
                addNote(lesson.id, lesson.branch, draft.trim());
                setDraft('');
              }}
              disabled={!draft.trim()}
            >
              احفظ الملاحظة
            </Btn>
            <Btn href="/notes" tone="ghost">
              كل ملاحظاتي
            </Btn>
          </div>
          <div className="mt-4 space-y-2">
            {myNotes.length ? (
              myNotes.map((n) => (
                <div key={n.id} className="rounded-xl border p-3" style={{ borderColor: 'var(--line)' }}>
                  <p className="text-[14px] leading-7">{n.text}</p>
                  <div className="mt-1 flex items-center justify-between text-[12px]" style={{ color: 'var(--ink-2)' }}>
                    <span>{new Date(n.at).toLocaleString('ar-EG')}</span>
                    <button type="button" onClick={() => removeNote(n.id)} className="underline">
                      حذف
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-[13px]" style={{ color: 'var(--ink-2)' }}>
                لا ملاحظات على هذا الدرس بعد.
              </p>
            )}
          </div>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
        {next ? (
          <Btn href={`/lesson/${next.id}`} tone="soft">
            الدرس التالي: {next.title}
          </Btn>
        ) : (
          <Btn href="/exam" tone="soft">
            وصلت لآخر درس: ابدأ الاختبار الشامل
          </Btn>
        )}
        <Btn href={`/practice?lesson=${lesson.id}`} tone="ghost">
          تدريب على هذا الدرس
        </Btn>
      </div>
    </div>
  );
}
