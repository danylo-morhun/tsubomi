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

const rubricItem = z.object({ id: z.string(), text: z.string() })

const step = z.object({
  id: z.string(),
  title: z.string(),
  // warmup: the recall cards instead of a "done" button. rubric: the week's criteria in the step.
  type: z.enum(['warmup', 'rubric']).optional(),
  minutes: z.number().int().positive(),
  text: z.string(),
  prompt: promptRef.optional(),
  link: z.string().url().optional(),
  // Heading of a body section (example, template) shown inside this step.
  section: z.string().optional(),
})

export default defineContentConfig({
  collections: {
    weeks: defineCollection({
      type: 'page',
      source: source('weeks/*/index.md'),
      schema: z.object({
        number: z.number().int().min(1),
        goal: z.string(),
        artifact: z.object({
          title: z.string(),
          description: z.string(),
          rubric: z.array(rubricItem),
        }).optional(),
        realTask: z.string().optional(),
        explainCheck: z.object({ topic: z.string(), followUps: z.array(z.string()) }).optional(),
        coreQuestions: z.array(z.object({ id: z.string(), question: z.string(), answer: z.string() })).optional(),
        terms: z.array(z.object({ id: z.string(), term: z.string(), definition: z.string() })),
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
        kind: z.enum(['learn', 'draft', 'review', 'transfer', 'mentor']),
        summary: z.string(),
        handIn: z.enum(['none', 'draft', 'final']),
        exitTicket: z.string().optional(),
        withMentor: z.boolean().optional(),
        steps: z.array(step),
      }),
    }),
    // The intro after the first sign-in: slides in order, `kind` picks the interactive picture.
    intro: defineCollection({
      type: 'data',
      source: source('intro.yml'),
      schema: z.object({
        slides: z.array(z.object({
          kind: z.enum(['hello', 'week', 'steps', 'ai', 'card', 'criteria', 'start']),
          title: z.string(),
          text: z.string(),
          hint: z.string().optional(),
          items: z.array(z.object({ label: z.string(), text: z.string().optional() })).optional(),
          front: z.string().optional(),
          back: z.string().optional(),
        })),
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
