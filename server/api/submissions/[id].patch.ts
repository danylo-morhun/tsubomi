import { reviewSchema } from '#shared/utils/submission'

// Only the mentor reviews: status and review comment, nothing else.
export default defineEventHandler(async (event) => {
  await requireUser(event, ['MENTOR'])
  const submission = await findReadableSubmission(event)
  const { status, mentorComment } = await readValidatedBody(event, reviewSchema.parse)

  return useDb().submission.update({
    where: { id: submission.id },
    data: { status, mentorComment: mentorComment ?? null, reviewedAt: status === 'SUBMITTED' ? null : new Date() },
  })
})
