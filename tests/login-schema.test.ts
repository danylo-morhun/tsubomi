import { describe, expect, it } from 'vitest'
import { loginSchema } from '../shared/utils/auth'

describe('login input', () => {
  it('normalises the email', () => {
    expect(loginSchema.parse({ email: '  Student@Example.COM ', password: 'x' }).email).toBe('student@example.com')
  })

  it('rejects a bad email or an empty password', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false)
    expect(loginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false)
  })
})
