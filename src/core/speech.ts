// Spanish text-to-speech and speech recognition using browser APIs (free, no keys).
let cachedVoice: SpeechSynthesisVoice | null = null;
let rate = 0.95;

function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  cachedVoice =
    voices.find((v) => v.lang === 'es-ES' && /female|mónica|monica|helena|lucia|paulina/i.test(v.name)) ||
    voices.find((v) => v.lang === 'es-ES') ||
    voices.find((v) => v.lang.startsWith('es')) ||
    null;
  return cachedVoice;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => { cachedVoice = null; pickVoice(); };
}

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const hasSpanishVoice = () => !!pickVoice();
export function setSpeechRate(r: number) { rate = r; }
export function getSpeechRate() { return rate; }

export function speak(text: string, opts: { rate?: number; onEnd?: () => void; pitch?: number } = {}) {
  if (!ttsSupported()) { opts.onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES';
  const v = pickVoice();
  if (v) u.voice = v;
  u.rate = opts.rate ?? rate;
  u.pitch = opts.pitch ?? 1.05;
  if (opts.onEnd) u.onend = () => opts.onEnd?.();
  window.speechSynthesis.speak(u);
}
export function stopSpeaking() { if (ttsSupported()) window.speechSynthesis.cancel(); }

/** Speak several lines in sequence with optional per-line pitch (different "characters"). */
export function speakSequence(lines: { text: string; pitch?: number }[], r?: number, onLine?: (i: number) => void, onDone?: () => void) {
  let i = 0;
  const next = () => {
    if (i >= lines.length) { onDone?.(); return; }
    onLine?.(i);
    const l = lines[i++];
    speak(l.text, { rate: r, pitch: l.pitch, onEnd: next });
  };
  next();
}

// ---------- Speech recognition ----------
type RecCtor = new () => any;
function recCtor(): RecCtor | null {
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}
export const recognitionSupported = () => typeof window !== 'undefined' && !!recCtor();

export function listen(onResult: (text: string) => void, onError?: (e: string) => void): () => void {
  const C = recCtor();
  if (!C) { onError?.('unsupported'); return () => {}; }
  const r = new C();
  r.lang = 'es-ES';
  r.interimResults = false;
  r.maxAlternatives = 1;
  r.onresult = (e: any) => onResult(e.results[0][0].transcript);
  r.onerror = (e: any) => onError?.(e.error || 'error');
  r.start();
  return () => { try { r.stop(); } catch { /* ignore */ } };
}

/** Normalise Spanish text for lenient answer comparison. */
export function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:"«»()]/g, '').replace(/\s+/g, ' ').trim();
}
