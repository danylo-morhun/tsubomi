export default defineEventHandler(async (event) => {
  const userId = await resolveStudentId(event)
  const rows = await useDb().dayProgress.findMany({
    where: { userId },
    select: { dayId: true, doneAt: true },
    orderBy: { doneAt: 'asc' },
  })
  return { doneDayIds: rows.map(row => row.dayId) }
})
