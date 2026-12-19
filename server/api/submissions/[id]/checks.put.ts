import { checksSchema, unknownCriteria } from '#shared/utils/cycle-input'

// Rubric ticks on a hand-in. The student records her own view or what the AI said; the mentor
// always ticks as the mentor. Each call replaces that person's ticks for the listed criteria.
export default defineEventHandler(async (event) => {
  const viewer = await requireUser(event)
  const submission = await findReadableSubmission(event)
  if (viewer.role === 'STUDENT' && !canWrite(viewer, submission.userId)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const { by, checks } = await readValidatedBody(event, checksSchema.parse)
  const source = checkSource(viewer, by)
  const day = await requireDay(event, submission.dayId)
  const week = await requireWeek(event, day.week)
  if (unknownCriteria(checks.map(c => c.criterionId), week.rubric).length) throw createError({ statusCode: 400, statusMessage: 'Unknown criterion' })
  const db = useDb()
  await db.$transaction(checks.map(c => db.rubricCheck.upsert({
    where: { submissionId_criterionId_by: { submissionId: submission.id, criterionId: c.criterionId, by: source } },
    create: { submissionId: submission.id, criterionId: c.criterionId, by: source, met: c.met },
    update: { met: c.met },
  })))
  return db.rubricCheck.findMany({ where: { submissionId: submission.id } })
})
