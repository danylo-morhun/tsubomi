import { checkAnswer, quizAnswerSchema } from '#shared/utils/quiz'

// The student answers one question. A test answer is final (it shows the explanation at once);
// an open answer can be rewritten.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const { week, questions } = await readWeekQuiz(event)
  const input = await readValidatedBody(event, quizAnswerSchema.parse)

  const checked = checkAnswer(questions, input)
  if (!checked.ok) {
    throw createError({ statusCode: checked.reason === 'unknown-question' ? 404 : 400, statusMessage: checked.reason })
  }

  const db = useDb()
  const key = { userId_questionId: { userId: user.id, questionId: input.questionId } }
  if (checked.choice !== null && await db.quizAnswer.findUnique({ where: key, select: { id: true } })) {
    throw createError({ statusCode: 409, statusMessage: 'Already answered' })
  }

  const data = { choice: checked.choice, text: checked.text, isCorrect: checked.isCorrect, answeredAt: new Date() }
  return db.quizAnswer.upsert({
    where: key,
    create: { userId: user.id, week, questionId: input.questionId, ...data },
    update: data,
  })
})
