export function speechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeaking(): void {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* تجاهل */
  }
}

export function speak(text: string, rate = 1): boolean {
  if (!speechSupported() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new window.SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    u.rate = rate;
    u.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const arabic = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
    if (arabic) u.voice = arabic;
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}
