export const YEAR = 2026
export const TIME_ZONE = 'Europe/Oslo'

const pad = (n: number) => String(n).padStart(2, '0')

/** Dagens dato i Europe/Oslo som «YYYY-MM-DD». */
export function osloDate(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

/** Tidsstempel i Oslo-tid med offset, f.eks. «2026-12-03T07:12:00+01:00». */
export function osloTimestamp(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'longOffset',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const off = get('timeZoneName').replace('GMT', '') || '+00:00'
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}:${get('second')}${off}`
}

/** Gyldig «YYYY-MM-DD» fra ?dato=, ellers null. */
export function parseDateParam(v: string | null): string | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null
  const d = new Date(`${v}T12:00:00Z`)
  return Number.isNaN(d.getTime()) ? null : v
}

export function doorDate(dag: number): string {
  return `${YEAR}-12-${pad(dag)}`
}

/** En luke kan åpnes fra og med sin dato. */
export function isUnlocked(dag: number, today: string): boolean {
  return today >= doorDate(dag)
}

export function isToday(dag: number, today: string): boolean {
  return today === doorDate(dag)
}
