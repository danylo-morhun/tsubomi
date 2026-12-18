import { queryCollection } from '@nuxt/content/nitro'
import { progressUpdateSchema } from '#shared/utils/progress'

// Only the student marks her own days; the day must exist in the content.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const { dayId, done } = await readValidatedBody(event, progressUpdateSchema.parse)

  const day = await queryCollection(event, 'days').where('dayId', '=', dayId).first()
  if (!day) throw createError({ statusCode: 404, statusMessage: 'Unknown day' })

  const db = useDb()
  if (done) {
    await db.dayProgress.upsert({
      where: { userId_dayId: { userId: user.id, dayId } },
      create: { userId: user.id, dayId },
      update: {},
    })
  }
  else {
    await db.dayProgress.deleteMany({ where: { userId: user.id, dayId } })
  }
  return { dayId, done }
})
