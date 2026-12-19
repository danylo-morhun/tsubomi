import { loginSchema } from '#shared/utils/auth'

// 10 attempts per address per 15 minutes.
const limiter = createRateLimiter(10, 15 * 60 * 1000)

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  if (!limiter.hit(ip)) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts' })
  }

  const { email, password } = await readValidatedBody(event, loginSchema.parse)
  const user = await useDb().user.findUnique({ where: { email } })
  const valid = user ? await verifyPassword(user.passwordHash, password) : false

  if (!user || !valid) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  limiter.reset(ip)
  await setUserSession(event, {
    user: { id: user.id, name: user.name, email: user.email, role: user.role, onboarded: user.role === 'MENTOR' || !!user.onboardedAt },
    loggedInAt: Date.now(),
  })
  return { role: user.role }
})
