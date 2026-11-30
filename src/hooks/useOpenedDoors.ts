import { useCallback, useEffect, useRef, useState } from 'react'
import { osloTimestamp } from '../lib/date'
import { applyOp, applyOps, isValidOp, type Op } from '../lib/ops'
import { profileKey, readJSON, readString, sanitize, writeJSON, writeString, type DoorState } from '../lib/storage'
import { fetchRemote, pushOps } from '../lib/sync'
import type { Profil } from '../lib/types'

/** «local»: ikke synket ennå. «synced»: i takt med serveren. «offline»: serveren svarte ikke. */
export type SyncStatus = 'local' | 'synced' | 'offline'

const POLL_MS = 30_000

/**
 * Åpnede og gjorte luker for én profil.
 *
 * localStorage er lokal cache, så appen virker uten nett. Endringer legges i en
 * kø (også i localStorage) og sendes til /api/state. Svaret fra serveren er
 * fasit, med ev. usendte endringer lagt oppå.
 */
export function useOpenedDoors(profil: Profil) {
  const key = profileKey(profil)
  const pendingKey = `${key}:ventende`
  const migratedKey = `${key}:migrert`

  const [state, setState] = useState<DoorState>(() => sanitize(readJSON(key, null)))
  const [status, setStatus] = useState<SyncStatus>('local')
  const stateRef = useRef(state)
  const pending = useRef<Op[]>(readJSON<unknown[]>(pendingKey, []).filter(isValidOp))
  const syncing = useRef(false)
  const again = useRef(false)

  const commit = useCallback(
    (next: DoorState) => {
      stateRef.current = next
      setState(next)
      writeJSON(key, next)
    },
    [key],
  )

  const savePending = useCallback(() => writeJSON(pendingKey, pending.current), [pendingKey])

  const sync = useCallback(async () => {
    if (syncing.current) {
      again.current = true
      return
    }
    syncing.current = true
    try {
      // Første gang: send luker som ble åpnet før backenden fantes
      if (!readString(migratedKey)) {
        const remote = await fetchRemote(profil)
        if (!remote) {
          setStatus('offline')
          return
        }
        const local = stateRef.current
        const ops: Op[] = [
          ...Object.entries(local.opened)
            .filter(([d]) => !remote.opened[d])
            .map(([d, at]): Op => ({ type: 'open', dag: Number(d), at })),
          ...local.done.filter((d) => !remote.done.includes(d)).map((d): Op => ({ type: 'done', dag: d, value: true })),
        ]
        pending.current = [...ops, ...pending.current]
        savePending()
        writeString(migratedKey, '1')
      }

      const sending = pending.current.slice()
      const remote = sending.length ? await pushOps(profil, sending) : await fetchRemote(profil)
      if (!remote) {
        setStatus('offline')
        return
      }
      pending.current = pending.current.slice(sending.length)
      savePending()
      commit(sanitize(applyOps(remote, pending.current)))
      setStatus('synced')
    } finally {
      syncing.current = false
      if (again.current) {
        again.current = false
        void sync()
      }
    }
  }, [profil, migratedKey, savePending, commit])

  // Synk ved oppstart, når siden blir synlig igjen, når nettet kommer tilbake, og jevnlig
  useEffect(() => {
    void sync()
    const onVisible = () => document.visibilityState === 'visible' && void sync()
    const onOnline = () => void sync()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onOnline)
    window.addEventListener('online', onOnline)
    const id = window.setInterval(() => document.visibilityState === 'visible' && void sync(), POLL_MS)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onOnline)
      window.removeEventListener('online', onOnline)
      window.clearInterval(id)
    }
  }, [sync])

  const enqueue = useCallback(
    (op: Op) => {
      pending.current = [...pending.current, op]
      savePending()
      commit(applyOp(stateRef.current, op))
      void sync()
    },
    [commit, savePending, sync],
  )

  const open = useCallback(
    (dag: number) => {
      if (!stateRef.current.opened[dag]) enqueue({ type: 'open', dag, at: osloTimestamp() })
    },
    [enqueue],
  )

  const toggleDone = useCallback(
    (dag: number) => enqueue({ type: 'done', dag, value: !stateRef.current.done.includes(dag) }),
    [enqueue],
  )

  const reset = useCallback(() => enqueue({ type: 'reset' }), [enqueue])

  return {
    isOpened: (dag: number) => Boolean(state.opened[dag]),
    isDone: (dag: number) => state.done.includes(dag),
    openedCount: Object.keys(state.opened).length,
    status,
    open,
    toggleDone,
    reset,
  }
}
