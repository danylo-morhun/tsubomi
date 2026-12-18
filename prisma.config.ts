import 'dotenv/config'
import { defineConfig } from 'prisma/config'

// `prisma generate` runs on install without a database, so the URL is optional here.
// Commands that need a database fail on their own when it is missing.
const url = process.env.DATABASE_URL

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  ...(url ? { datasource: { url } } : {}),
})
