'use client';

import { useState } from 'react';
import { branches, lessonById } from '@/content';
import { useProgress } from '@/lib/store';
import { Btn, Card, Chip, Empty } from '@/components/UI';
import { exportState } from '@/lib/storage';

export default function NotesPage() {
  const { state, removeNote } = useProgress();
  const [branch, setBranch] = useState('all');
  const notes = state.notes.filter((n) => branch === 'all' || n.branch === branch);

  const download = () => {
    const blob = new Blob([exportState(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'arabic-unit1-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold sm:text-2xl">ملاحظاتي</h1>
      <p className="text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
        كل ملاحظة كتبتها في الدروس مجمعة هنا، ويمكنك تصدير تقدمك كملف نسخة احتياطية.
      </p>

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="rounded-xl border p-2 text-[14px]"
            style={{ borderColor: 'var(--line)', background: 'var(--card)', color: 'var(--ink)' }}
          >
            <option value="all">كل المسارات</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.title}</option>
            ))}
          </select>
          <Chip tone="brand">{notes.length} ملاحظة</Chip>
          <Btn tone="ghost" size="sm" onClick={download}>تصدير نسخة احتياطية</Btn>
        </div>
      </Card>

      {notes.length ? (
        <div className="space-y-2">
          {notes.map((n) => {
            const l = lessonById.get(n.lessonId);
            return (
              <Card key={n.id}>
                <div className="flex flex-wrap items-center gap-2 text-[12px]" style={{ color: 'var(--ink-2)' }}>
                  <Chip>{branches.find((b) => b.id === n.branch)?.short ?? n.branch}</Chip>
                  {l ? <span className="font-bold">{l.title}</span> : null}
                  <span>{new Date(n.at).toLocaleString('ar-EG')}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[14px] leading-8">{n.text}</p>
                <div className="mt-2 flex gap-3 text-[12px]">
                  {l ? <a className="underline" href={`/lesson/${l.id}`}>فتح الدرس</a> : null}
                  <button type="button" className="underline" onClick={() => removeNote(n.id)}>حذف</button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Empty title="لا ملاحظات بعد" sub="افتح أي درس، وانتقل إلى تبويب «ملاحظات»، واكتب ما تريد تذكره." />
      )}
    </div>
  );
}
