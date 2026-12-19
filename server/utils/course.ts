import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/nitro'
import type { DayKind, HandIn } from '#shared/utils/cycle'
import type { RecallCard } from '#shared/utils/recall'

// Course content on the server. Rows can carry numbers as strings and arrays as JSON text,
// so every field used here is coerced once.

function list<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  if (typeof value === 'string' && value.startsWith('[')) return JSON.parse(value) as T[]
  return []
}

export interface ServerDay {
  dayId: string
  week: number
  weekday: number
  kind: DayKind
  handIn: HandIn
  stepIds: string[]
}

export interface ServerWeek {
  number: number
  rubric: { id: string }[]
  cards: RecallCard[]
}

export async function courseDays(event: H3Event): Promise<ServerDay[]> {
  const rows = await queryCollection(event, 'days').all()
  return rows.map(row => ({
    dayId: row.dayId,
    week: toInt(row.week),
    weekday: toInt(row.weekday),
    kind: row.kind as DayKind,
    handIn: row.handIn as HandIn,
    stepIds: list<{ id: string }>(row.steps).map(step => step.id),
  }))
}

export async function courseWeeks(event: H3Event): Promise<ServerWeek[]> {
  const rows = await queryCollection(event, 'weeks').all()
  return rows.map((row) => {
    const number = toInt(row.number)
    const ids = [
      ...list<{ id: string }>(row.terms),
      ...list<{ id: string }>(row.coreQuestions),
      ...list<{ id: string, type: string }>(row.quiz).filter(q => q.type === 'choice'),
    ].map(item => item.id)
    const artifact = typeof row.artifact === 'string' ? JSON.parse(row.artifact) : row.artifact
    return { number, rubric: list<{ id: string }>(artifact?.rubric), cards: ids.map(id => ({ id, week: number })) }
  })
}

/** The day with this id from the content; 404 when it does not exist. */
export async function requireDay(event: H3Event, dayId: string): Promise<ServerDay> {
  const day = (await courseDays(event)).find(item => item.dayId === dayId)
  if (!day) throw createError({ statusCode: 404, statusMessage: 'Unknown day' })
  return day
}

/** The week with this number from the content; 404 when it does not exist. */
export async function requireWeek(event: H3Event, number: number): Promise<ServerWeek> {
  const week = (await courseWeeks(event)).find(item => item.number === number)
  if (!week) throw createError({ statusCode: 404, statusMessage: 'Unknown week' })
  return week
}
