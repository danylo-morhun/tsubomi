import { describe, expect, it } from 'vitest'
import { signIn } from './client'

describe('glossary', () => {
  it('adds, refuses duplicates in any case, edits partly and deletes', async () => {
    const student = await signIn('student')
    const created = await student.post('/api/glossary', { term: 'Беклог', translation: 'backlog', explanation: 'Список задач', week: 5 })
    expect(created.status).toBe(201)
    expect((await student.post('/api/glossary', { term: 'беклог ', explanation: 'x' })).status).toBe(409)
    expect((await student.post('/api/glossary', { term: 'Спринт' })).status).toBe(400)

    const edited = await student.patch(`/api/glossary/${created.body.id}`, { explanation: 'Черга задач' })
    expect(edited.body).toMatchObject({ term: 'Беклог', translation: 'backlog', explanation: 'Черга задач', week: 5 })

    expect((await student.delete(`/api/glossary/${created.body.id}`)).status).toBe(204)
    expect((await student.delete(`/api/glossary/${created.body.id}`)).status).toBe(404)
  })

  it('the mentor reads but does not change the glossary', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')
    const created = await student.post('/api/glossary', { term: 'Спринт', explanation: 'Два тижні роботи' })
    expect((await mentor.get('/api/glossary')).body.some((entry: { term: string }) => entry.term === 'Спринт')).toBe(true)
    expect((await mentor.patch(`/api/glossary/${created.body.id}`, { term: 'x' })).status).toBe(403)
    expect((await mentor.delete(`/api/glossary/${created.body.id}`)).status).toBe(403)
  })
})
