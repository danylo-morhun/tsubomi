import type { H3Event } from 'h3'

/**
 * Whose learning data a request reads: the student reads her own,
 * the mentor reads the (single) student's.
 */
export async function resolveStudentId(event: H3Event): Promise<string> {
  const user = await requireUser(event)
  if (user.role === 'STUDENT') return user.id

  const student = await useDb().user.findFirst({ where: { role: 'STUDENT' }, orderBy: { createdAt: 'asc' }, select: { id: true } })
  if (!student) throw createError({ statusCode: 404, statusMessage: 'No student account' })
  return student.id
}
