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
  const final = works.find(w => w.stage === 'FINAL' && w.status === 'SUBMITTED')
  if (final) return { kind: 'final', id: final.id }
  return { kind: 'calm' }
}
