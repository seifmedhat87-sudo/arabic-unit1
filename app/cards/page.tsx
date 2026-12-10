'use client';

import { useMemo, useState } from 'react';
import { branches, lessons } from '@/content';
import { Flashcards } from '@/components/Flashcards';
import { Card, Chip, Btn } from '@/components/UI';

export default function CardsPage() {
  const [branch, setBranch] = useState('all');
  const [lessonId, setLessonId] = useState('all');

  const cards = useMemo(() => {
    const ls = lessons.filter((l) => (lessonId !== 'all' ? l.id === lessonId : branch === 'all' ? true : l.branch === branch));
    return ls.flatMap((l) => l.flashcards.map((c) => ({ ...c, lessonId: l.id, lessonTitle: l.title })));
  }, [branch, lessonId]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold sm:text-2xl">بطاقات المراجعة</h1>
      <p className="text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
        بطاقات سريعة لمراجعة القواعد والمفاهيم. اضغط البطاقة لقلبها، واخلط الترتيب كل مرة لتراجع بترتيب مختلف.
      </p>

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={branch}
            onChange={(e) => { setBranch(e.target.value); setLessonId('all'); }}
            className="rounded-xl border p-2 text-[14px]"
            style={{ borderColor: 'var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
          >
            <option value="all">كل المسارات</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.title}</option>
            ))}
          </select>
          <select
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            className="rounded-xl border p-2 text-[14px]"
            style={{ borderColor: 'var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
          >
            <option value="all">كل الدروس</option>
            {lessons.filter((l) => branch === 'all' || l.branch === branch).map((l) => (
              <option key={l.id} value={l.id}>{l.title}</option>
            ))}
          </select>
          <Chip tone="brand">{cards.length} بطاقة</Chip>
          <Btn href="/practice" tone="ghost" size="sm">تدريب أسئلة</Btn>
        </div>
      </Card>

      <Card>
        <Flashcards cards={cards} />
      </Card>
    </div>
  );
}
