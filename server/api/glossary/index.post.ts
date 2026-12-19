import { glossaryCreateSchema } from '#shared/utils/glossary'

// The student adds a word in her own words.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const input = await readValidatedBody(event, glossaryCreateSchema.parse)
  await assertNewTerm(user.id, input.term)

  setResponseStatus(event, 201)
  return useDb().glossaryEntry.create({ data: { userId: user.id, ...input } })
})
