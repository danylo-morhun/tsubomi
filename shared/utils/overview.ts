const DAY_MS = 24 * 60 * 60 * 1000

/** Items from the last `days` days (the week the mentor looks back on), newest first. */
export function recentFirst<T>(items: T[], dateOf: (item: T) => string | Date, now: Date, days = 7): T[] {
  const from = now.getTime() - days * DAY_MS
  return items
    .filter(item => new Date(dateOf(item)).getTime() >= from)
    .sort((a, b) => new Date(dateOf(b)).getTime() - new Date(dateOf(a)).getTime())
}

/** Waiting hand-ins, oldest first: the one waiting longest is reviewed first. */
export function reviewQueue<T extends { status: string, createdAt: string | Date }>(latest: Iterable<T>): T[] {
  return [...latest]
    .filter(item => item.status === 'SUBMITTED')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
}

export interface WorkRef {
  id: string
  stage: 'DRAFT' | 'FINAL'
  status: string
  mentorComment: string | null
  createdAt: string | Date
}

export type MentorAction
  = | { kind: 'meeting', week: number }
    | { kind: 'draft', id: string }
    | { kind: 'final', id: string }
    | { kind: 'calm' }

/**
 * The one thing the mentor does now: a meeting the student is ready for (earliest week),
 * then a draft without a feedback line, then a final version to check; oldest first.
 * `latest` holds the newest hand-in per day.
 */
export function mentorNext(readyWeeks: number[], latest: Iterable<WorkRef>): MentorAction {
  const week = [...readyWeeks].sort((a, b) => a - b)[0]
  if (week !== undefined) return { kind: 'meeting', week }
  const works = [...latest].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  const draft = works.find(w => w.stage === 'DRAFT' && !w.mentorComment)
  if (draft) return { kind: 'draft', id: draft.id }
  const final = works.find(w => w.stage === 'FINAL' && w.status === 'SUBMITTED' && !w.mentorComment)
  if (final) return { kind: 'final', id: final.id }
  return { kind: 'calm' }
}

/**
 * Weeks the student is ready to meet about: the transfer day is done and no meeting is recorded.
 * A week without a transfer day counts once its draft day is done.
 */
export function readyWeeks(
  days: { dayId: string, week: number, kind: string, handIn: string }[],
  done: ReadonlySet<string>,
  met: ReadonlySet<number>,
): number[] {
  const weeks = [...new Set(days.map(day => day.week))]
  return weeks.filter((week) => {
    if (met.has(week)) return false
    const inWeek = days.filter(day => day.week === week)
    const gate = inWeek.find(day => day.kind === 'transfer') ?? inWeek.find(day => day.handIn !== 'none')
    return !!gate && done.has(gate.dayId)
  })
}

/** Cards she answered "no" to at least `min` times: where she keeps getting lost. Most misses first. */
export function missedCards(answers: { cardId: string, result: string }[], min = 2): { cardId: string, misses: number }[] {
  const misses = new Map<string, number>()
  for (const answer of answers) {
    if (answer.result === 'NO') misses.set(answer.cardId, (misses.get(answer.cardId) ?? 0) + 1)
  }
  return [...misses]
    .filter(([, count]) => count >= min)
    .map(([cardId, count]) => ({ cardId, misses: count }))
    .sort((a, b) => b.misses - a.misses)
}

export interface CheckRow { criterionId: string, by: string, met: boolean }

/** Each criterion's three marks: hers, the AI's and the mentor's (undefined when not ticked). */
export function marksByCriterion(checks: CheckRow[]): Map<string, { self?: boolean, ai?: boolean, mentor?: boolean }> {
  const marks = new Map<string, { self?: boolean, ai?: boolean, mentor?: boolean }>()
  for (const check of checks) {
    const mark = marks.get(check.criterionId) ?? {}
    if (check.by === 'SELF') mark.self = check.met
    if (check.by === 'AI') mark.ai = check.met
    if (check.by === 'MENTOR') mark.mentor = check.met
    marks.set(check.criterionId, mark)
  }
  return marks
}

/** Criteria where she and the AI disagree: worth a question at the meeting. */
export function checkGaps(checks: CheckRow[]): string[] {
  return [...marksByCriterion(checks)]
    .filter(([, mark]) => mark.self !== undefined && mark.ai !== undefined && mark.self !== mark.ai)
    .map(([id]) => id)
}
