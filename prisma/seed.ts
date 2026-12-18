// Creates or updates the two accounts from env values. Safe to run again.
import 'dotenv/config'
import { Hash } from '@adonisjs/hash'
import { Scrypt } from '@adonisjs/hash/drivers/scrypt'
import { PrismaPg } from '@prisma/adapter-pg'
import { z } from 'zod'
import { PrismaClient } from '../server/generated/prisma/client'

const env = z.object({
  DATABASE_URL: z.string().min(1),
  SEED_STUDENT_EMAIL: z.email(),
  SEED_STUDENT_PASSWORD: z.string().min(10),
  SEED_STUDENT_NAME: z.string().min(1),
  SEED_MENTOR_EMAIL: z.email(),
  SEED_MENTOR_PASSWORD: z.string().min(10),
  SEED_MENTOR_NAME: z.string().min(1),
}).parse(process.env)

// Same hasher and defaults as nuxt-auth-utils `hashPassword`.
const hash = new Hash(new Scrypt({}))
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) })

const accounts = [
  { email: env.SEED_STUDENT_EMAIL, password: env.SEED_STUDENT_PASSWORD, name: env.SEED_STUDENT_NAME, role: 'STUDENT' as const },
  { email: env.SEED_MENTOR_EMAIL, password: env.SEED_MENTOR_PASSWORD, name: env.SEED_MENTOR_NAME, role: 'MENTOR' as const },
]

for (const account of accounts) {
  const email = account.email.toLowerCase()
  const passwordHash = await hash.make(account.password)
  await db.user.upsert({
    where: { email },
    create: { email, passwordHash, name: account.name, role: account.role },
    update: { passwordHash, name: account.name, role: account.role },
  })
  console.log(`seeded ${account.role.toLowerCase()}: ${email}`)
}

await db.$disconnect()
