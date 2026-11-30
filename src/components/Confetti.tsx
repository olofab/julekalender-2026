import { motion } from 'motion/react'
import { useMemo } from 'react'

type Bit = { x: number; y: number; fall: number; rot: number; kind: 'red' | 'paper' | 'flake'; delay: number }

/** 12 små papirbiter/snøfnugg som drysser ut fra luken (maks 1 sekund). */
export function Confetti({ delay = 0.45 }: { delay?: number }) {
  const bits = useMemo<Bit[]>(() => {
    const n = 12
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5
      const dist = 34 + Math.random() * 40
      return {
        x: Math.cos(a) * dist,
        y: Math.sin(a) * dist * 0.75 - 22,
        fall: 46 + Math.random() * 44,
        rot: Math.random() * 540 - 270,
        kind: (['red', 'paper', 'flake'] as const)[i % 3],
        delay: Math.random() * 0.08,
      }
    })
  }, [])

  return (
    <span className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className={`confetti__bit confetti__bit--${b.kind}`}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0, scale: 0.5 }}
          animate={{
            x: [0, b.x, b.x * 1.15],
            y: [0, b.y, b.y + b.fall],
            opacity: [1, 1, 0],
            rotate: b.rot,
            scale: 1,
          }}
          transition={{ duration: 0.95, times: [0, 0.35, 1], ease: 'easeOut', delay: delay + b.delay }}
        >
          {b.kind === 'flake' && (
            <svg viewBox="0 0 10 10" width="9" height="9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <path d="M5 0.8V9.2M1.4 2.9L8.6 7.1M1.4 7.1L8.6 2.9" />
            </svg>
          )}
        </motion.span>
      ))}
    </span>
  )
}
