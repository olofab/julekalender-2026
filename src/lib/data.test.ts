import { describe, expect, it } from 'vitest'
import { LUKER, formatAntall } from './data'
import { PROFILER, type Profil } from './types'
import { ICON_KEYS } from '../components/icons/keys'

const profiler: Profil[] = ['andreas', 'sofie', 'julie']

describe.each(profiler)('datafil: %s', (p) => {
  const luker = LUKER[p]
  const { min, max } = PROFILER[p]

  it('har 24 luker, dag 1–24 uten hull, i rekkefølge', () => {
    expect(luker).toHaveLength(24)
    expect(luker.map((l) => l.dag)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1))
  })

  it(`antall er innenfor ${min}–${max}`, () => {
    for (const l of luker) {
      expect(l.antall, `dag ${l.dag}`).toBeGreaterThanOrEqual(min)
      expect(l.antall, `dag ${l.dag}`).toBeLessThanOrEqual(max)
    }
  })

  it('har gyldige felt', () => {
    for (const l of luker) {
      expect(l.ovelse.length, `dag ${l.dag}`).toBeGreaterThan(0)
      expect(['reps', 'pust', 'skritt']).toContain(l.enhet)
      expect(l.slikGjorDu.length, `dag ${l.dag}`).toBeGreaterThanOrEqual(2)
      expect(l.slikGjorDu.length, `dag ${l.dag}`).toBeLessThanOrEqual(4)
      expect(ICON_KEYS, `dag ${l.dag}`).toContain(l.ikon)
    }
  })
})

describe('på tvers av profiler', () => {
  it('Sofies antall er lavere enn Andreas sitt samme dag', () => {
    for (let i = 0; i < 24; i++) {
      expect(LUKER.sofie[i].antall, `dag ${i + 1}`).toBeLessThan(LUKER.andreas[i].antall)
    }
  })

  it('samme ikon per dag for alle', () => {
    expect(LUKER.sofie.map((l) => l.ikon)).toEqual(LUKER.andreas.map((l) => l.ikon))
    expect(LUKER.julie.map((l) => l.ikon)).toEqual(LUKER.andreas.map((l) => l.ikon))
  })

  it('løping: ingen for Sofie, mest for Julie', () => {
    expect(LUKER.sofie.some((l) => l.lop)).toBe(false)
    expect(LUKER.andreas.filter((l) => l.lop)).toHaveLength(8)
    expect(LUKER.julie.filter((l) => l.lop).length).toBeGreaterThan(8)
  })

  it('Julie bruker ikke kettlebell', () => {
    for (const l of LUKER.julie) {
      expect(`${l.ovelse} ${l.utstyr ?? ''} ${l.slikGjorDu.join(' ')}`.toLowerCase(), `dag ${l.dag}`).not.toContain('kettlebell')
    }
  })
})

describe('formatAntall', () => {
  it('formaterer', () => {
    expect(formatAntall(LUKER.andreas[0])).toBe('50 – 5 × 10')
    expect(formatAntall(LUKER.andreas[7])).toBe('80 skritt – 40 per hånd')
    expect(formatAntall(LUKER.sofie[7])).toBe('15 pust')
  })
})
