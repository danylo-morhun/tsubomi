export interface PromptTemplate {
  id: string
  title: string
  text: string
}

/** A day's prompt: a template with values for its {placeholders}, or a ready text. */
export interface DayPrompt {
  template?: string
  vars?: Record<string, string>
  text?: string
}

export const CONTEXT_PROMPT_ID = 'context'

/** Replaces every {name} with its value; a placeholder without a value is a content error. */
export function fillTemplate(text: string, vars: Record<string, string> = {}): string {
  return text.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = vars[name]
    if (value === undefined) throw new Error(`Prompt placeholder {${name}} has no value`)
    return value
  })
}

/**
 * The task part of a day's prompt, without the context.
 * `shared` holds values the app supplies for every prompt, such as the week's {rubric};
 * the step's own vars win over them.
 */
export function taskPrompt(prompt: DayPrompt, templates: PromptTemplate[], shared: Record<string, string> = {}): string {
  if (prompt.text) return prompt.text
  const template = templates.find(t => t.id === prompt.template)
  if (!template) throw new Error(`Unknown prompt template "${prompt.template}"`)
  return fillTemplate(template.text, { ...shared, ...prompt.vars })
}

/** Context prompt and the day's task prompt as one text, ready to paste into a new chat. */
export function buildPrompt(prompt: DayPrompt, templates: PromptTemplate[], shared: Record<string, string> = {}): string {
  const context = templates.find(t => t.id === CONTEXT_PROMPT_ID)
  if (!context) throw new Error('Context prompt is missing')
  return `${context.text.trim()}\n\n${taskPrompt(prompt, templates, shared)}`
}

/** Label for the prompt well, e.g. «Поясни сама» + контекст. */
export function promptLabel(prompt: DayPrompt, templates: PromptTemplate[]): string {
  const template = prompt.template ? templates.find(t => t.id === prompt.template) : undefined
  return template ? `Промпт «${template.title}» + контекст` : 'Промпт дня + контекст'
}

/** The week's rubric as a numbered list, for the {rubric} placeholder. */
export function rubricText(rubric: { text: string }[] = []): string {
  return rubric.map((item, index) => `${index + 1}. ${item.text}`).join('\n')
}
