// Checks the course content repository: every day's prompt builds, ids are unique.
// Runs against CONTENT_DIR or a sibling `tsubomi-content` checkout; skipped when neither exists.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { buildPrompt, rubricText, type DayPrompt, type PromptTemplate } from '../shared/utils/prompt'

const dir = resolve(process.env.CONTENT_DIR ?? '../tsubomi-content/content')
const present = existsSync(join(dir, 'weeks'))

function frontmatter(file: string) {
  const match = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)
  if (!match?.[1]) throw new Error(`No frontmatter in ${file}`)
  return parse(match[1])
}

describe.skipIf(!present)('course content', () => {
  const templates: PromptTemplate[] = readdirSync(join(dir, 'prompts'))
    .filter(f => f.endsWith('.yml'))
    .map((f) => {
      const p = parse(readFileSync(join(dir, 'prompts', f), 'utf8'))
      return { id: p.key, title: p.title, text: p.text }
    })

  const weekDirs = readdirSync(join(dir, 'weeks')).sort()
  const weeks = weekDirs.map(w => ({ file: `weeks/${w}/index.md`, ...frontmatter(join(dir, 'weeks', w, 'index.md')) }))
  const days = weekDirs.flatMap(w => readdirSync(join(dir, 'weeks', w))
    .filter(f => /^\d\.md$/.test(f))
    .map(f => ({ file: `weeks/${w}/${f}`, ...frontmatter(join(dir, 'weeks', w, f)) })))

  it('has the context prompt and the templates', () => {
    expect(templates.map(t => t.id).sort()).toEqual(['case', 'context', 'explain', 'new-topic', 'review', 'roleplay'])
  })

  it('has unique day ids that match their place', () => {
    const ids = days.map(d => d.dayId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const d of days) expect(d.dayId, d.file).toBe(`w${d.week}-d${d.weekday}`)
  })

  it('builds every step prompt, with the week rubric', () => {
    for (const d of days) {
      const week = weeks.find(w => w.number === d.week)
      const shared = { rubric: rubricText(week?.artifact?.rubric) }
      for (const step of d.steps ?? []) {
        if (step.prompt) expect(() => buildPrompt(step.prompt as DayPrompt, templates, shared), `${d.file} ${step.id}`).not.toThrow()
      }
    }
  })

  it('has step ids that are unique and start with their day id', () => {
    const ids = days.flatMap(d => (d.steps ?? []).map((s: { id: string }) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const d of days) {
      expect(d.steps?.length, d.file).toBeGreaterThan(0)
      for (const step of d.steps) expect(step.id.startsWith(`${d.dayId}-`), `${d.file} ${step.id}`).toBe(true)
    }
  })

  it('has unique ids for recall cards and rubric criteria', () => {
    const cards = weeks.flatMap(w => [
      ...(w.terms ?? []).map((t: { id: string }) => t.id),
      ...(w.coreQuestions ?? []).map((q: { id: string }) => q.id),
      ...(w.quiz ?? []).map((q: { id: string }) => q.id),
    ])
    const criteria = weeks.flatMap(w => (w.artifact?.rubric ?? []).map((r: { id: string }) => r.id))
    expect(new Set(cards).size).toBe(cards.length)
    expect(new Set(criteria).size).toBe(criteria.length)
  })

  it('points step sections at headings in the day body', () => {
    for (const d of days) {
      const body = readFileSync(join(dir, d.file), 'utf8')
      for (const step of d.steps ?? []) {
        if (step.section) expect(body, `${d.file} ${step.id}`).toContain(`## ${step.section}`)
      }
    }
  })

  it('has an intro whose interactive slides carry what their picture needs', () => {
    const intro = parse(readFileSync(join(dir, 'intro.yml'), 'utf8')) as { slides: { kind: string, items?: unknown[], front?: string, back?: string }[] }
    expect(intro.slides.length).toBeGreaterThan(2)
    expect(intro.slides.at(-1)?.kind).toBe('start')
    for (const slide of intro.slides) {
      if (slide.kind === 'week') expect(slide.items).toHaveLength(5)
      if (slide.kind === 'steps' || slide.kind === 'criteria') expect(slide.items?.length).toBeGreaterThan(0)
      if (slide.kind === 'ai') expect(slide.front).toBeTruthy()
      if (slide.kind === 'card') expect(slide.front && slide.back).toBeTruthy()
    }
  })
})
