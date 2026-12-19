import { glossaryUpdateSchema } from '#shared/utils/glossary'

// The student edits her own word.
export default defineEventHandler(async (event) => {
  const entry = await findOwnGlossaryEntry(event)
  const input = await readValidatedBody(event, glossaryUpdateSchema.parse)
  if (input.term) await assertNewTerm(entry.userId, input.term, entry.id)
  return useDb().glossaryEntry.update({ where: { id: entry.id }, data: input })
})
