import { describe, expect, it } from 'vitest'
import { BACKUP_MAX_AGE_MS, backupStatus } from '../server/utils/backup'

describe('backup status', () => {
  const now = new Date('2026-12-19T12:00:00Z')

  it('is stale without a marker', () => {
    expect(backupStatus(null, now)).toEqual({ fresh: false, at: null })
  })

  it('is fresh up to the max age, stale after it', () => {
    const edge = new Date(now.getTime() - BACKUP_MAX_AGE_MS)
    expect(backupStatus(edge, now)).toEqual({ fresh: true, at: edge.toISOString() })
    expect(backupStatus(new Date(edge.getTime() - 1), now).fresh).toBe(false)
  })
})
