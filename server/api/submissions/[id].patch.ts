import { reviewSchema } from '#shared/utils/submission'

// Only the mentor reviews: a feedback line and/or a status, nothing else.
export default defineEventHandler(async (event) => {
  await requireUser(event, ['MENTOR'])
  const submission = await findReadableSubmission(event)
  const { status, mentorComment } = await readValidatedBody(event, reviewSchema.parse)
  const nextStatus = status ?? submission.status
  return useDb().submission.update({
    where: { id: submission.id },
    data: {
      status: nextStatus,
      mentorComment: mentorComment ?? null,
      reviewedAt: nextStatus === 'SUBMITTED' && !mentorComment ? null : new Date(),
    },
  })
})
