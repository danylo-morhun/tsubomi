import { describe, expect, it } from 'vitest'
import { toBool, toInt } from '../shared/utils/coerce'

describe('content coercion', () => {
  it('reads integers from numbers and strings', () => {
    expect(toInt(3)).toBe(3)
    expect(toInt('3')).toBe(3)
    expect(toInt(undefined)).toBe(0)
  })

  it('reads booleans from booleans, numbers and strings', () => {
    for (const yes of [true, 1, '1', 'true']) expect(toBool(yes)).toBe(true)
    for (const no of [false, 0, '0', 'false', undefined, null]) expect(toBool(no)).toBe(false)
  })
})
