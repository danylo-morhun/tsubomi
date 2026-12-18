interface Bucket {
  count: number
  resetAt: number
}

/**
 * Fixed-window counter kept in memory: enough for a single Node process.
 * `hit` returns false once a key used up its attempts in the current window.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const buckets = new Map<string, Bucket>()

  return {
    hit(key: string, now = Date.now()): boolean {
      const bucket = buckets.get(key)
      if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs })
        return true
      }
      bucket.count += 1
      return bucket.count <= limit
    },
    reset(key: string) {
      buckets.delete(key)
    },
  }
}
