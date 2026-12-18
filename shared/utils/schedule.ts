export interface DayRef {
  dayId: string
  week: number
  weekday: number
}

export const WEEKDAYS = ['понеділок', 'вівторок', 'середа', 'четвер', 'п’ятниця'] as const
export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'] as const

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

export function weekdayName(weekday: number): string {
  return WEEKDAYS[weekday - 1] ?? ''
}
