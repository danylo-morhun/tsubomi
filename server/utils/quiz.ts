import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/nitro'
import type { QuizQuestion } from '#shared/utils/quiz'

/** Week number from the route, and that week's questions from the content; 404 for an unknown week. */
export async function readWeekQuiz(event: H3Event): Promise<{ week: number, questions: QuizQuestion[] }> {
  const week = Number(getRouterParam(event, 'week'))
  const weeks = Number.isInteger(week) ? await queryCollection(event, 'weeks').all() : []
  const content = weeks.find(item => toInt(item.number) === week)
  if (!content) throw createError({ statusCode: 404, statusMessage: 'Unknown week' })
  return { week, questions: (content.quiz ?? []) as QuizQuestion[] }
}
