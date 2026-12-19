import { describe, expect, it } from 'vitest'
import { signIn } from './client'

describe('progress', () => {
  it('the student marks a day done and undone; the mentor sees it', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')

    expect((await student.post('/api/progress', { dayId: 'w1-d1', done: true })).body).toEqual({ dayId: 'w1-d1', done: true })
    expect((await student.post('/api/progress', { dayId: 'w1-d1', done: true })).status).toBe(200)
    expect((await student.get('/api/progress')).body.doneDayIds).toContain('w1-d1')
    expect((await mentor.get('/api/progress')).body.doneDayIds).toContain('w1-d1')

    await student.post('/api/progress', { dayId: 'w1-d1', done: false })
    expect((await student.get('/api/progress')).body.doneDayIds).not.toContain('w1-d1')
  })

  it('refuses unknown days and bad input', async () => {
    const student = await signIn('student')
    expect((await student.post('/api/progress', { dayId: 'w9-d9', done: true })).status).toBe(404)
    expect((await student.post('/api/progress', { dayId: 'w1-d1' })).status).toBe(400)
  })
})
