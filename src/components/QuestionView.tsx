'use client';

import { useMemo, useState } from 'react';
import type { Question } from '@/content/types';
import { difficultyLabels, bloomLabels } from '@/lib/scoring';
import { Chip, Btn } from './UI';
import { SpeakButton } from './SpeakButton';

export function QuestionView({
  question,
  index,
  total,
  onAnswered,
  onNext,
  nextLabel = 'التالي',
  rate = 1,
  saved,
}: {
  question: Question;
  index: number;
  total: number;
  onAnswered?: (chosen: number, correct: boolean) => void;
  onNext?: () => void;
  nextLabel?: string;
  rate?: number;
  saved?: number;
}) {
  const [chosen, setChosen] = useState<number | null>(saved ?? null);
  const answered = chosen !== null;
  const correct = answered && chosen === question.correctAnswer;
  // wrongOptionsAnalysis يحمل ثلاثة تفسيرات للاختيارات الخاطئة بترتيب ظهورها
  const wrongIdx =
    chosen !== null && chosen !== question.correctAnswer ? (chosen < question.correctAnswer ? chosen : chosen - 1) : -1;

  const spoken = useMemo(
    () => `${question.questionText}. الخيارات: ${question.options.map((o, i) => `${i + 1}. ${o}`).join('. ')}`,
    [question]
  );

  return (
    <div className="rounded-2xl border p-4 sm:p-6" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Chip tone="brand">
          سؤال {index + 1} من {total}
        </Chip>
        <Chip>{difficultyLabels[question.difficulty] ?? question.difficulty}</Chip>
        <Chip>{bloomLabels[question.bloomLevel] ?? question.bloomLevel}</Chip>
        <Chip>{question.skillTag}</Chip>
        <span className="ms-auto">
          <SpeakButton text={spoken} rate={rate} label="اسمع السؤال" />
        </span>
      </div>

      {question.passage ? (
        <div className="mb-3 rounded-xl border-r-4 border-brand-500 bg-brand-50 p-3 text-[14px] leading-8 dark:bg-brand-950/50">
          {question.passage}
        </div>
      ) : null}

      <h3 className="text-[17px] font-bold leading-8 sm:text-[18px]">{question.questionText}</h3>

      <div className="mt-4 grid gap-2">
        {question.options.map((opt, i) => {
          const isCorrect = i === question.correctAnswer;
          const isChosen = i === chosen;
          let cls = 'border rounded-xl px-3 py-2.5 text-right text-[15px] transition flex items-start gap-2 w-full';
          if (!answered) cls += ' hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/40';
          else if (isCorrect) cls += ' border-ok-500 bg-ok-100 text-ok-600 dark:bg-emerald-950 dark:text-emerald-200';
          else if (isChosen) cls += ' border-bad-500 bg-bad-100 text-bad-600 dark:bg-red-950 dark:text-red-200';
          else cls += ' opacity-70';
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => {
                setChosen(i);
                onAnswered?.(i, isCorrect);
              }}
              className={cls}
              style={{ borderColor: answered ? undefined : 'var(--line)' }}
            >
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px] font-bold" style={{ borderColor: 'var(--line)' }}>
                {answered && isCorrect ? '✓' : answered && isChosen ? '✕' : i + 1}
              </span>
              <span className="leading-7">{opt}</span>
            </button>
          );
        })}
      </div>

      {answered ? (
        <div className="mt-4 space-y-3">
          <div
            className={`rounded-xl p-3 text-[14px] leading-7 ${
              correct ? 'bg-ok-100 text-ok-600 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-bad-100 text-bad-600 dark:bg-red-950 dark:text-red-200'
            }`}
          >
            <strong>{correct ? 'إجابة صحيحة. ' : 'إجابة غير صحيحة. '}</strong>
            {question.explanation}
          </div>

          {!correct && wrongIdx >= 0 && question.wrongOptionsAnalysis[wrongIdx] ? (
            <div className="rounded-xl border p-3 text-[14px] leading-7" style={{ borderColor: 'var(--line)' }}>
              <strong>لماذا لم يكن اختيارك صحيحاً؟ </strong>
              {question.wrongOptionsAnalysis[wrongIdx]}
            </div>
          ) : null}

          <div className="rounded-xl border border-dashed p-3 text-[13px] leading-7" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
            <strong>مفتاح الحل: </strong>
            {question.examTip}
          </div>

          {onNext ? (
            <div className="pt-1">
              <Btn onClick={onNext} full>
                {nextLabel}
              </Btn>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-[13px]" style={{ color: 'var(--ink-2)' }}>
          اختر إجابة واحدة، وسيظهر التصحيح والشرح فوراً.
        </p>
      )}
    </div>
  );
}
