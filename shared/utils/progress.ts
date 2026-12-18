import { z } from 'zod'

export const progressUpdateSchema = z.object({
  dayId: z.string().trim().min(1).max(40),
  done: z.boolean(),
})
