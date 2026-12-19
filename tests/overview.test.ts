import { describe, expect, it } from 'vitest'
import { mentorNext, recentFirst, reviewQueue } from '../shared/utils/overview'

const now = new Date('2026-12-19T12:00:00Z')

describe('mentor overview', () => {
  it('keeps the last 7 days, newest first', () => {
    const items = [
      { id: 'old', at: '2026-12-10T12:00:00Z' },
      { id: 'edge', at: '2026-12-12T12:00:00Z' },
      { id: 'new', at: '2026-12-18T09:00:00Z' },
    ]
    expect(recentFirst(items, item => item.at, now).map(item => item.id)).toEqual(['new', 'edge'])
  })

  it('queues waiting hand-ins, oldest first', () => {
    const queue = reviewQueue([
      { id: 'b', status: 'SUBMITTED', createdAt: '2026-12-18T10:00:00Z' },
      { id: 'x', status: 'ACCEPTED', createdAt: '2026-12-01T10:00:00Z' },
      { id: 'a', status: 'SUBMITTED', createdAt: '2026-12-17T10:00:00Z' },
    ])
    expect(queue.map(item => item.id)).toEqual(['a', 'b'])
  })
})

describe('mentor next action', () => {
  const work = (id: string, stage: 'DRAFT' | 'FINAL', createdAt: string, extra: Partial<{ status: string, mentorComment: string | null }> = {}) =>
    ({ id, stage, createdAt, status: 'SUBMITTED', mentorComment: null, ...extra })

  it('puts a ready meeting first, earliest week', () => {
    expect(mentorNext([3, 2], [work('d', 'DRAFT', '2027-01-01')])).toEqual({ kind: 'meeting', week: 2 })
  })

  it('then the oldest draft without a feedback line', () => {
    const latest = [
      work('new', 'DRAFT', '2027-01-05'),
      work('old', 'DRAFT', '2027-01-02'),
      work('seen', 'DRAFT', '2027-01-01', { mentorComment: 'Ок' }),
    ]
    expect(mentorNext([], latest)).toEqual({ kind: 'draft', id: 'old' })
  })

  it('then a final version waiting for review, else calm', () => {
    expect(mentorNext([], [work('f', 'FINAL', '2027-01-03')])).toEqual({ kind: 'final', id: 'f' })
    expect(mentorNext([], [work('f', 'FINAL', '2027-01-03', { status: 'ACCEPTED' })])).toEqual({ kind: 'calm' })
  })
})
