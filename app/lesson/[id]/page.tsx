import type { Metadata } from 'next';
import { lessons, getLesson } from '@/content';
import { LessonView } from '@/components/LessonView';

export function generateStaticParams() {
  return lessons.map((l) => ({ id: l.id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const l = getLesson(params.id);
  return { title: l ? `${l.title} — الوحدة الأولى` : 'درس غير موجود' };
}

export default function LessonPage({ params }: { params: { id: string } }) {
  return <LessonView lessonId={params.id} />;
}
