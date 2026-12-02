import andreas from '../data/andreas.json'
import sofie from '../data/sofie.json'
import julie from '../data/julie.json'
import type { Luke, Profil } from './types'

export const LUKER: Record<Profil, Luke[]> = {
  andreas: andreas as Luke[],
  sofie: sofie as Luke[],
  julie: julie as Luke[],
}

/** «60 – 4 × 15», «80 skritt – 40 per hånd», «10 pust» */
export function formatAntall(l: Luke): string {
  const enhet = l.enhet === 'reps' ? '' : ` ${l.enhet}`
  return `${l.antall}${enhet}${l.oppdeling ? ` – ${l.oppdeling}` : ''}`
}
