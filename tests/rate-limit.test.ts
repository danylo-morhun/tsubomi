import { describe, expect, it } from 'vitest'
import { createRateLimiter } from '../server/utils/rate-limit'

describe('rate limiter', () => {
  it('allows up to the limit in one window, then blocks', () => {
    const limiter = createRateLimiter(3, 1000)
    expect([1, 2, 3].map(() => limiter.hit('ip', 0))).toEqual([true, true, true])
    expect(limiter.hit('ip', 10)).toBe(false)
  })

  it('opens again after the window', () => {
    const limiter = createRateLimiter(1, 1000)
    limiter.hit('ip', 0)
    expect(limiter.hit('ip', 500)).toBe(false)
    expect(limiter.hit('ip', 1000)).toBe(true)
  })

  it('keeps keys apart and resets on demand', () => {
    const limiter = createRateLimiter(1, 1000)
    limiter.hit('a', 0)
    expect(limiter.hit('b', 0)).toBe(true)
    limiter.reset('a')
    expect(limiter.hit('a', 0)).toBe(true)
  })
})
