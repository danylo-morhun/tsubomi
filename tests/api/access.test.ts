import { describe, expect, it } from 'vitest'
import { ApiClient, signIn } from './client'

describe('access by role', () => {
  it('every API route needs a session, except health and login', async () => {
    const anon = new ApiClient()
    const health = await anon.get('/api/health')
    expect(health.status).toBe(200)
    expect(health.body).toMatchObject({ ok: true, backup: { fresh: true } })
    for (const path of ['/api/progress', '/api/cycle', '/api/submissions', '/api/glossary', '/api/mentor/overview']) {
      expect((await anon.get(path)).status, path).toBe(401)
    }
  })

  it('course content endpoints need a session', async () => {
    const anon = new ApiClient()
    expect((await anon.get('/__nuxt_content/days/sql_dump.txt')).status).toBe(401)
    const student = await signIn('student')
    expect((await student.get('/__nuxt_content/days/sql_dump.txt')).status).toBe(200)
  })

  it('only the mentor may open the content editor', async () => {
    expect((await new ApiClient().get('/api/studio/enter')).status).toBe(401)
    const student = await signIn('student')
    expect((await student.get('/api/studio/enter')).status).toBe(403)
  })

  it('a wrong password is refused', async () => {
    const anon = new ApiClient()
    expect((await anon.post('/api/auth/login', { email: 'student@example.com', password: 'wrong-password' })).status).toBe(401)
  })

  it('the mentor never writes the student\'s learning data', async () => {
    const mentor = await signIn('mentor')
    expect((await mentor.post('/api/steps', { stepId: 'w1-d1-s1', done: true })).status).toBe(403)
    expect((await mentor.put('/api/tickets/w1-d1', { summary: 'x' })).status).toBe(403)
    expect((await mentor.post('/api/submissions', { dayId: 'w1-d2', url: 'https://docs.google.com/x' })).status).toBe(403)
    expect((await mentor.post('/api/glossary', { term: 'MVP' })).status).toBe(403)
  })

  it('the student never reviews and has no mentor overview', async () => {
    const student = await signIn('student')
    const created = await student.post('/api/submissions', { dayId: 'w1-d4', url: 'https://trello.com/b/1' })
    expect((await student.patch(`/api/submissions/${created.body.id}`, { status: 'ACCEPTED' })).status).toBe(403)
    expect((await student.get('/api/mentor/overview')).status).toBe(403)
  })

  it('only the student finishes the intro', async () => {
    const mentor = await signIn('mentor')
    expect((await mentor.post('/api/welcome', {})).status).toBe(403)
    const student = await signIn('student')
    expect((await student.post('/api/welcome', {})).status).toBe(204)
  })

  it('logout ends the session', async () => {
    const student = await signIn('student')
    expect((await student.post('/api/auth/logout', {})).status).toBe(200)
    expect((await student.get('/api/progress')).status).toBe(401)
  })
})
