import { describe, expect, it } from 'vitest'
import { weekState, courseProgress, dayMarks, percent, pickToday, sortDays, weekdayName, weekProgress } from '../shared/utils/schedule'

const day = (week: number, weekday: number) => ({ dayId: `w${week}-d${weekday}`, week, weekday })
const days = [day(2, 1), day(1, 3), day(1, 1), day(1, 2), day(2, 2)]

describe('schedule', () => {
  it('orders days by week, then weekday', () => {
    expect(sortDays(days).map(d => d.dayId)).toEqual(['w1-d1', 'w1-d2', 'w1-d3', 'w2-d1', 'w2-d2'])
  })

  it('today is the first day that is not done', () => {
    expect(pickToday(days, new Set())?.dayId).toBe('w1-d1')
    expect(pickToday(days, new Set(['w1-d1', 'w1-d2']))?.dayId).toBe('w1-d3')
  })

  it('a skipped day comes back as today', () => {
    expect(pickToday(days, new Set(['w1-d1', 'w1-d3', 'w2-d1']))?.dayId).toBe('w1-d2')
  })

  it('returns null when everything is done', () => {
    expect(pickToday(days, new Set(days.map(d => d.dayId)))).toBeNull()
  })

  it('counts progress inside one week only', () => {
    expect(weekProgress(days, 1, new Set(['w1-d1', 'w2-d1']))).toEqual({ done: 1, total: 3 })
  })

  it('marks each day of a week in weekday order', () => {
    expect(dayMarks(days, 1, new Set(['w1-d2']))).toEqual([false, true, false])
    expect(dayMarks(days, 3, new Set())).toEqual([])
  })

  it('counts course progress across weeks', () => {
    expect(courseProgress(days, new Set(['w1-d1', 'w2-d2', 'w9-d1']))).toEqual({ done: 2, total: 5 })
  })

  it('shows 100% only when everything is done', () => {
    expect(percent({ done: 0, total: 0 })).toBe(0)
    expect(percent({ done: 1, total: 3 })).toBe(33)
    expect(percent({ done: 39, total: 40 })).toBe(97)
    expect(percent({ done: 199, total: 200 })).toBe(99)
    expect(percent({ done: 40, total: 40 })).toBe(100)
  })

  it('a week is done when all its days are, else current when it holds today', () => {
    expect(weekState({ done: 5, total: 5 }, true)).toBe('done')
    expect(weekState({ done: 2, total: 5 }, true)).toBe('current')
    expect(weekState({ done: 2, total: 5 }, false)).toBe('upcoming')
    expect(weekState({ done: 0, total: 0 }, false)).toBe('upcoming')
  })

  it('names weekdays in Ukrainian', () => {
    expect(weekdayName(3)).toBe('середа')
    expect(weekdayName(5)).toBe('п’ятниця')
  })
})
