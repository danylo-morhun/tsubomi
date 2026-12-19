import { stepUpdateSchema } from '#shared/utils/cycle-input'

// The student marks a step of a day "Готово, далі" (or takes it back). The step must exist in the content.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const { stepId, done } = await readValidatedBody(event, stepUpdateSchema.parse)
  const days = await courseDays(event)
  if (!days.some(day => day.stepIds.includes(stepId))) throw createError({ statusCode: 404, statusMessage: 'Unknown step' })
  const db = useDb()
  if (done) {
    await db.stepProgress.upsert({ where: { userId_stepId: { userId: user.id, stepId } }, create: { userId: user.id, stepId }, update: {} })
  }
  else {
    await db.stepProgress.deleteMany({ where: { userId: user.id, stepId } })
  }
  return { stepId, done }
})
