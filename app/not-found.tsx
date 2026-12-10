import { Btn } from '@/components/UI';

export default function NotFound() {
  return (
    <div className="space-y-4 py-10 text-center">
      <p className="text-2xl font-extrabold">الصفحة غير موجودة</p>
      <p className="text-[14px]" style={{ color: 'var(--ink-2)' }}>
        ربما تغيّر الرابط. ارجع إلى الصفحة الرئيسية واختر ما تريد دراسته.
      </p>
      <div className="flex justify-center">
        <Btn href="/">الرئيسية</Btn>
      </div>
    </div>
  );
}
