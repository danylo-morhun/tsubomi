export default defineEventHandler(async (event) => {
  await clearUserSession(event)
  // The content editor session ends with ours (only when the editor is set up).
  if (useRuntimeConfig(event).studio?.auth?.sessionSecret) await clearStudioUserSession(event)
  return { ok: true }
})
