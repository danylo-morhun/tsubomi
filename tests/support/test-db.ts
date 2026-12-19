import { Hash } from '@adonisjs/hash'
import { Scrypt } from '@adonisjs/hash/drivers/scrypt'
import pg from 'pg'

export const STUDENT = { email: 'student@example.com', password: 'student-pass-1', name: 'Студентка' }
export const MENTOR = { email: 'mentor@example.com', password: 'mentor-pass-1', name: 'Ментор' }

/** The test database URL. Refuses any database whose name does not end in `_test`, so tests never wipe real data. */
export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL
  if (!url) throw new Error('Set TEST_DATABASE_URL to a database whose name ends in _test')
  const name = new URL(url).pathname.slice(1)
  if (!name.endsWith('_test')) throw new Error(`Refusing to use "${name}": the test database name must end in _test`)
  return url
}

/** Empties every table and creates the two throwaway accounts; the student has seen the intro. */
export async function resetTestDatabase(url: string) {
  const client = new pg.Client({ connectionString: url })
  await client.connect()
  try {
    const hash = new Hash(new Scrypt({}))
    await client.query('TRUNCATE "User" CASCADE')
    for (const [user, role] of [[STUDENT, 'STUDENT'], [MENTOR, 'MENTOR']] as const) {
      await client.query(
        'INSERT INTO "User"(id, email, "passwordHash", name, role, "onboardedAt") VALUES ($1, $2, $3, $4, $5, now())',
        [`test-${role.toLowerCase()}`, user.email, await hash.make(user.password), user.name, role],
      )
    }
  }
  finally {
    await client.end()
  }
}

/** Makes the student see the intro again on her next sign-in. */
export async function showIntroAgain(url: string) {
  const client = new pg.Client({ connectionString: url })
  await client.connect()
  try {
    await client.query('UPDATE "User" SET "onboardedAt" = NULL WHERE role = \'STUDENT\'')
  }
  finally {
    await client.end()
  }
}
