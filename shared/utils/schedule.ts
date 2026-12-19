export interface DayRef {
  dayId: string
  week: number
  weekday: number
}

export const WEEKDAYS = ['понеділок', 'вівторок', 'середа', 'четвер', 'п’ятниця'] as const
export function sortDays<T extends DayRef>(days: T[]): T[] {
  return [...days].sort((a, b) => a.week - b.week || a.weekday - b.weekday)
}

/** "Today" is the first day, in course order, that is not done yet; null when all are done. */
export function pickToday<T extends DayRef>(days: T[], done: ReadonlySet<string>): T | null {
  return sortDays(days).find(day => !done.has(day.dayId)) ?? null
}

export function weekProgress(days: DayRef[], week: number, done: ReadonlySet<string>) {
  const inWeek = days.filter(day => day.week === week)
  return {
    done: inWeek.filter(day => done.has(day.dayId)).length,
    total: inWeek.length,
  }
}

/** One mark per day of the week, in weekday order: true when that day is done. */
export function dayMarks(days: DayRef[], week: number, done: ReadonlySet<string>): boolean[] {
  return sortDays(days.filter(day => day.week === week)).map(day => done.has(day.dayId))
}

export function courseProgress(days: DayRef[], done: ReadonlySet<string>) {
  return { done: days.filter(day => done.has(day.dayId)).length, total: days.length }
}

export type WeekState = 'done' | 'current' | 'upcoming'

/** A week is done when all its days are; otherwise current when it holds today. */
export function weekState(progress: { done: number, total: number }, holdsToday: boolean): WeekState {
  if (progress.total && progress.done === progress.total) return 'done'
  return holdsToday ? 'current' : 'upcoming'
}
