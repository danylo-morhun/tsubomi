import { stat } from 'node:fs/promises'

// Public. 503 only when the database is down; backup freshness is reported, not enforced,
// so a missed backup never blocks a deploy or a rollback.
export default defineEventHandler(async (event) => {
  const marker = useRuntimeConfig(event).backupMarker
  const backup = marker ? backupStatus(await stat(marker).then(s => s.mtime, () => null), new Date()) : null

  try {
    await useDb().$queryRaw`SELECT 1`
    return { ok: true, backup }
  }
  catch {
    setResponseStatus(event, 503)
    return { ok: false, backup }
  }
})
