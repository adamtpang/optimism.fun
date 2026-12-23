import { describe, expect, it } from 'vitest'
import { problems } from '@/data/problems'
import { getConstraintTree } from '@/data/constraints'
import { BLOCKER_LABEL, problemMapRows } from '@/lib/problem-map'

describe('problem map', () => {
  const rows = problemMapRows()

  it('places every problem once', () => {
    expect(rows.map((r) => r.slug).sort()).toEqual(problems.map((p) => p.slug).sort())
  })

  it('quotes the binding constraint word for word', () => {
    for (const r of rows) expect(JSON.stringify(getConstraintTree(r.slug)), r.slug).toContain(JSON.stringify(r.claim))
  })

  it('has a label for every blocker and a rim name that fits', () => {
    for (const r of rows) {
      expect(BLOCKER_LABEL[r.blocker], r.slug).toBeTruthy()
      expect(r.short.length, r.slug).toBeLessThanOrEqual(20)
    }
  })

  it('still supports the headline: science blocks fewer than half', () => {
    const science = rows.filter((r) => r.blocker === 'science').length
    expect(science).toBeGreaterThan(0)
    expect(science).toBeLessThan(rows.length / 2)
  })
})
