import { unknownCriteria } from '#shared/utils/cycle-input'
import { submissionSchema } from '#shared/utils/submission'

// Only the student hands in, for a day that exists. Handing in again makes a new version linked to
// the one before; the stage defaults to what the day asks for. Her own rubric ticks come along.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const { checks = [], stage, ...input } = await readValidatedBody(event, submissionSchema.parse)
  const day = await requireDay(event, input.dayId)
  const week = await requireWeek(event, day.week)
  if (unknownCriteria(checks.map(c => c.criterionId), week.rubric).length) throw createError({ statusCode: 400, statusMessage: 'Unknown criterion' })
  const db = useDb()
  const previous = await db.submission.findFirst({ where: { userId: user.id, dayId: day.dayId }, orderBy: { createdAt: 'desc' }, select: { id: true } })
  const created = await db.submission.create({
    data: {
      userId: user.id,
      ...input,
      stage: stage ?? (day.handIn === 'final' ? 'FINAL' : 'DRAFT'),
      previousId: previous?.id ?? null,
      checks: { create: checks.map(c => ({ criterionId: c.criterionId, met: c.met, by: 'SELF' as const })) },
    },
    include: { checks: true },
  })
  await refreshDay(user.id, day)
  setResponseStatus(event, 201)
  return created
})
