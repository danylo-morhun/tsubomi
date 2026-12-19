import { ticketSchema } from '#shared/utils/cycle-input'

// The student saves (or rewrites) the written result of a day. On the meeting day it is the
// reflection, so it waits until the mentor has recorded the meeting.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const day = await requireDay(event, getRouterParam(event, 'dayId') ?? '')
  const { summary, unclear } = await readValidatedBody(event, ticketSchema.parse)
  const db = useDb()
  if (day.kind === 'mentor') {
    const meeting = await db.mentorSession.findUnique({ where: { userId_week: { userId: user.id, week: day.week } }, select: { id: true } })
    if (!meeting) throw createError({ statusCode: 409, statusMessage: 'Meeting not recorded yet' })
  }
  const data = { summary, unclear: unclear ?? null }
  const ticket = await db.exitTicket.upsert({
    where: { userId_dayId: { userId: user.id, dayId: day.dayId } },
    create: { userId: user.id, dayId: day.dayId, ...data },
    update: data,
  })
  const dayDone = await refreshDay(user.id, day)
  return { ticket, dayDone }
})
