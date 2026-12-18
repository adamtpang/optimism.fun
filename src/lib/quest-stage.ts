/**
 * Where a quest stands, from "nobody has shown anything yet" to a result.
 * Borrowed from how Claude Conjectures labels each conjecture (lead,
 * conjecture, finding, and "being tested").
 *
 * Every quest is `open` until there is evidence otherwise. Moving a quest
 * needs a date and a public link: a stage is a claim like any other number
 * on this site, and it carries a source.
 */
export const QUEST_STAGES = ['open', 'being-tested', 'supported', 'refuted'] as const
export type QuestStageName = (typeof QUEST_STAGES)[number]

export type QuestStage =
  | { stage: 'open' }
  | {
      stage: Exclude<QuestStageName, 'open'>
      /** The day the stage changed, YYYY-MM-DD. */
      since: string
      /** The public record that shows it: a write-up, a pre-registration, a dataset. */
      evidence: { label: string; url: string }
    }

export const STAGE_LABEL: Record<QuestStageName, string> = {
  open: 'Open',
  'being-tested': 'Being tested',
  supported: 'Supported',
  refuted: 'Refuted',
}

export const STAGE_MEANING: Record<QuestStageName, string> = {
  open: 'Nobody has shown public work on this yet.',
  'being-tested': 'Someone has publicly started and said how they will measure it.',
  supported: 'A public result met the proof condition.',
  refuted: 'A public result showed it does not work as stated. That is useful too.',
}

const OPEN: QuestStage = { stage: 'open' }

/** A quest with no stage on file is open. */
export const stageOf = (quest: { stage?: QuestStage }): QuestStage => quest.stage ?? OPEN
