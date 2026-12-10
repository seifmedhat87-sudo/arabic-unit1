'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border p-5 ${className}`} style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
      {children}
    </div>
  );
}

export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'ok' | 'warn' | 'bad' | 'brand' }) {
  const tones: Record<string, string> = {
    default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    ok: 'bg-ok-100 text-ok-600 dark:bg-emerald-950 dark:text-emerald-300',
    warn: 'bg-warn-100 text-warn-600 dark:bg-orange-950 dark:text-orange-300',
    bad: 'bg-bad-100 text-bad-600 dark:bg-red-950 dark:text-red-300',
    brand: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200',
  };
  return <span className={`inline-block rounded-full px-3 py-1 text-[13px] font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Btn({
  children,
  onClick,
  href,
  tone = 'primary',
  size = 'md',
  disabled,
  type = 'button',
  full,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  tone?: 'primary' | 'ghost' | 'soft' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  type?: 'button' | 'submit';
  full?: boolean;
}) {
  const sizes = { sm: 'px-3 py-1.5 text-[14px]', md: 'px-4 py-2.5 text-[15px]', lg: 'px-6 py-3 text-[16px]' };
  const tones = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 border-brand-600',
    soft: 'bg-brand-50 text-brand-700 border-brand-100 dark:bg-brand-950 dark:text-brand-200 dark:border-brand-900',
    ghost: 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800',
    danger: 'bg-bad-100 text-bad-600 border-bad-100 dark:bg-red-950 dark:text-red-300 dark:border-red-900',
  };
  const cls = `inline-flex items-center justify-center gap-2 rounded-xl border font-semibold transition ${sizes[size]} ${tones[tone]} ${
    full ? 'w-full' : ''
  } ${disabled ? 'opacity-50 pointer-events-none' : ''}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

export function Bar({ value, tone = 'brand' }: { value: number; tone?: 'brand' | 'ok' | 'warn' | 'bad' }) {
  const colors: Record<string, string> = { brand: 'bg-brand-500', ok: 'bg-ok-500', warn: 'bg-warn-500', bad: 'bg-bad-500' };
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
      <div className={`h-full rounded-full transition-all ${colors[tone]}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border p-4 text-center" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
      <div className="text-2xl font-extrabold text-brand-700 dark:text-brand-300">{value}</div>
      <div className="mt-1 text-[13px] font-semibold" style={{ color: 'var(--ink-2)' }}>
        {label}
      </div>
      {hint ? <div className="mt-1 text-[12px]" style={{ color: 'var(--ink-2)' }}>{hint}</div> : null}
    </div>
  );
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-4 mt-2">
      <h2 className="text-xl font-extrabold sm:text-2xl">{children}</h2>
      {sub ? <p className="mt-1 text-[14px]" style={{ color: 'var(--ink-2)' }}>{sub}</p> : null}
    </div>
  );
}

export function Empty({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-dashed p-8 text-center" style={{ borderColor: 'var(--line)' }}>
      <p className="text-[15px] font-bold">{title}</p>
      {sub ? <p className="mt-2 text-[14px]" style={{ color: 'var(--ink-2)' }}>{sub}</p> : null}
    </div>
  );
}
