import { z } from 'zod'

const optionalText = (max: number) => z.string().trim().max(max).optional().transform(value => value || null)

export const glossaryEntrySchema = z.object({
  term: z.string().trim().min(1, 'Напиши термін').max(80),
  translation: optionalText(120),
  explanation: optionalText(1000),
  week: z.number().int().min(1).max(52).nullable().optional().transform(value => value ?? null),
})

/** Fields left out stay as they are. */
export const glossaryUpdateSchema = glossaryEntrySchema.partial()

/** A new word needs her own explanation: copying a ready definition does not help her remember. */
export const glossaryCreateSchema = glossaryEntrySchema.extend({
  explanation: z.string().trim().min(1, 'Напиши пояснення своїми словами').max(1000),
})

export interface WeekTerm {
  term: string
  definition: string
}

/** Terms compare without case and outer spaces, so "MVP" and "mvp " are one word. */
export function termKey(term: string): string {
  return term.trim().toLocaleLowerCase('uk')
}

/** Week terms that are not in the glossary yet. */
export function missingWeekTerms<T extends WeekTerm>(weekTerms: T[], entries: { term: string }[]): T[] {
  const have = new Set(entries.map(entry => termKey(entry.term)))
  return weekTerms.filter(item => !have.has(termKey(item.term)))
}

/** By week (words without a week last), then alphabetically in Ukrainian order. */
export function sortGlossary<T extends { term: string, week: number | null }>(entries: T[]): T[] {
  return [...entries].sort((a, b) =>
    (a.week ?? Infinity) - (b.week ?? Infinity) || a.term.localeCompare(b.term, 'uk', { sensitivity: 'base' }))
}

/** Ukrainian plural: 1 слово, 2 слова, 5 слів, 11 слів, 21 слово. */
export function pluralUk(count: number, [one, few, many]: readonly [string, string, string]): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}
