import { describe, expect, it } from 'vitest'
import { recentFirst, reviewQueue } from '../shared/utils/overview'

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
