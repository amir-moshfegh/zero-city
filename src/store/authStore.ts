import { create } from 'zustand'
import type { User } from '../types'
import { storageKeys, loadJSON, saveJSON, removeKey } from '../services/storage'
import { hashPassword, makeSalt, validatePasswordStrength } from '../services/authService'
import { uid } from '../utils/helpers'

interface AuthState {
  users: User[]
  currentUserId: string | null
  register: (input: { name: string; username: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string }>
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  updateProfile: (id: string, fields: Partial<Pick<User, 'name' | 'username' | 'email'>>) => { ok: boolean; error?: string }
  changePassword: (id: string, oldPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>
  resetPassword: (email: string, username: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>
  deleteAccount: (id: string) => void
}

const persisted = loadJSON<{ users: User[]; currentUserId: string | null }>(storageKeys.auth)

const persist = (s: Pick<AuthState, 'users' | 'currentUserId'>) =>
  saveJSON(storageKeys.auth, { users: s.users, currentUserId: s.currentUserId })

export const useAuth = create<AuthState>((set, get) => ({
  users: persisted?.users ?? [],
  currentUserId: persisted?.currentUserId ?? null,

  register: async ({ name, username, email, password }) => {
    const strength = validatePasswordStrength(password)
    if (strength) return { ok: false, error: strength }
    const { users } = get()
    const uname = username.trim().toLowerCase()
    const mail = email.trim().toLowerCase()
    if (users.some((u) => u.username.toLowerCase() === uname))
      return { ok: false, error: 'این نام کاربری قبلاً ثبت شده است.' }
    if (users.some((u) => u.email.toLowerCase() === mail))
      return { ok: false, error: 'این ایمیل قبلاً ثبت شده است.' }
    const salt = makeSalt()
    const hash = await hashPassword(password, salt)
    const user: User = { id: uid(), name: name.trim(), username: uname, email: mail, salt, hash, createdAt: Date.now() }
    set((s) => ({ users: [...s.users, user], currentUserId: user.id }))
    persist(get())
    return { ok: true }
  },

  login: async (identifier, password) => {
    const { users } = get()
    const idf = identifier.trim().toLowerCase()
    const user = users.find(
      (u) => u.username.toLowerCase() === idf || u.email.toLowerCase() === idf,
    )
    if (!user) return { ok: false, error: 'کاربری با این مشخصات یافت نشد.' }
    const hash = await hashPassword(password, user.salt)
    if (hash !== user.hash) return { ok: false, error: 'رمز عبور نادرست است.' }
    set({ currentUserId: user.id })
    persist(get())
    return { ok: true }
  },

  logout: () => {
    set({ currentUserId: null })
    persist(get())
  },

  updateProfile: (id, fields) => {
    const { users } = get()
    if (fields.username) {
      const uname = fields.username.trim().toLowerCase()
      if (users.some((u) => u.id !== id && u.username.toLowerCase() === uname))
        return { ok: false, error: 'این نام کاربری قبلاً ثبت شده است.' }
      fields.username = uname
    }
    if (fields.email) fields.email = fields.email.trim().toLowerCase()
    set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...fields } : u)) }))
    persist(get())
    return { ok: true }
  },

  changePassword: async (id, oldPassword, newPassword) => {
    const user = get().users.find((u) => u.id === id)
    if (!user) return { ok: false, error: 'کاربر یافت نشد.' }
    const oldHash = await hashPassword(oldPassword, user.salt)
    if (oldHash !== user.hash) return { ok: false, error: 'رمز عبور فعلی نادرست است.' }
    const strength = validatePasswordStrength(newPassword)
    if (strength) return { ok: false, error: strength }
    const salt = makeSalt()
    const hash = await hashPassword(newPassword, salt)
    set((s) => ({
      users: s.users.map((u) => (u.id === id ? { ...u, salt, hash } : u)),
    }))
    persist(get())
    return { ok: true }
  },

  // نسخه نمایشی: در محیط واقعی، این مرحله با ارسال لینک بازنشانی به ایمیل کاربر انجام می‌شود.
  resetPassword: async (email, username, newPassword) => {
    const { users } = get()
    const mail = email.trim().toLowerCase()
    const uname = username.trim().toLowerCase()
    const user = users.find((u) => u.email.toLowerCase() === mail && u.username.toLowerCase() === uname)
    if (!user) return { ok: false, error: 'کاربری با این ایمیل و نام کاربری یافت نشد.' }
    const strength = validatePasswordStrength(newPassword)
    if (strength) return { ok: false, error: strength }
    const salt = makeSalt()
    const hash = await hashPassword(newPassword, salt)
    set((s) => ({
      users: s.users.map((u) => (u.id === user.id ? { ...u, salt, hash } : u)),
    }))
    persist(get())
    return { ok: true }
  },

  deleteAccount: (id) => {
    removeKey(storageKeys.game(id))
    set((s) => ({
      users: s.users.filter((u) => u.id !== id),
      currentUserId: s.currentUserId === id ? null : s.currentUserId,
    }))
    persist(get())
  },
}))

export const currentUser = (s: AuthState): User | null =>
  s.users.find((u) => u.id === s.currentUserId) ?? null
