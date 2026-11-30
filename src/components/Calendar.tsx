import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useOpenedDoors } from '../hooks/useOpenedDoors'
import { useToday } from '../hooks/useToday'
import { LUKER } from '../lib/data'
import { isToday, isUnlocked } from '../lib/date'
import { LAST_PROFILE_KEY, writeString } from '../lib/storage'
import { PROFILER, type Profil } from '../lib/types'
import { Door, type DoorStatus } from './Door'
import { DoorDetail } from './DoorDetail'
import { GridLines } from './GridLines'

const HOLD_MS = 3000

export function Calendar({ profil }: { profil: Profil }) {
  const luker = LUKER[profil]
  const { navn } = PROFILER[profil]
  const today = useToday()
  const doors = useOpenedDoors(profil)
  const reduced = useReducedMotion() ?? false
  const wide = useMediaQuery('(min-width: 640px)')
  const [params] = useSearchParams()
  const dato = params.get('dato')

  const [selected, setSelected] = useState<number | null>(null)
  const [playing, setPlaying] = useState<number | null>(null)
  const timers = useRef<number[]>([])
  const returnFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    writeString(LAST_PROFILE_KEY, profil)
    document.title = `Julekalender – ${navn}`
  }, [profil, navn])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const { isOpened, open } = doors

  const handlePress = useCallback(
    (dag: number, el: HTMLButtonElement) => {
      returnFocus.current = el
      if (isOpened(dag)) {
        // Åpnet før: rett til detaljarket, uten åpningsanimasjon
        setSelected(dag)
        return
      }
      if (playing !== null) return
      try {
        navigator.vibrate?.(15)
      } catch {
        /* iPhone støtter ikke vibrering */
      }
      open(dag)
      setPlaying(dag)
      // 7. Detaljarket glir opp (1100–1400 ms)
      timers.current.push(window.setTimeout(() => setSelected(dag), reduced ? 200 : 1100))
      timers.current.push(window.setTimeout(() => setPlaying((p) => (p === dag ? null : p)), reduced ? 400 : 2600))
    },
    [isOpened, open, playing, reduced],
  )

  const closeDetail = useCallback(() => setSelected(null), [])

  // Skjult tilbakestill: hold inne tittelen i 3 sekunder
  const [holding, setHolding] = useState(false)
  const holdTimer = useRef<number | undefined>(undefined)
  const cancelHold = () => {
    window.clearTimeout(holdTimer.current)
    setHolding(false)
  }
  const startHold = () => {
    window.clearTimeout(holdTimer.current)
    setHolding(true)
    holdTimer.current = window.setTimeout(() => {
      setHolding(false)
      if (window.confirm('Nullstille alle luker?')) {
        doors.reset()
        setSelected(null)
        setPlaying(null)
      }
    }, HOLD_MS)
  }

  const statusOf = (dag: number): DoorStatus =>
    doors.isOpened(dag) ? 'opened' : isUnlocked(dag, today) ? 'ready' : 'locked'

  const selectedLuke = selected ? luker[selected - 1] : null
  const doneCount = luker.filter((l) => doors.isOpened(l.dag) && doors.isDone(l.dag)).length

  return (
    <main className="page">
      <div className="topbar">
        <Link className="switch-link" to={`/?velg=1${dato ? `&dato=${encodeURIComponent(dato)}` : ''}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14.5 5.5 C11.8 8 9.6 10 7.4 12.1 C9.8 14.2 12 16.2 14.8 18.6" />
          </svg>
          Bytt kalender
        </Link>
      </div>

      <header className="title-block">
        <h1
          className="title"
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onContextMenu={(e) => e.preventDefault()}
        >
          Julekalender <span className="title__name">{navn}</span>
        </h1>
        <p className="subtitle">Desember 2026</p>
        <AnimatePresence>
          {holding && (
            <motion.div
              className="reset-hint"
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ scaleX: { duration: HOLD_MS / 1000, ease: 'linear' }, opacity: { duration: 0.15 } }}
            />
          )}
        </AnimatePresence>
      </header>

      <div className="sheet-wrap">
        <div className="sheet">
          <ol className="grid" aria-label={`Luker for ${navn}`}>
            {luker.map((l, i) => (
              <li key={l.dag} className="cell">
                <Door
                  luke={l}
                  index={i}
                  status={statusOf(l.dag)}
                  today={isToday(l.dag, today)}
                  done={doors.isDone(l.dag)}
                  playing={playing === l.dag}
                  reduced={reduced}
                  onPress={handlePress}
                />
              </li>
            ))}
            <GridLines cols={wide ? 6 : 4} rows={wide ? 4 : 6} />
          </ol>
        </div>
      </div>

      <p className="counter" aria-live="polite">
        <strong>{doors.openedCount}</strong> av 24 luker åpnet
        {doneCount > 0 && <small>{doneCount} gjort</small>}
        {doors.status === 'offline' && <small className="sync-note">Ikke synket – lagres på denne enheten til nettet er tilbake</small>}
      </p>

      <AnimatePresence onExitComplete={() => returnFocus.current?.focus({ preventScroll: true })}>
        {selectedLuke && (
          <DoorDetail
            key={selectedLuke.dag}
            luke={selectedLuke}
            profil={profil}
            done={doors.isDone(selectedLuke.dag)}
            wide={wide}
            reduced={reduced}
            onToggleDone={() => doors.toggleDone(selectedLuke.dag)}
            onClose={closeDetail}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
