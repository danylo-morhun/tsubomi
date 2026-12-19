import { describe, expect, it } from 'vitest'
import { buildPrompt, fillTemplate, promptLabel, rubricText, taskPrompt, type PromptTemplate } from '../shared/utils/prompt'

const templates: PromptTemplate[] = [
  { id: 'context', title: 'Контекст', text: 'Я вчуся.\n' },
  { id: 'new-topic', title: 'Нова тема', text: 'Тема: {topic}. Поясни.' },
  { id: 'roleplay', title: 'Рольова гра', text: 'Зіграй {role}. Ситуація: {situation}.' },
]

describe('prompt building', () => {
  it('fills every placeholder', () => {
    expect(fillTemplate('Зіграй {role}. {situation}', { role: 'власницю', situation: 'все й одразу' }))
      .toBe('Зіграй власницю. все й одразу')
  })

  it('fails on a placeholder without a value', () => {
    expect(() => fillTemplate('Тема: {topic}', {})).toThrow('{topic}')
  })

  it('joins context and the filled template into one text', () => {
    expect(buildPrompt({ template: 'new-topic', vars: { topic: 'SDLC' } }, templates))
      .toBe('Я вчуся.\n\nТема: SDLC. Поясни.')
  })

  it('uses a ready text when the day has one', () => {
    expect(taskPrompt({ text: 'Свій промпт.' }, templates)).toBe('Свій промпт.')
    expect(buildPrompt({ text: 'Свій промпт.' }, templates)).toBe('Я вчуся.\n\nСвій промпт.')
  })

  it('fails on an unknown template or a missing context', () => {
    expect(() => taskPrompt({ template: 'nope' }, templates)).toThrow('nope')
    expect(() => buildPrompt({ text: 'x' }, templates.slice(1))).toThrow('Context')
  })

  it('names the template in the label', () => {
    expect(promptLabel({ template: 'new-topic', vars: { topic: 'x' } }, templates)).toBe('Промпт «Нова тема» + контекст')
    expect(promptLabel({ text: 'x' }, templates)).toBe('Промпт дня + контекст')
  })
})

describe('shared prompt values', () => {
  const withRubric: PromptTemplate[] = [...templates, { id: 'review', title: 'Перевірка', text: 'Мій {document}. Критерії:\n{rubric}' }]

  it('fills {rubric} from the week, the step vars win', () => {
    const rubric = rubricText([{ text: 'Усі частини' }, { text: 'Порядок' }])
    expect(taskPrompt({ template: 'review', vars: { document: 'документ' } }, withRubric, { rubric }))
      .toBe('Мій документ. Критерії:\n1. Усі частини\n2. Порядок')
    expect(taskPrompt({ template: 'review', vars: { document: 'д', rubric: 'свій' } }, withRubric, { rubric }))
      .toBe('Мій д. Критерії:\nсвій')
  })

  it('makes an empty rubric from no items', () => {
    expect(rubricText()).toBe('')
  })
})
