import type { DayPrompt, PromptTemplate } from '#shared/utils/prompt'

/** Course content plus the student's progress, shared by Today, weeks and day pages. */
export function useCourse() {
  const { user } = useUserSession()

  const daysQuery = useAsyncData('course-days', () => queryCollection('days').all(), { default: () => [] })
  const weeksQuery = useAsyncData('course-weeks', () => queryCollection('weeks').order('number', 'ASC').all(), { default: () => [] })
  const promptsQuery = useAsyncData('course-prompts', () => queryCollection('prompts').all(), { default: () => [] })
  const progressQuery = useFetch('/api/progress', { key: 'progress', default: () => ({ doneDayIds: [] as string[] }) })
  const { data: rawDays } = daysQuery
  const { data: rawWeeks } = weeksQuery
  const days = computed(() => rawDays.value.map((day) => {
    const steps = (day.steps ?? []).map(step => ({ ...step, minutes: toInt(step.minutes) }))
    return {
      ...day,
      week: toInt(day.week),
      weekday: toInt(day.weekday),
      withMentor: toBool(day.withMentor),
      steps,
      minutes: dayMinutes(steps),
      needsDocument: day.handIn !== 'none',
      prompt: firstPrompt(steps),
    }
  }))
  const weeks = computed(() => rawWeeks.value.map(week => ({ ...week, number: toInt(week.number) })).sort((a, b) => a.number - b.number))
  const { data: prompts } = promptsQuery
  const { data: progress } = progressQuery

  /** Pages await this so content is there before render (and before a 404 check). */
  const ready = Promise.all([daysQuery, weeksQuery, promptsQuery, progressQuery]).then(() => undefined)

  const ordered = computed(() => sortDays(days.value))
  const done = computed(() => new Set(progress.value.doneDayIds))
  const today = computed(() => pickToday(ordered.value, done.value))
  const templates = computed<PromptTemplate[]>(() => prompts.value.map(p => ({ id: p.key, title: p.title, text: p.text })))
  const canMark = computed(() => user.value?.role === 'STUDENT')

  function daysOfWeek(week: number) {
    return ordered.value.filter(day => day.week === week)
  }

  function progressOf(week: number) {
    return weekProgress(ordered.value, week, done.value)
  }

  function marksOf(week: number) {
    return dayMarks(ordered.value, week, done.value)
  }

  const overall = computed(() => courseProgress(ordered.value, done.value))

  /** A broken prompt in the content hides the copy button instead of breaking the screen. */
  function promptFor(prompt: DayPrompt | undefined, week?: number) {
    if (!prompt || !templates.value.length) return null
    const shared = { rubric: rubricText(weeks.value.find(w => w.number === week)?.artifact?.rubric) }
    try {
      return {
        label: promptLabel(prompt, templates.value),
        preview: taskPrompt(prompt, templates.value, shared),
        full: buildPrompt(prompt, templates.value, shared),
      }
    }
    catch (error) {
      console.error(error)
      return null
    }
  }

  /** Optimistic: the mark flips at once and rolls back if the server refuses. */
  async function setDone(dayId: string, value: boolean) {
    const before = progress.value.doneDayIds
    progress.value = {
      doneDayIds: value ? [...before.filter(id => id !== dayId), dayId] : before.filter(id => id !== dayId),
    }
    try {
      await $fetch('/api/progress', { method: 'POST', body: { dayId, done: value } })
    }
    catch {
      progress.value = { doneDayIds: before }
    }
  }

  return { ready, days: ordered, weeks, done, today, canMark, daysOfWeek, progressOf, marksOf, overall, promptFor, setDone }
}

/** A day as screens see it: content fields coerced, plus length, hand-in flag and first prompt. */
export type CourseDay = ReturnType<typeof useCourse>['days']['value'][number]
