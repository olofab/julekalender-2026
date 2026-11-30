import { describe, expect, it } from 'vitest'
import { isToday, isUnlocked, osloDate, osloTimestamp, parseDateParam } from './date'

describe('dato', () => {
  it('regner i Europe/Oslo', () => {
    // 23:30 UTC 4. des = 00:30 5. des i Oslo
    expect(osloDate(new Date('2026-12-04T23:30:00Z'))).toBe('2026-12-05')
    expect(osloDate(new Date('2026-12-04T22:30:00Z'))).toBe('2026-12-04')
  })
  it('tidsstempel med offset', () => {
    expect(osloTimestamp(new Date('2026-12-03T06:12:00Z'))).toBe('2026-12-03T07:12:00+01:00')
  })
  it('?dato= valideres', () => {
    expect(parseDateParam('2026-12-10')).toBe('2026-12-10')
    expect(parseDateParam('10.12.2026')).toBeNull()
    expect(parseDateParam(null)).toBeNull()
  })
  it('låsing', () => {
    expect(isUnlocked(5, '2026-12-05')).toBe(true)
    expect(isUnlocked(6, '2026-12-05')).toBe(false)
    expect(isUnlocked(1, '2026-11-30')).toBe(false)
    expect(isUnlocked(24, '2026-12-28')).toBe(true)
    expect(isUnlocked(24, '2027-01-02')).toBe(true)
    expect(isToday(5, '2026-12-05')).toBe(true)
  })
})
