import { describe, expect, it } from 'vitest'
import { pluralUk, glossaryEntrySchema, glossaryUpdateSchema, missingWeekTerms, sortGlossary, termKey, weekTermsSchema } from '../shared/utils/glossary'

describe('glossary', () => {
  it('needs a term; empty extras become null', () => {
    expect(glossaryEntrySchema.parse({ term: ' MVP ', translation: '', explanation: '  ' }))
      .toEqual({ term: 'MVP', translation: null, explanation: null, week: null })
    expect(glossaryEntrySchema.safeParse({ term: '  ' }).success).toBe(false)
  })

  it('an update keeps fields that are left out, and clears ones sent empty', () => {
    expect(glossaryUpdateSchema.parse({ explanation: 'Черга задач' })).toEqual({ explanation: 'Черга задач' })
    expect(glossaryUpdateSchema.parse({ translation: '' })).toEqual({ translation: null })
  })

  it('compares terms without case and spaces', () => {
    expect(termKey(' Стейкхолдер ')).toBe(termKey('стейкхолдер'))
  })

  it('finds week terms not added yet', () => {
    const week = [{ term: 'SDLC', definition: 'a' }, { term: 'MVP', definition: 'b' }]
    expect(missingWeekTerms(week, [{ term: 'mvp' }]).map(t => t.term)).toEqual(['SDLC'])
  })

  it('sorts by week, then alphabetically, words without a week last', () => {
    const sorted = sortGlossary([
      { term: 'Беклог', week: 5 },
      { term: 'власний', week: null },
      { term: 'MVP', week: 1 },
      { term: 'агайл', week: 5 },
    ])
    expect(sorted.map(e => e.term)).toEqual(['MVP', 'агайл', 'Беклог', 'власний'])
  })

  it('adds week terms by week number, optionally a subset', () => {
    expect(weekTermsSchema.parse({ week: 1 })).toEqual({ week: 1 })
    expect(weekTermsSchema.safeParse({ week: 0 }).success).toBe(false)
  })

  it('picks the Ukrainian plural', () => {
    const forms = ['слово', 'слова', 'слів'] as const
    expect([1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111].map(n => pluralUk(n, forms)))
      .toEqual(['слово', 'слова', 'слова', 'слів', 'слів', 'слів', 'слів', 'слово', 'слова', 'слів', 'слово', 'слів'])
  })
})
