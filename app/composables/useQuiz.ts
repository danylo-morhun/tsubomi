import type { QuizAnswer } from '~~/server/generated/prisma/browser'

type AnswerRow = Omit<QuizAnswer, 'answeredAt'> & { answeredAt: string }

/** Answers to one week's self-check (the mentor reads the student's), by question id. */
export function useQuiz(week: MaybeRefOrGetter<number>) {
  const query = useFetch<AnswerRow[]>(() => `/api/quiz/${toValue(week)}`, { key: `quiz-${toValue(week)}`, default: () => [] })
  const { data: answers } = query
  const byQuestion = computed(() => new Map(answers.value.map(answer => [answer.questionId, answer])))

  async function answer(input: QuizAnswerInput) {
    const saved = await $fetch<AnswerRow>(`/api/quiz/${toValue(week)}`, { method: 'POST', body: input })
    answers.value = [...answers.value.filter(item => item.questionId !== saved.questionId), saved]
    return saved
  }

  return { ready: query.then(() => undefined), answers, byQuestion, answer }
}
