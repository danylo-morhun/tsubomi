import type { Submission } from '~~/server/generated/prisma/browser'

type SubmissionRow = Omit<Submission, 'createdAt' | 'reviewedAt'> & { createdAt: string, reviewedAt: string | null }

/** The student's hand-ins (the mentor reads the student's), newest first, and the newest per day. */
export function useSubmissions() {
  const query = useFetch<SubmissionRow[]>('/api/submissions', { key: 'submissions', default: () => [] })
  const { data: submissions } = query
  const latest = computed(() => latestByDay(submissions.value))

  async function submit(input: { dayId: string, url: string, comment?: string }) {
    const created = await $fetch<SubmissionRow>('/api/submissions', { method: 'POST', body: input })
    submissions.value = [created, ...submissions.value]
    return created
  }

  return { ready: query.then(() => undefined), submissions, latest, submit, refresh: query.refresh }
}
