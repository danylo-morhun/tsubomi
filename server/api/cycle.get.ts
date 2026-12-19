// Everything the cycle screens need in one read: done days, done steps, tickets, meetings, warm-up.
// The student reads her own; the mentor reads the student's.
export default defineEventHandler(async (event) => {
  const userId = await resolveStudentId(event)
  const db = useDb()
  const [days, weeks] = await Promise.all([courseDays(event), courseWeeks(event)])
  const [done, steps, tickets, meetings, recall] = await Promise.all([
    db.dayProgress.findMany({ where: { userId }, select: { dayId: true, doneAt: true } }),
    db.stepProgress.findMany({ where: { userId }, select: { stepId: true } }),
    db.exitTicket.findMany({ where: { userId }, select: { dayId: true, summary: true, unclear: true, updatedAt: true } }),
    db.mentorSession.findMany({ where: { userId }, orderBy: { week: 'asc' } }),
    recallState(userId, days, weeks),
  ])
  return { done, stepIds: steps.map(s => s.stepId), tickets, meetings, recall }
})
