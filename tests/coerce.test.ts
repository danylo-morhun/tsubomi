import { describe, expect, it } from 'vitest'
import { toBool, toInt, toList } from '../shared/utils/coerce'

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

describe('toList', () => {
  it('takes arrays as they are and parses JSON text', () => {
    expect(toList([1, 2])).toEqual([1, 2])
    expect(toList('[{"a":1}]')).toEqual([{ a: 1 }])
    expect(toList('nope')).toEqual([])
    expect(toList('{"a":1}')).toEqual([])
    expect(toList(undefined)).toEqual([])
  })
})
