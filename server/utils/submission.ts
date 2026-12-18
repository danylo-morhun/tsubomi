import type { H3Event } from 'h3'

/** The hand-in from the route's `id`, if the signed-in user may read it; 404 otherwise (no hint it exists). */
export async function findReadableSubmission(event: H3Event) {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id') ?? ''
  const submission = await useDb().submission.findUnique({ where: { id } })
  if (!submission || !canRead(user, submission.userId)) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }
  return submission
}
