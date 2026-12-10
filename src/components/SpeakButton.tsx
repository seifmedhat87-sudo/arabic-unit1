'use client';

import { useEffect, useState } from 'react';
import { speak, speechSupported, stopSpeaking } from '@/lib/speech';

export function SpeakButton({ text, label = 'اسمع', rate = 1 }: { text: string; label?: string; rate?: number }) {
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setOk(speechSupported());
  }, []);

  if (!ok) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (busy) {
          stopSpeaking();
          setBusy(false);
          return;
        }
        const started = speak(text, rate);
        setBusy(started);
        if (started) window.setTimeout(() => setBusy(false), Math.max(1500, text.length * 90));
      }}
      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[13px] font-semibold"
      style={{ borderColor: 'var(--line)' }}
    >
      <span>{busy ? '⏹' : '🔊'}</span>
      {busy ? 'إيقاف' : label}
    </button>
  );
}
