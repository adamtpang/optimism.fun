import { STAGE_LABEL, STAGE_MEANING, type QuestStage } from '@/lib/quest-stage'

const TONE: Record<QuestStage['stage'], string> = {
  open: 'border-neutral-300 text-ink-400',
  'being-tested': 'border-info text-info',
  supported: 'border-primary text-primary',
  refuted: 'border-destructive text-destructive',
}

/**
 * A small label for where a quest stands. Anything past `open` links to the
 * public record that moved it.
 */
export default function QuestStageBadge({ stage }: { stage: QuestStage }) {
  const className = `inline-flex items-center rounded border px-1.5 text-small leading-5 whitespace-nowrap ${TONE[stage.stage]}`
  const label = STAGE_LABEL[stage.stage]

  if (stage.stage === 'open') {
    return (
      <span className={className} title={STAGE_MEANING.open}>
        {label}
      </span>
    )
  }

  return (
    <a
      href={stage.evidence.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} hover:underline`}
      title={`${STAGE_MEANING[stage.stage]} Since ${stage.since}: ${stage.evidence.label}`}
    >
      {label}
    </a>
  )
}

/** One line that says what the labels mean, for the top of a list of quests. */
export function QuestStageLegend() {
  return (
    <p className="text-small text-ink-500">
      Every quest is Open until public work moves it to Being tested, then Supported or Refuted. A label past Open links to its
      evidence.
    </p>
  )
}
