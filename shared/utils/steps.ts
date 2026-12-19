import type { DayPrompt } from './prompt'

export interface StepRef {
  id: string
  minutes: number
  prompt?: DayPrompt
}

/** A day's length is the sum of its steps. */
export function dayMinutes(steps: StepRef[]): number {
  return steps.reduce((sum, step) => sum + step.minutes, 0)
}

/** The first step that asks for the AI chat: the prompt v1 screens show for the whole day. */
export function firstPrompt(steps: StepRef[]): DayPrompt | undefined {
  return steps.find(step => step.prompt)?.prompt
}
