import { meetingSchema, unknownCriteria } from '#shared/utils/cycle-input'

// The mentor records (or corrects) the weekly meeting for the student.
export default defineEventHandler(async (event) => {
  const viewer = await requireUser(event)
  if (!canRecordMeeting(viewer)) throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  const userId = await resolveStudentId(event)
  const week = await requireWeek(event, Number(getRouterParam(event, 'week')))
  const input = await readValidatedBody(event, meetingSchema.parse)
  const repeatCriteria = input.decision === 'REPEAT_PART' ? input.repeatCriteria : []
  if (unknownCriteria(repeatCriteria, week.rubric).length) throw createError({ statusCode: 400, statusMessage: 'Unknown criterion' })
  const data = { ...input, note: input.note ?? null, repeatCriteria }
  const meeting = await useDb().mentorSession.upsert({
    where: { userId_week: { userId, week: week.number } },
    create: { userId, week: week.number, ...data },
    update: data,
  })
  const meetingDay = (await courseDays(event)).find(day => day.week === week.number && day.kind === 'mentor')
  if (meetingDay) await refreshDay(userId, meetingDay)
  return meeting
})
