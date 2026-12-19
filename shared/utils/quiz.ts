import { z } from 'zod'

export interface QuizQuestion {
  id: string
  type: 'choice' | 'open'
  question: string
  options?: string[]
  answer?: number
  explanation?: string
}

export const quizAnswerSchema = z.union([
  z.object({ questionId: z.string().trim().min(1).max(40), choice: z.number().int().min(0).max(20) }),
  z.object({ questionId: z.string().trim().min(1).max(40), text: z.string().trim().min(1, 'Напиши відповідь').max(4000) }),
])

export type QuizAnswerInput = z.infer<typeof quizAnswerSchema>

export type CheckedAnswer
  = | { ok: true, choice: number | null, text: string | null, isCorrect: boolean | null }
    | { ok: false, reason: 'unknown-question' | 'wrong-type' | 'bad-option' }

/** Checks an answer against the week's question: a test answer must be one of its options, an open one must be text. */
export function checkAnswer(questions: QuizQuestion[], input: QuizAnswerInput): CheckedAnswer {
  const question = questions.find(item => item.id === input.questionId)
  if (!question) return { ok: false, reason: 'unknown-question' }

  if ('choice' in input) {
    if (question.type !== 'choice') return { ok: false, reason: 'wrong-type' }
    if (input.choice >= (question.options?.length ?? 0)) return { ok: false, reason: 'bad-option' }
    return { ok: true, choice: input.choice, text: null, isCorrect: input.choice === question.answer }
  }
  if (question.type !== 'open') return { ok: false, reason: 'wrong-type' }
  return { ok: true, choice: null, text: input.text, isCorrect: null }
}

export function quizSummary(questions: QuizQuestion[]) {
  const choice = questions.filter(item => item.type === 'choice').length
  return { total: questions.length, choice, open: questions.length - choice }
}
