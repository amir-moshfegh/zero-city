export type ThemeMode = 'light' | 'dark' | 'auto'

export interface Resources {
  energy: number
  food: number
  water: number
  health: number
  money: number
  pollution: number
  trust: number
  security: number
}

export type ResourceKey = keyof Resources

export type BuildingCategory =
  | 'انرژی'
  | 'بهداشت'
  | 'غذا'
  | 'مسکونی'
  | 'صنعت'
  | 'تحقیقات'
  | 'امنیت'
  | 'زیرساخت'

export interface Building {
  id: string
  name: string
  category: BuildingCategory
  level: number
  active: boolean
  condition: number // 0-100
  capacity: number
  upkeep: number
  cost: number
  districtId?: string
  createdAt: number
}

export type DistrictStatus = 'پایدار' | 'در خطر' | 'بحرانی' | 'در حال بازسازی'

export interface District {
  id: string
  name: string
  description: string
  status: DistrictStatus
  level: number
  consumption: string
  needs: string[]
  issues: string[]
  x: number // grid col 0-9
  y: number // grid row 0-5
  w: number
  h: number
  color: string
  icon: string
}

export interface Character {
  id: string
  name: string
  role: string
  specialty: string
  age: number
  personality: string
  goals: string[]
  needs: string[]
  status: string
  relations: { id: string; label: string }[]
  color: string // gradient key
  image?: string // تصویر پرتره شخصیت
}

export interface CharacterState {
  id: string
  trust: number
  interactions: number
}

export type OptionQuality = 'best' | 'ok' | 'bad'

export interface MissionOption {
  text: string
  translation: string
  quality: OptionQuality
  feedback: string
  effects?: Partial<Resources>
}

export interface MissionStep {
  characterId: string
  message: string
  translation: string
  options: MissionOption[]
}

export type MissionCategory =
  | 'main'
  | 'side'
  | 'education'
  | 'emergency'
  | 'social'
  | 'management'

export interface Mission {
  id: string
  title: string
  description: string
  category: MissionCategory
  difficulty: 1 | 2 | 3 | 4 | 5
  timeMin: number
  xp: number
  moneyReward?: number
  effects: Partial<Resources>
  objectives: string[]
  steps: MissionStep[]
  characterId: string
  unlockAfter?: string
  image?: string // تصویر مربوط به مأموریت
}

export interface MissionProgress {
  status: 'locked' | 'available' | 'active' | 'completed'
  stepIndex: number
  score: number
  mistakes: number
  perfect: boolean
  startedAt?: number
  completedAt?: number
}

export type EventKind = 'info' | 'success' | 'warning' | 'danger'

export interface GameEvent {
  id: string
  day: number
  text: string
  kind: EventKind
  time: string
}

export interface Snapshot {
  day: number
  energy: number
  food: number
  water: number
  health: number
  money: number
  pollution: number
  trust: number
  security: number
}

export interface Word {
  id: string
  level: 1 | 2 | 3
  word: string
  pos: string
  meaning: string
  example: string
  exampleFa: string
}

export interface DialogueLine {
  speaker: string
  en: string
  fa: string
}

export interface Dialogue {
  id: string
  level: 1 | 2 | 3
  title: string
  titleFa: string
  lines: DialogueLine[]
  image?: string // تصویر مربوط به مکالمه
}

export interface Exercise {
  id: string
  level: 1 | 2 | 3
  prompt: string
  promptFa: string
  options: string[]
  answer: number
  explanation: string
  image?: string // تصویر مفهوم سؤال
}

export interface TeamMember {
  id: string
  name: string
  role: string
  bio: string
  image: string
}

export interface Decision {
  id: string
  title: string
  description: string
  cost: number
  effects: Partial<Resources>
  icon: string
  category: string
}

export interface Toast {
  id: string
  title: string
  description?: string
  kind: 'success' | 'error' | 'info' | 'warning'
}

export interface User {
  id: string
  name: string
  username: string
  email: string
  salt: string
  hash: string
  createdAt: number
}
