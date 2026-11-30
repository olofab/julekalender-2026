import type { Op, SyncState } from './ops'
import type { Profil } from './types'

const ENDPOINT = '/api/state'

function parse(v: unknown): SyncState | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Partial<SyncState>
  if (!o.opened || typeof o.opened !== 'object' || !Array.isArray(o.done)) return null
  return { opened: o.opened, done: o.done }
}

async function request(init?: RequestInit, query = ''): Promise<SyncState | null> {
  try {
    const res = await fetch(`${ENDPOINT}${query}`, { cache: 'no-store', ...init })
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return null
    return parse(await res.json())
  } catch {
    return null // offline, eller ingen backend (f.eks. npm run dev)
  }
}

export const fetchRemote = (profil: Profil) => request(undefined, `?profil=${profil}`)

export const pushOps = (profil: Profil, ops: Op[]) =>
  request({
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ profil, ops }),
  })
