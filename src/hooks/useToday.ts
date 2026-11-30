import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { osloDate, parseDateParam } from '../lib/date'

/**
 * Dagens dato («YYYY-MM-DD») i Europe/Oslo. `?dato=2026-12-10` overstyrer.
 * Oppdaterer seg selv hvert minutt, så siden ruller over ved midnatt.
 */
export function useToday(): string {
  const [params] = useSearchParams()
  const override = parseDateParam(params.get('dato'))
  const [real, setReal] = useState(() => osloDate())

  useEffect(() => {
    if (override) return
    const id = window.setInterval(() => setReal(osloDate()), 60_000)
    const onVisible = () => document.visibilityState === 'visible' && setReal(osloDate())
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [override])

  return override ?? real
}
