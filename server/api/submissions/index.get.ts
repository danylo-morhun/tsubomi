// The student's hand-ins with their rubric ticks, newest first; the mentor reads the student's. Optional ?dayId= filter.
export default defineEventHandler(async (event) => {
  const userId = await resolveStudentId(event)
  const dayId = getQuery(event).dayId
  return useDb().submission.findMany({
    where: { userId, ...(typeof dayId === 'string' && dayId ? { dayId } : {}) },
    orderBy: { createdAt: 'desc' },
    include: { checks: true },
  })
})
