import { recallAnswerSchema } from '#shared/utils/cycle-input'

// The student answers a warm-up card; the reply is the next warm-up state.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const { cardId, result } = await readValidatedBody(event, recallAnswerSchema.parse)
  const [days, weeks] = await Promise.all([courseDays(event), courseWeeks(event)])
  if (!weeks.some(week => week.cards.some(card => card.id === cardId))) throw createError({ statusCode: 404, statusMessage: 'Unknown card' })
  await useDb().recallReview.create({ data: { userId: user.id, cardId, result } })
  return recallState(user.id, days, weeks)
})
