import { queryCollection } from '@nuxt/content/nitro'
import { missingWeekTerms, termKey, weekTermsSchema } from '#shared/utils/glossary'

// One tap adds the week's terms (or the chosen ones) that are not in the glossary yet.
// Terms and definitions come from the content, never from the request.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  const { week, terms } = await readValidatedBody(event, weekTermsSchema.parse)

  const weeks = await queryCollection(event, 'weeks').all()
  const content = weeks.find(item => toInt(item.number) === week)
  if (!content) throw createError({ statusCode: 404, statusMessage: 'Unknown week' })

  const wanted = terms ? new Set(terms.map(termKey)) : null
  const weekTerms = (content.terms ?? []).filter(item => !wanted || wanted.has(termKey(item.term)))

  const db = useDb()
  const entries = await db.glossaryEntry.findMany({ where: { userId: user.id }, select: { term: true } })
  const missing = missingWeekTerms(weekTerms, entries)

  await db.glossaryEntry.createMany({
    data: missing.map(item => ({ userId: user.id, term: item.term, explanation: item.definition, week, fromWeekTerms: true })),
    skipDuplicates: true,
  })
  setResponseStatus(event, 201)
  return { added: missing.map(item => item.term) }
})
