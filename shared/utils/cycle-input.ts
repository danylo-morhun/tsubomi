import { z } from 'zod'

const id = z.string().trim().min(1).max(60)

export const stepUpdateSchema = z.object({ stepId: id, done: z.boolean() })

export const recallAnswerSchema = z.object({ cardId: id, result: z.enum(['KNEW', 'PARTLY', 'NO']) })

export const ticketSchema = z.object({
  summary: z.string().trim().min(1, 'Напиши хоча б одне речення').max(4000),
  unclear: z.string().trim().max(2000).optional().transform(value => value || undefined),
})

export const checksSchema = z.object({
  by: z.enum(['SELF', 'AI']).optional(),
  checks: z.array(z.object({ criterionId: id, met: z.boolean() })).max(20),
})

export const meetingSchema = z.object({
  explainTerms: z.boolean(),
  explainExample: z.boolean(),
  explainFollowUp: z.boolean(),
  note: z.string().trim().max(4000).optional().transform(value => value || undefined),
  decision: z.enum(['NEXT', 'REPEAT_PART']),
  repeatCriteria: z.array(id).max(20).default([]),
})

/** Criteria a request may tick: only ids from the week's rubric. */
export function unknownCriteria(ids: string[], rubric: { id: string }[]): string[] {
  const known = new Set(rubric.map(item => item.id))
  return ids.filter(item => !known.has(item))
}
