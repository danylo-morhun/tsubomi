import { describe, expect, it } from 'vitest'
import { signIn } from './client'

describe('hand-in and review', () => {
  it('goes from submitted to needs changes to accepted, and the student sees the feedback', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')

    const created = await student.post('/api/submissions', { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/1', comment: 'Перша версія' })
    expect(created.status).toBe(201)
    expect(created.body).toMatchObject({ status: 'SUBMITTED', mentorComment: null, reviewedAt: null })

    const changes = await mentor.patch(`/api/submissions/${created.body.id}`, { status: 'NEEDS_CHANGES', mentorComment: 'Додай акаунт' })
    expect(changes.body).toMatchObject({ status: 'NEEDS_CHANGES', mentorComment: 'Додай акаунт' })
    expect(changes.body.reviewedAt).not.toBeNull()

    const own = await student.get('/api/submissions?dayId=w1-d2')
    expect(own.body[0]).toMatchObject({ status: 'NEEDS_CHANGES', mentorComment: 'Додай акаунт' })

    const again = await student.post('/api/submissions', { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/2' })
    const accepted = await mentor.patch(`/api/submissions/${again.body.id}`, { status: 'ACCEPTED' })
    expect(accepted.body).toMatchObject({ status: 'ACCEPTED', mentorComment: null })
    expect((await student.get('/api/submissions?dayId=w1-d2')).body.map((s: { id: string }) => s.id).slice(0, 2)).toEqual([again.body.id, created.body.id])
  })

  it('the mentor changes only status and comment', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')
    const created = await student.post('/api/submissions', { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/3' })
    const res = await mentor.patch(`/api/submissions/${created.body.id}`, { status: 'ACCEPTED', url: 'https://evil.example', dayId: 'w1-d1' })
    expect(res.body).toMatchObject({ url: 'https://docs.google.com/document/d/3', dayId: 'w1-d2', status: 'ACCEPTED' })
  })

  it('refuses bad links, unknown days, unknown statuses and unknown hand-ins', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')
    expect((await student.post('/api/submissions', { dayId: 'w1-d2', url: 'javascript:alert(1)' })).status).toBe(400)
    expect((await student.post('/api/submissions', { dayId: 'w9-d9', url: 'https://docs.google.com/x' })).status).toBe(404)
    const created = await student.post('/api/submissions', { dayId: 'w1-d2', url: 'https://docs.google.com/document/d/4' })
    expect((await mentor.patch(`/api/submissions/${created.body.id}`, { status: 'DONE' })).status).toBe(400)
    expect((await mentor.patch('/api/submissions/missing', { status: 'ACCEPTED' })).status).toBe(404)
  })
})
