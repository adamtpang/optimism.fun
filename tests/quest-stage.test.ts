import { describe, expect, it } from 'vitest'
import { existentialRisks } from '@/data/existential-risks'
import { getConstraintTree, type Constraint } from '@/data/constraints'
import { problems } from '@/data/problems'
import { QUEST_STAGES, stageOf, type QuestStage } from '@/lib/quest-stage'

function allEntryPoints(): { stage?: QuestStage }[] {
  const out: { stage?: QuestStage }[] = []
  const walk = (c: Constraint) => {
    out.push(...c.entryPoints)
    c.children?.forEach(walk)
  }
  for (const p of problems) getConstraintTree(p.slug)?.root.forEach(walk)
  return out
}

const quests = () => [...existentialRisks.flatMap((r) => r.quests), ...allEntryPoints()]

describe('quest stages', () => {
  it('a quest with no stage on file is open', () => {
    expect(stageOf({})).toEqual({ stage: 'open' })
  })

  it('every stage on file is a known stage', () => {
    for (const q of quests()) expect(QUEST_STAGES).toContain(stageOf(q).stage)
  })

  it('every stage past open has a date and a public https link', () => {
    for (const q of quests()) {
      const s = stageOf(q)
      if (s.stage === 'open') continue
      expect(s.since).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(s.evidence.url).toMatch(/^https:\/\//)
      expect(s.evidence.label.trim()).not.toBe('')
    }
  })

  it('finds quests in both places', () => {
    expect(existentialRisks.flatMap((r) => r.quests).length).toBeGreaterThan(0)
    expect(allEntryPoints().length).toBeGreaterThan(0)
  })
})
