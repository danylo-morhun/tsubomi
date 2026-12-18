// Checks the course content repository: every day's prompt builds, ids are unique.
// Runs against CONTENT_DIR or a sibling `tsubomi-content` checkout; skipped when neither exists.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { buildPrompt, type DayPrompt, type PromptTemplate } from '../shared/utils/prompt'

const dir = resolve(process.env.CONTENT_DIR ?? '../tsubomi-content')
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
  const days = weekDirs.flatMap(w => readdirSync(join(dir, 'weeks', w))
    .filter(f => /^\d\.md$/.test(f))
    .map(f => ({ file: `weeks/${w}/${f}`, ...frontmatter(join(dir, 'weeks', w, f)) })))

  it('has the context prompt and the four templates', () => {
    expect(templates.map(t => t.id).sort()).toEqual(['context', 'explain', 'new-topic', 'review', 'roleplay'])
  })

  it('has unique day ids that match their place', () => {
    const ids = days.map(d => d.dayId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const d of days) expect(d.dayId, d.file).toBe(`w${d.week}-d${d.weekday}`)
  })

  it('builds every day prompt', () => {
    for (const d of days) {
      if (d.prompt) expect(() => buildPrompt(d.prompt as DayPrompt, templates), d.file).not.toThrow()
    }
  })

  it('has unique quiz question ids', () => {
    const ids = weekDirs.flatMap(w => (frontmatter(join(dir, 'weeks', w, 'index.md')).quiz ?? []).map((q: { id: string }) => q.id))
    expect(new Set(ids).size).toBe(ids.length)
  })
})
