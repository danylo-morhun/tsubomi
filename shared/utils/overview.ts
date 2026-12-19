const DAY_MS = 24 * 60 * 60 * 1000

/** Items from the last `days` days (the week the mentor looks back on), newest first. */
export function recentFirst<T>(items: T[], dateOf: (item: T) => string | Date, now: Date, days = 7): T[] {
  const from = now.getTime() - days * DAY_MS
  return items
    .filter(item => new Date(dateOf(item)).getTime() >= from)
    .sort((a, b) => new Date(dateOf(b)).getTime() - new Date(dateOf(a)).getTime())
}

/** Waiting hand-ins, oldest first: the one waiting longest is reviewed first. */
export function reviewQueue<T extends { status: string, createdAt: string | Date }>(latest: Iterable<T>): T[] {
  return [...latest]
    .filter(item => item.status === 'SUBMITTED')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
}
