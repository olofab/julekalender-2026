import { useMemo } from 'react'

const CELL_W = 100
const CELL_H = 115

function rng(seed: number) {
  let s = seed % 2147483647
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Blekkstreker som er trukket for hånd: litt bue og litt over-/understrek. */
export function GridLines({ cols, rows }: { cols: number; rows: number }) {
  const { w, h, d } = useMemo(() => {
    const r = rng(cols * 97 + rows * 13 + 5)
    const j = (amp: number) => (r() - 0.5) * 2 * amp
    const w = cols * CELL_W
    const h = rows * CELL_H
    const paths: string[] = []
    for (let i = 0; i <= cols; i++) {
      const x = i * CELL_W
      paths.push(
        `M${(x + j(1.2)).toFixed(1)} ${(-2 - r() * 4).toFixed(1)} Q${(x + j(2.4)).toFixed(1)} ${(h / 2 + j(40)).toFixed(1)} ${(x + j(1.2)).toFixed(1)} ${(h + 2 + r() * 4).toFixed(1)}`,
      )
    }
    for (let i = 0; i <= rows; i++) {
      const y = i * CELL_H
      paths.push(
        `M${(-2 - r() * 5).toFixed(1)} ${(y + j(1.2)).toFixed(1)} Q${(w / 2 + j(60)).toFixed(1)} ${(y + j(2.6)).toFixed(1)} ${(w + 2 + r() * 5).toFixed(1)} ${(y + j(1.2)).toFixed(1)}`,
      )
    }
    return { w, h, d: paths }
  }, [cols, rows])

  return (
    <svg className="grid-lines" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      {d.map((p, i) => (
        <path key={i} d={p} />
      ))}
    </svg>
  )
}
