import { describe, expect, it } from 'vitest'
import { signIn } from './client'

describe('self-check', () => {
  it('marks test answers on the server and keeps them final', async () => {
    const student = await signIn('student')
    const wrong = await student.post('/api/quiz/1', { questionId: 'w1-q1', choice: 0 })
    expect(wrong.body).toMatchObject({ choice: 0, isCorrect: false, week: 1 })
    expect((await student.post('/api/quiz/1', { questionId: 'w1-q1', choice: 1 })).status).toBe(409)
    expect((await student.post('/api/quiz/1', { questionId: 'w1-q2', choice: 1 })).body.isCorrect).toBe(true)
  })

  it('keeps open answers editable and shows them to the mentor', async () => {
    const student = await signIn('student')
    const mentor = await signIn('mentor')
    await student.post('/api/quiz/1', { questionId: 'w1-q5', text: 'Перша думка' })
    await student.post('/api/quiz/1', { questionId: 'w1-q5', text: 'Друга думка' })

    const answers = (await mentor.get('/api/quiz/1')).body as { questionId: string, text: string | null }[]
    expect(answers.find(answer => answer.questionId === 'w1-q5')?.text).toBe('Друга думка')
    const overview = (await mentor.get('/api/mentor/overview')).body
    expect(overview.openAnswers).toEqual([expect.objectContaining({ questionId: 'w1-q5', week: 1, text: 'Друга думка' })])
  })

  it('refuses unknown weeks and questions, wrong types and options', async () => {
    const student = await signIn('student')
    expect((await student.get('/api/quiz/40')).status).toBe(404)
    expect((await student.post('/api/quiz/1', { questionId: 'w1-q3', choice: 9 })).status).toBe(400)
    expect((await student.post('/api/quiz/1', { questionId: 'w1-q6', choice: 0 })).status).toBe(400)
    expect((await student.post('/api/quiz/2', { questionId: 'w1-q3', choice: 1 })).status).toBe(404)
  })
})
