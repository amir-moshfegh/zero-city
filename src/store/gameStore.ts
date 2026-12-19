import { create } from 'zustand'
import type {
  Building,
  BuildingCategory,
  CharacterState,
  EventKind,
  GameEvent,
  MissionProgress,
  OptionQuality,
  Resources,
  Snapshot,
} from '../types'
import { INITIAL_RESOURCES } from '../data/resources'
import { SEED_BUILDINGS, BUILDING_CATEGORY_EFFECTS } from '../data/buildings'
import { CHARACTERS } from '../data/characters'
import { MISSIONS, missionById } from '../data/missions'
import { DECISIONS } from '../data/decisions'
import { WORDS, EXERCISES, DIALOGUES, MESSAGES } from '../data/language'
import { clampResources, uid, nowTime } from '../utils/helpers'
import { loadGame, saveGame } from '../services/storage'
import { useAuth } from './authStore'
import { useUi } from './uiStore'

export interface GameState {
  playerName: string
  day: number
  xp: number
  langXp: number
  resources: Resources
  buildings: Building[]
  missions: Record<string, MissionProgress>
  characters: CharacterState[]
  achievementsSeen: string[]
  wordsLearned: string[]
  exercises: Record<string, boolean>
  dialoguesRead: string[]
  messagesRead: string[]
  events: GameEvent[]
  history: Snapshot[]
  decisions: Record<string, number>
  stats: { correctAnswers: number; wrongAnswers: number }
  hydrate: (userId: string) => void
  startMission: (id: string) => void
  chooseOption: (missionId: string, optionIndex: number) => void
  advanceMission: (missionId: string) => void
  addBuilding: (b: Omit<Building, 'id' | 'createdAt' | 'level' | 'condition'>) => { ok: boolean; error?: string }
  updateBuilding: (id: string, fields: Partial<Building>) => void
  removeBuilding: (id: string) => void
  upgradeBuilding: (id: string) => { ok: boolean; error?: string }
  repairBuilding: (id: string) => { ok: boolean; error?: string }
  toggleBuilding: (id: string) => void
  applyDecision: (id: string) => { ok: boolean; error?: string }
  interactCharacter: (id: string, quality: OptionQuality) => void
  learnWord: (id: string) => void
  answerExercise: (id: string, correct: boolean) => void
  readDialogue: (id: string) => void
  readMessage: (id: string) => void
  nextDay: () => void
  markAchievementsSeen: (ids: string[]) => void
  resetGame: () => void
  exportState: () => string
  importState: (json: string) => { ok: boolean; error?: string }
}

const applyEffects = (r: Resources, effects?: Partial<Resources>): Resources =>
  effects ? clampResources({ ...r, ...Object.fromEntries(Object.entries(effects).map(([k, v]) => [k, (r as any)[k] + (v as number)])) }) : r

const clamp01 = (v: number) => Math.min(100, Math.max(0, v))

function seedHistory(current: Resources): Snapshot[] {
  const base: Snapshot[] = [
    { day: 1, energy: 8, food: 18, water: 30, health: 30, money: 5200, pollution: 92, trust: 42, security: 48 },
    { day: 2, energy: 10, food: 20, water: 33, health: 32, money: 5050, pollution: 90, trust: 43, security: 49 },
    { day: 3, energy: 9, food: 22, water: 34, health: 33, money: 4900, pollution: 89, trust: 44, security: 50 },
    { day: 4, energy: 12, food: 24, water: 36, health: 34, money: 4700, pollution: 88, trust: 45, security: 50 },
    { day: 5, energy: 14, food: 25, water: 38, health: 36, money: 4500, pollution: 86, trust: 46, security: 51 },
    { day: 6, energy: 13, food: 27, water: 40, health: 37, money: 4300, pollution: 85, trust: 47, security: 52 },
    { day: 7, energy: 15, food: 28, water: 41, health: 38, money: 4100, pollution: 84, trust: 48, security: 53 },
    { day: 8, energy: 16, food: 29, water: 42, health: 39, money: 3950, pollution: 83, trust: 49, security: 54 },
    { day: 9, energy: 17, food: 30, water: 43, health: 40, money: 3750, pollution: 82, trust: 49, security: 54 },
    { day: 10, energy: 18, food: 32, water: 45, health: 41, money: 3500, pollution: 80, trust: 50, security: 55 },
  ]
  void current
  return base
}

function seedState(playerName: string) {
  const missions: Record<string, MissionProgress> = {}
  for (const m of MISSIONS) {
    missions[m.id] = {
      status: m.unlockAfter ? 'locked' : 'available',
      stepIndex: 0,
      score: 0,
      mistakes: 0,
      perfect: true,
    }
  }
  return {
    playerName,
    day: 10,
    xp: 0,
    langXp: 0,
    resources: { ...INITIAL_RESOURCES },
    buildings: SEED_BUILDINGS.map((b) => ({ ...b })),
    missions,
    characters: CHARACTERS.map((c) => ({ id: c.id, trust: 50, interactions: 0 })),
    achievementsSeen: [],
    wordsLearned: [],
    exercises: {},
    dialoguesRead: [],
    messagesRead: [],
    events: [
      { id: uid(), day: 10, text: 'نیروگاه مرکزی از کار افتاده است. شهر در آستانه بحران انرژی قرار دارد.', kind: 'danger' as const, time: nowTime() },
      { id: uid(), day: 10, text: 'الکس مورگان درخواست کمک فوری برای بازسازی نیروگاه را ارسال کرده است.', kind: 'warning' as const, time: nowTime() },
    ],
    history: seedHistory(INITIAL_RESOURCES),
    decisions: {},
    stats: { correctAnswers: 0, wrongAnswers: 0 },
  }
}

const snapshotOf = (s: GameState): Snapshot => ({
  day: s.day,
  energy: s.resources.energy,
  food: s.resources.food,
  water: s.resources.water,
  health: s.resources.health,
  money: s.resources.money,
  pollution: s.resources.pollution,
  trust: s.resources.trust,
  security: s.resources.security,
})

export const useGame = create<GameState>((set, get) => {
  const pushEvent = (text: string, kind: EventKind = 'info') => {
    set((s) => ({
      events: [{ id: uid(), day: s.day, text, kind, time: nowTime() }, ...s.events].slice(0, 60),
    }))
  }

  const pushHistory = () => {
    set((s) => ({ history: [...s.history, snapshotOf(s)].slice(-40) }))
  }

  return {
    playerName: 'فرمانده',
    day: 10,
    xp: 0,
    langXp: 0,
    resources: { ...INITIAL_RESOURCES },
    buildings: [],
    missions: {},
    characters: [],
    achievementsSeen: [],
    wordsLearned: [],
    exercises: {},
    dialoguesRead: [],
    messagesRead: [],
    events: [],
    history: [],
    decisions: {},
    stats: { correctAnswers: 0, wrongAnswers: 0 },

    hydrate: (userId) => {
      const saved = loadGame(userId) as GameState | null
      const name =
        useAuth.getState().users.find((u) => u.id === userId)?.name ?? 'فرمانده'
      if (saved && saved.resources && saved.missions) {
        // ترکیب با وضعیت پیش‌فرض تا فیلدهای جدید نسخه‌ها هم موجود باشند
        set({ ...seedState(name), ...saved, playerName: saved.playerName || name })
      } else {
        set(seedState(name))
      }
      pushHistory()
    },

    startMission: (id) => {
      const m = missionById(id)
      const mp = get().missions[id]
      if (!m || !mp || mp.status !== 'available') return
      set((s) => ({
        missions: { ...s.missions, [id]: { ...mp, status: 'active', startedAt: Date.now(), stepIndex: 0, score: 0, mistakes: 0, perfect: true } },
      }))
      pushEvent(`مأموریت «${m.title}» آغاز شد.`, 'info')
    },

    chooseOption: (missionId, optionIndex) => {
      const mission = missionById(missionId)
      const mp = get().missions[missionId]
      if (!mission || !mp || mp.status !== 'active') return
      const step = mission.steps[mp.stepIndex]
      const option = step.options[optionIndex]
      if (!option) return

      const gain = option.quality === 'best' ? 2 : option.quality === 'ok' ? 1 : 0
      const mistakes = mp.mistakes + (option.quality === 'bad' ? 1 : 0)
      const perfect = mp.perfect && option.quality !== 'bad'

      // اعمال اثر گزینه بر منابع
      let resources = get().resources
      if (option.effects) {
        const factor = option.quality === 'best' ? 1 : option.quality === 'ok' ? 0.5 : 0
        const scaled: Partial<Resources> = {}
        for (const [k, v] of Object.entries(option.effects)) {
          scaled[k as keyof Resources] = Math.round((v as number) * factor)
        }
        resources = applyEffects(resources, scaled)
      }

      set((s) => ({
        resources,
        missions: {
          ...s.missions,
          [missionId]: { ...mp, score: mp.score + gain, mistakes, perfect },
        },
      }))
    },

    advanceMission: (missionId) => {
      const mission = missionById(missionId)
      const mp = get().missions[missionId]
      if (!mission || !mp || mp.status !== 'active') return

      if (mp.stepIndex < mission.steps.length - 1) {
        set((s) => ({
          missions: { ...s.missions, [missionId]: { ...mp, stepIndex: mp.stepIndex + 1 } },
        }))
        return
      }

      // پایان مأموریت
      const finalResources = applyEffects(get().resources, mission.effects)
      const money = finalResources.money + (mission.moneyReward ?? 0)
      const xpGain = mission.xp + mp.score * 5
      const newMissions = { ...get().missions }
      for (const m of MISSIONS) {
        if (m.unlockAfter === missionId && newMissions[m.id]?.status === 'locked') {
          newMissions[m.id] = { ...newMissions[m.id], status: 'available' }
        }
      }
      newMissions[missionId] = {
        ...mp,
        status: 'completed',
        completedAt: Date.now(),
      }
      set((s) => ({
        resources: { ...finalResources, money },
        missions: newMissions,
        xp: s.xp + xpGain,
        day: s.day + 1,
      }))
      pushHistory()
      const unlocked = MISSIONS.filter((m) => m.unlockAfter === missionId).map((m) => `مأموریت جدید «${m.title}» باز شد`)
      pushEvent(`مأموریت «${mission.title}» با موفقیت تکمیل شد. +${xpGain} امتیاز تجربه`, 'success')
      for (const u of unlocked) pushEvent(u, 'info')
      useUi.getState().pushToast({ title: 'مأموریت تکمیل شد', description: `«${mission.title}» — امتیاز آموزشی +${xpGain}`, kind: 'success' })
    },

    addBuilding: (b) => {
      const { resources } = get()
      if (resources.money < b.cost) return { ok: false, error: 'منابع مالی کافی نیست.' }
      const effects = BUILDING_CATEGORY_EFFECTS[b.category as BuildingCategory] ?? {}
      const building: Building = { ...b, id: uid(), level: 1, condition: 100, createdAt: Date.now() }
      set((s) => ({
        buildings: [...s.buildings, building],
        resources: applyEffects({ ...s.resources, money: s.resources.money - b.cost }, effects),
      }))
      pushEvent(`ساختمان جدید «${b.name}» در شهر ساخته شد.`, 'success')
      pushHistory()
      return { ok: true }
    },

    updateBuilding: (id, fields) => {
      set((s) => ({ buildings: s.buildings.map((b) => (b.id === id ? { ...b, ...fields } : b)) }))
    },

    removeBuilding: (id) => {
      const b = get().buildings.find((x) => x.id === id)
      set((s) => ({ buildings: s.buildings.filter((x) => x.id !== id) }))
      if (b) pushEvent(`ساختمان «${b.name}» از شهر حذف شد.`, 'warning')
    },

    upgradeBuilding: (id) => {
      const b = get().buildings.find((x) => x.id === id)
      if (!b) return { ok: false, error: 'ساختمان یافت نشد.' }
      const cost = 300 * b.level + 150
      if (get().resources.money < cost) return { ok: false, error: 'منابع مالی کافی نیست.' }
      const effects = BUILDING_CATEGORY_EFFECTS[b.category as BuildingCategory] ?? {}
      set((s) => ({
        buildings: s.buildings.map((x) =>
          x.id === id ? { ...x, level: x.level + 1, condition: 100, capacity: Math.round(x.capacity * 1.25) } : x,
        ),
        resources: applyEffects({ ...s.resources, money: s.resources.money - cost }, effects),
      }))
      pushEvent(`ساختمان «${b.name}» به سطح ${b.level + 1} ارتقا یافت.`, 'success')
      pushHistory()
      return { ok: true }
    },

    repairBuilding: (id) => {
      const b = get().buildings.find((x) => x.id === id)
      if (!b) return { ok: false, error: 'ساختمان یافت نشد.' }
      if (get().resources.money < 150) return { ok: false, error: 'منابع مالی کافی نیست.' }
      set((s) => ({
        buildings: s.buildings.map((x) => (x.id === id ? { ...x, condition: 100 } : x)),
        resources: { ...s.resources, money: s.resources.money - 150 },
      }))
      pushEvent(`ساختمان «${b.name}» تعمیر شد.`, 'success')
      return { ok: true }
    },

    toggleBuilding: (id) => {
      set((s) => ({
        buildings: s.buildings.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
      }))
    },

    applyDecision: (id) => {
      const d = DECISIONS.find((x) => x.id === id)
      if (!d) return { ok: false, error: 'تصمیم یافت نشد.' }
      const { resources } = get()
      if (resources.money < d.cost) return { ok: false, error: 'منابع مالی کافی نیست تا این تصمیم اجرا شود.' }
      set((s) => ({
        resources: applyEffects({ ...s.resources, money: s.resources.money - d.cost }, d.effects),
        decisions: { ...s.decisions, [id]: (s.decisions[id] ?? 0) + 1 },
        day: s.day + 1,
      }))
      pushEvent(`تصمیم «${d.title}» اجرا شد.`, 'info')
      pushHistory()
      useUi.getState().pushToast({ title: 'تصمیم اجرا شد', description: d.title, kind: 'success' })
      return { ok: true }
    },

    interactCharacter: (id, quality) => {
      const delta = quality === 'best' ? 5 : quality === 'ok' ? 2 : -4
      set((s) => ({
        characters: s.characters.map((c) =>
          c.id === id ? { ...c, trust: clamp01(c.trust + delta), interactions: c.interactions + 1 } : c,
        ),
      }))
    },

    learnWord: (id) => {
      if (!WORDS.find((w) => w.id === id)) return
      const s = get()
      if (s.wordsLearned.includes(id)) return
      set({ wordsLearned: [...s.wordsLearned, id], langXp: s.langXp + 5 })
    },

    answerExercise: (id, correct) => {
      const s = get()
      set((st) => ({
        stats: { correctAnswers: st.stats.correctAnswers + (correct ? 1 : 0), wrongAnswers: st.stats.wrongAnswers + (correct ? 0 : 1) },
        exercises: correct && !st.exercises[id] ? { ...st.exercises, [id]: true } : st.exercises,
        langXp: correct && !st.exercises[id] ? st.langXp + 10 : st.langXp,
      }))
      void s
    },

    readDialogue: (id) => {
      if (!DIALOGUES.find((d) => d.id === id)) return
      const s = get()
      if (s.dialoguesRead.includes(id)) return
      set({ dialoguesRead: [...s.dialoguesRead, id], langXp: s.langXp + 5 })
    },

    readMessage: (id) => {
      if (!MESSAGES.find((m) => m.id === id)) return
      const s = get()
      if (s.messagesRead.includes(id)) return
      set({ messagesRead: [...s.messagesRead, id], langXp: s.langXp + 5 })
    },

    nextDay: () => {
      const s = get()
      const upkeep = s.buildings.filter((b) => b.active).reduce((sum, b) => sum + Math.round(b.upkeep / 10), 0)
      const r = applyEffects(s.resources, {
        energy: -2,
        food: -3,
        water: -2,
        pollution: 1,
        money: -upkeep,
        trust: s.resources.trust > 50 ? -1 : s.resources.trust < 50 ? 1 : 0,
      })
      set({ day: s.day + 1, resources: r })
      pushEvent(`روز ${s.day + 1} آغاز شد. هزینه نگهداری ساختمان‌ها: ${upkeep} واحد.`, 'info')
      pushHistory()
    },

    markAchievementsSeen: (ids) => {
      set((s) => ({ achievementsSeen: Array.from(new Set([...s.achievementsSeen, ...ids])) }))
    },

    resetGame: () => {
      const name = useAuth.getState().users.find((u) => u.id === useAuth.getState().currentUserId)?.name ?? 'فرمانده'
      set(seedState(name))
      pushEvent('بازی از نو شروع شد. شهر دوباره در آستانه بحران است.', 'warning')
      useUi.getState().pushToast({ title: 'بازی بازنشانی شد', description: 'تمام پیشرفت شما از نو ایجاد شد.', kind: 'info' })
    },

    exportState: () => JSON.stringify(get(), null, 2),

    importState: (json) => {
      try {
        const parsed = JSON.parse(json)
        if (!parsed || typeof parsed !== 'object' || !parsed.resources || !parsed.missions) {
          return { ok: false, error: 'فایل نامعتبر است.' }
        }
        set({ ...seedState(parsed.playerName ?? get().playerName), ...parsed })
        pushHistory()
        return { ok: true }
      } catch {
        return { ok: false, error: 'خطا در خواندن فایل JSON.' }
      }
    },
  }
})

// ذخیره خودکار وضعیت بازی برای کاربر جاری (با تأخیر کوتاه)
let saveTimer: ReturnType<typeof setTimeout> | undefined
useGame.subscribe((s) => {
  const uid = useAuth.getState().currentUserId
  if (!uid) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => saveGame(uid, s), 150)
})
