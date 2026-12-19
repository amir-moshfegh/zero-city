/**
 * خواندن متن انگلیسی با قابلیت TTS مرورگر (SpeechSynthesis).
 * در مرورگری که پشتیبانی نمی‌کند، متدها بی‌اثر می‌شوند.
 */

let cachedVoice: SpeechSynthesisVoice | null = null

function pickVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null
  if (cachedVoice) return cachedVoice
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  cachedVoice =
    en.find((v) => /en[-_]US/i.test(v.lang) && v.localService) ??
    en.find((v) => /en[-_]US/i.test(v.lang)) ??
    en.find((v) => v.localService) ??
    en[0] ??
    null
  return cachedVoice
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  // فهرست صداهای مرورگر گاهی ناگهانی بارگذاری می‌شود
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null
    pickVoice()
  }
}

export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel()
}

export function speak(text: string, onEnd?: () => void): boolean {
  if (!ttsSupported() || !text.trim()) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  const v = pickVoice()
  if (v) u.voice = v
  u.rate = 0.95
  u.pitch = 1
  u.volume = 1
  if (onEnd) {
    u.onend = onEnd
    u.onerror = onEnd
  }
  synth.speak(u)
  return true
}
