import { describe, expect, it } from 'vitest'
import { problems } from '@/data/problems'
import { openResearch, openResearchHref } from '@/data/open-research'

describe('open research links', () => {
  const slugs = new Set(problems.map((p) => p.slug))

  it('every problem has at least one link', () => {
    const missing = problems.map((p) => p.slug).filter((slug) => !(openResearch[slug]?.length))
    expect(missing).toEqual([])
  })

  it('every mapped slug is a real problem', () => {
    expect(Object.keys(openResearch).filter((slug) => !slugs.has(slug))).toEqual([])
  })

  it('every link is a topic, subfield or keyword page on openproblems.space', () => {
    for (const links of Object.values(openResearch)) {
      for (const link of links) {
        expect(openResearchHref(link)).toMatch(/^https:\/\/openproblems\.space\/(n\/[ts]\d+|k\/[a-z0-9-]+)$/)
        expect(link.label.trim()).not.toBe('')
      }
    }
  })

  it('no problem repeats a link', () => {
    for (const links of Object.values(openResearch)) {
      expect(new Set(links.map((l) => l.path)).size).toBe(links.length)
    }
  })
})
