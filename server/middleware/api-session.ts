// Every API route and every content endpoint needs a session (see needsSession).
export default defineEventHandler(async (event) => {
  if (needsSession(getRequestURL(event).pathname)) await requireUserSession(event)
})
