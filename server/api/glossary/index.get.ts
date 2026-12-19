import { sortGlossary } from '#shared/utils/glossary'

// The student's glossary; the mentor reads the student's.
export default defineEventHandler(async (event) => {
  const userId = await resolveStudentId(event)
  return sortGlossary(await useDb().glossaryEntry.findMany({ where: { userId } }))
})
