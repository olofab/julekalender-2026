import { motion } from 'motion/react'

/** Ujevn ellipse som ikke lukker seg helt – overlapper på slutten. */
const D =
  'M53 5.5 C79 4 96.5 22 95.5 50.5 C94.5 78 76 95.5 48.5 95 C21 94.5 4 76 4.5 48.5 C5 23 22.5 6.5 50 7 C61 7.2 69 9.5 75 13.5'

/** Andre, løsere strøk – som når man går over sirkelen en gang til med penn. */
const D2 =
  'M30 9 C58 2.5 92 12 96.5 44 C99 70 83 93 52 96.5 C25 99 6 84 3 58 C1 36 13 16 34 9.5 C42 7 54 6 66 7.5'

type Props = {
  /** Tegn sirkelen med stroke-dashoffset (600–1000 ms) */
  draw?: boolean
  /** Tones ned til 30 % */
  faded?: boolean
}

export function HandCircle({ draw = false, faded = false }: Props) {
  return (
    <svg className="hand-circle" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {draw ? (
        <motion.g initial={{ opacity: 1 }} animate={{ opacity: faded ? 0.3 : 1 }} transition={{ delay: 1.9, duration: 0.6 }}>
          <motion.path
            d={D}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.6, duration: 0.3, ease: 'easeInOut' }}
          />
          <motion.path
            className="hand-circle__second"
            d={D2}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.78, duration: 0.22, ease: 'easeOut' }}
          />
        </motion.g>
      ) : (
        <motion.g initial={false} animate={{ opacity: faded ? 0.3 : 1 }} transition={{ duration: 0.4 }}>
          <path d={D} />
          <path className="hand-circle__second" d={D2} />
        </motion.g>
      )}
    </svg>
  )
}
