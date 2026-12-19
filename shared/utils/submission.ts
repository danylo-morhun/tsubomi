import { z } from 'zod'

export type ReviewStatus = 'SUBMITTED' | 'NEEDS_CHANGES' | 'ACCEPTED'

export const REVIEW_STATUSES = ['SUBMITTED', 'NEEDS_CHANGES', 'ACCEPTED'] as const satisfies readonly ReviewStatus[]

export const STATUS_LABELS: Record<ReviewStatus, string> = {
  SUBMITTED: 'На перевірці',
  NEEDS_CHANGES: 'Треба доробити',
  ACCEPTED: 'Прийнято',
}

/** Work lives in outside tools (Docs, Sheets, Jira, Trello): a hand-in is a web link and a short note. */
export const submissionSchema = z.object({
  dayId: z.string().trim().min(1).max(40),
  url: z.string().trim().max(2000).pipe(z.url({ protocol: /^https?$/, error: 'Встав посилання, що починається з https://' })),
  comment: z.string().trim().max(1000).optional().transform(value => value || undefined),
  /** DRAFT by default; FINAL for the version handed in after the mentor's feedback. */
  stage: z.enum(['DRAFT', 'FINAL']).optional(),
  /** The student's own view of the rubric at hand-in. */
  checks: z.array(z.object({ criterionId: z.string().trim().min(1).max(60), met: z.boolean() })).max(20).optional(),
})

/** The mentor sends a feedback line, a status, or both. */
export const reviewSchema = z.object({
  status: z.enum(REVIEW_STATUSES).optional(),
  mentorComment: z.string().trim().max(2000).optional().transform(value => value || undefined),
})

export interface SubmissionRef {
  dayId: string
  createdAt: string | Date
}

/** A hand-in again makes a new record; per day only the newest one counts. */
export function latestByDay<T extends SubmissionRef>(submissions: T[]): Map<string, T> {
  const latest = new Map<string, T>()
  for (const item of submissions) {
    const current = latest.get(item.dayId)
    if (!current || new Date(item.createdAt) > new Date(current.createdAt)) latest.set(item.dayId, item)
  }
  return latest
}

/** Short readable name of a link: its host without "www.", e.g. docs.google.com. */
export function linkHost(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '')
  }
  catch {
    return url
  }
}
