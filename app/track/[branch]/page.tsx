import type { Metadata } from 'next';
import { branches } from '@/content';
import { TrackView } from '@/components/TrackView';

export function generateStaticParams() {
  return branches.map((b) => ({ branch: b.id }));
}

export function generateMetadata({ params }: { params: { branch: string } }): Metadata {
  const b = branches.find((x) => x.id === params.branch);
  return { title: b ? `${b.title} — الوحدة الأولى` : 'مسار غير موجود' };
}

export default function TrackPage({ params }: { params: { branch: string } }) {
  return <TrackView branchId={params.branch} />;
}
