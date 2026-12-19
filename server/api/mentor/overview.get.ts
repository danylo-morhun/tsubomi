// Mentor only: the student's name and her warm-up answers (to spot cards she keeps missing).
export default defineEventHandler(async (event) => {
  await requireUser(event, ['MENTOR'])
  const userId = await resolveStudentId(event)
  const db = useDb()

  const [student, answers] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { name: true } }),
    db.recallReview.findMany({ where: { userId }, select: { cardId: true, result: true } }),
  ])
  return { studentName: student?.name ?? '', missed: missedCards(answers) }
})
