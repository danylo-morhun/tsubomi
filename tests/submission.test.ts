import { describe, expect, it } from 'vitest'
import { latestByDay, linkHost, reviewSchema, STATUS_LABELS, submissionSchema } from '../shared/utils/submission'

describe('hand-in', () => {
  it('takes a web link and an optional note', () => {
    expect(submissionSchema.parse({ dayId: 'w1-d2', url: ' https://docs.google.com/x ', comment: '  ' }))
      .toEqual({ dayId: 'w1-d2', url: 'https://docs.google.com/x', comment: undefined })
  })

  it('refuses anything that is not an http(s) link', () => {
    for (const url of ['', 'docs.google.com/x', 'javascript:alert(1)', 'ftp://host/file']) {
      expect(submissionSchema.safeParse({ dayId: 'w1-d2', url }).success, url).toBe(false)
    }
  })

  it('keeps only the newest hand-in per day', () => {
    const items = [
      { id: 'a', dayId: 'w1-d2', createdAt: '2026-12-01T10:00:00Z' },
      { id: 'b', dayId: 'w1-d2', createdAt: '2026-12-02T10:00:00Z' },
      { id: 'c', dayId: 'w1-d4', createdAt: '2026-12-01T09:00:00Z' },
    ]
    const latest = latestByDay(items)
    expect(latest.get('w1-d2')?.id).toBe('b')
    expect(latest.get('w1-d4')?.id).toBe('c')
  })

  it('names links by host', () => {
    expect(linkHost('https://www.trello.com/b/1')).toBe('trello.com')
    expect(linkHost('not a url')).toBe('not a url')
  })
})

describe('review', () => {
  it('accepts the three statuses only', () => {
    expect(reviewSchema.parse({ status: 'NEEDS_CHANGES', mentorComment: ' Додай ризики ' }))
      .toEqual({ status: 'NEEDS_CHANGES', mentorComment: 'Додай ризики' })
    expect(reviewSchema.safeParse({ status: 'DONE' }).success).toBe(false)
  })

  it('labels every status in Ukrainian', () => {
    expect(Object.values(STATUS_LABELS)).toEqual(['На перевірці', 'Треба доробити', 'Прийнято'])
  })
})
