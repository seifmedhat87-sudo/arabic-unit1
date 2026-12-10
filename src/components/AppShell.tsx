'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { ProgressProvider, useProgress } from '@/lib/store';
import { stopSpeaking } from '@/lib/speech';

const nav = [
  { href: '/', label: 'الرئيسية', icon: '🏠' },
  { href: '/practice', label: 'تدريب', icon: '🎯' },
  { href: '/exam', label: 'اختبار', icon: '⏱️' },
  { href: '/cards', label: 'بطاقات', icon: '🃏' },
  { href: '/notes', label: 'ملاحظاتي', icon: '📝' },
  { href: '/tutor', label: 'المعلّم', icon: '🧑‍🏫' },
  { href: '/results', label: 'نتائجي', icon: '📊' },
];

function Shell({ children }: { children: React.ReactNode }) {
  const { state, setTheme, ready } = useProgress();
  const pathname = usePathname();
  const theme = state.settings.theme;

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', dark);
    };
    apply();
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    stopSpeaking();
  }, [pathname]);

  const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
  const themeLabel = theme === 'light' ? 'فاتح' : theme === 'dark' ? 'داكن' : 'تلقائي';

  return (
    <div className="min-h-screen">
      <header
        className="sticky top-0 z-30 border-b backdrop-blur"
        style={{ background: 'color-mix(in srgb, var(--card) 88%, transparent)', borderColor: 'var(--line)' }}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-2.5 sm:px-5">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-[17px] text-white">ع</span>
            <span className="hidden text-[15px] font-extrabold sm:block">العربية · الوحدة الأولى</span>
          </Link>
          <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto text-[14px] font-semibold" style={{ scrollbarWidth: 'none' }}>
            {nav.map((n) => {
              const active = n.href === '/' ? pathname === '/' : pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 transition ${
                    active ? 'bg-brand-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="ml-1 text-[13px]">{n.icon}</span>
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => setTheme(nextTheme)}
            className="shrink-0 rounded-lg border px-2.5 py-1.5 text-[13px] font-semibold"
            style={{ borderColor: 'var(--line)' }}
            aria-label="تبديل المظهر"
            title={`المظهر: ${themeLabel}`}
          >
            {theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '🌗'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 pb-16 pt-4 sm:px-5">{ready ? children : null}</main>

      <footer className="border-t px-4 py-6 text-center text-[12px]" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
        منصة تدريب على الوحدة الأولى من منهج اللغة العربية، الصف الأول الثانوي، الفصل الدراسي الأول. تقدّمك محفوظ على هذا الجهاز فقط.
      </footer>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ProgressProvider>
      <Shell>{children}</Shell>
    </ProgressProvider>
  );
}
