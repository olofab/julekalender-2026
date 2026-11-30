import { motion, useAnimate, type Transition } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Luke } from '../lib/types'
import { CheckMark } from './CheckMark'
import { Confetti } from './Confetti'
import { HandCircle } from './HandCircle'
import { Icon, RunIcon } from './icons/Icon'

export type DoorStatus = 'locked' | 'ready' | 'opened'

type Props = {
  luke: Luke
  index: number
  status: DoorStatus
  today: boolean
  done: boolean
  /** Åpningsanimasjonen spilles nå */
  playing: boolean
  reduced: boolean
  onPress: (dag: number, el: HTMLButtonElement) => void
}

/** Permanent vinkel for et åpent dørblad: svært smalt, svingt ut til venstre. */
const OPEN_ANGLE = -72

function ariaLabel(l: Luke, status: DoorStatus, today: boolean, done: boolean): string {
  if (status === 'locked') return `Luke ${l.dag}, låst til ${l.dag}. desember`
  if (status === 'opened') {
    const unit = l.enhet === 'reps' ? '' : ` ${l.enhet}`
    return `Luke ${l.dag}, åpnet: ${l.antall}${unit} ${l.ovelse.toLowerCase()}${l.lop ? ', med løping' : ''}${done ? ', gjort' : ''}`
  }
  return `Luke ${l.dag}${today ? ', dagens luke' : ''}, klar til å åpnes`
}

export function Door({ luke, index, status, today, done, playing, reduced, onPress }: Props) {
  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const liftRef = useRef<HTMLSpanElement>(null)
  const [bubble, setBubble] = useState(false)
  const bubbleTimer = useRef<number | undefined>(undefined)
  const opened = status === 'opened'

  // Hakemerket tegnes bare når «Gjort!» trykkes, ikke ved sidelast.
  const initialDone = useRef(done)
  const toggled = useRef(false)
  if (done !== initialDone.current) toggled.current = true
  const drawCheck = done && toggled.current

  const full = playing && !reduced

  // 1. Løft (0–150 ms), og tilbake når døren har svingt opp
  useEffect(() => {
    if (!full || !scope.current) return
    animate(scope.current, { scale: [1, 1.05, 1.05, 1] }, { duration: 0.95, times: [0, 0.16, 0.72, 1], ease: 'easeOut' })
    if (liftRef.current) {
      animate(liftRef.current, { opacity: [0, 1, 1, 0] }, { duration: 0.95, times: [0, 0.16, 0.7, 1] })
    }
  }, [full, animate, scope])

  useEffect(() => () => window.clearTimeout(bubbleTimer.current), [])

  const handleClick = () => {
    if (status === 'locked') {
      if (!reduced && scope.current) {
        animate(scope.current, { x: [0, -4, 4, -4, 4, -4, 4, 0] }, { duration: 0.3, ease: 'linear' })
      }
      setBubble(true)
      window.clearTimeout(bubbleTimer.current)
      bubbleTimer.current = window.setTimeout(() => setBubble(false), 1800)
      return
    }
    if (scope.current) onPress(luke.dag, scope.current)
  }

  const t: { leaf: Transition; content: Transition; stamp: Transition } = full
    ? {
        // 2. Døren svinger opp (150–750 ms). Fjæra slenger den forbi 90° (baksiden
        //    vises) før den vipper tilbake og blir stående smalt.
        leaf: { type: 'spring', stiffness: 120, damping: 10, delay: 0.15 },
        // 3. Innholdet kommer frem (450–900 ms)
        content: { delay: 0.45, duration: 0.45, ease: 'easeOut' },
        // 5. Stempelet slår ned (900–1100 ms)
        stamp: {
          scale: { type: 'spring', stiffness: 560, damping: 22, delay: 0.9 },
          opacity: { duration: 0.08, delay: 0.9 },
        },
      }
    : reduced
      ? { leaf: { duration: 0 }, content: { duration: 0.2 }, stamp: { duration: 0.2 } }
      : { leaf: { duration: 0 }, content: { duration: 0 }, stamp: { duration: 0 } }

  const unit = luke.enhet === 'reps' ? null : luke.enhet

  return (
    <motion.button
      ref={scope}
      type="button"
      className={`door door--${status}${today ? ' door--today' : ''}${playing ? ' door--playing' : ''}`}
      style={{ '--i': index } as CSSProperties}
      aria-label={ariaLabel(luke, status, today, done)}
      onClick={handleClick}
    >
      <span ref={liftRef} className="door__lift" aria-hidden="true" />

      {/* Innsiden */}
      <span className="door__inside" aria-hidden="true">
        {opened && (
          <>
            <motion.span
              className="door__content"
              initial={playing ? { opacity: 0, y: reduced ? 0 : 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={t.content}
            >
              <span className="door__count">
                {luke.antall}
                {unit && <span className="door__unit">{unit}</span>}
              </span>
              <span className="door__name">{luke.ovelse}</span>
            </motion.span>
            <span className="door__smallnum">{luke.dag}</span>
            {luke.lop && <RunIcon className="door__run" />}
            {done && <CheckMark className="door__check" draw={drawCheck && !reduced} />}
            <motion.span
              className="stamp"
              initial={playing ? (reduced ? { opacity: 0, rotate: -12 } : { opacity: 0, scale: 1.6, rotate: -12 }) : false}
              animate={{ opacity: 1, scale: 1, rotate: -12 }}
              transition={t.stamp}
            >
              ÅPNET
            </motion.span>
          </>
        )}
      </span>

      {/* Dørbladet */}
      <motion.span
        className="door__leaf"
        initial={false}
        animate={{ rotateY: opened ? OPEN_ANGLE : 0 }}
        transition={t.leaf}
        aria-hidden="true"
      >
        <span className="leaf__face leaf__front">
          <span className="leaf__num">{luke.dag}</span>
          <span className="leaf__mon">DES.</span>
          <Icon name={luke.ikon} className="leaf__icon" />
        </span>
        <span className="leaf__face leaf__back" />
      </motion.span>

      {/* 4. Rød sirkel: alltid rundt dagens luke, tegnes ved åpning av andre */}
      {(today || opened) && <HandCircle draw={full && !today} faded={!today} />}
      {today && <Icon name="bow" className="today-bow" />}

      {/* 6. Litt magi */}
      {full && <Confetti />}

      {bubble && (
        <motion.span
          className="bubble"
          role="status"
          initial={{ opacity: 0, x: '-50%', y: 6 }}
          animate={{ opacity: 1, x: '-50%', y: 0 }}
          transition={{ duration: 0.15 }}
        >
          Åpner {luke.dag}. des
        </motion.span>
      )}
    </motion.button>
  )
}
