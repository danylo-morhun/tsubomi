import { execSync, spawn, type ChildProcess } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { closeSync, existsSync, mkdtempSync, openSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { resetTestDatabase, testDatabaseUrl } from './test-db'

const ENTRY = '.output/server/index.mjs'

/** Migrates and resets the test database, then starts the production build on `port`. */
export async function startTestServer(port: number): Promise<{ baseURL: string, stop: () => void }> {
  const url = testDatabaseUrl()
  if (!existsSync(ENTRY)) throw new Error('No production build: run pnpm build first')

  execSync('pnpm exec prisma migrate deploy', { env: { ...process.env, DATABASE_URL: url }, stdio: 'ignore' })
  await resetTestDatabase(url)

  const backupMarker = join(mkdtempSync(join(tmpdir(), 'tsubomi-')), '.backup-ok')
  closeSync(openSync(backupMarker, 'w'))

  const child: ChildProcess = spawn(process.execPath, [ENTRY], {
    env: { ...process.env, DATABASE_URL: url, NUXT_APP_SECRET: randomBytes(32).toString('hex'), PORT: String(port), HOST: '127.0.0.1', NUXT_BACKUP_MARKER: backupMarker },
    stdio: 'ignore',
  })
  const baseURL = `http://127.0.0.1:${port}`

  for (let attempt = 0; attempt < 100; attempt++) {
    const ok = await fetch(`${baseURL}/api/health`).then(res => res.ok, () => false)
    if (ok) return { baseURL, stop: () => child.kill() }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  child.kill()
  throw new Error('Test server did not start')
}
