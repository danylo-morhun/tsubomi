// The student's answers for a week; the mentor reads the student's.
export default defineEventHandler(async (event) => {
  const { week } = await readWeekQuiz(event)
  const userId = await resolveStudentId(event)
  return useDb().quizAnswer.findMany({ where: { userId, week }, orderBy: { answeredAt: 'asc' } })
})
