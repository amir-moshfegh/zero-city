import type { Resources } from '../types'

export const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v))

export const clampResources = (r: Resources): Resources => ({
  energy: clamp(Math.round(r.energy)),
  food: clamp(Math.round(r.food)),
  water: clamp(Math.round(r.water)),
  health: clamp(Math.round(r.health)),
  money: Math.max(0, Math.round(r.money)),
  pollution: clamp(Math.round(r.pollution)),
  trust: clamp(Math.round(r.trust)),
  security: clamp(Math.round(r.security)),
})

const faFmt = new Intl.NumberFormat('fa-IR')
export const faNum = (n: number | string) => faFmt.format(Number(n))

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ')

export const levelFromXp = (xp: number) => Math.floor(xp / 100) + 1
export const levelProgress = (xp: number) => (xp % 100) / 100

export interface LangLevel {
  code: string
  title: string
  min: number
}

export const LANG_LEVELS: LangLevel[] = [
  { code: 'A1', title: 'مقدماتی', min: 0 },
  { code: 'A2', title: 'متوسط مقدماتی', min: 80 },
  { code: 'B1', title: 'متوسط', min: 200 },
  { code: 'B2', title: 'متوسط‌بالا', min: 350 },
]

export const langLevelFromXp = (xp: number) => {
  let current = LANG_LEVELS[0]
  for (const l of LANG_LEVELS) if (xp >= l.min) current = l
  const next = LANG_LEVELS[LANG_LEVELS.indexOf(current) + 1]
  const progress = next ? (xp - current.min) / (next.min - current.min) : 1
  return { current, next, progress: Math.min(1, Math.max(0, progress)) }
}

export const nowTime = () =>
  new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(new Date())
