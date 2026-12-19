// The student's cycle state from /api/cycle: done steps, tickets, meetings, warm-up.
// The mentor reads the student's. Writes refresh what they change.

export function useCycle() {
  const query = useFetch('/api/cycle', {
    key: 'cycle',
    default: () => ({ done: [], stepIds: [], tickets: [], meetings: [], recall: { cardIds: [] as string[], answeredNow: 0 } }),
  })
  const { data } = query

  const doneSteps = computed(() => new Set(data.value.stepIds))
  const tickets = computed(() => new Map(data.value.tickets.map(ticket => [ticket.dayId, ticket])))
  const meetings = computed(() => new Map(data.value.meetings.map(meeting => [meeting.week, meeting])))
  const recall = computed(() => data.value.recall)

  /** Optimistic: the step flips at once and rolls back if the server refuses. */
  async function markStep(stepId: string, done = true) {
    const before = data.value.stepIds
    data.value = { ...data.value, stepIds: done ? [...before.filter(id => id !== stepId), stepId] : before.filter(id => id !== stepId) }
    try {
      await $fetch('/api/steps', { method: 'POST', body: { stepId, done } })
    }
    catch {
      data.value = { ...data.value, stepIds: before }
    }
  }

  async function answerCard(cardId: string, result: 'KNEW' | 'PARTLY' | 'NO') {
    const next = await $fetch('/api/recall', { method: 'POST', body: { cardId, result } })
    data.value = { ...data.value, recall: next }
  }

  /** Saving a result can close the day, which moves the warm-up on: refresh both. */
  async function saveTicket(dayId: string, input: { summary: string, unclear?: string }) {
    const saved = await $fetch(`/api/tickets/${dayId}`, { method: 'PUT', body: input })
    await refreshNuxtData(['cycle', 'progress'])
    return saved
  }

  return { ready: query.then(() => undefined), doneSteps, tickets, meetings, recall, markStep, answerCard, saveTicket, refresh: query.refresh }
}
