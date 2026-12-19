import { create } from 'zustand'
import type { ThemeMode, Toast } from '../types'
import { storageKeys, loadJSON, saveJSON } from '../services/storage'
import { uid } from '../utils/helpers'

interface UiState {
  theme: ThemeMode
  sidebarCollapsed: boolean
  mobileNavOpen: boolean
  soundEnabled: boolean
  toasts: Toast[]
  setTheme: (t: ThemeMode) => void
  toggleSidebar: () => void
  setSidebar: (v: boolean) => void
  setMobileNav: (v: boolean) => void
  toggleSound: () => void
  setSoundEnabled: (v: boolean) => void
  pushToast: (t: Omit<Toast, 'id'>) => void
  dismissToast: (id: string) => void
}

const savedTheme = loadJSON<ThemeMode>(storageKeys.theme)
const savedSidebar = loadJSON<boolean>(storageKeys.sidebar)
const savedSound = loadJSON<boolean>(storageKeys.sound)

export const useUi = create<UiState>((set) => ({
  theme: savedTheme ?? 'dark',
  sidebarCollapsed: savedSidebar ?? false,
  mobileNavOpen: false,
  soundEnabled: savedSound ?? true,
  toasts: [],

  setTheme: (t) => {
    set({ theme: t })
    saveJSON(storageKeys.theme, t)
  },
  toggleSound: () =>
    set((s) => {
      const v = !s.soundEnabled
      saveJSON(storageKeys.sound, v)
      return { soundEnabled: v }
    }),
  setSoundEnabled: (v) => {
    set({ soundEnabled: v })
    saveJSON(storageKeys.sound, v)
  },
  toggleSidebar: () =>
    set((s) => {
      saveJSON(storageKeys.sidebar, !s.sidebarCollapsed)
      return { sidebarCollapsed: !s.sidebarCollapsed }
    }),
  setSidebar: (v) => {
    set({ sidebarCollapsed: v })
    saveJSON(storageKeys.sidebar, v)
  },
  setMobileNav: (v) => set({ mobileNavOpen: v }),
  pushToast: (t) => {
    const id = uid()
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }))
    setTimeout(() => {
      useUi.getState().dismissToast(id)
    }, 4200)
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** محاسبه حالت تاریک بر اساس تم انتخابی + تنظیمات سیستم */
export function resolveIsDark(theme: ThemeMode): boolean {
  if (theme === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return theme === 'dark'
}

export function useIsDark(): boolean {
  const theme = useUi((s) => s.theme)
  return resolveIsDark(theme)
}
