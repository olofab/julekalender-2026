import { Redis } from '@upstash/redis'
import { PROFILES, isValidOp, type Op, type SyncState } from '../src/lib/ops.js'

/**
 * GET  /api/state?profil=andreas      -> { opened, done }
 * POST /api/state { profil, ops: [] } -> { opened, done } etter endringene
 *
 * Ingen innlogging: alle med lenken kan lese og skrive. Lagring i Upstash Redis
 * (Vercel Marketplace). Støtter både UPSTASH_REDIS_REST_* og KV_REST_API_*.
 */

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
const redis = url && token ? new Redis({ url, token }) : null

const openedKey = (p: string) => `julekalender-2026:${p}:opened`
const doneKey = (p: string) => `julekalender-2026:${p}:done`

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  })

const isProfile = (p: unknown): p is (typeof PROFILES)[number] =>
  typeof p === 'string' && (PROFILES as readonly string[]).includes(p)

async function readState(db: Redis, profil: string): Promise<SyncState> {
  const [opened, done] = await Promise.all([
    db.hgetall<Record<string, string>>(openedKey(profil)),
    db.smembers<number[]>(doneKey(profil)),
  ])
  return {
    opened: opened ?? {},
    done: (done ?? []).map(Number).filter((n) => n >= 1 && n <= 24).sort((a, b) => a - b),
  }
}

async function applyToRedis(db: Redis, profil: string, ops: Op[]) {
  const p = db.pipeline()
  for (const op of ops) {
    if (op.type === 'reset') {
      p.del(openedKey(profil), doneKey(profil))
    } else if (op.type === 'open') {
      p.hsetnx(openedKey(profil), String(op.dag), op.at)
    } else if (op.value) {
      p.sadd(doneKey(profil), op.dag)
    } else {
      p.srem(doneKey(profil), op.dag)
    }
  }
  if (ops.length) await p.exec()
}

export async function GET(request: Request) {
  if (!redis) return json({ error: 'Lagring er ikke satt opp' }, 503)
  const profil = new URL(request.url).searchParams.get('profil')
  if (!isProfile(profil)) return json({ error: 'Ukjent profil' }, 400)
  return json(await readState(redis, profil))
}

export async function POST(request: Request) {
  if (!redis) return json({ error: 'Lagring er ikke satt opp' }, 503)
  let body: { profil?: unknown; ops?: unknown }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return json({ error: 'Ugyldig JSON' }, 400)
  }
  const { profil, ops } = body
  if (!isProfile(profil)) return json({ error: 'Ukjent profil' }, 400)
  if (!Array.isArray(ops) || ops.length > 100 || !ops.every(isValidOp)) {
    return json({ error: 'Ugyldige endringer' }, 400)
  }
  await applyToRedis(redis, profil, ops)
  return json(await readState(redis, profil))
}
