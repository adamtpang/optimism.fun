/**
 * The problem map: every problem grouped by its biggest blocker, and placed by
 * how solvable it is. Everything is read from data already on the site: the
 * binding constraint in each constraint tree, the tractability score, and the
 * people figure. Nothing here is typed by hand except the short labels.
 */
import { problems } from '@/data/problems'
import { getConstraintTree, type Constraint, type ConstraintKind } from '@/data/constraints'
import { computeRadarRows } from '@/lib/radar'
import { formatMeasure } from '@/lib/charts'

export const BLOCKER_LABEL: Record<ConstraintKind, string> = {
  science: 'Science',
  engineering: 'Engineering',
  manufacturing: 'Manufacturing',
  regulatory: 'Regulation',
  policy: 'Policy',
  payment: 'Money',
  delivery: 'Delivery',
  coordination: 'Coordination',
}

/** Short enough to sit around the rim. The panel always shows the full name. */
const SHORT_NAME: Record<string, string> = {
  biosecurity: 'Pandemics',
  'energy-abundance': 'Clean energy',
  'housing-construction': 'Housing',
  pedagogy: 'Teaching',
  'infectious-disease': 'Malaria, TB, HIV',
  'scientific-productivity': 'Science slowdown',
  longevity: 'Aging',
  'fertility-decline': 'Falling birth rates',
  loneliness: 'Loneliness',
  'neglected-tropical-diseases': 'Tropical diseases',
  hypertension: 'High blood pressure',
  'ai-datacenter-power': 'AI power',
  'financial-infrastructure': 'Moving money',
  copd: 'COPD',
  'organ-shortage': 'Organ shortage',
  'brain-computer-interface': 'Brain implants',
}

export type MapProblem = {
  slug: string
  name: string
  short: string
  blocker: ConstraintKind
  /** The binding constraint, word for word from the constraint tree. */
  claim: string
  /** Stored tractability score, 0 to 10. */
  solvability: number
  lowConfidence: boolean
  people: number
  peopleLabel: string
  peopleUnit: string
}

function findBinding(nodes: Constraint[], id: string): Constraint | null {
  for (const n of nodes) {
    if (n.id === id) return n
    const child = findBinding(n.children ?? [], id)
    if (child) return child
  }
  return null
}

/** In site rank order. A problem missing any input is left out, not guessed. */
export function problemMapRows(): MapProblem[] {
  const bySlug = new Map(problems.map((p) => [p.slug, p]))
  return computeRadarRows().flatMap((row) => {
    const p = bySlug.get(row.slug)
    const tree = getConstraintTree(row.slug)
    const binding = tree && findBinding(tree.root, tree.bindingId)
    if (!p || !binding || p.tractability?.score == null || p.humansAffected?.value == null) return []
    return [
      {
        slug: p.slug,
        name: p.name,
        short: SHORT_NAME[p.slug] ?? p.name,
        blocker: binding.kind,
        claim: binding.claim,
        solvability: p.tractability.score,
        lowConfidence: p.tractability.confidence === 'low',
        people: p.humansAffected.value,
        peopleLabel: formatMeasure(p.humansAffected.value),
        peopleUnit: p.humansAffected.unit ?? 'people',
      },
    ]
  })
}
