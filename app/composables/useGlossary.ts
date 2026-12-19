import type { GlossaryEntry } from '~~/server/generated/prisma/browser'

type EntryRow = Omit<GlossaryEntry, 'createdAt'> & { createdAt: string }
export interface EntryInput { term: string, translation?: string, explanation?: string, week: number | null }

/** The student's glossary (the mentor reads the student's) and its changes. */
export function useGlossary() {
  const query = useFetch<EntryRow[]>('/api/glossary', { key: 'glossary', default: () => [] })
  const { data: entries } = query

  async function add(input: EntryInput) {
    await $fetch('/api/glossary', { method: 'POST', body: input })
    await query.refresh()
  }

  async function update(id: string, input: EntryInput) {
    await $fetch(`/api/glossary/${id}`, { method: 'PATCH', body: input })
    await query.refresh()
  }

  async function remove(id: string) {
    const before = entries.value
    entries.value = before.filter(entry => entry.id !== id)
    try {
      await $fetch(`/api/glossary/${id}`, { method: 'DELETE' })
    }
    catch (error) {
      entries.value = before
      throw error
    }
  }

  async function addWeekTerms(week: number, terms?: string[]) {
    await $fetch('/api/glossary/week', { method: 'POST', body: { week, terms } })
    await query.refresh()
  }

  return { ready: query.then(() => undefined), entries, add, update, remove, addWeekTerms }
}
