// Every API route needs a session, except the ones listed here.
const PUBLIC_API = new Set(['/api/health', '/api/auth/login', '/api/_auth/session'])

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname
  if (!path.startsWith('/api/') || PUBLIC_API.has(path)) return
  await requireUserSession(event)
})
