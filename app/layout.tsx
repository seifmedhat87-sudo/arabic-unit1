import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { AppShell } from '@/components/AppShell';

const cairo = localFont({
  src: './fonts/cairo.woff2',
  display: 'swap',
  variable: '--font-cairo',
  weight: '200 900',
});

export const metadata: Metadata = {
  title: 'منصة العربية — الوحدة الأولى',
  description: 'منصة تعليمية تفاعلية للوحدة الأولى من منهج اللغة العربية، الصف الأول الثانوي، الفصل الدراسي الأول.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4338ca',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
