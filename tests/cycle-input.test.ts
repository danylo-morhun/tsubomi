import { describe, expect, it } from 'vitest'
import { meetingSchema, ticketSchema, unknownCriteria } from '../shared/utils/cycle-input'

describe('cycle input', () => {
  it('needs a summary and drops an empty "unclear"', () => {
    expect(ticketSchema.safeParse({ summary: '  ' }).success).toBe(false)
    expect(ticketSchema.parse({ summary: 'Етапи: вимоги, дизайн', unclear: ' ' })).toEqual({ summary: 'Етапи: вимоги, дизайн', unclear: undefined })
  })

  it('defaults the criteria to repeat to none', () => {
    expect(meetingSchema.parse({ explainTerms: true, explainExample: false, explainFollowUp: true, decision: 'NEXT' }).repeatCriteria).toEqual([])
  })

  it('finds criteria that are not in the rubric', () => {
    expect(unknownCriteria(['w1-r1', 'w9-r9'], [{ id: 'w1-r1' }, { id: 'w1-r2' }])).toEqual(['w9-r9'])
  })
})
