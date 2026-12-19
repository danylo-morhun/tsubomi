import { describe, expect, it } from 'vitest'
import { criteriaTicks, docStage, type DocWork } from '../shared/utils/portfolio'

const work = (over: Partial<DocWork> = {}): DocWork => ({
  url: 'https://docs.google.com/x', stage: 'DRAFT', mentorComment: null, createdAt: '2026-12-01', checks: [], ...over,
})

describe('document stage', () => {
  it('moves from nothing to final', () => {
    expect(docStage([])).toBe('none')
    expect(docStage([work()])).toBe('draft')
    expect(docStage([work({ checks: [{ criterionId: 'r1', by: 'AI', met: true }] })])).toBe('ai')
    expect(docStage([work({ mentorComment: 'Добре' })])).toBe('mentor')
    expect(docStage([work()], { decision: 'REPEAT_PART' })).toBe('mentor')
    expect(docStage([work()], { decision: 'NEXT' })).toBe('final')
    expect(docStage([work(), work({ stage: 'FINAL', createdAt: '2026-12-05' })], { decision: 'REPEAT_PART' })).toBe('final')
  })

  it('judges by the newest version', () => {
    const old = work({ mentorComment: 'Доробити', createdAt: '2026-12-01' })
    expect(docStage([old, work({ createdAt: '2026-12-02' })])).toBe('draft')
  })
})

describe('criteria ticks', () => {
  it('trusts the mentor, then the AI, then her', () => {
    const checks = [
      { criterionId: 'r1', by: 'SELF', met: true }, { criterionId: 'r1', by: 'MENTOR', met: false },
      { criterionId: 'r2', by: 'SELF', met: false }, { criterionId: 'r2', by: 'AI', met: true },
      { criterionId: 'r3', by: 'SELF', met: true },
    ]
    expect(criteriaTicks([{ id: 'r1' }, { id: 'r2' }, { id: 'r3' }, { id: 'r4' }], checks)).toEqual([false, true, true, false])
  })
})
