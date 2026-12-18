export default defineEventHandler(async (event) => {
  try {
    await useDb().$queryRaw`SELECT 1`
    return { ok: true }
  }
  catch {
    setResponseStatus(event, 503)
    return { ok: false }
  }
})
