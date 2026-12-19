export default defineEventHandler(async (event) => {
  await clearUserSession(event)
  // The content editor session ends with ours.
  await clearStudioUserSession(event)
  return { ok: true }
})
