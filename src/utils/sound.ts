/**
 * افکت‌های صوتی سنتزشده با Web Audio API — بدون نیاز به فایل صوتی خارجی.
 * همه‌ی صداها از لبخوردن/کلیک تا موفقیت و خطا، نرم و کوتاه هستند.
 */
import { useUi } from '../store/uiStore'

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

interface ToneOptions {
  type?: OscillatorType
  dur?: number
  gain?: number
  delay?: number
  glideTo?: number
}

function tone(freq: number, opts: ToneOptions = {}) {
  const ac = getCtx()
  if (!ac) return
  const { type = 'sine', dur = 0.08, gain = 0.05, delay = 0, glideTo } = opts
  const t0 = ac.currentTime + delay
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g)
  g.connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

const enabled = () => useUi.getState().soundEnabled

/** نشانگر — بسیار نرم و کوتاه */
export function playHover(force = false) {
  if (!force && !enabled()) return
  tone(1500, { type: 'sine', dur: 0.035, gain: 0.012 })
}

/** کلیک — دو نت کوتاه */
export function playClick(force = false) {
  if (!force && !enabled()) return
  tone(880, { type: 'triangle', dur: 0.05, gain: 0.045 })
  tone(1320, { type: 'triangle', dur: 0.06, gain: 0.035, delay: 0.045 })
}

/** موفقیت — آرپژ صعودی */
export function playSuccess(force = false) {
  if (!force && !enabled()) return
  tone(523.25, { type: 'sine', dur: 0.12, gain: 0.05 })
  tone(659.25, { type: 'sine', dur: 0.12, gain: 0.05, delay: 0.08 })
  tone(783.99, { type: 'sine', dur: 0.18, gain: 0.05, delay: 0.16 })
}

/** خطا — دو نت نزولی */
export function playError(force = false) {
  if (!force && !enabled()) return
  tone(330, { type: 'sawtooth', dur: 0.12, gain: 0.03 })
  tone(220, { type: 'sawtooth', dur: 0.18, gain: 0.03, delay: 0.09 })
}

/** انتخاب/درک — نت پاپ ملایم */
export function playPop(force = false) {
  if (!force && !enabled()) return
  tone(1200, { type: 'sine', dur: 0.07, gain: 0.035, glideTo: 800 })
}

/** باز شدن مودال/صفحه */
export function playOpen(force = false) {
  if (!force && !enabled()) return
  tone(440, { type: 'sine', dur: 0.09, gain: 0.035 })
  tone(660, { type: 'sine', dur: 0.12, gain: 0.035, delay: 0.07 })
}
