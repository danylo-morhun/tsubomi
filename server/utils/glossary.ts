import type { H3Event } from 'h3'

/** The student's own glossary entry from the route's `id`; 404 for anything else. */
export async function findOwnGlossaryEntry(event: H3Event) {
  const user = await requireUser(event, ['STUDENT'])
  const id = getRouterParam(event, 'id') ?? ''
  const entry = await useDb().glossaryEntry.findUnique({ where: { id } })
  if (!entry || !canWrite(user, entry.userId)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return entry
}

/** 409 when the student already has this term (case-insensitive), other than `exceptId`. */
export async function assertNewTerm(userId: string, term: string, exceptId?: string) {
  const existing = await useDb().glossaryEntry.findFirst({
    where: { userId, term: { equals: term, mode: 'insensitive' }, ...(exceptId ? { NOT: { id: exceptId } } : {}) },
    select: { id: true },
  })
  if (existing) throw createError({ statusCode: 409, statusMessage: 'Term exists', message: 'Таке слово вже є у словнику' })
}
