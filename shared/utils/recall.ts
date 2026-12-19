// Warm-up cards: which ones to show now. Time is counted in finished days ("sessions"),
// not calendar days, because the student does not study on a fixed schedule.

export type RecallResult = 'KNEW' | 'PARTLY' | 'NO'

/** Sessions to wait before a card comes back, by level. */
export const RECALL_INTERVALS = [1, 3, 7, 14, 28] as const

/** Cards shown in one warm-up. */
export const WARM_UP_SIZE = 3

export interface RecallCard {
  id: string
  week: number
}

export interface RecallAnswer {
  cardId: string
  result: RecallResult
  /** Days finished when the card was answered. */
  session: number
}

/** The session of a moment: how many days were finished before it. */
export function sessionAt(doneTimes: (string | Date)[], at: string | Date): number {
  const moment = new Date(at).getTime()
  return doneTimes.filter(time => new Date(time).getTime() < moment).length
}

/** KNEW moves a card one level up, PARTLY keeps it, NO sends it back to the start. */
export function nextLevel(level: number, result: RecallResult): number {
  if (result === 'KNEW') return Math.min(level + 1, RECALL_INTERVALS.length - 1)
  if (result === 'NO') return 0
  return level
}

interface CardState {
  level: number
  last: number
}

/** Level and last session of each answered card, from its answers in order. */
export function cardStates(answers: RecallAnswer[]): Map<string, CardState> {
  const states = new Map<string, CardState>()
  for (const answer of [...answers].sort((a, b) => a.session - b.session)) {
    const before = states.get(answer.cardId)
    const level = before ? nextLevel(before.level, answer.result) : nextLevel(0, answer.result)
    states.set(answer.cardId, { level, last: answer.session })
  }
  return states
}

/**
 * Cards for the warm-up of session `now`: cards of weeks the student has started (`upToWeek`),
 * not yet answered in this session. Due cards first (most overdue first), then new cards,
 * newest week first, so the latest topic comes back soonest.
 */
export function pickCards(cards: RecallCard[], answers: RecallAnswer[], now: number, upToWeek: number, limit = WARM_UP_SIZE): RecallCard[] {
  const answeredNow = new Set(answers.filter(a => a.session === now).map(a => a.cardId))
  const left = limit - answeredNow.size
  if (left <= 0) return []
  const states = cardStates(answers)
  const due: { card: RecallCard, overdue: number }[] = []
  const fresh: RecallCard[] = []
  for (const card of cards) {
    if (card.week > upToWeek || answeredNow.has(card.id)) continue
    const state = states.get(card.id)
    if (!state) {
      fresh.push(card)
      continue
    }
    const overdue = now - state.last - RECALL_INTERVALS[state.level]!
    if (overdue >= 0) due.push({ card, overdue })
  }
  due.sort((a, b) => b.overdue - a.overdue)
  fresh.sort((a, b) => b.week - a.week)
  return [...due.map(d => d.card), ...fresh].slice(0, left)
}
