import { describe, expect, it } from 'vitest'
import { cardSides } from '../shared/utils/cards'
import { sectionOf } from '../shared/utils/sections'

const weeks = [{
  terms: [{ id: 't-mvp', term: 'MVP', definition: 'Найменша версія продукту.' }],
  coreQuestions: [{ id: 'c1', question: 'Які етапи?', answer: 'Вимоги, дизайн.' }],
  quiz: [{ id: 'q1', type: 'choice', question: 'Що раніше?', options: ['Реклама', 'Вимоги'], answer: 1, explanation: 'Спочатку вирішують, що будують' }],
}]

describe('card sides', () => {
  it('builds both sides for terms, core questions and test questions', () => {
    expect(cardSides(weeks, 't-mvp')).toEqual({ front: 'Що таке MVP?', back: 'Найменша версія продукту.' })
    expect(cardSides(weeks, 'c1')).toEqual({ front: 'Які етапи?', back: 'Вимоги, дизайн.' })
    expect(cardSides(weeks, 'q1')).toEqual({ front: 'Що раніше?', back: 'Вимоги. Спочатку вирішують, що будують' })
    expect(cardSides(weeks, 'nope')).toBeNull()
  })
})

describe('body sections', () => {
  const body = {
    type: 'minimark',
    value: [
      ['h2', { id: 'pryklad' }, 'Приклад'],
      ['p', {}, 'Таблиця'],
      ['h2', { id: 'shablon' }, ['strong', {}, 'Шаблон']],
      ['p', {}, 'Порожня таблиця'],
    ],
  } as never

  it('cuts the section under a heading up to the next one', () => {
    expect(sectionOf(body, 'Приклад')?.value).toEqual([['p', {}, 'Таблиця']])
    expect(sectionOf(body, 'Шаблон')?.value).toEqual([['p', {}, 'Порожня таблиця']])
    expect(sectionOf(body, 'Немає')).toBeNull()
    expect(sectionOf(undefined, 'Приклад')).toBeNull()
  })
})
