// The student removes her own word.
export default defineEventHandler(async (event) => {
  const entry = await findOwnGlossaryEntry(event)
  await useDb().glossaryEntry.delete({ where: { id: entry.id } })
  setResponseStatus(event, 204)
  return null
})
