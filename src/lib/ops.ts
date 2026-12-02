/**
 * Endringer som synkes mellom enheter. Delt mellom klienten og /api/state,
 * så valideringen er lik begge steder.
 */
export type Op =
  | { type: 'open'; dag: number; at: string }
  | { type: 'done'; dag: number; value: boolean }
  | { type: 'reset' }

export type SyncState = {
  opened: Record<string, string>
  done: number[]
}

export const PROFILES = ['andreas', 'sofie', 'julie'] as const

const isDag = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 24

export function isValidOp(v: unknown): v is Op {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (o.type === 'reset') return true
  if (o.type === 'open') return isDag(o.dag) && typeof o.at === 'string' && o.at.length > 0 && o.at.length <= 40
  if (o.type === 'done') return isDag(o.dag) && typeof o.value === 'boolean'
  return false
}

/** Ren funksjon: brukes for å vise endringen lokalt med en gang. */
export function applyOp(s: SyncState, op: Op): SyncState {
  switch (op.type) {
    case 'reset':
      return { opened: {}, done: [] }
    case 'open':
      // Første åpning vinner, som HSETNX på serveren
      return s.opened[op.dag] ? s : { ...s, opened: { ...s.opened, [op.dag]: op.at } }
    case 'done': {
      const has = s.done.includes(op.dag)
      if (op.value === has) return s
      const done = op.value ? [...s.done, op.dag].sort((a, b) => a - b) : s.done.filter((d) => d !== op.dag)
      return { ...s, done }
    }
  }
}

export const applyOps = (s: SyncState, ops: Op[]) => ops.reduce(applyOp, s)
