import { describe, expect, it } from 'vitest'
import { applyOps, isValidOp, type SyncState } from './ops'

const empty: SyncState = { opened: {}, done: [] }

describe('ops', () => {
  it('første åpning vinner', () => {
    const s = applyOps(empty, [
      { type: 'open', dag: 3, at: 'a' },
      { type: 'open', dag: 3, at: 'b' },
    ])
    expect(s.opened).toEqual({ 3: 'a' })
  })

  it('gjort settes og fjernes eksplisitt', () => {
    let s = applyOps(empty, [{ type: 'done', dag: 5, value: true }, { type: 'done', dag: 2, value: true }])
    expect(s.done).toEqual([2, 5])
    s = applyOps(s, [{ type: 'done', dag: 5, value: false }, { type: 'done', dag: 5, value: false }])
    expect(s.done).toEqual([2])
  })

  it('reset tømmer alt', () => {
    const s = applyOps(empty, [{ type: 'open', dag: 1, at: 'x' }, { type: 'reset' }, { type: 'open', dag: 2, at: 'y' }])
    expect(s).toEqual({ opened: { 2: 'y' }, done: [] })
  })

  it('validerer input fra nettet', () => {
    expect(isValidOp({ type: 'open', dag: 1, at: '2026-12-01T07:00:00+01:00' })).toBe(true)
    expect(isValidOp({ type: 'open', dag: 25, at: 'x' })).toBe(false)
    expect(isValidOp({ type: 'open', dag: 1.5, at: 'x' })).toBe(false)
    expect(isValidOp({ type: 'done', dag: 4, value: 'ja' })).toBe(false)
    expect(isValidOp({ type: 'slett-alt' })).toBe(false)
    expect(isValidOp(null)).toBe(false)
  })
})
