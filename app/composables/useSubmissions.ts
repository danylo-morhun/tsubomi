import type { RubricCheck, Submission } from '~~/server/generated/prisma/browser'

type SubmissionRow = Omit<Submission, 'createdAt' | 'reviewedAt'> & { createdAt: string, reviewedAt: string | null, checks: RubricCheck[] }

export interface Tick { criterionId: string, met: boolean }

/** The student's hand-ins with rubric ticks (the mentor reads the student's), newest first, and the newest per day. */
export function useSubmissions() {
  const query = useFetch<SubmissionRow[]>('/api/submissions', { key: 'submissions', default: () => [] })
  const { data: submissions } = query
  const latest = computed(() => latestByDay(submissions.value))

  async function submit(input: { dayId: string, url: string, comment?: string, stage?: 'DRAFT' | 'FINAL', checks?: Tick[] }) {
    const created = await $fetch<SubmissionRow>('/api/submissions', { method: 'POST', body: input })
    submissions.value = [created, ...submissions.value]
    await refreshNuxtData(['cycle', 'progress'])
    return created
  }

  async function saveChecks(id: string, checks: Tick[], by?: 'SELF' | 'AI') {
    const saved = await $fetch<RubricCheck[]>(`/api/submissions/${id}/checks`, { method: 'PUT', body: { by, checks } })
    submissions.value = submissions.value.map(item => item.id === id ? { ...item, checks: saved } : item)
  }

  return { ready: query.then(() => undefined), submissions, latest, submit, saveChecks, refresh: query.refresh }
}
