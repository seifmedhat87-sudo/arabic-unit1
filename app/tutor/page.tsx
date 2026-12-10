'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { lessons, branches, lessonById } from '@/content';
import { Btn, Card, Chip } from '@/components/UI';

interface Entry {
  lessonId: string;
  title: string;
  text: string;
  kind: string;
}

const entries: Entry[] = lessons.flatMap((l) => {
  const out: Entry[] = [];
  l.explanation.rules.forEach((r) => out.push({ lessonId: l.id, title: r.title, text: r.body, kind: 'قاعدة' }));
  l.explanation.examples.forEach((e) =>
    out.push({ lessonId: l.id, title: `مثال: ${e.text}`, text: e.steps.join(' '), kind: 'مثال' })
  );
  out.push({ lessonId: l.id, title: 'الخطأ الشائع', text: l.explanation.commonMistake, kind: 'تحذير' });
  out.push({ lessonId: l.id, title: 'خلاصة الدرس', text: l.explanation.summary.join(' '), kind: 'خلاصة' });
  l.flashcards.forEach((f) => out.push({ lessonId: l.id, title: f.front, text: f.back, kind: 'بطاقة' }));
  return out;
});

const STOP = new Set([
  'من','في','على','عن','الى','ما','هل','كيف','لماذا','متى','اين','الذي','التي','و','او','ثم','لا','ان','هذا','هذه','هو','هي','مع','بين','بعد','قبل','كل','بعض','يا','ال','كان','كانت','يكون','ماذا','اشرح','وضح','عرف','قارن','الفرق','امثله','مثال','ازاي','إزاي','يعني','امتى','إمتى','عايز','اعرف',
]);

function norm(s: string): string {
  return s
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .toLowerCase();
}

function tokens(s: string): string[] {
  return norm(s)
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP.has(t));
}

function search(q: string): Entry[] {
  const ts = tokens(q);
  if (!ts.length) return [];
  return entries
    .map((e) => {
      const body = norm(e.text);
      const title = norm(e.title);
      let score = 0;
      for (const t of ts) {
        const inBody = body.split(t).length - 1;
        score += Math.min(inBody, 4) * Math.min(t.length, 8) + (title.includes(t) ? 8 : 0);
      }
      return { e, score };
    })
    .filter((x) => x.score > 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.e);
}

const SUGGESTED = [
  'ما الفرق بين التشبيه البليغ والضمني؟',
  'إزاي أفرق بين كان الناقصة والتامة؟',
  'امتى يجب اقتران خبر كان بأن؟',
  'أغراض الشعر الجاهلي',
  'ماذا تعني كاد وأوشك؟',
  'ما سر جمال الاستعارة؟',
];

export default function TutorPage() {
  const [q, setQ] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const results = useMemo(() => (asked ? search(asked) : []), [asked]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold sm:text-2xl">المعلّم المساعد</h1>
      <p className="text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
        اكتب سؤالك في الوحدة الأولى، وسيبحث المعلّم في شرح الدروس وبطاقاتها ويقترح أقرب إجابة مع رابط الدرس. الشرح مبني على
        محتوى الوحدة فقط، وليس بديلاً عن معلّمك في الأسئلة الخارجة عن المنهج.
      </p>

      <Card>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setAsked(q);
            }}
            placeholder="مثال: ما الفرق بين المجاز المرسل والاستعارة؟"
            className="flex-1 rounded-xl border p-3 text-[15px]"
            style={{ borderColor: 'var(--line)', background: 'transparent', color: 'var(--ink)' }}
          />
          <Btn onClick={() => setAsked(q)} disabled={!q.trim()}>اسأل</Btn>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTED.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setQ(s); setAsked(s); }}
              className="rounded-full border px-3 py-1 text-[12px] font-semibold"
              style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
            >
              {s}
            </button>
          ))}
        </div>
      </Card>

      {asked ? (
        results.length ? (
          <div className="space-y-3">
            <p className="text-[13px]" style={{ color: 'var(--ink-2)' }}>أقرب ما وجدته لسؤالك: «{asked}»</p>
            {results.map((r, i) => {
              const l = lessonById.get(r.lessonId);
              return (
                <Card key={`${r.lessonId}-${i}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="brand">{r.kind}</Chip>
                    {l ? <Chip>{branches.find((b) => b.id === l.branch)?.short}</Chip> : null}
                  </div>
                  <p className="mt-2 text-[15px] font-extrabold leading-8">{r.title}</p>
                  <p className="mt-1 text-[14px] leading-8">{r.text}</p>
                  {l ? (
                    <div className="mt-2 text-[13px]">
                      <Link className="underline" href={`/lesson/${l.id}`}>اقرأ الدرس كاملاً: {l.title}</Link>
                    </div>
                  ) : null}
                </Card>
              );
            })}
            <p className="text-[12px]" style={{ color: 'var(--ink-2)' }}>
              إن لم تجد إجابتك، جرّب كلمات أخرى من عنوان الدرس، أو راجع تبويب «الشرح» داخل الدرس.
            </p>
          </div>
        ) : (
          <Card>
            <p className="text-[15px] font-bold">لم أجد إجابة قريبة في محتوى الوحدة.</p>
            <p className="mt-2 text-[14px] leading-7" style={{ color: 'var(--ink-2)' }}>
              جرّب كلمات من المنهج نفسه، مثل: تشبيه، استعارة، كناية، مجاز، كان، خبر، اقتران، السموأل، فخر، رثاء.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {branches.map((b) => (
                <Btn key={b.id} href={`/track/${b.id}`} tone="soft" size="sm">{b.emoji} {b.title}</Btn>
              ))}
            </div>
          </Card>
        )
      ) : null}
    </div>
  );
}
