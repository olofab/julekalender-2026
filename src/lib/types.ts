export type Enhet = 'reps' | 'pust' | 'skritt'

export type Luke = {
  dag: number
  ovelse: string
  antall: number
  enhet: Enhet
  oppdeling?: string
  utstyr?: string
  slikGjorDu: string[]
  lop?: string
  ikon: string
}

export type Profil = 'andreas' | 'sofie'

export const PROFILER: Record<Profil, { navn: string; min: number; max: number }> = {
  andreas: { navn: 'Andreas', min: 30, max: 100 },
  sofie: { navn: 'Sofie', min: 10, max: 30 },
}

export function isProfil(v: unknown): v is Profil {
  return v === 'andreas' || v === 'sofie'
}
