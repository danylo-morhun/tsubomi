import { isDayComplete } from '#shared/utils/cycle'
import { pickCards, sessionAt, type RecallAnswer } from '#shared/utils/recall'
import type { ServerDay, ServerWeek } from './course'

/** Marks the day done or not done from its saved results; the day's result decides, not a button. */
export async function refreshDay(userId: string, day: ServerDay) {
  const db = useDb()
  const stage = day.handIn === 'final' ? 'FINAL' : undefined
  const [ticket, handedIn, meeting] = await Promise.all([
    db.exitTicket.findUnique({ where: { userId_dayId: { userId, dayId: day.dayId } }, select: { dayId: true } }),
    db.submission.findFirst({ where: { userId, dayId: day.dayId, ...(stage ? { stage } : {}) }, select: { id: true } }),
    db.mentorSession.findUnique({ where: { userId_week: { userId, week: day.week } }, select: { id: true } }),
  ])
  const done = isDayComplete(day, { ticket: !!ticket, handedIn: !!handedIn, meeting: !!meeting })
  if (done) {
    await db.dayProgress.upsert({ where: { userId_dayId: { userId, dayId: day.dayId } }, create: { userId, dayId: day.dayId }, update: {} })
  }
  else {
    await db.dayProgress.deleteMany({ where: { userId, dayId: day.dayId } })
  }
  return done
}

/** Warm-up state: cards to show now and how many were answered in this session. */
export async function recallState(userId: string, days: ServerDay[], weeks: ServerWeek[]) {
  const db = useDb()
  const [done, reviews] = await Promise.all([
    db.dayProgress.findMany({ where: { userId }, select: { dayId: true, doneAt: true } }),
    db.recallReview.findMany({ where: { userId }, select: { cardId: true, result: true, reviewedAt: true } }),
  ])
  const doneTimes = done.map(item => item.doneAt)
  const now = doneTimes.length
  const doneIds = new Set(done.map(item => item.dayId))
  // Cards of a week come in once its first day is done.
  const upToWeek = Math.max(0, ...days.filter(day => day.weekday === 1 && doneIds.has(day.dayId)).map(day => day.week))
  const answers: RecallAnswer[] = reviews.map(r => ({ cardId: r.cardId, result: r.result, session: sessionAt(doneTimes, r.reviewedAt) }))
  const cards = pickCards(weeks.flatMap(week => week.cards), answers, now, upToWeek)
  return { cardIds: cards.map(card => card.id), answeredNow: answers.filter(a => a.session === now).length }
}
