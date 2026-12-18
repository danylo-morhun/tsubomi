import { describe, expect, it } from 'vitest'
import { pickToday, sortDays, weekdayName, weekProgress } from '../shared/utils/schedule'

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

  it('names weekdays in Ukrainian', () => {
    expect(weekdayName(3)).toBe('середа')
    expect(weekdayName(5)).toBe('п’ятниця')
  })
})
