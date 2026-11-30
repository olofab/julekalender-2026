import type { Profil } from './types'

export const LAST_PROFILE_KEY = 'julekalender-2026:sist-profil'
export const profileKey = (p: Profil) => `julekalender-2026:${p}`

export type DoorState = {
  opened: Record<string, string>
  done: number[]
}

export const emptyState = (): DoorState => ({ opened: {}, done: [] })

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Lagring feilet (privat modus e.l.). Appen fungerer likevel i økten. */
  }
}

export function readString(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeString(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* ignorer */
  }
}

export function sanitize(v: unknown): DoorState {
  const s = emptyState()
  if (!v || typeof v !== 'object') return s
  const o = v as Partial<DoorState>
  if (o.opened && typeof o.opened === 'object') {
    for (const [k, t] of Object.entries(o.opened)) if (typeof t === 'string') s.opened[k] = t
  }
  if (Array.isArray(o.done)) s.done = o.done.filter((n): n is number => typeof n === 'number')
  return s
}
