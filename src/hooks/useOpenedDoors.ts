import { useCallback, useEffect, useState } from 'react'
import { osloTimestamp } from '../lib/date'
import { emptyState, profileKey, readJSON, sanitize, writeJSON, type DoorState } from '../lib/storage'
import type { Profil } from '../lib/types'

export function useOpenedDoors(profil: Profil) {
  const key = profileKey(profil)
  const [state, setState] = useState<DoorState>(() => sanitize(readJSON(key, null)))

  // Bytt profil -> les riktig nøkkel
  useEffect(() => {
    setState(sanitize(readJSON(key, null)))
  }, [key])

  const update = useCallback(
    (fn: (s: DoorState) => DoorState) => {
      setState((prev) => {
        const next = fn(prev)
        writeJSON(key, next)
        return next
      })
    },
    [key],
  )

  const open = useCallback(
    (dag: number) =>
      update((s) => (s.opened[dag] ? s : { ...s, opened: { ...s.opened, [dag]: osloTimestamp() } })),
    [update],
  )

  const toggleDone = useCallback(
    (dag: number) =>
      update((s) => ({
        ...s,
        done: s.done.includes(dag) ? s.done.filter((d) => d !== dag) : [...s.done, dag].sort((a, b) => a - b),
      })),
    [update],
  )

  const reset = useCallback(() => update(() => emptyState()), [update])

  return {
    isOpened: (dag: number) => Boolean(state.opened[dag]),
    isDone: (dag: number) => state.done.includes(dag),
    openedCount: Object.keys(state.opened).length,
    open,
    toggleDone,
    reset,
  }
}
