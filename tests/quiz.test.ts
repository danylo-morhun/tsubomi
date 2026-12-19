import { describe, expect, it } from 'vitest'
import { checkAnswer, quizAnswerSchema, quizSummary, type QuizQuestion } from '../shared/utils/quiz'

const questions: QuizQuestion[] = [
  { id: 'w1-q1', type: 'choice', question: 'Q1', options: ['a', 'b', 'c'], answer: 1 },
  { id: 'w1-q5', type: 'open', question: 'Q5' },
]

describe('self-check', () => {
  it('marks a test answer right or wrong', () => {
    expect(checkAnswer(questions, { questionId: 'w1-q1', choice: 1 })).toEqual({ ok: true, choice: 1, text: null, isCorrect: true })
    expect(checkAnswer(questions, { questionId: 'w1-q1', choice: 0 })).toMatchObject({ ok: true, isCorrect: false })
  })

  it('keeps an open answer as text without a mark', () => {
    expect(checkAnswer(questions, { questionId: 'w1-q5', text: 'Своїми словами' }))
      .toEqual({ ok: true, choice: null, text: 'Своїми словами', isCorrect: null })
  })

  it('refuses unknown questions, wrong types and options out of range', () => {
    expect(checkAnswer(questions, { questionId: 'w9-q1', choice: 0 })).toEqual({ ok: false, reason: 'unknown-question' })
    expect(checkAnswer(questions, { questionId: 'w1-q5', choice: 0 })).toEqual({ ok: false, reason: 'wrong-type' })
    expect(checkAnswer(questions, { questionId: 'w1-q1', text: 'b' })).toEqual({ ok: false, reason: 'wrong-type' })
    expect(checkAnswer(questions, { questionId: 'w1-q1', choice: 3 })).toEqual({ ok: false, reason: 'bad-option' })
  })

  it('needs either a choice or non-empty text', () => {
    expect(quizAnswerSchema.safeParse({ questionId: 'w1-q5', text: '   ' }).success).toBe(false)
    expect(quizAnswerSchema.safeParse({ questionId: 'w1-q1' }).success).toBe(false)
  })

  it('counts test and open questions', () => {
    expect(quizSummary(questions)).toEqual({ total: 2, choice: 1, open: 1 })
  })
})
