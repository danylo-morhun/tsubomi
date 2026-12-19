import { describe, expect, it } from 'vitest'
import { signIn } from './client'

// Shares the database with the other API files, in any order: assertions do not assume an empty state.

describe('steps', () => {
  it('the student marks a step, the mentor sees it, unknown steps are refused', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')
    expect((await student.post('/api/steps', { stepId: 'w1-d1-s1', done: true })).body).toEqual({ stepId: 'w1-d1-s1', done: true })
    expect((await mentor.get('/api/cycle')).body.stepIds).toContain('w1-d1-s1')
    expect((await student.post('/api/steps', { stepId: 'w9-d9-s9', done: true })).status).toBe(404)
    expect((await mentor.post('/api/steps', { stepId: 'w1-d1-s1', done: true })).status).toBe(403)
  })
})

describe('day result and warm-up', () => {
  it('a saved ticket closes a learn day and opens that week\'s cards', async () => {
    const student = await signIn('student')
    expect((await student.put('/api/tickets/w1-d1', { summary: ' ' })).status).toBe(400)
    expect((await student.put('/api/tickets/w9-d9', { summary: 'x' })).status).toBe(404)
    const saved = await student.put('/api/tickets/w1-d1', { summary: 'Вимоги, дизайн, розробка, тест, запуск.', unclear: 'MVP' })
    expect(saved.body).toMatchObject({ dayDone: true, ticket: { summary: 'Вимоги, дизайн, розробка, тест, запуск.', unclear: 'MVP' } })
    expect((await student.get('/api/progress')).body.doneDayIds).toContain('w1-d1')

    const cycle = (await student.get('/api/cycle')).body
    expect(cycle.recall.cardIds).toHaveLength(3)
    expect(cycle.recall.cardIds.every((id: string) => id.startsWith('w1-'))).toBe(true)

    const next = await student.post('/api/recall', { cardId: cycle.recall.cardIds[0], result: 'KNEW' })
    expect(next.body.answeredNow).toBe(1)
    expect(next.body.cardIds).toHaveLength(2)
    expect(next.body.cardIds).not.toContain(cycle.recall.cardIds[0])
    expect((await student.post('/api/recall', { cardId: 'nope', result: 'KNEW' })).status).toBe(404)
    expect((await student.post('/api/recall', { cardId: cycle.recall.cardIds[1], result: 'MAYBE' })).status).toBe(400)
  })

  it('only the student writes tickets and answers cards', async () => {
    const mentor = await signIn('mentor')
    expect((await mentor.put('/api/tickets/w1-d1', { summary: 'x' })).status).toBe(403)
    expect((await mentor.post('/api/recall', { cardId: 'w1-t-sdlc', result: 'KNEW' })).status).toBe(403)
  })
})

describe('draft, rubric ticks and feedback line', () => {
  it('a draft with her ticks closes the draft day; AI and mentor ticks are kept apart', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')
    expect((await student.post('/api/submissions', { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/x', checks: [{ criterionId: 'w9-r1', met: true }] })).status).toBe(400)

    const draft = await student.post('/api/submissions', {
      dayId: 'w1-d2',
      url: 'https://docs.google.com/document/d/draft',
      checks: [{ criterionId: 'w1-r1', met: true }, { criterionId: 'w1-r2', met: false }],
    })
    expect(draft.status).toBe(201)
    expect(draft.body).toMatchObject({ stage: 'DRAFT' })
    expect(draft.body.checks).toHaveLength(2)
    expect((await student.get('/api/progress')).body.doneDayIds).toContain('w1-d2')

    await student.put(`/api/submissions/${draft.body.id}/checks`, { by: 'AI', checks: [{ criterionId: 'w1-r1', met: false }] })
    expect((await student.put(`/api/submissions/${draft.body.id}/checks`, { by: 'MENTOR', checks: [] })).status).toBe(400)
    const ticks = (await mentor.put(`/api/submissions/${draft.body.id}/checks`, { by: 'SELF', checks: [{ criterionId: 'w1-r1', met: true }] })).body
    const r1 = ticks.filter((t: { criterionId: string }) => t.criterionId === 'w1-r1').map((t: { by: string, met: boolean }) => `${t.by}:${t.met}`).sort()
    expect(r1).toEqual(['AI:false', 'MENTOR:true', 'SELF:true'])

    const line = await mentor.patch(`/api/submissions/${draft.body.id}`, { mentorComment: 'Порядок етапів перевір ще раз' })
    expect(line.body).toMatchObject({ status: 'SUBMITTED', mentorComment: 'Порядок етапів перевір ще раз' })
    expect(line.body.reviewedAt).not.toBeNull()

    const final = await student.post('/api/submissions', { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/draft', stage: 'FINAL' })
    expect(final.body).toMatchObject({ stage: 'FINAL', previousId: draft.body.id })
  })
})

describe('meeting', () => {
  it('the mentor records it, the student writes the reflection after it', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')
    expect((await student.put('/api/tickets/w1-d5', { summary: 'Рефлексія' })).status).toBe(409)
    const meeting = { explainTerms: true, explainExample: true, explainFollowUp: false, note: 'MVP плутає', decision: 'REPEAT_PART', repeatCriteria: ['w1-r2'] }
    expect((await student.put('/api/meetings/1', meeting)).status).toBe(403)
    expect((await mentor.put('/api/meetings/1', { ...meeting, repeatCriteria: ['w9-r9'] })).status).toBe(400)
    expect((await mentor.put('/api/meetings/40', meeting)).status).toBe(404)

    const saved = await mentor.put('/api/meetings/1', meeting)
    expect(saved.body).toMatchObject({ week: 1, decision: 'REPEAT_PART', repeatCriteria: ['w1-r2'] })
    expect((await mentor.put('/api/meetings/1', { ...meeting, decision: 'NEXT' })).body.repeatCriteria).toEqual([])

    const reflection = await student.put('/api/tickets/w1-d5', { summary: 'Вийшло: таблиця. Важко: порядок етапів.' })
    expect(reflection.body.dayDone).toBe(true)
    expect((await student.get('/api/cycle')).body.meetings).toEqual([expect.objectContaining({ week: 1, decision: 'NEXT' })])
  })
})
