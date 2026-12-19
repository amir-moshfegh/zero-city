const PREFIX = 'zc:'

export const storageKeys = {
  auth: `${PREFIX}auth-v1`,
  theme: `${PREFIX}theme`,
  sidebar: `${PREFIX}sidebar`,
  sound: `${PREFIX}sound`,
  game: (userId: string) => `${PREFIX}game:${userId}`,
}

export function loadJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function saveJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or unavailable — ignore
  }
}

export function removeKey(key: string) {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export const loadGame = (userId: string) => loadJSON(storageKeys.game(userId))
export const saveGame = (userId: string, state: unknown) => saveJSON(storageKeys.game(userId), state)
export const clearGame = (userId: string) => removeKey(storageKeys.game(userId))
