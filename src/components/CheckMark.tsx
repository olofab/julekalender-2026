import { motion } from 'motion/react'
import { CHECK_PATH } from './icons/paths'

type Props = { className?: string; checked?: boolean; draw?: boolean }

/** Håndtegnet rødt hakemerke. Tegnes med stroke-dashoffset (300 ms). */
export function CheckMark({ className, checked = true, draw = false }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <motion.path
        d={CHECK_PATH}
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={{ pathLength: { duration: 0.3, ease: 'easeOut' }, opacity: { duration: 0.05 } }}
      />
    </svg>
  )
}
