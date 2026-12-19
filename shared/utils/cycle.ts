// The weekly cycle: when a day counts as done, which day is "today", what the mentor asked to fix.

import { sortDays, type DayRef } from './schedule'

export type DayKind = 'learn' | 'draft' | 'review' | 'transfer' | 'mentor'
export type HandIn = 'none' | 'draft' | 'final'

export interface DayFacts {
  /** The day's written result (exit ticket, "що змінила", reflection) is saved. */
  ticket: boolean
  /** A hand-in of the stage this day asks for exists. */
  handedIn: boolean
  /** The mentor recorded the week's meeting. */
  meeting: boolean
}

/** A day is done by its result, not by a button. */
export function isDayComplete(day: { kind: DayKind, handIn: HandIn }, facts: DayFacts): boolean {
  if (day.kind === 'mentor') return facts.meeting && facts.ticket
  if (day.handIn !== 'none') return facts.handedIn
  return facts.ticket
}

export interface CycleDay extends DayRef {
  kind: DayKind
}

/**
 * "Today" is the first day not done, in course order. A meeting day still waiting for the mentor
 * is skipped once the student has started a later day, so she can go on while she waits.
 */
export function pickCycleDay<T extends CycleDay>(days: T[], done: ReadonlySet<string>, meetings: ReadonlySet<number>, started: ReadonlySet<string>): T | null {
  const ordered = sortDays(days)
  for (const [index, day] of ordered.entries()) {
    if (done.has(day.dayId)) continue
    const waiting = day.kind === 'mentor' && !meetings.has(day.week)
    const later = ordered.slice(index + 1).some(next => started.has(next.dayId) || done.has(next.dayId))
    if (waiting && later) continue
    return day
  }
  return null
}

export interface MeetingRef {
  week: number
  decision: 'NEXT' | 'REPEAT_PART'
  repeatCriteria: string[]
  updatedAt: string | Date
}

export interface FinalRef {
  week: number
  createdAt: string | Date
}

/** Fixes the mentor asked for and the student has not handed in as a final version yet; earliest week first. */
export function pendingFixes<T extends MeetingRef>(meetings: T[], finals: FinalRef[]): T[] {
  return meetings
    .filter(m => m.decision === 'REPEAT_PART')
    .filter(m => !finals.some(f => f.week === m.week && new Date(f.createdAt) > new Date(m.updatedAt)))
    .sort((a, b) => a.week - b.week)
}

/** The step to show: the chosen one if it exists, else the first step not done yet, else the last. */
export function currentStepIndex(steps: { id: string }[], doneSteps: ReadonlySet<string>, chosen?: string): number {
  const picked = chosen ? steps.findIndex(step => step.id === chosen) : -1
  if (picked >= 0) return picked
  const open = steps.findIndex(step => !doneSteps.has(step.id))
  return open >= 0 ? open : Math.max(steps.length - 1, 0)
}

export type DayResult = 'ticket' | 'handIn' | 'aiReview' | 'reflection'

/** What the last step of a day asks for: the hand-in, the AI review note, the reflection or an exit ticket. */
export function dayResult(day: { kind: DayKind, handIn: HandIn }): DayResult {
  if (day.kind === 'mentor') return 'reflection'
  if (day.handIn !== 'none') return 'handIn'
  if (day.kind === 'review') return 'aiReview'
  return 'ticket'
}
