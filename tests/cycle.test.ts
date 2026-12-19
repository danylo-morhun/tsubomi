import { describe, expect, it } from 'vitest'
import { currentStepIndex, dayResult, isDayComplete, pendingFixes, pickCycleDay, type CycleDay } from '../shared/utils/cycle'

const none = { ticket: false, handedIn: false, meeting: false }

describe('day completion', () => {
  it('needs the ticket on learn, review and transfer days', () => {
    expect(isDayComplete({ kind: 'learn', handIn: 'none' }, none)).toBe(false)
    expect(isDayComplete({ kind: 'review', handIn: 'none' }, { ...none, ticket: true })).toBe(true)
  })

  it('needs the hand-in on a hand-in day', () => {
    expect(isDayComplete({ kind: 'draft', handIn: 'draft' }, { ...none, ticket: true })).toBe(false)
    expect(isDayComplete({ kind: 'draft', handIn: 'draft' }, { ...none, handedIn: true })).toBe(true)
  })

  it('needs the recorded meeting and the reflection on the meeting day', () => {
    expect(isDayComplete({ kind: 'mentor', handIn: 'none' }, { ...none, meeting: true })).toBe(false)
    expect(isDayComplete({ kind: 'mentor', handIn: 'none' }, { ...none, ticket: true })).toBe(false)
    expect(isDayComplete({ kind: 'mentor', handIn: 'none' }, { ...none, meeting: true, ticket: true })).toBe(true)
  })
})

describe('today', () => {
  const day = (week: number, weekday: number, kind: CycleDay['kind'] = 'learn'): CycleDay => ({ dayId: `w${week}-d${weekday}`, week, weekday, kind })
  const days = [day(1, 1), day(1, 2), day(1, 5, 'mentor'), day(2, 1), day(2, 2)]
  const empty = new Set<string>()
  const noMeetings = new Set<number>()

  it('is the first day not done, in course order', () => {
    expect(pickCycleDay(days, new Set(['w1-d1']), noMeetings, empty)?.dayId).toBe('w1-d2')
    expect(pickCycleDay(days, new Set(days.map(d => d.dayId)), noMeetings, empty)).toBeNull()
  })

  it('stays on a waiting meeting until she starts the next week', () => {
    const done = new Set(['w1-d1', 'w1-d2'])
    expect(pickCycleDay(days, done, noMeetings, empty)?.dayId).toBe('w1-d5')
    expect(pickCycleDay(days, done, noMeetings, new Set(['w2-d1']))?.dayId).toBe('w2-d1')
  })

  it('comes back to the meeting day once the meeting is recorded', () => {
    const done = new Set(['w1-d1', 'w1-d2'])
    expect(pickCycleDay(days, done, new Set([1]), new Set(['w2-d1']))?.dayId).toBe('w1-d5')
  })
})

describe('fixes after the meeting', () => {
  const meeting = { week: 1, decision: 'REPEAT_PART' as const, repeatCriteria: ['w1-r2'], updatedAt: '2027-01-08T10:00:00Z' }

  it('waits for a final version handed in after the meeting', () => {
    expect(pendingFixes([meeting], [])).toEqual([meeting])
    expect(pendingFixes([meeting], [{ week: 1, createdAt: '2027-01-07T10:00:00Z' }])).toEqual([meeting])
    expect(pendingFixes([meeting], [{ week: 1, createdAt: '2027-01-09T10:00:00Z' }])).toEqual([])
  })

  it('ignores meetings that said "next"', () => {
    expect(pendingFixes([{ ...meeting, decision: 'NEXT' }], [])).toEqual([])
  })
})

describe('current step and day result', () => {
  const steps = [{ id: 's1' }, { id: 's2' }, { id: 's3' }]

  it('shows the chosen step, else the first open one, else the last', () => {
    expect(currentStepIndex(steps, new Set(['s1']))).toBe(1)
    expect(currentStepIndex(steps, new Set(['s1']), 's1')).toBe(0)
    expect(currentStepIndex(steps, new Set(['s1', 's2', 's3']))).toBe(2)
    expect(currentStepIndex(steps, new Set(), 'gone')).toBe(0)
  })

  it('names what the last step asks for', () => {
    expect(dayResult({ kind: 'mentor', handIn: 'none' })).toBe('reflection')
    expect(dayResult({ kind: 'draft', handIn: 'draft' })).toBe('handIn')
    expect(dayResult({ kind: 'review', handIn: 'none' })).toBe('aiReview')
    expect(dayResult({ kind: 'learn', handIn: 'none' })).toBe('ticket')
  })
})
