import { marksByCriterion } from './overview'

// The week's document as the portfolio sees it: how far it got and how its criteria stand.

export type DocStage = 'none' | 'draft' | 'ai' | 'mentor' | 'final'

export const DOC_STAGE_LABELS: Record<DocStage, string> = {
  none: 'Не почато',
  draft: 'Чернетка',
  ai: 'Перевірено ШІ',
  mentor: 'Відгук ментора',
  final: 'Фінал',
}

export interface DocWork {
  url: string
  stage: string
  mentorComment: string | null
  createdAt: string | Date
  checks: { criterionId: string, by: string, met: boolean }[]
}

/**
 * Stage of the newest version: a final version, or "next" at the meeting, makes it final;
 * a meeting asking for fixes or a feedback line means mentor feedback; AI ticks mean checked by AI.
 */
export function docStage(works: DocWork[], meeting?: { decision: string }): DocStage {
  if (!works.length) return 'none'
  if (works.some(work => work.stage === 'FINAL') || meeting?.decision === 'NEXT') return 'final'
  const latest = newest(works)!
  if (meeting || latest.mentorComment) return 'mentor'
  if (latest.checks.some(check => check.by === 'AI')) return 'ai'
  return 'draft'
}

export function newest<T extends { createdAt: string | Date }>(works: T[]): T | undefined {
  return [...works].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
}

/** One filled tick per criterion met, by the most trusted mark: the mentor's, else the AI's, else hers. */
export function criteriaTicks(rubric: { id: string }[], checks: DocWork['checks']): boolean[] {
  const marks = marksByCriterion(checks)
  return rubric.map((item) => {
    const mark = marks.get(item.id)
    return Boolean(mark?.mentor ?? mark?.ai ?? mark?.self)
  })
}
