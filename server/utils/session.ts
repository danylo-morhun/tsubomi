import type { H3Event } from 'h3'
import type { Role } from '#shared/utils/access'

/** Returns the signed-in user; 401 without a session, 403 when the role is not allowed. */
export async function requireUser(event: H3Event, roles?: Role[]) {
  const { user } = await requireUserSession(event)
  if (roles && !roles.includes(user.role)) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  return user
}
