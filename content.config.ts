import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineCollection, defineContentConfig, z } from '@nuxt/content'

// Course content lives in a separate private repository.
// Local: CONTENT_DIR, or a sibling `tsubomi-content` checkout.
// Build server: CONTENT_REPO_URL + CONTENT_REPO_TOKEN (read-only token), cloned at build time.
const localDir = process.env.CONTENT_DIR
  ?? (existsSync(resolve('../tsubomi-content')) ? '../tsubomi-content' : undefined)

function source(include: string, exclude?: string[]) {
  if (localDir) return { cwd: resolve(localDir), include, exclude }

  const url = process.env.CONTENT_REPO_URL
  if (!url) throw new Error('Set CONTENT_DIR or CONTENT_REPO_URL (+ CONTENT_REPO_TOKEN) to load course content')
  const token = process.env.CONTENT_REPO_TOKEN
  return {
    repository: {
      url,
      branch: process.env.CONTENT_REPO_BRANCH || 'main',
      ...(token ? { auth: { username: 'x-access-token', token } } : {}),
    },
    include,
    exclude,
  }
}

const promptRef = z.object({
  template: z.string().optional(),
  vars: z.record(z.string(), z.string()).optional(),
  text: z.string().optional(),
})

export default defineContentConfig({
  collections: {
    weeks: defineCollection({
      type: 'page',
      source: source('weeks/*/index.md'),
      schema: z.object({
        number: z.number().int().min(1),
        goal: z.string(),
        terms: z.array(z.object({ term: z.string(), definition: z.string() })),
        sources: z.array(z.object({ title: z.string(), url: z.string().url(), section: z.string() })),
        quiz: z.array(z.object({
          id: z.string(),
          type: z.enum(['choice', 'open']),
          question: z.string(),
          options: z.array(z.string()).optional(),
          answer: z.number().int().optional(),
          explanation: z.string().optional(),
        })),
      }),
    }),
    days: defineCollection({
      type: 'page',
      source: source('weeks/*/*.md', ['weeks/*/index.md']),
      schema: z.object({
        dayId: z.string(),
        week: z.number().int().min(1),
        weekday: z.number().int().min(1).max(5),
        summary: z.string(),
        minutes: z.number().int().positive(),
        needsDocument: z.boolean(),
        withMentor: z.boolean().optional(),
        prompt: promptRef.optional(),
        fridayPrep: z.string().optional(),
      }),
    }),
    prompts: defineCollection({
      type: 'data',
      source: source('prompts/*.yml'),
      // `id` is reserved by Nuxt Content, so prompts are keyed by `key`.
      schema: z.object({
        key: z.string(),
        title: z.string(),
        text: z.string(),
      }),
    }),
  },
})
