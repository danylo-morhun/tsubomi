import { queryCollection } from '@nuxt/content/nitro'
import { submissionSchema } from '#shared/utils/submission'

// Only the student hands in, for a day that exists. Handing in again makes a new record.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const input = await readValidatedBody(event, submissionSchema.parse)

  const day = await queryCollection(event, 'days').where('dayId', '=', input.dayId).first()
  if (!day) throw createError({ statusCode: 404, statusMessage: 'Unknown day' })

  setResponseStatus(event, 201)
  return useDb().submission.create({ data: { userId: user.id, ...input } })
})
