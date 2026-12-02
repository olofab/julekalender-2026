import { motion, useDragControls } from 'motion/react'
import { useEffect, useId, useRef, type PointerEvent } from 'react'
import { formatAntall } from '../lib/data'
import type { Luke, Profil } from '../lib/types'
import { CheckMark } from './CheckMark'
import { Icon, RunIcon } from './icons/Icon'

type Props = {
  luke: Luke
  profil: Profil
  done: boolean
  wide: boolean
  reduced: boolean
  onToggleDone: () => void
  onClose: () => void
}

const STOPPSIGNALER =
  'blødning, fostervann som lekker, regelmessige smertefulle sammentrekninger, svimmelhet eller å føle seg nær å besvime, brystsmerter, hodepine, smerte eller hevelse i leggen, tung pust før start, eller mindre liv fra babyen'

export function DoorDetail({ luke, profil, done, wide, reduced, onToggleDone, onClose }: Props) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dragControls = useDragControls()
  const canDrag = !wide && !reduced

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const motionProps = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.2 },
      }
    : wide
      ? {
          initial: { opacity: 0, y: 36, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 24, scale: 0.98 },
          transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] as const },
        }
      : {
          initial: { y: '100%' },
          animate: { y: 0 },
          exit: { y: '100%' },
          transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] as const },
        }

  const startDrag = (e: PointerEvent) => {
    if (canDrag) dragControls.start(e)
  }

  return (
    <>
      <motion.div
        className="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <div className="detail-wrap">
        <motion.div
          className="detail"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          {...motionProps}
          drag={canDrag ? 'y' : false}
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 1 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 110 || info.velocity.y > 600) onClose()
          }}
        >
          <div className="detail__grab" onPointerDown={startDrag} aria-hidden="true">
            <span />
          </div>
          <button ref={closeRef} type="button" className="detail__close" onClick={onClose} aria-label="Lukk">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M5.2 5.6 C9 9.4 14.6 14.8 18.6 18.9" />
              <path d="M18.4 5.1 C14.2 9.6 9.6 14.2 5.4 18.6" />
            </svg>
          </button>

          <div className="detail__scroll">
            <div className="detail__head" onPointerDown={startDrag}>
              <div>
                <div className="detail__day" aria-hidden="true">
                  {luke.dag}
                </div>
                <span className="detail__mon" aria-hidden="true">
                  DES.
                </span>
              </div>
              <Icon name={luke.ikon} className="detail__icon" />
            </div>

            <h2 id={titleId} className="detail__title">
              <span className="visually-hidden">{luke.dag}. desember: </span>
              {luke.ovelse}
            </h2>
            <p className="detail__count">{formatAntall(luke)}</p>
            {luke.utstyr && (
              <p className="detail__gear">
                <span className="detail__label">Utstyr</span>
                {luke.utstyr}
              </p>
            )}

            <h3 className="detail__h3">Slik gjør du det</h3>
            <ul className="detail__steps">
              {luke.slikGjorDu.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>

            {luke.lop && (
              <div className="run-box">
                <RunIcon />
                <div>
                  <span className="run-box__title">{/tur|gå/i.test(luke.lop) ? 'Bonus: tur' : 'Bonus: løping'}</span>
                  {luke.lop}
                </div>
              </div>
            )}

            <button type="button" className="done-btn" aria-pressed={done} onClick={onToggleDone}>
              <span className="done-btn__box" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M9 12.5 C17 11.6 29 11.8 38.6 12.4 C38.2 21 38.4 30 38.9 38.6 C29 39.2 18 38.8 9.4 38.3 C9.8 29.6 9.6 20.6 9.2 12.9" />
                </svg>
                <CheckMark checked={done} draw={!reduced} className="done-btn__tick" />
              </span>
              Gjort!
            </button>

            {profil === 'sofie' && (
              <div className="safety">
                <p>
                  <strong>Stopp og kontakt jordmor eller fødeavdeling ved:</strong> {STOPPSIGNALER}.
                </p>
                <p>Det er alltid lov å hoppe over en dag. Har jordmor eller lege gitt egne råd, gjelder de foran kalenderen.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </>
  )
}
