/** A backup older than this counts as stale: the timer runs nightly, so this allows one missed night. */
export const BACKUP_MAX_AGE_MS = 36 * 60 * 60 * 1000

export interface BackupStatus {
  fresh: boolean
  at: string | null
}

/** Freshness of the last good backup, from the time its marker file was touched (null: no marker). */
export function backupStatus(markedAt: Date | null, now: Date): BackupStatus {
  if (!markedAt) return { fresh: false, at: null }
  return { fresh: now.getTime() - markedAt.getTime() <= BACKUP_MAX_AGE_MS, at: markedAt.toISOString() }
}
