// Mentor only: the student's name, when each day was marked done, and her open answers.
export default defineEventHandler(async (event) => {
  await requireUser(event, ['MENTOR'])
  const userId = await resolveStudentId(event)
  const db = useDb()

  const [student, done, openAnswers] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { name: true } }),
    db.dayProgress.findMany({ where: { userId }, select: { dayId: true, doneAt: true }, orderBy: { doneAt: 'desc' } }),
    db.quizAnswer.findMany({
      where: { userId, text: { not: null } },
      select: { questionId: true, week: true, text: true, answeredAt: true },
      orderBy: { answeredAt: 'desc' },
    }),
  ])
  return { studentName: student?.name ?? '', done, openAnswers }
})
