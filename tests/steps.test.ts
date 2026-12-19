import { describe, expect, it } from 'vitest'
import { dayMinutes, firstPrompt } from '../shared/utils/steps'

describe('day steps', () => {
  const steps = [
    { id: 's1', minutes: 5 },
    { id: 's2', minutes: 20, prompt: { template: 'new-topic', vars: { topic: 'SDLC' } } },
    { id: 's3', minutes: 10, prompt: { template: 'explain' } },
  ]

  it('sums the minutes of all steps', () => {
    expect(dayMinutes(steps)).toBe(35)
    expect(dayMinutes([])).toBe(0)
  })

  it('takes the first prompt', () => {
    expect(firstPrompt(steps)).toEqual({ template: 'new-topic', vars: { topic: 'SDLC' } })
    expect(firstPrompt([{ id: 's1', minutes: 5 }])).toBeUndefined()
  })
})
