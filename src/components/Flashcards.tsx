'use client';

import { useState } from 'react';
import type { Flashcard } from '@/content/types';
import { Btn } from './UI';
import { shuffle } from '@/lib/scoring';

export function Flashcards({ cards, title }: { cards: Flashcard[]; title?: string }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [order, setOrder] = useState<number[]>(() => cards.map((_, k) => k));

  if (!cards.length) return <p className="text-[14px]">لا توجد بطاقات لهذا الدرس.</p>;
  const card = cards[order[i] ?? 0];

  return (
    <div className="space-y-3">
      {title ? <p className="text-[14px] font-bold">{title}</p> : null}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="min-h-[170px] w-full rounded-2xl border p-5 text-center transition"
        style={{ background: 'var(--card)', borderColor: flipped ? '#6366f1' : 'var(--line)' }}
      >
        <span className="block text-[12px] font-bold" style={{ color: 'var(--ink-2)' }}>
          {flipped ? 'الوجه الآخر' : 'الوجه الأول'} · بطاقة {i + 1} من {cards.length}
        </span>
        <span className="mt-3 block text-[17px] font-bold leading-8">{flipped ? card.back : card.front}</span>
        <span className="mt-3 block text-[12px]" style={{ color: 'var(--ink-2)' }}>
          اضغط البطاقة لقلبها
        </span>
      </button>
      <div className="flex flex-wrap items-center gap-2">
        <Btn
          tone="soft"
          onClick={() => {
            setFlipped(false);
            setI((v) => (v - 1 + cards.length) % cards.length);
          }}
        >
          السابقة
        </Btn>
        <Btn
          onClick={() => {
            setFlipped(false);
            setI((v) => (v + 1) % cards.length);
          }}
        >
          التالية
        </Btn>
        <Btn
          tone="ghost"
          onClick={() => {
            setOrder(shuffle(cards.map((_, k) => k)));
            setI(0);
            setFlipped(false);
          }}
        >
          خلط البطاقات
        </Btn>
      </div>
    </div>
  );
}
