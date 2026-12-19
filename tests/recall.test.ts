import { describe, expect, it } from 'vitest'
import { cardStates, nextLevel, pickCards, sessionAt, type RecallAnswer } from '../shared/utils/recall'

const cards = [
  { id: 'w1-a', week: 1 },
  { id: 'w1-b', week: 1 },
  { id: 'w2-a', week: 2 },
  { id: 'w2-b', week: 2 },
  { id: 'w3-a', week: 3 },
]

describe('recall levels', () => {
  it('moves up on KNEW, keeps on PARTLY, resets on NO, never past the last interval', () => {
    expect(nextLevel(0, 'KNEW')).toBe(1)
    expect(nextLevel(2, 'PARTLY')).toBe(2)
    expect(nextLevel(3, 'NO')).toBe(0)
    expect(nextLevel(4, 'KNEW')).toBe(4)
  })

  it('replays answers in session order', () => {
    const answers: RecallAnswer[] = [
      { cardId: 'x', result: 'NO', session: 5 },
      { cardId: 'x', result: 'KNEW', session: 1 },
      { cardId: 'x', result: 'KNEW', session: 2 },
    ]
    expect(cardStates(answers).get('x')).toEqual({ level: 0, last: 5 })
  })

  it('counts a moment by the days finished before it', () => {
    const done = ['2027-01-04T10:00:00Z', '2027-01-06T10:00:00Z']
    expect(sessionAt(done, '2027-01-04T09:00:00Z')).toBe(0)
    expect(sessionAt(done, '2027-01-05T09:00:00Z')).toBe(1)
    expect(sessionAt(done, '2027-01-20T09:00:00Z')).toBe(2)
  })
})

describe('warm-up pick', () => {
  it('shows nothing before the first week starts', () => {
    expect(pickCards(cards, [], 0, 0)).toEqual([])
  })

  it('takes new cards of started weeks, newest week first', () => {
    expect(pickCards(cards, [], 3, 2).map(c => c.id)).toEqual(['w2-a', 'w2-b', 'w1-a'])
  })

  it('puts due cards before new ones, most overdue first, and skips cards not due', () => {
    const answers: RecallAnswer[] = [
      { cardId: 'w1-a', result: 'PARTLY', session: 2 }, // level 0, due after 1 -> overdue 7
      { cardId: 'w1-b', result: 'KNEW', session: 8 }, // level 1, due after 3 -> not due at 10
      { cardId: 'w2-a', result: 'NO', session: 8 }, // level 0 -> overdue 1
    ]
    expect(pickCards(cards, answers, 10, 2).map(c => c.id)).toEqual(['w1-a', 'w2-a', 'w2-b'])
  })

  it('counts cards answered in this session toward the limit', () => {
    const answers: RecallAnswer[] = [
      { cardId: 'w2-a', result: 'KNEW', session: 4 },
      { cardId: 'w2-b', result: 'NO', session: 4 },
    ]
    expect(pickCards(cards, answers, 4, 2).map(c => c.id)).toEqual(['w1-a'])
    expect(pickCards(cards, [...answers, { cardId: 'w1-a', result: 'KNEW', session: 4 }], 4, 2)).toEqual([])
  })
})
